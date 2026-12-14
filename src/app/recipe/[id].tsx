import { BlurTargetView } from 'expo-blur';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Check, Pencil, Plus, Repeat2, X } from 'lucide-react-native';
import { useEffect, useRef, type ComponentRef, type ReactNode } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  FadeIn,
  FadeInDown,
  interpolate,
  SlideInDown,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DifficultyMeter } from '@/components/detail/DifficultyMeter';
import { GlassCard } from '@/components/detail/GlassCard';
import { IngredientGrid } from '@/components/detail/IngredientGrid';
import { InfoChips } from '@/components/detail/InfoChips';
import { RatingStars } from '@/components/detail/RatingStars';
import { StepList } from '@/components/detail/StepList';
import { TagList } from '@/components/detail/TagList';
import { Button } from '@/components/ui/Button';
import { HeartButton } from '@/components/ui/HeartButton';
import { PressableScale } from '@/components/ui/PressableScale';
import { useRecipes } from '@/context/RecipesContext';
import { colors, fonts } from '@/theme';
import { authorLabel } from '@/utils/recipes';

/** Card sections fade up one after another once the card has landed. */
function Stagger({ i, children }: { i: number; children: ReactNode }) {
  return <Animated.View entering={FadeInDown.delay(260 + i * 55).duration(420)}>{children}</Animated.View>;
}

