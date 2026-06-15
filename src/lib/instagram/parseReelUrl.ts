const REEL_URL_PATTERN =
  /https?:\/\/(?:www\.)?instagram\.com\/(?:reel|reels)\/([A-Za-z0-9_-]{5,})(?:\/[^\s]*)?/gi;

export function parseReelUrl(rawText: string): string | null {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return null;
  }

  const match = REEL_URL_PATTERN.exec(trimmed);
  REEL_URL_PATTERN.lastIndex = 0;

  if (!match?.[1]) {
    return null;
  }

  return `https://www.instagram.com/reel/${match[1]}/`;
}

export function isValidReelUrl(url: string): boolean {
  return parseReelUrl(url) !== null;
}
