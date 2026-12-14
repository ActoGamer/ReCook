import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutRectangle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { colors, fonts } from '@/theme';
import type { FeedTab } from '@/types/recipe';

export const FEED_TABS: FeedTab[] = ['breakfast', 'lunch', 'dinner', 'news'];

interface Props {
  active: FeedTab;
  /** When a search/category filter is on, no tab is highlighted. */
  dimmed?: boolean;
  onChange: (tab: FeedTab) => void;
}

const SPRING = { damping: 18, stiffness: 220, mass: 0.8 };

/** Minimal tabs with a single underline that slides and stretches between labels. */
export function FeedTabs({ active, dimmed, onChange }: Props) {
  const [layouts, setLayouts] = useState<Partial<Record<FeedTab, LayoutRectangle>>>({});
  const x = useSharedValue(0);
  const w = useSharedValue(0);
  const opacity = useSharedValue(0);

  const target = layouts[active];
  useEffect(() => {
    if (!target) return;
    const first = w.value === 0;
    x.value = first ? target.x - 3 : withSpring(target.x - 3, SPRING);
    w.value = first ? target.width + 6 : withSpring(target.width + 6, SPRING);
  }, [target, x, w]);

  useEffect(() => {
    opacity.value = withTiming(dimmed || !target ? 0 : 1, { duration: 220 });
  }, [dimmed, target, opacity]);

  const indicator = useAnimatedStyle(() => ({
    opacity: opacity.value,
    width: w.value,
    transform: [{ translateX: x.value }],
  }));

  return (
    <View style={styles.row} accessibilityRole="tablist">
      {FEED_TABS.map((tab) => {
        const selected = !dimmed && tab === active;
        return (
          <Pressable
            key={tab}
            onPress={() => onChange(tab)}
            onLayout={(e) => {
              const l = e.nativeEvent.layout;
              setLayouts((prev) => ({ ...prev, [tab]: l }));
            }}
            hitSlop={8}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
          >
            <Text style={[styles.label, selected && styles.labelActive]}>{tab}</Text>
          </Pressable>
        );
      })}
      <Animated.View pointerEvents="none" style={[styles.underline, indicator]} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    paddingBottom: 5,
  },
  label: {
    fontSize: 18,
    letterSpacing: 0.3,
    color: colors.textMuted,
    fontFamily: fonts.regular,
  },
  labelActive: {
    color: colors.text,
    fontFamily: fonts.medium,
    fontWeight: '500',
  },
  underline: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.text,
  },
});
