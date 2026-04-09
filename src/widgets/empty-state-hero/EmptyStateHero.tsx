import LottieView from 'lottie-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useAppTheme } from '../../app/providers/ThemeProvider';

export function EmptyStateHero() {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.wrap, { backgroundColor: colors.primaryMuted }]}>
      <LottieView
        source={require('../../../assets/lottie/2fa-animated.json')}
        autoPlay
        loop
        speed={0.95}
        style={styles.lottie}
        resizeMode="contain"
        renderMode="SOFTWARE"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: 220,
    height: 220,
    borderRadius: 110,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  lottie: {
    width: 200,
    height: 200,
  },
});
