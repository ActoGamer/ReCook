import { Leaf } from 'lucide-react-native';
import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { fonts } from '@/theme';
import type { Difficulty } from '@/types/recipe';

interface Props {
  value: Difficulty;
  /** Light variant for the glass card, dark for the cream form. */
  variant?: 'light' | 'dark';
  showLabel?: boolean;
  /** Makes the leaves tappable (used in the create form). */
  onChange?: (value: Difficulty) => void;
  size?: number;
  /** Leaves grow in one by one on mount. */
  animateIn?: boolean;
}

const LEVELS: Difficulty[] = [1, 2, 3, 4, 5];

export function DifficultyMeter({
  value,
  variant = 'light',
  showLabel = true,
  onChange,
  size = 18,
  animateIn = false,
}: Props) {
  const on = variant === 'light' ? '#FFFFFF' : '#1E1E1E';
  const off = variant === 'light' ? 'rgba(255,255,255,0.35)' : 'rgba(30,30,30,0.22)';

  return (
    <View style={styles.row} accessibilityLabel={`Difficulty ${value} of 5`}>
      {showLabel && <Text style={[styles.label, { color: on }]}>Difficulty:</Text>}
      <View style={styles.leaves}>
        {LEVELS.map((lvl) => {
          const leaf = (
            <AnimatedLeaf
              active={lvl <= value}
              // When the value changes, leaves ripple outward from the first.
              order={lvl}
              color={lvl <= value ? on : off}
              size={size}
              animateIn={animateIn}
            />
          );
          return onChange ? (
            <Pressable key={lvl} onPress={() => onChange(lvl)} hitSlop={6} accessibilityLabel={`Set difficulty ${lvl}`}>
              {leaf}
            </Pressable>
          ) : (
            <View key={lvl}>{leaf}</View>
          );
        })}
      </View>
    </View>
  );
}

function AnimatedLeaf({
  active,
  order,
  color,
  size,
  animateIn,
}: {
  active: boolean;
  order: number;
  color: string;
  size: number;
  animateIn: boolean;
}) {
  const scale = useSharedValue(animateIn ? 0 : 1);
  const rotate = useSharedValue(animateIn ? -40 : 0);
  const mounted = useRef(false);

  useEffect(() => {
    if (!animateIn) return;
    const d = 350 + order * 70;
    scale.value = withDelay(d, withSpring(1, { damping: 9, stiffness: 260 }));
    rotate.value = withDelay(d, withSpring(0, { damping: 10 }));
  }, [animateIn, order, scale, rotate]);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    const d = order * 35;
    scale.value = withDelay(
      d,
      withSequence(withTiming(active ? 1.35 : 0.8, { duration: 110 }), withSpring(1, { damping: 8, stiffness: 300 })),
    );
    if (active) {
      rotate.value = withDelay(d, withSequence(withTiming(-18, { duration: 110 }), withSpring(0, { damping: 6 })));
    }
  }, [active, order, scale, rotate]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { rotate: `${rotate.value}deg` }],
  }));

  return (
    <Animated.View style={style}>
      <Leaf size={size} color={color} fill={color} strokeWidth={1.2} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  label: { fontSize: 16, fontFamily: fonts.medium, fontWeight: '500' },
  leaves: { flexDirection: 'row', gap: 7 },
});
