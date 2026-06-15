import type { ExpoConfig } from 'expo/config';

const APP_GROUP = 'group.com.reelroadmap.share';

const config: ExpoConfig = {
  name: 'ReelRoadmap',
  slug: 'reelroadmap',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  scheme: 'reelroadmap',
  userInterfaceStyle: 'dark',
  ios: {
    supportsTablet: false,
    bundleIdentifier: 'com.reelroadmap.app',
    entitlements: {
      'com.apple.security.application-groups': [APP_GROUP],
    },
  },
  android: {
    package: 'com.reelroadmap.app',
    adaptiveIcon: {
      backgroundColor: '#09090b',
      foregroundImage: './assets/adaptive-icon.png',
    },
  },
  plugins: [
    'expo-router',
    [
      'expo-splash-screen',
      {
        image: './assets/splash-icon.png',
        resizeMode: 'contain',
        backgroundColor: '#09090b',
      },
    ],
    './plugins/withAndroidShareIntent.js',
    './plugins/withAndroidShareIntentGradle.js',
    './plugins/withIosShareExtension.js',
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    shareIntent: {
      appGroup: APP_GROUP,
    },
    eas: {
      build: {
        experimental: {
          ios: {
            appExtensions: [
              {
                targetName: 'ShareExtension',
                bundleIdentifier: 'com.reelroadmap.app.ShareExtension',
                entitlements: {
                  'com.apple.security.application-groups': [APP_GROUP],
                },
              },
            ],
          },
        },
      },
    },
  },
};

export default config;
