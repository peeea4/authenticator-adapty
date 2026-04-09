declare namespace NodeJS {
  interface ProcessEnv {
    EXPO_PUBLIC_ADAPTY_SDK_KEY?: string;
    EXPO_PUBLIC_ADAPTY_PLACEMENT?: string;
    EXPO_PUBLIC_ADAPTY_ACCESS_LEVEL?: string;
    EXPO_PUBLIC_USE_MOCK_PREMIUM?: string;
    /** В dev отключает автоматический mock premium (проверка реального Adapty) */
    EXPO_PUBLIC_DISABLE_DEV_PREMIUM?: string;
    EXPO_PUBLIC_SENTRY_DSN?: string;
  }
}
