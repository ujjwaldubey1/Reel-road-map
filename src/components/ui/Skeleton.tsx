import { View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

interface SkeletonProps {
  className?: string;
  height?: number;
  width?: number | `${number}%`;
}

export function Skeleton({ className = '', height = 16, width = '100%' }: SkeletonProps) {
  return (
    <Animated.View entering={FadeIn.duration(250)}>
      <View
        className={`rounded-lg bg-zinc-800/80 ${className}`}
        style={{ height, width }}
      />
    </Animated.View>
  );
}
