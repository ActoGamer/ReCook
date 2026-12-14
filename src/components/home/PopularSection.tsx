import { Image } from 'expo-image';
import { Ellipsis } from 'lucide-react-native';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  FadeOutUp,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { PressableScale } from '@/components/ui/PressableScale';
import { colors, fonts, radius, shadow } from '@/theme';
import type { Category, CategorySlug } from '@/types/recipe';

interface Props {
  categories: Category[];
  selected: CategorySlug | null;
  onSelect: (slug: CategorySlug | null) => void;
  /** How many banners to show before the "…" expands. */
  collapsedCount?: number;
  expanded: boolean;
  onToggleExpanded: () => void;
}

export function PopularSection({
  categories,
  selected,
  onSelect,
  collapsedCount = 2,
  expanded,
  onToggleExpanded,
}: Props) {
  const visible = expanded ? categories : categories.slice(0, collapsedCount);

  // The "…" turns 90° when expanded.
  const turn = useSharedValue(0);
  useEffect(() => {
    turn.value = withSpring(expanded ? 1 : 0, { damping: 14 });
  }, [expanded, turn]);
  const dotsStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value * 90}deg` }] }));

  return (
    <View>
      <View style={styles.header}>
        <Text style={styles.title}>Popular</Text>
        {categories.length > collapsedCount && (
          <Pressable
            onPress={onToggleExpanded}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={expanded ? 'Show fewer categories' : 'Show all categories'}
          >
            <Animated.View style={dotsStyle}>
              <Ellipsis size={26} color={colors.text} strokeWidth={2.6} />
            </Animated.View>
          </Pressable>
        )}
      </View>

      <View style={{ gap: 14 }}>
        {visible.map((c, i) => (
          <Animated.View
            key={c.slug}
            entering={FadeInDown.delay(200 + i * 90).springify().damping(16)}
            exiting={FadeOutUp.duration(180)}
            layout={LinearTransition.springify().damping(18)}
          >
            <CategoryBanner
              category={c}
              active={selected === c.slug}
              onPress={() => onSelect(selected === c.slug ? null : c.slug)}
            />
          </Animated.View>
        ))}
      </View>
    </View>
  );
}

function CategoryBanner({
  category,
  active,
  onPress,
}: {
  category: Category;
  active: boolean;
  onPress: () => void;
}) {
  // Darken + slow zoom on the photo when selected.
  const sel = useSharedValue(active ? 1 : 0);
  useEffect(() => {
    sel.value = withTiming(active ? 1 : 0, { duration: 350 });
  }, [active, sel]);
  const imgStyle = useAnimatedStyle(() => ({ transform: [{ scale: 1 + sel.value * 0.08 }] }));
  const shadeStyle = useAnimatedStyle(() => ({ opacity: 0.38 + sel.value * 0.2 }));

  return (
    <PressableScale
      onPress={onPress}
      activeScale={0.97}
      style={styles.bannerShadow}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={`${category.title} recipes`}
    >
      <View style={[styles.banner, active && styles.bannerActive]}>
        <Animated.View style={[StyleSheet.absoluteFill, imgStyle]}>
          <Image source={{ uri: category.imageUrl }} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#000' }, shadeStyle]} />
        <Text style={styles.bannerText}>{category.title}</Text>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingRight: 4,
  },
  title: {
    fontSize: 24,
    color: colors.text,
    fontFamily: fonts.medium,
    fontWeight: '500',
  },
  bannerShadow: {
    borderRadius: radius.md,
    backgroundColor: colors.background,
    ...shadow,
    shadowOpacity: 0.25,
  },
  banner: {
    height: 78,
    borderRadius: radius.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerActive: {
    borderWidth: 2,
    borderColor: colors.text,
  },
  bannerText: {
    color: colors.white,
    fontSize: 19,
    fontFamily: fonts.medium,
    fontWeight: '600',
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowRadius: 6,
  },
});
