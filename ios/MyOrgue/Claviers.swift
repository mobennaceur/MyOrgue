import CoreMIDI
import UIKit
#if !targetEnvironment(simulator)
import CoreAudioKit
#endif

/// Claviers MIDI en USB et en Bluetooth : leurs notes vont droit au moteur, sans passer par l'écran.
final class Claviers {
  static let shared = Claviers()
  var onChange: (([String]) -> Void)?
  private var client = MIDIClientRef(), port = MIDIPortRef(), linked = Set<MIDIEndpointRef>()

  func start() {
    guard client == 0 else { return }
    MIDIClientCreateWithBlock("MyOrgue" as CFString, &client) { [weak self] n in
      let id = n.pointee.messageID
      if id == .msgSetupChanged || id == .msgObjectAdded || id == .msgObjectRemoved { DispatchQueue.main.async { self?.scan() } }
    }
    let engine = Instrument.shared.engine
    MIDIInputPortCreateWithProtocol(client, "Entrée" as CFString, ._1_0, &port) { list, _ in
      for packet in list.unsafeSequence() {
        let words = UnsafeRawPointer(packet).advanced(by: MemoryLayout<MIDIEventPacket>.offset(of: \.words)!).assumingMemoryBound(to: UInt32.self)
        for i in 0..<Int(packet.pointee.wordCount) {
          let word = words[i]
          let status = UInt8((word >> 16) & 0xFF)
          var bytes = (status, UInt8((word >> 8) & 0x7F), UInt8(word & 0x7F))
          switch word >> 28 {
          case 2: withUnsafeBytes(of: &bytes) { orgue_midi(engine, $0.bindMemory(to: UInt8.self).baseAddress, (status & 0xF0) == 0xC0 || (status & 0xF0) == 0xD0 ? 2 : 3) }
          case 1 where status == 0xFA || status == 0xFC: withUnsafeBytes(of: &bytes) { orgue_midi(engine, $0.bindMemory(to: UInt8.self).baseAddress, 1) }
          default: break
          }
        }
      }
    }
    scan()
  }

  private func scan() {
    var names: [String] = [], now = Set<MIDIEndpointRef>()
    for i in 0..<MIDIGetNumberOfSources() {
      let s = MIDIGetSource(i)
      now.insert(s)
      if !linked.contains(s) { MIDIPortConnectSource(port, s, nil) }
      var n: Unmanaged<CFString>?
      if MIDIObjectGetStringProperty(s, kMIDIPropertyDisplayName, &n) == noErr, let n { names.append(n.takeRetainedValue() as String) }
    }
    linked = now
    onChange?(names)
  }

  /// Fenêtre d'association fournie par iOS.
  func pair(from vc: UIViewController) {
    #if !targetEnvironment(simulator)
    let c = CABTMIDICentralViewController(), nav = UINavigationController(rootViewController: c)
    c.navigationItem.rightBarButtonItem = UIBarButtonItem(systemItem: .done, primaryAction: UIAction { _ in nav.dismiss(animated: true) })
    nav.modalPresentationStyle = .formSheet
    vc.present(nav, animated: true)
    #endif
  }
}
