import { create } from 'zustand';

import { subscriptionService } from '../../shared/lib/adapty/subscriptionService';

type PremiumState = {
  isPremium: boolean;
  loading: boolean;
  lastError: string | null;
  refresh: () => Promise<void>;
};

export const usePremiumStore = create<PremiumState>((set, get) => ({
  isPremium: false,
  loading: true,
  lastError: null,
  refresh: async () => {
    set({ loading: true, lastError: null });
    try {
      const isPremium = await subscriptionService.refreshPremium();
      set({ isPremium, loading: false });
    } catch {
      set({
        isPremium: get().isPremium,
        loading: false,
        lastError: 'Не удалось проверить подписку',
      });
    }
  },
}));
