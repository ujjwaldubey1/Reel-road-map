import UIKit
import UniformTypeIdentifiers

class ShareViewController: UIViewController {
  override func viewDidLoad() {
    super.viewDidLoad()
    view.backgroundColor = .clear
    processShare()
  }

  private func processShare() {
    guard let extensionItem = extensionContext?.inputItems.first as? NSExtensionItem else {
      finish()
      return
    }

    extractText(from: extensionItem) { [weak self] rawText in
      guard let self else { return }

      if let rawText, !rawText.isEmpty {
        let payload = ShareIntentStorage.shared.enqueue(rawText: rawText)
        _ = payload
      }

      self.finish()
    }
  }

  private func extractText(from item: NSExtensionItem, completion: @escaping (String?) -> Void) {
    var collected: [String] = []
    let group = DispatchGroup()

    if let text = item.attributedContentText?.string, !text.isEmpty {
      collected.append(text)
    }

    guard let attachments = item.attachments else {
      completion(collected.joined(separator: "\n"))
      return
    }

    for provider in attachments {
      if provider.hasItemConformingToTypeIdentifier(UTType.plainText.identifier) {
        group.enter()
        provider.loadItem(forTypeIdentifier: UTType.plainText.identifier, options: nil) { item, _ in
          defer { group.leave() }
          if let text = item as? String {
            collected.append(text)
          }
        }
      } else if provider.hasItemConformingToTypeIdentifier(UTType.url.identifier) {
        group.enter()
        provider.loadItem(forTypeIdentifier: UTType.url.identifier, options: nil) { item, _ in
          defer { group.leave() }
          if let url = item as? URL {
            collected.append(url.absoluteString)
          }
        }
      }
    }

    group.notify(queue: .main) {
      let value = collected.joined(separator: "\n").trimmingCharacters(in: .whitespacesAndNewlines)
      completion(value.isEmpty ? nil : value)
    }
  }

  private func finish() {
    extensionContext?.completeRequest(returningItems: nil)
  }
}
