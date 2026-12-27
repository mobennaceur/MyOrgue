import XCTest

/// Ce que fait une personne : ouvrir MyOrgue dans Safari, suivre les étapes que la page affiche, l'ouvrir depuis son icône et jouer.
/// Le serveur d'essai note en même temps ce que la page produit ; les deux récits sont rapprochés par l'heure (voir bilan.py).
final class Safari: XCTestCase {
  let safari = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari"), home = XCUIApplication(bundleIdentifier: "com.apple.springboard"), web = XCUIApplication(bundleIdentifier: "com.apple.webapp")
  var count = 0, page = "http://localhost:8110/MyOrgue/"

  func shot(_ name: String) { count += 1; let a = XCTAttachment(screenshot: XCUIScreen.main.screenshot()); a.name = String(format: "%02d-%@", count, name); a.lifetime = .keepAlways; add(a) }
  func step(_ s: String) { print("ORGUE \(Int(Date().timeIntervalSince1970 * 1000)) \(s)") }
  func rest(_ s: Double) { Thread.sleep(forTimeInterval: s) }
  func within(_ seconds: Double, _ f: () -> Bool) -> Bool { let end = Date().addingTimeInterval(seconds); repeat { if f() { return true }; rest(0.4) } while Date() < end; return false }
  override func record(_ issue: XCTIssue) { if issue.compactDescription.contains("Failed to get screenshot") { return }; super.record(issue) }

