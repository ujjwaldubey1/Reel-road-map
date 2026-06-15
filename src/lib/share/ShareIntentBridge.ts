import {
  addShareReceivedListener,
  getPendingShares,
  markShareConsumed,
  type SharePayload,
} from 'share-intent';

import { parseReelUrl } from '@/lib/instagram/parseReelUrl';
import type { ShareSource } from '@/types/share-intent';

function normalizePayload(raw: SharePayload): SharePayload {
  const source: ShareSource =
    raw.source === 'ios_extension' ? 'ios_extension' : 'android_intent';

  const reelUrl = raw.reelUrl ?? parseReelUrl(raw.rawText);

  return {
    shareId: raw.shareId,
    rawText: raw.rawText,
    reelUrl,
    receivedAt: raw.receivedAt,
    source,
    nativeIngested: Boolean(raw.nativeIngested),
  };
}

export const ShareIntentBridge = {
  async getPendingShares(): Promise<SharePayload[]> {
    const pending = await getPendingShares();
    return pending.map(normalizePayload);
  },

  async markShareConsumed(shareId: string): Promise<void> {
    await markShareConsumed(shareId);
  },

  addShareReceivedListener(listener: (payload: SharePayload) => void) {
    return addShareReceivedListener((event) => {
      listener(normalizePayload(event));
    });
  },
};
