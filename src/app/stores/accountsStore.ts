import { create } from 'zustand';

import { accountRepository } from '../../entities/account/api/accountRepository';
import type { AccountMeta } from '../../entities/account/model/types';

type AccountsState = {
  accounts: AccountMeta[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

export const useAccountsStore = create<AccountsState>((set) => ({
  accounts: [],
  loading: true,
  error: null,
  refresh: async () => {
    set({ loading: true, error: null });
    try {
      const accounts = await accountRepository.listMeta();
      set({ accounts, loading: false });
    } catch {
      set({ error: 'Не удалось загрузить аккаунты', loading: false });
    }
  },
}));
