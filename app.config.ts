import type { ExpoConfig } from 'expo/config';

const ADAPTY_IOS_API_KEY = process.env.ADAPTY_IOS_API_KEY ?? '';

const config: ExpoConfig = {
  name: 'Authenticator',
  slug: 'authenticator-adapty',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  newArchEnabled: true,
  scheme: 'authenticator-adapty',
  splash: {
    image: './assets/splash-icon.png',
    resizeMode: 'contain',
    backgroundColor: '#0B1220',
  },
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.authenticator.adapty',
    infoPlist: {
      NSCameraUsageDescription:
        'Камера нужна для сканирования QR-кодов с секретами двухфакторной аутентификации.',
      /** Обязательно для Face ID; дублирует плагин expo-local-authentication в итоговом Info.plist */
      NSFaceIDUsageDescription:
        'Face ID защищает доступ к одноразовым кодам в приложении.',
    },
    privacyManifests: {
      NSPrivacyAccessedAPITypes: [
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryUserDefaults',
          NSPrivacyAccessedAPITypeReasons: ['CA92.1'],
        },
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryFileTimestamp',
          NSPrivacyAccessedAPITypeReasons: ['C617.1'],
        },
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategorySystemBootTime',
          NSPrivacyAccessedAPITypeReasons: ['35F9.1'],
        },
      ],
    },
  },
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#0B1220',
    },
    edgeToEdgeEnabled: true,
    package: 'com.authenticator.adapty',
    permissions: ['CAMERA', 'USE_BIOMETRIC', 'USE_FINGERPRINT'],
  },
  web: {
    favicon: './assets/favicon.png',
  },
  plugins: [
    'expo-secure-store',
    'expo-localization',
    [
      'expo-camera',
      {
        cameraPermission:
          'Разрешите доступ к камере для сканирования QR с настройками 2FA.',
        microphonePermission: false,
        recordAudioAndroid: false,
      },
    ],
    [
      'expo-local-authentication',
      {
        faceIDPermission:
          'Face ID защищает доступ к одноразовым кодам в приложении.',
      },
    ],
    'react-native-adapty',
  ],
  extra: {
    eas: {
      projectId: process.env.EAS_PROJECT_ID ?? '00000000-0000-0000-0000-000000000000',
    },
    adaptyIosApiKey: ADAPTY_IOS_API_KEY,
  },
};

export default config;
