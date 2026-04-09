import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

type Props = {
  compact?: boolean;
};

/** Высококонтрастный бейдж для пометки Premium-функций */
export function PremiumBadge({ compact }: Props) {
  return (
    <View style={[styles.wrap, compact && styles.wrapCompact]}>
      <Text style={[styles.txt, compact && styles.txtCompact]} allowFontScaling={false}>
        PREMIUM
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 10,
    paddingVertical: Platform.OS === 'ios' ? 5 : 4,
    borderRadius: 8,
    backgroundColor: '#F59E0B',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#B45309',
  },
  wrapCompact: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  txt: {
    color: '#1C1917',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  txtCompact: {
    fontSize: 10,
    letterSpacing: 0.4,
  },
});
