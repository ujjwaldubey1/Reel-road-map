import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';

import { ShareIngestBottomSheet } from '@/components/share/ShareIngestBottomSheet';
import { useShareIntent } from '@/hooks/useShareIntent';
import type { SharePayload } from '@/types/share-intent';

interface ShareIngestContextValue {
  pendingShare: SharePayload | null;
  isReady: boolean;
}

const ShareIngestContext = createContext<ShareIngestContextValue | null>(null);

export function ShareIngestProvider({ children }: { children: ReactNode }) {
  const { pendingShare, isReady, consumeShare } = useShareIntent();

  const handleDismiss = useCallback(
    async (shareId: string) => {
      await consumeShare(shareId);
    },
    [consumeShare],
  );

  const value = useMemo(
    () => ({
      pendingShare,
      isReady,
    }),
    [pendingShare, isReady],
  );

  return (
    <ShareIngestContext.Provider value={value}>
      {children}
      <ShareIngestBottomSheet payload={pendingShare} onDismiss={handleDismiss} />
    </ShareIngestContext.Provider>
  );
}

export function useShareIngestContext(): ShareIngestContextValue {
  const context = useContext(ShareIngestContext);
  if (!context) {
    throw new Error('useShareIngestContext must be used within ShareIngestProvider');
  }
  return context;
}
