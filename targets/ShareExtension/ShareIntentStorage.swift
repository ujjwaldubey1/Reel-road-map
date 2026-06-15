import Foundation

struct SharePayloadData: Codable {
  let shareId: String
  let rawText: String
  let reelUrl: String?
  let receivedAt: Double
  let source: String
  var nativeIngested: Bool
  var consumed: Bool

  static func create(rawText: String, source: String = "ios_extension") -> SharePayloadData {
    return SharePayloadData(
      shareId: UUID().uuidString,
      rawText: rawText,
      reelUrl: ReelUrlParser.parse(rawText: rawText),
      receivedAt: Date().timeIntervalSince1970 * 1000,
      source: source,
      nativeIngested: false,
      consumed: false
    )
  }
}

final class ShareIntentStorage {
  static let shared = ShareIntentStorage()

  private let appGroup = "group.com.reelroadmap.share"
  private let queueKey = "pending_shares"

  private var defaults: UserDefaults? {
    UserDefaults(suiteName: appGroup)
  }

  @discardableResult
  func enqueue(rawText: String, source: String = "ios_extension") -> SharePayloadData {
    var items = readAll()
    let payload = SharePayloadData.create(rawText: rawText, source: source)

    let duplicate = items.contains { $0.rawText == payload.rawText && !$0.consumed }
    if !duplicate {
      items.append(payload)
      writeAll(items)
    }

    return payload
  }

  private func readAll() -> [SharePayloadData] {
    guard let data = defaults?.data(forKey: queueKey) else {
      return []
    }

    return (try? JSONDecoder().decode([SharePayloadData].self, from: data)) ?? []
  }

  private func writeAll(_ items: [SharePayloadData]) {
    guard let data = try? JSONEncoder().encode(items) else {
      return
    }
    defaults?.set(data, forKey: queueKey)
  }
}
