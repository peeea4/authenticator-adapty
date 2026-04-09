export const ADAPTY_PLACEMENT =
  process.env.EXPO_PUBLIC_ADAPTY_PLACEMENT ?? 'main';

export const ADAPTY_ACCESS_LEVEL =
  process.env.EXPO_PUBLIC_ADAPTY_ACCESS_LEVEL ?? 'premium';

export const ADAPTY_SDK_KEY = process.env.EXPO_PUBLIC_ADAPTY_SDK_KEY ?? '';

/**
 * Все premium-фичи без Adapty / стора.
 * - В dev (__DEV__) включено по умолчанию для проверки UI.
 * - Отключить в dev: EXPO_PUBLIC_DISABLE_DEV_PREMIUM=true
 * - Включить вне dev: EXPO_PUBLIC_USE_MOCK_PREMIUM=true
 */
const devPremiumUnlocked =
  typeof __DEV__ !== 'undefined' &&
  __DEV__ &&
  process.env.EXPO_PUBLIC_DISABLE_DEV_PREMIUM !== 'true';

export const USE_MOCK_PREMIUM =
  devPremiumUnlocked || process.env.EXPO_PUBLIC_USE_MOCK_PREMIUM === 'true';
