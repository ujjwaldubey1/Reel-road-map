import '../global.css';

import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ShareIngestProvider, useShareIngestContext } from '@/providers/ShareIngestProvider';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

function RootNavigation() {
  const { isReady } = useShareIngestContext();

  useEffect(() => {
    if (isReady) {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [isReady]);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#09090b' },
        animation: 'fade',
      }}
    />
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ShareIngestProvider>
          <RootNavigation />
        </ShareIngestProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
