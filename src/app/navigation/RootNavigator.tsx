import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, View } from 'react-native';

import { useAppTheme } from '../providers/ThemeProvider';
import { useSettingsStore } from '../stores/settingsStore';
import type { MainTabParamList, RootStackParamList } from './types';
import { AccountsPage } from '../../pages/accounts/AccountsPage';
import { AddManualPage } from '../../pages/add-manual/AddManualPage';
import { OnboardingPage } from '../../pages/onboarding/OnboardingPage';
import { PaywallPage } from '../../pages/paywall/PaywallPage';
import { ScannerTabPage } from '../../pages/scanner/ScannerTabPage';
import { SettingsPage } from '../../pages/settings/SettingsPage';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function MainTabs() {
  const { t } = useTranslation();
  const { colors } = useAppTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="Accounts"
        component={AccountsPage}
        options={{
          title: t('tabs_accounts'),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="key-outline" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Scanner"
        component={ScannerTabPage}
        options={{
          title: t('scanner_title'),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="qr-code-outline" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsPage}
        options={{
          title: t('tabs_settings'),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings-outline" color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const onboardingDone = useSettingsStore((s) => s.onboardingCompleted);
  const { colors } = useAppTheme();
  const [hydrated, setHydrated] = React.useState(() => useSettingsStore.persist.hasHydrated());

  React.useEffect(() => {
    if (hydrated) return;
    const unsub = useSettingsStore.persist.onFinishHydration(() => setHydrated(true));
    return unsub;
  }, [hydrated]);

  if (!hydrated) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <Stack.Navigator
      initialRouteName={onboardingDone ? 'MainTabs' : 'Onboarding'}
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      <Stack.Screen name="Onboarding" component={OnboardingPage} />
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen
        name="AddManual"
        component={AddManualPage}
        options={{ presentation: 'modal' }}
      />
      <Stack.Screen name="Paywall" component={PaywallPage} options={{ presentation: 'modal' }} />
    </Stack.Navigator>
  );
}
