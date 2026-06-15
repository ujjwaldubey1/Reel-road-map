import Foundation

enum ReelUrlParser {
  private static let pattern =
    #"https?://(?:www\.)?instagram\.com/(?:reel|reels)/([A-Za-z0-9_-]{5,})(?:/[^\s]*)?"#

  static func parse(rawText: String) -> String? {
    let trimmed = rawText.trimmingCharacters(in: .whitespacesAndNewlines)
    guard !trimmed.isEmpty else {
      return nil
    }

    guard let regex = try? NSRegularExpression(pattern: pattern, options: [.caseInsensitive]) else {
      return nil
    }

    let range = NSRange(trimmed.startIndex..<trimmed.endIndex, in: trimmed)
    guard let match = regex.firstMatch(in: trimmed, options: [], range: range),
          match.numberOfRanges > 1,
          let shortcodeRange = Range(match.range(at: 1), in: trimmed) else {
      return nil
    }

    let shortcode = String(trimmed[shortcodeRange])
    return "https://www.instagram.com/reel/\(shortcode)/"
  }
}
