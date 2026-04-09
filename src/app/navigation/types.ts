import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type RootStackParamList = {
  Onboarding: undefined;
  MainTabs: undefined;
  AddManual: undefined;
  Paywall: { from?: string } | undefined;
};

export type MainTabParamList = {
  Accounts: undefined;
  Scanner: undefined;
  Settings: undefined;
};

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;