export default function RecipeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getRecipe, isFavourite, toggleFavourite, currentUserId, loading } = useRecipes();
  const insets = useSafeAreaInsets();
  const { height: screenH } = useWindowDimensions();
  const blurTargetRef = useRef<ComponentRef<typeof View> | null>(null);

  // ── Background photo: intro zoom-out + parallax / pull-to-zoom on scroll ──
  const scrollY = useSharedValue(0);
  const intro = useSharedValue(1.18);
  useEffect(() => {
    intro.value = withTiming(1, { duration: 1400, easing: Easing.out(Easing.cubic) });
  }, [intro]);

  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });

  const photoStyle = useAnimatedStyle(() => {
    const y = scrollY.value;
    const pull = interpolate(y, [-250, 0], [1.35, 1], Extrapolation.CLAMP);
    return {
      transform: [
        { translateY: interpolate(y, [-250, 0, 600], [0, 0, -180], Extrapolation.CLAMP) },
        { scale: intro.value * pull },
      ],
    };
  });
  // The photo darkens as the card covers it, keeping the glass readable.
  const shadeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [0, 400], [0.12, 0.45], Extrapolation.CLAMP),
  }));

  const recipe = getRecipe(id);
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (!recipe && loading) return <View style={styles.root} />;

  if (!recipe) {
    return (
      <View style={[styles.root, styles.center]}>
        <Text style={styles.notFound}>Recipe not found.</Text>
        <Button label="Go back" variant="light" onPress={close} style={{ marginTop: 16 }} />
      </View>
    );
  }

  const fav = isFavourite(recipe.id);
  const isMine = recipe.author.id === currentUserId;
  const parent = recipe.parentId ? getRecipe(recipe.parentId) : undefined;
  let n = 0; // stagger index

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      {/* Full-screen photo. On Android, BlurTargetView is what BlurView samples. */}
      <BlurTargetView ref={blurTargetRef} style={StyleSheet.absoluteFill}>
        {/* Taller than the screen so the upward parallax never reveals the background. */}
        <Animated.View style={[styles.photo, { height: screenH + 220 }, photoStyle]}>
          <Image source={{ uri: recipe.imageUrl }} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#000' }, shadeStyle]} />
      </BlurTargetView>

      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: Math.max(screenH * 0.3, insets.top + 80),
          paddingBottom: insets.bottom + 28,
          paddingHorizontal: 22,
        }}
      >
        {/* Translate-only entrance: fading a BlurView's parent breaks the blur on Android. */}
        <Animated.View entering={SlideInDown.delay(80).springify().damping(20).mass(0.9)}>
          <GlassCard blurTarget={blurTargetRef}>
            <Stagger i={n++}>
              <View style={styles.titleRow}>
                <Text style={styles.title}>{recipe.title}</Text>
                <HeartButton
                  active={fav}
                  onPress={() => toggleFavourite(recipe.id)}
                  color={colors.white}
                  size={28}
                  accessibilityLabel={fav ? 'Remove from favourites' : 'Add to favourites'}
                />
              </View>
              <Text style={styles.author}>
                {recipe.author.isOfficial ? 'Oficial ReCook' : `by ${authorLabel(recipe.author)}`}
                {parent ? <Text style={styles.authorMuted}>{`  ·  ReCook of ${parent.title}`}</Text> : null}
              </Text>
            </Stagger>

            <View style={styles.gapSm} />
            <Stagger i={n++}>
              <RatingStars rating={recipe.rating} count={recipe.ratingCount} />
            </Stagger>

            <View style={styles.gapMd} />
            <Stagger i={n++}>
              <TagList tags={recipe.tags} />
            </Stagger>

            <View style={styles.gapLg} />
            <Stagger i={n++}>
              <DifficultyMeter value={recipe.difficulty} animateIn />
            </Stagger>

            {recipe.description ? (
              <>
                <View style={styles.gapMd} />
                <Stagger i={n++}>
                  <Text style={styles.description}>{recipe.description}</Text>
                </Stagger>
              </>
            ) : null}

            <View style={styles.gapMd} />
            <Stagger i={n++}>
              <IngredientGrid ingredients={recipe.ingredients} />
            </Stagger>

            <View style={styles.gapLg} />
            <Stagger i={n++}>
              <InfoChips recipe={recipe} />
            </Stagger>

            {recipe.steps.length > 0 && (
              <Stagger i={n++}>
                <View style={styles.divider} />
                <StepList steps={recipe.steps} />
              </Stagger>
            )}

            <View style={styles.gapLg} />
            <Stagger i={n++}>
              <View style={styles.actions}>
                <Button
                  label={fav ? 'In Favourites' : 'Add to Favourite'}
                  icon={
                    <Animated.View key={fav ? 'on' : 'off'} entering={ZoomIn.springify().damping(10)}>
                      {fav ? (
                        <Check size={18} color={colors.white} strokeWidth={2.4} />
                      ) : (
                        <Plus size={18} color={colors.white} strokeWidth={2.2} />
                      )}
                    </Animated.View>
                  }
                  onPress={() => toggleFavourite(recipe.id)}
                  style={{ flex: 1.45 }}
                />
                <Button
                  label="ReCook"
                  variant="light"
                  icon={<Repeat2 size={18} color={colors.text} />}
                  onPress={() => router.push({ pathname: '/create', params: { recook: recipe.id } })}
                  style={{ flex: 1 }}
                />
              </View>
            </Stagger>
          </GlassCard>
        </Animated.View>
      </Animated.ScrollView>

      {/* Top-right controls */}
      <Animated.View entering={FadeIn.delay(300).duration(400)} style={[styles.topBar, { top: insets.top + 10 }]}>
        {isMine && (
          <PressableScale
            onPress={() => router.push({ pathname: '/create', params: { edit: recipe.id } })}
            activeScale={0.8}
            hitSlop={12}
            style={styles.iconBtn}
            accessibilityRole="button"
            accessibilityLabel="Edit recipe"
          >
            <Pencil size={22} color={colors.white} strokeWidth={1.8} />
          </PressableScale>
        )}
        <PressableScale
          onPress={close}
          activeScale={0.8}
          hitSlop={12}
          style={styles.iconBtn}
          accessibilityRole="button"
          accessibilityLabel="Close"
        >
          <X size={30} color={colors.white} strokeWidth={1.8} />
        </PressableScale>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  photo: { position: 'absolute', top: 0, left: 0, right: 0 },
  center: { alignItems: 'center', justifyContent: 'center' },
  notFound: { color: colors.white, fontSize: 17, fontFamily: fonts.medium },
  topBar: {
    position: 'absolute',
    right: 18,
    flexDirection: 'row',
    gap: 14,
  },
  iconBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    flex: 1,
    color: colors.white,
    fontSize: 27,
    fontWeight: '700',
    fontFamily: fonts.semibold,
  },
  author: { color: colors.whiteMuted, fontSize: 13, marginTop: 2, fontFamily: fonts.medium },
  authorMuted: { color: 'rgba(255,255,255,0.6)', fontFamily: fonts.regular },
  description: {
    color: colors.white,
    fontSize: 12.5,
    lineHeight: 18,
    fontFamily: fonts.regular,
  },
  actions: { flexDirection: 'row', gap: 10 },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255,255,255,0.25)',
    marginVertical: 22,
  },
  gapSm: { height: 8 },
  gapMd: { height: 16 },
  gapLg: { height: 22 },
});
