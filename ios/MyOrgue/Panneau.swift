import AVFoundation
import UIKit
import WebKit

/// L'écran : la même interface que la version Safari, servie depuis l'application et reliée au moteur natif.
final class Panneau: UIViewController, WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate, AVAudioPlayerDelegate {
  private var web: WKWebView!
  private var link: CADisplayLink?
  private var blobs: [Int: Data] = [:]
  private var player: AVAudioPlayer?
  private var notes = [Float](repeating: 0, count: 6 * 1024)
  private var engine: OpaquePointer { Instrument.shared.engine }

  override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }
  override var prefersStatusBarHidden: Bool { view.bounds.width > view.bounds.height }
  override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .all }
  /// Un doigt qui joue près du bord ne doit pas ouvrir le centre de contrôle.
  override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { [.bottom, .left, .right] }

  override func viewDidLoad() {
    super.viewDidLoad()
    view.backgroundColor = .nuit
    let c = WKWebViewConfiguration()
    c.setURLSchemeHandler(Fichiers(), forURLScheme: "orgue")
    c.userContentController.add(Faible(self), name: "orgue")
    c.allowsInlineMediaPlayback = true
    c.mediaTypesRequiringUserActionForPlayback = []
    web = WKWebView(frame: view.bounds, configuration: c)
    web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
    web.isOpaque = false
    web.backgroundColor = .nuit
    web.scrollView.backgroundColor = .nuit
    web.scrollView.contentInsetAdjustmentBehavior = .never
    web.scrollView.isScrollEnabled = false
    web.scrollView.bounces = false
    web.navigationDelegate = self
    web.uiDelegate = self
    web.allowsLinkPreview = false
    #if DEBUG
    if #available(iOS 16.4, *) { web.isInspectable = true }
    #endif
    view.addSubview(web)
    load()
    let l = CADisplayLink(target: self, selector: #selector(tick))
    l.preferredFrameRateRange = CAFrameRateRange(minimum: 24, maximum: 60, preferred: 30)
    l.add(to: .main, forMode: .common)
    link = l
    Instrument.shared.onLost = { [weak self] in self?.js("orgueApp.lost()") }
    Claviers.shared.onChange = { [weak self] n in self?.js("window.orgueApp&&orgueApp.midi(\(Panneau.json(n)))") }
    Claviers.shared.start()
  }

  private func load() {
    let test = ProcessInfo.processInfo.arguments.contains("-essai") ? "?essai" : ""
    web.load(URLRequest(url: URL(string: "orgue://app/index.html\(test)")!))
  }

  func webViewWebContentProcessDidTerminate(_ w: WKWebView) { load() }

  private func js(_ s: String) { web.evaluateJavaScript(s, completionHandler: nil) }
  static func json(_ v: Any) -> String { (try? JSONSerialization.data(withJSONObject: v, options: [.fragmentsAllowed])).flatMap { String(data: $0, encoding: .utf8) } ?? "null" }

  // ----- du moteur vers l'écran -----
  @objc private func tick() {
    guard UIApplication.shared.applicationState == .active, opened else { return }
    let s = orgue_state(engine)!
    var t = "orgueApp.state(["
    for i in 0..<64 { let v = s[i]; t += v == v.rounded() && abs(v) < 1e8 ? "\(Int(v))," : String(format: "%.5g,", v) }
    js(t + "])")
    let n = Int(orgue_rec_drain(engine, &notes, 1024))
    if n > 0 { js("orgueApp.notes([" + notes.prefix(n * 6).map { String(format: "%.7g", $0) }.joined(separator: ",") + "])") }
  }
  private var opened = false

  // ----- de l'écran vers le moteur -----
  func userContentController(_ u: WKUserContentController, didReceive m: WKScriptMessage) {
    guard let a = m.body as? [Any], let op = a.first as? String else { return }
    func int(_ i: Int) -> Int { (a[i] as? NSNumber)?.intValue ?? 0 }
    func floats(_ i: Int) -> [Float] { (a[i] as? [NSNumber])?.map(\.floatValue) ?? [] }
    func data(_ i: Int) -> Data { (a[i] as? String).flatMap { Data(base64Encoded: $0) } ?? Data() }
    let e = engine, lock = Instrument.shared.lock
    switch op {
    case "c":
      let c = floats(1)
      var i = 0
      while i + 4 < c.count { orgue_cmd(e, Int32(c[i]), c[i + 1], c[i + 2], c[i + 3], c[i + 4]); i += 5 }
    // Ces chargements sont courts : faits sur place, ils gardent l'ordre avec les commandes qui suivent.
    case "synth": let p = floats(2); if p.count == Int(PG_COUNT.rawValue) { _ = lock.withLock { orgue_make_synth(e, Int32(int(1)), p) } }
    case "unload": _ = lock.withLock { orgue_unload(e, Int32(int(1))) }
    case "style": let d = data(2); _ = lock.withLock { d.bytes { orgue_load_style(e, Int32(int(1)), $0, Int32(d.count)) } }
    case "setup": let c = floats(2); _ = lock.withLock { orgue_load_setup(e, Int32(int(1)), c, Int32(c.count / 5)) }
    case "chart": let d = data(1); _ = lock.withLock { d.bytes { orgue_load_chart(e, $0, Int32(d.count / 4)) } }
    case "midi": var b = (a[1] as? [NSNumber])?.map(\.uint8Value) ?? []; orgue_midi(e, &b, Int32(b.count))
    case "blob": blobs[int(1), default: Data()].append(data(2))
    case "tape": tape(on: (a[1] as? NSNumber)?.boolValue ?? false)
    case "close": orgue_cmd(e, Int32(CMD_STOP.rawValue), 0, 0, 0, 0); orgue_cmd(e, Int32(CMD_ALL_OFF.rawValue), 0, 0, 0, 0); opened = false
    case "ask": if a.count > 2, let what = a[2] as? String { answer(int(1), what, Array(a.dropFirst(3))) }
    default: break
    }
  }

  private func reply(_ id: Int, _ v: Any, error: String? = nil) { DispatchQueue.main.async { self.js("orgueApp.reply(\(id),\(Panneau.json(v))\(error.map { "," + Panneau.json($0) } ?? ""))") } }

  private func answer(_ id: Int, _ what: String, _ a: [Any]) {
    func int(_ i: Int) -> Int { i < a.count ? (a[i] as? NSNumber)?.intValue ?? 0 : 0 }
    func text(_ i: Int) -> String { i < a.count ? a[i] as? String ?? "" : "" }
    let e = engine, loader = Instrument.shared.loader, lock = Instrument.shared.lock
    switch what {
    case "open":
      guard Instrument.shared.start() else { return reply(id, 0, error: "iOS refuse la sortie audio. Fermez l’appel ou l’application qui l’occupe, puis réessayez.") }
      opened = true
      reply(id, ["rate": Instrument.rate, "latency": Instrument.shared.latency])
      Claviers.shared.start()
    case "wake": opened = true; reply(id, Instrument.shared.start())
    case "pack":
      let prog = Int32(int(0)), name = text(1), p = (a[2] as? [NSNumber])?.map(\.floatValue) ?? []
      loader.async {
        guard let u = Fichiers.bundle?.appendingPathComponent("bank/\(name).obk"), let d = try? Data(contentsOf: u, options: .mappedIfSafe) else { return self.reply(id, 0, error: "banque \(name) absente") }
        var out: UnsafeMutablePointer<UInt8>?, n: Int32 = 0
        let r = d.bytes { orgue_expand_pack($0, Int32(d.count), &out, &n) }
        guard r == 0, let out else { return self.reply(id, 0, error: "banque \(name) illisible (\(r))") }
        let k = lock.withLock { p.count == Int(PG_COUNT.rawValue) ? orgue_adopt_pack(e, prog, out, n, p) : orgue_adopt_pack(e, prog, out, n, nil) }
        self.reply(id, k == 0 ? Int(n) : Int(k), error: k == 0 ? nil : "son \(name) refusé (\(k))")
      }
    case "song":
      let d = blobs.removeValue(forKey: int(0)) ?? Data()
      loader.async { let r = lock.withLock { d.bytes { orgue_load_song(e, $0, Int32(d.count)) } }; self.reply(id, r, error: r == 0 ? nil : "fichier MIDI refusé (\(r))") }
    case "audio":
      let d = int(0) == 0 ? Data() : blobs.removeValue(forKey: int(0)) ?? Data(), rate = Float(int(1))
      loader.async { let r = lock.withLock { d.withUnsafeBytes { orgue_load_audio(e, $0.bindMemory(to: Int16.self).baseAddress, Int32(d.count / 4), rate) } }; self.reply(id, r, error: r == 0 ? nil : "mémoire insuffisante pour ce fichier audio") }
    case "sf2":
      let first = Int32(int(0)), d = blobs.removeValue(forKey: int(1)) ?? Data()
      loader.async {
        var names = [CChar](repeating: 0, count: 65536)
        let n = lock.withLock { d.bytes { orgue_load_sf2(e, first, 128, $0, Int32(d.count), &names, 65536) } }
        self.reply(id, String(cString: names), error: n > 0 ? nil : "banque SoundFont illisible")
      }
    case "share":
      let u = FileManager.default.temporaryDirectory.appendingPathComponent(text(0).replacingOccurrences(of: "/", with: " ")), d = blobs.removeValue(forKey: int(1)) ?? Data()
      do { try d.write(to: u, options: .atomic); share(u); reply(id, 1) } catch { reply(id, 0, error: "Pas assez de place pour préparer ce fichier.") }
    case "shareFile": share(Magnetophone.folder.appendingPathComponent(text(0))); reply(id, 1)
    case "removeFile": try? FileManager.default.removeItem(at: Magnetophone.folder.appendingPathComponent(text(0))); reply(id, 1)
    case "playFile":
      player = try? AVAudioPlayer(contentsOf: Magnetophone.folder.appendingPathComponent(text(0)))
      player?.delegate = self
      reply(id, player?.play() ?? false)
    case "stopFile": player?.stop(); player = nil; reply(id, 1)
    case "awake": UIApplication.shared.isIdleTimerDisabled = int(0) != 0; reply(id, 1)
    case "bluetooth": Claviers.shared.pair(from: self); reply(id, 1)
    case "essai": try? text(0).write(to: Magnetophone.folder.appendingPathComponent("essai.json"), atomically: true, encoding: .utf8); reply(id, 1)
    default: reply(id, 0, error: "demande inconnue : \(what)")
    }
  }

  func audioPlayerDidFinishPlaying(_ p: AVAudioPlayer, successfully ok: Bool) { js("window.orgueApp.played&&orgueApp.played()") }

  private func tape(on: Bool) {
    if on { do { try Magnetophone.shared.start() } catch { js("orgueApp.error('Impossible de créer le fichier de la prise. Vérifiez la place libre.')") } }
    else { Magnetophone.shared.stop { f, s in self.js("orgueApp.tape(\(Panneau.json(["file": f, "seconds": s] as [String: Any])))") } }
  }

  private func share(_ u: URL) {
    let v = UIActivityViewController(activityItems: [u], applicationActivities: nil)
    v.popoverPresentationController?.sourceView = view
    v.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
    present(v, animated: true)
  }
}

