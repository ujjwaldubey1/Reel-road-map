# ReelRoadmap

Production-grade React Native app for capturing Instagram Reel shares via native Android SEND intents and an iOS Share Extension.

## Stack

- Expo SDK 56 + custom dev client
- Expo Router
- NativeWind v4
- `@gorhom/bottom-sheet` + Reanimated
- Local Expo Module: `modules/share-intent`

## Setup

```bash
npm install --legacy-peer-deps
cp .env.example .env
npx expo prebuild --clean
```

## Run

```bash
# Android (requires Android SDK)
npx expo run:android

# iOS (macOS only)
npx expo run:ios
```

## Share pipeline

1. **Android** — `ACTION_SEND` + `text/plain` intent filter on `MainActivity` (`singleTask`)
2. **Native capture** — Kotlin listener persists payload to encrypted storage, clears intent, enqueues WorkManager ingest
3. **iOS** — Share Extension writes to App Group `group.com.reelroadmap.share`
4. **JS** — `useShareIntent` drains pending shares on cold start and listens for warm events
5. **UI** — Dashboard always loads; bottom sheet overlays ingest progress

## API

Set `EXPO_PUBLIC_API_BASE_URL` in `.env`. Placeholder endpoint:

```
POST {BASE_URL}/ingest/reel
X-Idempotency-Key: {shareId}
```

## Manual test matrix

1. Share Instagram Reel with caption noise → parsed URL in bottom sheet
2. Share plain text → graceful error
3. Kill app → share → cold start shows bottom sheet on dashboard
4. Sequential shares → single activity, distinct `shareId`s
5. Airplane mode → native queue persists; retry when online
