import { useCallback, useEffect, useState } from 'react';

import { ingestReel } from '@/lib/api/ingest';
import type { SharePayload, ShareIngestStatus } from '@/types/share-intent';
import type { IngestResponse } from '@/types/ingest';

interface UseShareIngestResult {
  status: ShareIngestStatus;
  errorMessage: string | null;
  response: IngestResponse | null;
  retry: () => void;
}

export function useShareIngest(
  payload: SharePayload | null,
): UseShareIngestResult {
  const [status, setStatus] = useState<ShareIngestStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [response, setResponse] = useState<IngestResponse | null>(null);
  const [attempt, setAttempt] = useState(0);

  const runIngest = useCallback(async (share: SharePayload) => {
    setStatus('parsing');
    setErrorMessage(null);
    setResponse(null);

    if (!share.reelUrl) {
      setStatus('error');
      setErrorMessage("Couldn't find a valid Instagram Reel URL in this share.");
      return;
    }

    if (share.nativeIngested) {
      setStatus('success');
      setResponse({ success: true });
      return;
    }

    setStatus('ingesting');

    try {
      const result = await ingestReel(share);
      setResponse(result);

      if (result.success) {
        setStatus('success');
        return;
      }

      setStatus('error');
      setErrorMessage(result.error ?? 'Failed to ingest reel.');
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof Error ? error.message : 'Unexpected ingest failure.',
      );
    }
  }, []);

  useEffect(() => {
    if (!payload) {
      setStatus('idle');
      setErrorMessage(null);
      setResponse(null);
      return;
    }

    void runIngest(payload);
  }, [payload, attempt, runIngest]);

  const retry = useCallback(() => {
    setAttempt((value) => value + 1);
  }, []);

  return {
    status,
    errorMessage,
    response,
    retry,
  };
}