  func keys(_ app: XCUIApplication) -> XCUIElement { app.webViews.descendants(matching: .any).matching(NSPredicate(format: "label BEGINSWITH %@", "Clavier de 61 touches")).firstMatch }
  /// L'application installée est ouverte quand son clavier est là ; si iOS l'a laissée derrière, elle est ramenée devant.
  func opened() -> Bool { for _ in 0..<3 { if within(30, { self.keys(self.web).exists }) { return true }; print("ORGUE-NOTE clavier pas encore lisible"); web.activate() }; return false }
  /// Sans aucun toucher, l'écran central finit par inviter à jouer : tous les sons sont alors dans le moteur. La machine d'essai peut être lente, pas bloquée.
  func primed(_ app: XCUIApplication) -> Bool { let t = Date(), e = app.webViews.staticTexts["Touchez le clavier ou Lecture"].firstMatch, r = within(45) { e.exists }; print("ORGUE-NOTE sons \(r ? "prêts" : "pas prêts") après \(Int(Date().timeIntervalSince(t))) s"); return r }
  /// Pose le doigt sur une touche blanche, vers le bas du clavier.
  func play(_ app: XCUIApplication, _ x: Double = 0.62) -> Bool {
    let k = keys(app); guard k.waitForExistence(timeout: 60), let f = (try? k.snapshot())?.frame, f.width > 1 else { return false }
    app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: f.minX + f.width * x, dy: f.minY + f.height * 0.86)).tap(); return true
  }
  /// Au premier usage, Safari pose une bulle d'aide par-dessus la page : une personne la ferme.
  func tip() { if let x = find(safari, ["xmark.circle.fill", "Fermer", "Close"], 3) { x.tap(); rest(1) } }
  /// Premier toucher de la page : l'écran central dit si le son est parti.
  func first(_ app: XCUIApplication) -> Bool {
    let hint = app.webViews.staticTexts["Touchez le clavier ou Lecture"].firstMatch
    for k in 1...3 { guard play(app) else { return false }; if within(3, { !hint.exists }) { return true }; print("ORGUE-NOTE toucher \(k) sans effet"); if app == safari { tip() } }
    return false
  }
  /// Un bouton à deux états n'est pas un « button » pour iOS : il est cherché par son nom, quel que soit son genre. Un groupe peut porter le même nom : le plus petit élément est le bouton.
  func place(_ app: XCUIApplication, _ name: String) -> CGRect? {
    app.webViews.descendants(matching: .any).matching(NSPredicate(format: "label == %@ AND elementType != %d", name, XCUIElement.ElementType.staticText.rawValue)).allElementsBoundByIndex
      .compactMap { (try? $0.snapshot())?.frame }.filter { $0.width > 1 && $0.height > 1 }.min { $0.width * $0.height < $1.width * $1.height }
  }
  /// `bas` : l'élément peut être plus bas dans la page, elle est alors remontée comme le ferait un doigt.
  func press(_ app: XCUIApplication, _ name: String, _ seconds: Double = 15, bas: Bool = false) -> Bool {
    var f: CGRect?
    guard within(seconds, { f = self.place(app, name); return f != nil }) else { print("ORGUE-NOTE absent : \(name)"); shot("absent"); return false }
    let h = app.frame.height
    if bas { for _ in 0..<8 where f!.midY > h - 190 { app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.62)).press(forDuration: 0.05, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.3))); rest(1); f = place(app, name) ?? f } }
    app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: f!.midX, dy: f!.midY)).tap(); return true
  }
  /// Un élément dont le nom commence ainsi apparaît à temps.
  func named(_ name: String, _ seconds: Double) -> Bool { let e = web.webViews.descendants(matching: .any).matching(NSPredicate(format: "label BEGINSWITH %@", name)).firstMatch; return within(seconds) { e.exists } }
  /// À son tout premier lancement, Safari peut garder sa page de démarrage et oublier l'adresse : elle lui est redonnée.
  func open(_ url: String) {
    for k in 1...3 { safari.launch(); safari.open(URL(string: url)!); rest(2); if within(20, { self.safari.webViews.firstMatch.exists }) { return }; print("ORGUE-NOTE adresse redonnée à Safari (\(k))"); safari.terminate(); rest(1) }
  }
  func find(_ app: XCUIApplication, _ names: [String], _ seconds: Double) -> XCUIElement? {
    var got: XCUIElement?
    _ = within(seconds) { for n in names { if let e = app.descendants(matching: .any).matching(NSPredicate(format: "identifier == %@ OR label == %@", n, n)).allElementsBoundByIndex.first(where: { $0.exists && $0.isHittable }) { got = e; return true } }; return false }
    return got
  }

  /// Version d'avant, dans le cadre : sert de témoin.
  func testAvant() throws {
    open("http://localhost:8113/"); XCTAssertTrue(press(safari, "Allumer", 60)); rest(6); step("avant-touche"); XCTAssertTrue(play(safari)); rest(2.5); step("fin"); shot("avant")
  }
  /// Dans un cadre réglé comme celui de l'aperçu : premier toucher sur une touche, puis Lecture.
  func testCadre() throws {
    continueAfterFailure = true
    open("http://localhost:8111/"); XCTAssertTrue(keys(safari).waitForExistence(timeout: 60)); tip(); XCTAssertTrue(primed(safari), "les sons attendent le toucher"); shot("cadre"); step("cadre-attente"); rest(1.2)
    step("cadre-touche"); XCTAssertTrue(first(safari)); rest(2.5); step("cadre-rythme"); XCTAssertTrue(press(safari, "Lecture")); rest(3); step("fin"); shot("cadre-joue"); _ = press(safari, "Arrêt")
  }
  /// L'adresse publique, sans rien d'ajouté à la page : installation, jeu, puis ce que l'application dit d'elle-même dans ses réglages.
  func testAdresse() throws {
    guard let url = ProcessInfo.processInfo.environment["ADRESSE"], !url.isEmpty else { throw XCTSkip("aucune adresse donnée") }
    continueAfterFailure = true; page = url; open(url)
    guard install() else { return }
    XCTAssertTrue(opened(), "la version installée ne s'ouvre pas"); XCTAssertTrue(primed(web), "les sons attendent le toucher"); shot("adresse-installee"); XCTAssertTrue(first(web), "le premier toucher n'ouvre pas le son")
    XCTAssertTrue(press(web, "Lecture")); rest(3); XCTAssertTrue(web.webViews.descendants(matching: .any).matching(NSPredicate(format: "label == %@", "Arrêt")).firstMatch.exists, "le rythme ne part pas"); shot("adresse-joue")
    XCTAssertTrue(press(web, "Pause"), "pas de bouton Pause"); XCTAssertTrue(named("Reprendre", 5), "la pause ne se fait pas"); XCTAssertTrue(press(web, "Reprendre")); rest(1); _ = press(web, "Arrêt")
    // bibliothèques : un rythme écouté, une chanson, son extrait officiel venu d'Internet
    XCTAssertTrue(press(web, "Rythmes")); XCTAssertTrue(press(web, "Écouter Fazzani")); XCTAssertTrue(named("Arrêter Fazzani", 6), "le rythme écouté ne part pas"); shot("adresse-rythmes"); _ = press(web, "Arrêt")
    XCTAssertTrue(press(web, "Répertoire")); XCTAssertTrue(press(web, "Oum Kalthoum")); XCTAssertTrue(press(web, "Enta Omri")); XCTAssertTrue(press(web, "Écouter l’extrait officiel de l’original")); XCTAssertTrue(named("Arrêter l’extrait", 20), "l'extrait officiel ne joue pas"); rest(3); shot("adresse-chanson")
    XCTAssertTrue(press(web, "Jouer l’accompagnement original")); XCTAssertTrue(named("Pause", 15), "l'accompagnement ne part pas"); rest(2); shot("adresse-accompagnement"); _ = press(web, "Arrêt"); _ = press(web, "Fermer")
    XCTAssertTrue(press(web, "Plus")); XCTAssertTrue(press(web, "Réglages", bas: true)); XCTAssertTrue(press(web, "Vérifier le son", bas: true)); rest(3); shot("adresse-reglages")
    let said = { self.web.webViews.staticTexts.allElementsBoundByIndex.map(\.label).joined(separator: " ") }
    for t in ["La note est sortie de MyOrgue", "sans effet sur MyOrgue"] { XCTAssertTrue(said().contains(t), "les réglages ne disent pas « \(t) »") }
    XCTAssertTrue(within(60) { said().contains("banques de sons sont dans l’appareil") }, "les sons ne sont pas rangés dans le téléphone"); let s = said(); print("ORGUE-DIT \(s.prefix(420))")
  }
  /// Suit les étapes de la page jusqu'à l'icône, puis l'ouvre.
  func install() -> Bool {
    guard safari.webViews.staticTexts["Installez MyOrgue sur l’iPhone"].waitForExistence(timeout: 90) else { XCTFail("la page d'installation manque"); return false }
    rest(2); tip(); shot("safari")
    let all = safari.webViews.staticTexts.allElementsBoundByIndex.map(\.label).joined(separator: " "), r = try! NSRegularExpression(pattern: "«\\s*([^«»]+?)\\s*»"), words = r.matches(in: all, range: NSRange(all.startIndex..., in: all)).map { String(all[Range($0.range(at: 1), in: all)!]) }
    step("page"); print("ORGUE-MOTS \(words.joined(separator: " | "))"); guard words.count >= 3, let add = follow(words) else { XCTFail("les étapes ne mènent pas au bout"); return false }
    add.tap(); rest(5); shot("icone"); guard icon() else { XCTFail("pas d'icône sur l'écran d'accueil"); return false }
    return true
  }
  /// À son adresse : la page d'installation, l'icône, la version installée, puis la même sans réseau.
  func testInstallation() throws {
    continueAfterFailure = true
    open(page); guard install() else { return }
    XCTAssertTrue(opened(), "la version installée ne s'ouvre pas"); XCTAssertTrue(primed(web), "les sons attendent le toucher"); shot("installee"); step("installee-attente"); rest(1.2)
    step("installee-touche"); XCTAssertTrue(first(web)); rest(2.5); step("installee-rythme"); XCTAssertTrue(press(web, "Lecture")); rest(3); shot("installee-joue"); step("sortie"); XCUIDevice.shared.press(.home); rest(2); step("installee-dehors"); rest(4)
    // l'accompagnement continue-t-il écran verrouillé ?
    let lock = NSSelectorFromString("pressLockButton"); if XCUIDevice.shared.responds(to: lock) { step("bascule"); XCUIDevice.shared.perform(lock); rest(2); step("installee-verrouillee"); rest(5); step("bascule"); XCUIDevice.shared.perform(lock); rest(2); shot("verrouille"); XCUIDevice.shared.press(.home); rest(1); home.swipeUp(); rest(2) }
    web.activate(); rest(2); step("installee-arret"); XCTAssertTrue(press(web, "Arrêt")); rest(2); step("installee-retour"); XCTAssertTrue(play(web, 0.75)); rest(2.5); step("installee-fin"); shot("installee-retour"); rest(3)
    web.terminate(); FileManager.default.createFile(atPath: "/tmp/orgue-coupe", contents: Data()); rest(1); XCTAssertTrue(icon()); XCTAssertTrue(opened(), "sans réseau, l'application ne s'ouvre pas"); rest(3)
    step("coupee-touche"); XCTAssertTrue(first(web)); rest(2.5); step("coupee-rythme"); XCTAssertTrue(press(web, "Lecture")); rest(3); step("fin"); shot("sans-reseau"); try? FileManager.default.removeItem(atPath: "/tmp/orgue-coupe"); _ = press(web, "Arrêt"); web.terminate()
  }
  /// Dans l'onglet, sans installer : la touche est jouée tout de suite, avant la fin du chargement.
  func testOnglet() throws {
    open("http://localhost:8110/MyOrgue/"); step("onglet-ouvert"); XCTAssertTrue(press(safari, "Jouer ici sans installer", 40)); tip(); step("onglet-touche"); XCTAssertTrue(play(safari)); rest(4); step("fin"); shot("onglet")
  }
  /// Un autre essai a pu poser la sienne avant : la dernière icône est la bonne.
  func icon() -> Bool { for k in 0..<6 { XCUIDevice.shared.press(.home); rest(1.5); if k > 1 { home.swipeLeft(); rest(1.5) }; if let i = home.icons.matching(identifier: "MyOrgue").allElementsBoundByIndex.last(where: { $0.exists && $0.isHittable }) { i.tap(); return true } }; return false }
  /// Trois points, Partager, Sur l'écran d'accueil, Ajouter : les mots viennent de la page.
  func follow(_ words: [String]) -> XCUIElement? {
    for k in 0..<3 {
      if let d = dots() { d.tap(); rest(1.5) }
      let share = safari.buttons[words[0]].firstMatch
      if share.waitForExistence(timeout: 10) {
        step("partage"); share.tap(); rest(4); shot("partage"); let row = safari.cells[words[1]].firstMatch; _ = row.waitForExistence(timeout: 20)
        for _ in 0..<8 where !(row.exists && row.isHittable) { safari.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.8)).press(forDuration: 0.05, thenDragTo: safari.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.25))); rest(1.2) }
        if row.exists && row.isHittable { row.tap(); let add = safari.buttons[words[2]].firstMatch; if within(40, { add.exists && add.isEnabled }) { rest(1); shot("ajouter"); return add } }
      }
      print("ORGUE-ARBRE \(k)\n\(safari.debugDescription)"); shot("arret-\(k)"); safari.terminate(); rest(2); open(page); rest(4)
    }
    return nil
  }
  /// Les trois points près de l'adresse, reconnus à leur place : le dernier bouton rond en bas.
  func dots() -> XCUICoordinate? {
    var got: [CGRect] = []; let h = safari.frame.height
    func walk(_ e: XCUIElementSnapshot) { if e.elementType == .button, e.frame.midY > h - 100, e.frame.midY < h - 20, e.frame.width > 38, e.frame.width < 66, e.frame.height > 38, e.frame.height < 66 { got.append(e.frame) }; e.children.forEach(walk) }
    _ = within(15) { got = []; if let s = try? safari.snapshot() { walk(s) }; return !got.isEmpty }
    guard let f = got.max(by: { $0.minX < $1.minX }) else { return nil }
    return safari.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: f.midX, dy: f.midY))
  }
}
