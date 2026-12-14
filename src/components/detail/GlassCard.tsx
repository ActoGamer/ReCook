import { BlurView } from 'expo-blur';
import type { ComponentRef, ReactNode, RefObject } from 'react';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';

import { colors, radius } from '@/theme';

interface Props {
  children: ReactNode;
  style?: ViewStyle;
  /**
   * Android only: ref to the <BlurTargetView> wrapping the background image.
   * Without it Android falls back to a translucent dark panel.
   */
  blurTarget?: RefObject<ComponentRef<typeof View> | null>;
}

/** Dark frosted-glass panel (expo-blur, tint="dark", intensity 50). */
export function GlassCard({ children, style, blurTarget }: Props) {
  return (
    <View style={[styles.wrap, style]}>
      <BlurView
        tint="dark"
        intensity={50}
        style={StyleSheet.absoluteFill}
        {...(Platform.OS === 'android' && blurTarget
          ? { blurTarget, blurMethod: 'dimezisBlurViewSdk31Plus' as const }
          : null)}
      />
      {/* Warm tint + hairline edge to match the reference's smoky glass. */}
      <View style={[StyleSheet.absoluteFill, styles.tint]} />
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: radius.xl,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  tint: {
    backgroundColor: colors.glassFallback,
  },
  content: {
    padding: 22,
  },
});
