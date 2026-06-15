import { useCallback, useEffect, useRef, useState } from 'react';

import { ShareIntentBridge } from '@/lib/share/ShareIntentBridge';
import type { SharePayload } from '@/types/share-intent';

interface UseShareIntentResult {
  pendingShare: SharePayload | null;
  isReady: boolean;
  consumeShare: (shareId: string) => Promise<void>;
  setPendingShare: (share: SharePayload | null) => void;
}

export function useShareIntent(): UseShareIntentResult {
  const [pendingShare, setPendingShare] = useState<SharePayload | null>(null);
  const [isReady, setIsReady] = useState(false);
  const handledIds = useRef<Set<string>>(new Set());

  const handleIncoming = useCallback((payload: SharePayload) => {
    if (handledIds.current.has(payload.shareId)) {
      return;
    }

    handledIds.current.add(payload.shareId);
    setPendingShare(payload);
  }, []);

  const consumeShare = useCallback(async (shareId: string) => {
    await ShareIntentBridge.markShareConsumed(shareId);
    setPendingShare((current) => (current?.shareId === shareId ? null : current));
  }, []);

  useEffect(() => {
    let mounted = true;

    async function bootstrap() {
      try {
        const pending = await ShareIntentBridge.getPendingShares();
        if (!mounted) {
          return;
        }

        const latest = pending.at(-1) ?? null;
        if (latest) {
          handleIncoming(latest);
        }
      } finally {
        if (mounted) {
          setIsReady(true);
        }
      }
    }

    void bootstrap();

    const subscription = ShareIntentBridge.addShareReceivedListener((payload) => {
      handleIncoming(payload);
    });

    return () => {
      mounted = false;
      subscription.remove();
    };
  }, [handleIncoming]);

  return {
    pendingShare,
    isReady,
    consumeShare,
    setPendingShare,
  };
}
