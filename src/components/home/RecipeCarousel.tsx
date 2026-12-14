import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

import { colors, fonts, shadow } from '@/theme';
import type { Recipe } from '@/types/recipe';

import { RecipeCard } from './RecipeCard';

interface Props {
  recipes: Recipe[];
  onPressRecipe: (recipe: Recipe) => void;
  emptyText?: string;
}

const SIDE_SCALE = 0.78;

/**
 * Snap carousel: the centred card is full size, neighbours shrink and darken
 * and show a chevron, exactly like the reference. Tap a side card to bring it
 * to the centre; tap the centred card to open it.
 */
export function RecipeCarousel({ recipes, onPressRecipe, emptyText }: Props) {
  const { width: screenW, height: screenH } = useWindowDimensions();
  const cardW = Math.round(screenW * 0.6);
  const cardH = Math.round(Math.min(cardW * 1.68, screenH * 0.46));
  // Neighbours shrink around their centre, so pull them in to peek nicely.
  const gap = -Math.round((cardW * (1 - SIDE_SCALE)) / 2) + 14;
  const itemW = cardW + gap;
  const sidePadding = (screenW - cardW) / 2;

  const scrollX = useRef(new Animated.Value(0)).current;
  const listRef = useRef<FlatList<Recipe> | null>(null);
  const [active, setActive] = useState(0);

  const onMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setActive(Math.round(e.nativeEvent.contentOffset.x / itemW));
  };

  if (recipes.length === 0) {
    return (
      <View style={[styles.empty, { height: cardH }]}>
        <Text style={styles.emptyText}>{emptyText ?? 'No recipes here yet.'}</Text>
      </View>
    );
  }

  return (
    <Animated.FlatList
      ref={listRef}
      data={recipes}
      keyExtractor={(r: Recipe) => r.id}
      horizontal
      showsHorizontalScrollIndicator={false}
      snapToInterval={itemW}
      decelerationRate="fast"
      disableIntervalMomentum
      contentContainerStyle={{ paddingHorizontal: sidePadding - gap / 2, paddingVertical: 18 }}
      style={{ flexGrow: 0 }}
      onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
        useNativeDriver: true,
      })}
      scrollEventThrottle={16}
      onMomentumScrollEnd={onMomentumEnd}
      renderItem={({ item, index }: { item: Recipe; index: number }) => {
        const input = [(index - 1) * itemW, index * itemW, (index + 1) * itemW];
        const scale = scrollX.interpolate({
          inputRange: input,
          outputRange: [SIDE_SCALE, 1, SIDE_SCALE],
          extrapolate: 'clamp',
        });
        const dim = scrollX.interpolate({
          inputRange: input,
          outputRange: [0.45, 0, 0.45],
          extrapolate: 'clamp',
        });
        // Card is on the right of centre when scrollX < its offset.
        const rightChevron = scrollX.interpolate({
          inputRange: [(index - 1) * itemW, index * itemW],
          outputRange: [1, 0],
          extrapolate: 'clamp',
        });
        const leftChevron = scrollX.interpolate({
          inputRange: [index * itemW, (index + 1) * itemW],
          outputRange: [0, 1],
          extrapolate: 'clamp',
        });

        return (
          <Pressable
            style={{ width: cardW, marginHorizontal: gap / 2 }}
            onPress={() => {
              if (index === active) onPressRecipe(item);
              else {
                listRef.current?.scrollToOffset({ offset: index * itemW, animated: true });
                setActive(index);
              }
            }}
            accessibilityRole="button"
            accessibilityLabel={item.title}
          >
            <Animated.View
              style={[
                styles.cardShadow,
                { width: cardW, height: cardH, transform: [{ scale }] },
              ]}
            >
              <RecipeCard recipe={item} width={cardW} height={cardH} />
              <Animated.View pointerEvents="none" style={[styles.dim, { opacity: dim }]} />
              <Animated.View pointerEvents="none" style={[styles.chevron, styles.chevronRight, { opacity: leftChevron }]}>
                <ChevronLeft size={34} color={colors.white} strokeWidth={1.6} />
              </Animated.View>
              <Animated.View pointerEvents="none" style={[styles.chevron, styles.chevronLeft, { opacity: rightChevron }]}>
                <ChevronRight size={34} color={colors.white} strokeWidth={1.6} />
              </Animated.View>
            </Animated.View>
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  cardShadow: {
    borderRadius: 22,
    backgroundColor: colors.background,
    ...shadow,
  },
  dim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 22,
    backgroundColor: '#000',
  },
  chevron: {
    position: 'absolute',
    top: '50%',
    marginTop: -17,
  },
  // A card sitting left of centre shows "<" near its right (inner) edge.
  chevronRight: { right: 18 },
  chevronLeft: { left: 18 },
  empty: {
    marginHorizontal: 24,
    marginVertical: 18,
    borderRadius: 22,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 15,
    textAlign: 'center',
    fontFamily: fonts.regular,
  },
});