/// Évite que la vue web retienne le panneau.
private final class Faible: NSObject, WKScriptMessageHandler {
  weak var to: WKScriptMessageHandler?
  init(_ t: WKScriptMessageHandler) { to = t }
  func userContentController(_ u: WKUserContentController, didReceive m: WKScriptMessage) { to?.userContentController(u, didReceive: m) }
}

private extension Data {
  func bytes<R>(_ f: (UnsafePointer<UInt8>?) -> R) -> R { withUnsafeBytes { f($0.bindMemory(to: UInt8.self).baseAddress) } }
}

/// Sert les fichiers de l'interface depuis le paquet de l'application.
final class Fichiers: NSObject, WKURLSchemeHandler {
  static let bundle = Bundle.main.url(forResource: "dist", withExtension: nil)
  private static let types = ["html": "text/html; charset=utf-8", "js": "text/javascript; charset=utf-8", "css": "text/css; charset=utf-8", "wasm": "application/wasm", "svg": "image/svg+xml", "png": "image/png", "woff2": "font/woff2", "webmanifest": "application/manifest+json"]

  func webView(_ w: WKWebView, start task: WKURLSchemeTask) {
    guard let u = task.request.url, let root = Fichiers.bundle else { return task.didFailWithError(URLError(.badURL)) }
    let path = u.path == "/" || u.path.isEmpty ? "index.html" : String(u.path.dropFirst())
    guard !path.contains(".."), let d = try? Data(contentsOf: root.appendingPathComponent(path), options: .mappedIfSafe) else {
      task.didReceive(HTTPURLResponse(url: u, statusCode: 404, httpVersion: "HTTP/1.1", headerFields: nil)!)
      return task.didFinish()
    }
    let type = Fichiers.types[(path as NSString).pathExtension] ?? "application/octet-stream"
    task.didReceive(HTTPURLResponse(url: u, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: ["Content-Type": type, "Content-Length": String(d.count), "Access-Control-Allow-Origin": "*"])!)
    task.didReceive(d)
    task.didFinish()
  }

  func webView(_ w: WKWebView, stop task: WKURLSchemeTask) {}
}
