import AVFoundation
import UIKit

/// Le moteur C++ branché sur la sortie audio de l'iPhone : faible latence, arrière-plan, interruptions, casque et interfaces USB.
final class Instrument {
  static let shared = Instrument()
  static let rate = 48000.0

  let engine: OpaquePointer
  /// Décompression des sons, hors de l'écran et du son.
  let loader = DispatchQueue(label: "myorgue.chargement", qos: .userInitiated)
  /// Le moteur n'accepte qu'un chargeur à la fois ; le fil audio, lui, ne prend jamais ce verrou.
  let lock = NSLock()
  /// Prévenu quand le son s'arrête sans pouvoir repartir seul.
  var onLost: (() -> Void)?

  private let av = AVAudioEngine()
  private var source: AVAudioSourceNode!
  private var wanted = false
  private var ready = false

  private init() {
    engine = orgue_new(Float(Instrument.rate))
    let e = engine
    let format = AVAudioFormat(standardFormatWithSampleRate: Instrument.rate, channels: 2)!
    // Fil temps réel : ni allocation ni verrou, seulement l'appel au moteur.
    source = AVAudioSourceNode(format: format) { _, _, count, list in
      let b = UnsafeMutableAudioBufferListPointer(list)
      guard b.count >= 2, let l = b[0].mData, let r = b[1].mData else { return noErr }
      orgue_render(e, l.assumingMemoryBound(to: Float.self), r.assumingMemoryBound(to: Float.self), Int32(count))
      return noErr
    }
    av.attach(source)
    av.connect(source, to: av.mainMixerNode, format: format)
  }

  func prepare() {
    guard !ready else { return }
    ready = true
    let c = NotificationCenter.default
    c.addObserver(self, selector: #selector(interrupted), name: AVAudioSession.interruptionNotification, object: nil)
    c.addObserver(self, selector: #selector(rerouted), name: .AVAudioEngineConfigurationChange, object: av)
    c.addObserver(self, selector: #selector(reset), name: AVAudioSession.mediaServicesWereResetNotification, object: nil)
  }

  private func session() throws {
    let s = AVAudioSession.sharedInstance()
    try s.setCategory(.playback, mode: .default, options: [.mixWithOthers])
    try? s.setPreferredSampleRate(Instrument.rate)
    try? s.setPreferredIOBufferDuration(0.005)
    try s.setActive(true)
  }

  @discardableResult
  func start() -> Bool {
    wanted = true
    if av.isRunning { return true }
    do {
      try session()
      av.prepare()
      try av.start()
      return true
    } catch {
      return false
    }
  }

  var running: Bool { av.isRunning }

  /// Retard entre le moteur et l'oreille, tel que l'annonce iOS.
  var latency: Double {
    let s = AVAudioSession.sharedInstance()
    return s.outputLatency + s.ioBufferDuration
  }

  private func state(_ i: OrgueState) -> Float { orgue_state(engine)[Int(i.rawValue)] }

  func rest() {
    let busy = state(ST_PLAYING) > 0 || state(ST_SONG_ON) > 0 || state(ST_AUDIO_ON) > 0 || state(ST_VOICES) > 0 || Magnetophone.shared.on
    if !busy { av.pause() }
  }

  func resume() {
    guard wanted, !av.isRunning else { return }
    if !start() { onLost?() }
  }

  @objc private func interrupted(_ n: Notification) {
    guard let raw = n.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt, let type = AVAudioSession.InterruptionType(rawValue: raw) else { return }
    DispatchQueue.main.async {
      switch type {
      case .began: orgue_cmd(self.engine, Int32(CMD_ALL_OFF.rawValue), 0, 0, 0, 0)
      case .ended: self.resume()
      @unknown default: break
      }
    }
  }

  /// Casque branché, interface USB retirée, enceinte Bluetooth : la sortie change, le jeu continue.
  @objc private func rerouted(_ n: Notification) {
    DispatchQueue.main.async {
      guard self.wanted, UIApplication.shared.applicationState != .background || self.state(ST_PLAYING) > 0 else { return }
      self.av.disconnectNodeOutput(self.av.mainMixerNode)
      self.av.connect(self.av.mainMixerNode, to: self.av.outputNode, format: nil)
      self.resume()
    }
  }

  @objc private func reset(_ n: Notification) {
    DispatchQueue.main.async { self.av.stop(); self.resume() }
  }
}

/// Enregistre la sortie du moteur dans un fichier WAV du dossier MyOrgue, visible dans l'app Fichiers.
final class Magnetophone {
  static let shared = Magnetophone()
  private(set) var on = false
  private var file: FileHandle?
  private var url: URL?
  private var frames = 0
  private var timer: DispatchSourceTimer?
  private let queue = DispatchQueue(label: "myorgue.prise", qos: .userInitiated)
  private var buffer = [Int16](repeating: 0, count: 2 * 48000)

  static var folder: URL { FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0] }

  func start() throws {
    guard !on else { return }
    let f = DateFormatter()
    f.dateFormat = "yyyy-MM-dd HH.mm.ss"
    let u = Magnetophone.folder.appendingPathComponent("Prise \(f.string(from: Date())).wav")
    guard FileManager.default.createFile(atPath: u.path, contents: Magnetophone.header(0)) else { throw CocoaError(.fileWriteUnknown) }
    file = try FileHandle(forWritingTo: u)
    try file?.seekToEnd()
    url = u
    frames = 0
    on = true
    orgue_cmd(Instrument.shared.engine, Int32(CMD_TAPE.rawValue), 1, 0, 0, 0)
    let t = DispatchSource.makeTimerSource(queue: queue)
    t.schedule(deadline: .now() + 0.2, repeating: 0.2)
    t.setEventHandler { [weak self] in self?.drain() }
    t.resume()
    timer = t
  }

  private func drain() {
    while true {
      let n = Int(orgue_tape_drain(Instrument.shared.engine, &buffer, 48000))
      if n == 0 { return }
      let d = buffer.withUnsafeBytes { Data($0.prefix(n * 4)) }
      try? file?.write(contentsOf: d)
      frames += n
    }
  }

  func stop(_ done: @escaping (_ file: String, _ seconds: Double) -> Void) {
    guard on else { return }
    orgue_cmd(Instrument.shared.engine, Int32(CMD_TAPE.rawValue), 0, 0, 0, 0)
    timer?.cancel()
    timer = nil
    queue.asyncAfter(deadline: .now() + 0.08) { [self] in
      drain()
      try? file?.seek(toOffset: 0)
      try? file?.write(contentsOf: Magnetophone.header(frames))
      try? file?.close()
      let name = url?.lastPathComponent ?? "", s = Double(frames) / Instrument.rate
      DispatchQueue.main.async { self.file = nil; self.on = false; done(name, s) }
    }
  }

  private static func header(_ frames: Int) -> Data {
    var d = Data("RIFF".utf8)
    func u32(_ v: Int) { withUnsafeBytes(of: UInt32(v).littleEndian) { d.append(contentsOf: $0) } }
    func u16(_ v: Int) { withUnsafeBytes(of: UInt16(v).littleEndian) { d.append(contentsOf: $0) } }
    u32(36 + frames * 4); d.append(Data("WAVEfmt ".utf8)); u32(16); u16(1); u16(2); u32(Int(Instrument.rate)); u32(Int(Instrument.rate) * 4); u16(4); u16(16); d.append(Data("data".utf8)); u32(frames * 4)
    return d
  }
}
