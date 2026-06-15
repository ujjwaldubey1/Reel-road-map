export type ShareSource = 'android_intent' | 'ios_extension';

export interface SharePayload {
  shareId: string;
  rawText: string;
  reelUrl: string | null;
  receivedAt: number;
  source: ShareSource;
  nativeIngested: boolean;
}

export type ShareIngestStatus =
  | 'idle'
  | 'parsing'
  | 'ingesting'
  | 'success'
  | 'error';

export interface ShareReceivedEvent {
  payload: SharePayload;
}
