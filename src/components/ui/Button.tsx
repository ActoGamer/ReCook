import type { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, Text, type ViewStyle } from 'react-native';

import { colors, fonts, radius } from '@/theme';

import { PressableScale } from './PressableScale';

type Variant = 'dark' | 'light' | 'outline';

interface Props {
  label: string;
  onPress: () => void;
  variant?: Variant;
  icon?: ReactNode;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

export function Button({ label, onPress, variant = 'dark', icon, loading, disabled, style }: Props) {
  const v = VARIANTS[variant];
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading }}
      style={[styles.base, v.container, disabled && { opacity: 0.45 }, style]}
    >
      {loading ? <ActivityIndicator color={v.text.color} /> : icon}
      <Text style={[styles.label, v.text]} numberOfLines={1}>
        {label}
      </Text>
    </PressableScale>
  );
}

const VARIANTS = {
  dark: StyleSheet.create({
    container: { backgroundColor: colors.dark },
    text: { color: colors.white },
  }),
  light: StyleSheet.create({
    container: { backgroundColor: 'rgba(255,255,255,0.92)' },
    text: { color: colors.text },
  }),
  outline: StyleSheet.create({
    container: { borderWidth: 1.5, borderColor: colors.text, backgroundColor: 'transparent' },
    text: { color: colors.text },
  }),
} as const;

const styles = StyleSheet.create({
  base: {
    height: 48,
    borderRadius: radius.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  label: { fontSize: 17, fontFamily: fonts.medium, fontWeight: '500' },
});
