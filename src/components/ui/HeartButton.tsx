import { Heart } from 'lucide-react-native';
import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

interface Props {
  active: boolean;
  onPress: () => void;
  color: string;
  size?: number;
  strokeWidth?: number;
  accessibilityLabel: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Heart that "pops" when liked: squash → overshoot → settle, plus an
 * expanding ring that fades out. Unliking just gives a small shrink.
 */
export function HeartButton({ active, onPress, color, size = 26, strokeWidth = 1.6, accessibilityLabel, style }: Props) {
  const scale = useSharedValue(1);
  const ring = useSharedValue(0);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (active) {
      scale.value = withSequence(
        withTiming(0.7, { duration: 90 }),
        withSpring(1.25, { damping: 6, stiffness: 400 }),
        withSpring(1, { damping: 12, stiffness: 300 }),
      );
      ring.value = 0;
      ring.value = withTiming(1, { duration: 450 });
    } else {
      scale.value = withSequence(withTiming(0.82, { duration: 90 }), withSpring(1, { damping: 14 }));
    }
  }, [active, scale, ring]);

  const iconStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const ringStyle = useAnimatedStyle(() => ({
    opacity: ring.value > 0 && ring.value < 1 ? 1 - ring.value : 0,
    transform: [{ scale: 0.6 + ring.value * 1.1 }],
  }));

  return (
    <Pressable
      onPress={onPress}
      hitSlop={10}
      style={style}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={accessibilityLabel}
    >
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.ring,
            { width: size * 1.5, height: size * 1.5, borderRadius: size, borderColor: color },
            ringStyle,
          ]}
        />
        <Animated.View style={iconStyle}>
          <Heart size={size} color={color} fill={active ? color : 'transparent'} strokeWidth={strokeWidth} />
        </Animated.View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ring: { position: 'absolute', borderWidth: 2 },
});
