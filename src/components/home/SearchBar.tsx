import { Heart, Plus, Search, X } from 'lucide-react-native';
import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
  ZoomIn,
  ZoomOut,
} from 'react-native-reanimated';

import { PressableScale } from '@/components/ui/PressableScale';
import { colors, fonts, radius, shadow } from '@/theme';

interface Props {
  value: string;
  onChangeText: (text: string) => void;
  onPressAdd: () => void;
  onPressFavourites: () => void;
  favouritesCount: number;
}

export function SearchBar({ value, onChangeText, onPressAdd, onPressFavourites, favouritesCount }: Props) {
  // Bounce the heart whenever the favourites count changes.
  const bump = useSharedValue(1);
  const prevCount = useRef(favouritesCount);
  useEffect(() => {
    if (prevCount.current !== favouritesCount) {
      bump.value = withSequence(withTiming(1.3, { duration: 120 }), withSpring(1, { damping: 8, stiffness: 300 }));
      prevCount.current = favouritesCount;
    }
  }, [favouritesCount, bump]);
  const heartStyle = useAnimatedStyle(() => ({ transform: [{ scale: bump.value }] }));

  // Search field grows a soft shadow while focused.
  const focus = useSharedValue(0);
  const inputStyle = useAnimatedStyle(() => ({
    shadowOpacity: 0.08 + focus.value * 0.1,
    transform: [{ scale: 1 + focus.value * 0.015 }],
  }));

  return (
    <View style={styles.row}>
      <Animated.View style={[styles.inputWrap, inputStyle]}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder="search recipes..."
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          returnKeyType="search"
          autoCorrect={false}
          onFocus={() => (focus.value = withTiming(1, { duration: 200 }))}
          onBlur={() => (focus.value = withTiming(0, { duration: 200 }))}
        />
        <View style={styles.trailing}>
          {value ? (
            <Animated.View key="clear" entering={ZoomIn.duration(180)} exiting={ZoomOut.duration(120)}>
              <Pressable onPress={() => onChangeText('')} hitSlop={10} accessibilityLabel="Clear search">
                <X size={18} color={colors.text} strokeWidth={2.2} />
              </Pressable>
            </Animated.View>
          ) : (
            <Animated.View key="search" entering={ZoomIn.duration(180)} exiting={ZoomOut.duration(120)}>
              <Search size={18} color={colors.text} strokeWidth={2.4} />
            </Animated.View>
          )}
        </View>
      </Animated.View>

      <PressableScale
        onPress={onPressFavourites}
        activeScale={0.85}
        style={styles.iconButton}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={`Favourites (${favouritesCount})`}
      >
        <Animated.View style={heartStyle}>
          <Heart
            size={23}
            color={colors.text}
            fill={favouritesCount ? colors.text : 'transparent'}
            strokeWidth={1.9}
          />
        </Animated.View>
        {favouritesCount > 0 && (
          <Animated.View entering={ZoomIn.springify().damping(12)} exiting={ZoomOut.duration(150)} style={styles.badge}>
            <Text style={styles.badgeText}>{favouritesCount > 9 ? '9+' : favouritesCount}</Text>
          </Animated.View>
        )}
      </PressableScale>

      <PressableScale
        onPress={onPressAdd}
        activeScale={0.8}
        style={styles.iconButton}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Publish a new recipe"
      >
        <Plus size={26} color={colors.text} strokeWidth={2} />
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  inputWrap: {
    flex: 1,
    height: 36,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingLeft: 16,
    paddingRight: 12,
    ...shadow,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
    fontFamily: fonts.regular,
    paddingVertical: 0,
  },
  trailing: { width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  iconButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -3,
    right: -5,
    minWidth: 17,
    height: 17,
    paddingHorizontal: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.text,
    borderWidth: 1.5,
    borderColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: colors.white, fontSize: 9.5, fontWeight: '700' },
});
