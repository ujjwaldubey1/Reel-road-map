export interface IngestRequest {
  reelUrl: string | null;
  shareId: string;
  source: string;
}

export interface IngestResponse {
  success: boolean;
  reelId?: string;
  error?: string;
}

export interface IngestError {
  message: string;
  retryable: boolean;
}
