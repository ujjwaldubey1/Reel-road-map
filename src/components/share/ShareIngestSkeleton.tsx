import { Text, View } from 'react-native';
import Animated, { FadeInDown, Layout } from 'react-native-reanimated';

import { Skeleton } from '@/components/ui/Skeleton';

export function ShareIngestSkeleton() {
  return (
    <Animated.View
      layout={Layout.springify()}
      entering={FadeInDown.duration(300)}
      className="gap-4"
    >
      <Skeleton height={20} width="45%" />
      <View className="gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
        <Skeleton height={140} />
        <Skeleton height={14} width="80%" />
        <Skeleton height={14} width="60%" />
      </View>
      <Skeleton height={12} width="35%" />
    </Animated.View>
  );
}

export function ShareIngestStatusText({ status }: { status: string }) {
  return (
    <Animated.Text
      entering={FadeInDown.duration(250)}
      className="text-sm text-zinc-400"
    >
      {status}
    </Animated.Text>
  );
}
