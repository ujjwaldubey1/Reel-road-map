package expo.modules.shareintent

object ReelUrlParser {
  private val pattern =
    Regex("""https?://(?:www\.)?instagram\.com/(?:reel|reels)/([A-Za-z0-9_-]{5,})(?:/[^\s]*)?""", RegexOption.IGNORE_CASE)

  fun parse(rawText: String): String? {
    val trimmed = rawText.trim()
    if (trimmed.isEmpty()) {
      return null
    }

    val match = pattern.find(trimmed) ?: return null
    val shortcode = match.groupValues.getOrNull(1) ?: return null
    return "https://www.instagram.com/reel/$shortcode/"
  }
}
