import type { SharePayload } from '@/types/share-intent';
import type { IngestResponse } from '@/types/ingest';

function getBaseUrl(): string {
  const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (!baseUrl) {
    throw new Error('EXPO_PUBLIC_API_BASE_URL is not configured');
  }
  return baseUrl.replace(/\/$/, '');
}

function parseIngestResponse(body: unknown): IngestResponse {
  if (typeof body !== 'object' || body === null) {
    return { success: false, error: 'Invalid response payload' };
  }

  const record = body as Record<string, unknown>;
  const success = record.success === true;
  const reelId = typeof record.reelId === 'string' ? record.reelId : undefined;
  const error = typeof record.error === 'string' ? record.error : undefined;

  return { success, reelId, error };
}

export async function ingestReel(payload: SharePayload): Promise<IngestResponse> {
  const baseUrl = getBaseUrl();

  const response = await fetch(`${baseUrl}/ingest/reel`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Idempotency-Key': payload.shareId,
    },
    body: JSON.stringify({
      reelUrl: payload.reelUrl,
      shareId: payload.shareId,
      source: payload.source,
    }),
  });

  const json: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const parsed = parseIngestResponse(json);
    return {
      success: false,
      error: parsed.error ?? `Request failed with status ${response.status}`,
    };
  }

  return parseIngestResponse(json);
}
