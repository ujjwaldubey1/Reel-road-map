import { Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';

export function DashboardScreen() {
  return (
    <View className="flex-1 bg-surface px-5 pt-4">
      <Animated.View entering={FadeInUp.duration(400)} className="mt-8">
        <Text className="text-3xl font-bold tracking-tight text-zinc-100">ReelRoadmap</Text>
        <Text className="mt-2 text-base text-zinc-400">
          Capture Instagram Reels instantly from the share sheet.
        </Text>
      </Animated.View>

      <Animated.View
        entering={FadeInUp.delay(120).duration(450)}
        className="mt-10 rounded-3xl border border-zinc-800 bg-card p-6"
      >
        <Text className="text-lg font-semibold text-zinc-100">Your roadmap is empty</Text>
        <Text className="mt-3 leading-6 text-zinc-400">
          Open Instagram, tap Share on any Reel, and choose ReelRoadmap. Links are captured at the
          native layer and ingested in the background.
        </Text>
      </Animated.View>

      <Animated.View
        entering={FadeInUp.delay(220).duration(450)}
        className="mt-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3"
      >
        <Text className="text-sm font-medium text-emerald-400">Optimized share pipeline active</Text>
        <Text className="mt-1 text-xs text-zinc-500">
          Android SEND intents and iOS Share Extension enabled.
        </Text>
      </Animated.View>
    </View>
  );
}
