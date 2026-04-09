import { adapty } from 'react-native-adapty';

import {
  ADAPTY_ACCESS_LEVEL,
  ADAPTY_SDK_KEY,
  USE_MOCK_PREMIUM,
} from '../../config/adaptyConstants';

let activated = false;
let lastProfileCheck = 0;
let cachedPremium: boolean | null = null;
const CACHE_TTL_MS = 60_000;

function profileIsPremium(profile: {
  accessLevels?: Record<string, { isActive: boolean }>;
}): boolean {
  const level = profile.accessLevels?.[ADAPTY_ACCESS_LEVEL];
  return Boolean(level?.isActive);
}

export const subscriptionService = {
  async activate(): Promise<void> {
    if (USE_MOCK_PREMIUM) {
      cachedPremium = true;
      activated = true;
      return;
    }
    if (!ADAPTY_SDK_KEY) {
      activated = false;
      cachedPremium = false;
      return;
    }
    try {
      await adapty.activate(ADAPTY_SDK_KEY);
      activated = true;
      const profile = await adapty.getProfile();
      cachedPremium = profileIsPremium(profile);
      lastProfileCheck = Date.now();
    } catch {
      activated = false;
      cachedPremium = null;
    }
  },

  isActivated(): boolean {
    return activated || USE_MOCK_PREMIUM;
  },

  async refreshPremium(): Promise<boolean> {
    if (USE_MOCK_PREMIUM) {
      cachedPremium = true;
      return true;
    }
    if (!activated) return false;
    try {
      const profile = await adapty.getProfile();
      cachedPremium = profileIsPremium(profile);
      lastProfileCheck = Date.now();
      return cachedPremium;
    } catch {
      if (cachedPremium !== null && Date.now() - lastProfileCheck < CACHE_TTL_MS * 24) {
        return cachedPremium;
      }
      return cachedPremium ?? false;
    }
  },

  getCachedPremium(): boolean {
    if (USE_MOCK_PREMIUM) return true;
    return cachedPremium ?? false;
  },

  async restore(): Promise<boolean> {
    if (USE_MOCK_PREMIUM) return true;
    if (!activated) return false;
    try {
      const profile = await adapty.restorePurchases();
      cachedPremium = profileIsPremium(profile);
      lastProfileCheck = Date.now();
      return cachedPremium;
    } catch {
      return cachedPremium ?? false;
    }
  },
};
