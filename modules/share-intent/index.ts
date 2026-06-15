import {
  NativeModule,
  requireNativeModule,
  type EventSubscription,
} from 'expo-modules-core';

import type { SharePayload } from './src/ShareIntent.types';

export type { SharePayload, ShareSource, ShareIngestStatus } from './src/ShareIntent.types';

declare class ShareIntentModule extends NativeModule {
  getPendingShares(): Promise<SharePayload[]>;
  markShareConsumed(shareId: string): Promise<void>;
  addListener(
    eventName: 'onShareReceived',
    listener: (payload: SharePayload) => void,
  ): EventSubscription;
}

const ShareIntentNative = requireNativeModule<ShareIntentModule>('ShareIntent');

export async function getPendingShares(): Promise<SharePayload[]> {
  return ShareIntentNative.getPendingShares();
}

export async function markShareConsumed(shareId: string): Promise<void> {
  return ShareIntentNative.markShareConsumed(shareId);
}

export function addShareReceivedListener(
  listener: (payload: SharePayload) => void,
): EventSubscription {
  return ShareIntentNative.addListener('onShareReceived', listener);
}
