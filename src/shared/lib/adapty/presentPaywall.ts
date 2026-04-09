import { adapty } from 'react-native-adapty';
import { createPaywallView } from 'react-native-adapty/dist/ui';

import { ADAPTY_PLACEMENT, ADAPTY_SDK_KEY, USE_MOCK_PREMIUM } from '../../config/adaptyConstants';

export async function presentAdaptyPaywall(): Promise<'shown' | 'skipped' | 'error'> {
  if (USE_MOCK_PREMIUM || !ADAPTY_SDK_KEY) {
    return 'skipped';
  }
  try {
    const paywall = await adapty.getPaywall(ADAPTY_PLACEMENT);
    const view = await createPaywallView(paywall);
    await view.present();
    return 'shown';
  } catch {
    return 'error';
  }
}
