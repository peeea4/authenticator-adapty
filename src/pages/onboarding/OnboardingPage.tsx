import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppTheme } from '../../app/providers/ThemeProvider';
import type { RootStackParamList } from '../../app/navigation/types';
import { useSettingsStore } from '../../app/stores/settingsStore';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

const { width } = Dimensions.get('window');

export function OnboardingPage({ navigation }: Props) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const complete = useSettingsStore((s) => s.completeOnboarding);
  const listRef = useRef<FlatList>(null);
  const [page, setPage] = useState(0);

  const slides = [
    { key: '1', title: t('onboarding_1_title'), body: t('onboarding_1_body') },
    { key: '2', title: t('onboarding_2_title'), body: t('onboarding_2_body') },
    { key: '3', title: t('onboarding_3_title'), body: t('onboarding_3_body') },
  ];

  const finish = () => {
    complete();
    navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
  };

  const next = () => {
    if (page < slides.length - 1) {
      listRef.current?.scrollToIndex({ index: page + 1, animated: true });
    } else {
      finish();
    }
  };

  const skip = () => finish();

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.bg }]} edges={['top', 'left', 'right', 'bottom']}>
      <Pressable onPress={skip} style={styles.skipWrap}>
        <Text style={[styles.skip, { color: colors.textSecondary }]}>{t('onboarding_skip')}</Text>
      </Pressable>
      <FlatList
        ref={listRef}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.key}
        getItemLayout={(_, index) => ({
          length: width,
          offset: width * index,
          index,
        })}
        onMomentumScrollEnd={(e) => {
          const x = e.nativeEvent.contentOffset.x;
          setPage(Math.round(x / width));
        }}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <Text style={[styles.title, { color: colors.text }]}>{item.title}</Text>
            <Text style={[styles.body, { color: colors.textSecondary }]}>{item.body}</Text>
          </View>
        )}
      />
      <View style={styles.dots}>
        {slides.map((_, i) => (
          <View
            key={String(i)}
            style={[
              styles.dot,
              { backgroundColor: i === page ? colors.primary : colors.border },
            ]}
          />
        ))}
      </View>
      <Pressable
        onPress={next}
        style={({ pressed }) => [
          styles.cta,
          { backgroundColor: colors.primary, opacity: pressed ? 0.9 : 1 },
        ]}
      >
        <Text style={styles.ctaTxt}>
          {page === slides.length - 1 ? t('onboarding_start') : t('onboarding_next')}
        </Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  skipWrap: { position: 'absolute', top: 12, right: 20, zIndex: 2 },
  skip: { fontSize: 16 },
  slide: { flex: 1, paddingHorizontal: 28, justifyContent: 'center' },
  title: { fontSize: 26, fontWeight: '700', lineHeight: 32 },
  body: { fontSize: 17, lineHeight: 26, marginTop: 16 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 20 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  cta: {
    marginHorizontal: 24,
    marginBottom: 40,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  ctaTxt: { color: '#fff', fontSize: 17, fontWeight: '600' },
});
