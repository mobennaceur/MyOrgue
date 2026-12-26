import UIKit

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
  func application(_ app: UIApplication, didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
    Instrument.shared.prepare()
    return true
  }

  func application(_ app: UIApplication, configurationForConnecting session: UISceneSession, options: UIScene.ConnectionOptions) -> UISceneConfiguration {
    let c = UISceneConfiguration(name: "Principale", sessionRole: session.role)
    c.delegateClass = SceneDelegate.self
    return c
  }
}

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
  var window: UIWindow?

  func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
    guard let scene = scene as? UIWindowScene else { return }
    let w = UIWindow(windowScene: scene)
    w.backgroundColor = .nuit
    w.rootViewController = Panneau()
    w.makeKeyAndVisible()
    window = w
  }

  /// Le son continue en arrière-plan pendant qu'un rythme joue ; sinon le moteur se repose pour ménager la batterie.
  func sceneDidEnterBackground(_ scene: UIScene) { Instrument.shared.rest() }
  func sceneWillEnterForeground(_ scene: UIScene) { Instrument.shared.resume() }
}

extension UIColor {
  static let nuit = UIColor(red: 15 / 255, green: 38 / 255, blue: 44 / 255, alpha: 1)
}
