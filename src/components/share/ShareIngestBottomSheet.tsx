import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Pressable, Text, View } from 'react-native';
import BottomSheet, { BottomSheetBackdrop, BottomSheetView } from '@gorhom/bottom-sheet';
import type { BottomSheetBackdropProps } from '@gorhom/bottom-sheet';
import Animated, { FadeIn } from 'react-native-reanimated';

import { ShareIngestSkeleton, ShareIngestStatusText } from '@/components/share/ShareIngestSkeleton';
import { useShareIngest } from '@/hooks/useShareIngest';
import type { SharePayload } from '@/types/share-intent';

interface ShareIngestBottomSheetProps {
  payload: SharePayload | null;
  onDismiss: (shareId: string) => void;
}

export function ShareIngestBottomSheet({
  payload,
  onDismiss,
}: ShareIngestBottomSheetProps) {
  const sheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ['42%', '58%'], []);
  const { status, errorMessage, response, retry } = useShareIngest(payload);

  useEffect(() => {
    if (payload) {
      sheetRef.current?.expand();
      return;
    }

    sheetRef.current?.close();
  }, [payload]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} />
    ),
    [],
  );

  const handleDismiss = useCallback(() => {
    if (payload) {
      onDismiss(payload.shareId);
    }
  }, [onDismiss, payload]);

  return (
    <BottomSheet
      ref={sheetRef}
      index={-1}
      snapPoints={snapPoints}
      enablePanDownToClose
      onClose={handleDismiss}
      backdropComponent={renderBackdrop}
      backgroundStyle={{ backgroundColor: '#18181b' }}
      handleIndicatorStyle={{ backgroundColor: '#52525b' }}
    >
      <BottomSheetView className="flex-1 px-5 pb-8">
        <Text className="mb-4 text-xl font-semibold text-zinc-100">Saving Reel</Text>

        {(status === 'idle' || status === 'parsing' || status === 'ingesting') && (
          <View className="gap-3">
            <ShareIngestSkeleton />
            <ShareIngestStatusText
              status={status === 'ingesting' ? 'Sending to ReelRoadmap...' : 'Parsing shared link...'}
            />
          </View>
        )}

        {status === 'success' && payload && (
          <Animated.View entering={FadeIn.duration(300)} className="gap-4">
            <View className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
              <Text className="text-base font-medium text-emerald-400">Reel queued successfully</Text>
              <Text className="mt-2 text-sm text-zinc-300" numberOfLines={2}>
                {payload.reelUrl}
              </Text>
              {response?.reelId ? (
                <Text className="mt-2 text-xs text-zinc-500">ID: {response.reelId}</Text>
              ) : null}
            </View>
            <Pressable
              onPress={handleDismiss}
              className="items-center rounded-xl bg-emerald-500 py-3"
            >
              <Text className="font-semibold text-zinc-950">Done</Text>
            </Pressable>
          </Animated.View>
        )}

        {status === 'error' && (
          <Animated.View entering={FadeIn.duration(300)} className="gap-4">
            <View className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4">
              <Text className="text-base font-medium text-red-400">Unable to save reel</Text>
              <Text className="mt-2 text-sm text-zinc-300">
                {errorMessage ?? 'Something went wrong while ingesting this share.'}
              </Text>
            </View>
            <View className="flex-row gap-3">
              <Pressable
                onPress={retry}
                className="flex-1 items-center rounded-xl bg-zinc-800 py-3"
              >
                <Text className="font-semibold text-zinc-100">Retry</Text>
              </Pressable>
              <Pressable
                onPress={handleDismiss}
                className="flex-1 items-center rounded-xl bg-zinc-700 py-3"
              >
                <Text className="font-semibold text-zinc-100">Dismiss</Text>
              </Pressable>
            </View>
          </Animated.View>
        )}
      </BottomSheetView>
    </BottomSheet>
  );
}
