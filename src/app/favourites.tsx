import { router } from 'expo-router';
import { ArrowLeft, Heart } from 'lucide-react-native';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOutLeft, LinearTransition, ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FavouriteRow } from '@/components/favourites/FavouriteRow';
import { Button } from '@/components/ui/Button';
import { PressableScale } from '@/components/ui/PressableScale';
import { useRecipes } from '@/context/RecipesContext';
import { colors, fonts } from '@/theme';
import type { Recipe } from '@/types/recipe';

export default function FavouritesScreen() {
  const { favourites, getRecipe, toggleFavourite } = useRecipes();

  // Most recently favourited first (Set keeps insertion order).
  const items = useMemo(
    () =>
      [...favourites]
        .reverse()
        .map((id) => getRecipe(id))
        .filter((r): r is Recipe => !!r),
    [favourites, getRecipe],
  );

  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <PressableScale onPress={back} activeScale={0.8} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back">
          <ArrowLeft size={26} color={colors.text} strokeWidth={1.8} />
        </PressableScale>
        <Text style={styles.title}>Favourites</Text>
        <Animated.Text key={items.length} entering={ZoomIn.springify().damping(12)} style={styles.count}>
          {items.length || ''}
        </Animated.Text>
      </View>

      <Animated.FlatList
        data={items}
        keyExtractor={(r: Recipe) => r.id}
        itemLayoutAnimation={LinearTransition.springify().damping(18)}
        contentContainerStyle={items.length ? styles.list : styles.emptyWrap}
        ItemSeparatorComponent={() => <View style={{ height: 14 }} />}
        renderItem={({ item, index }: { item: Recipe; index: number }) => (
          <Animated.View
            entering={FadeInDown.delay(Math.min(index, 8) * 70).springify().damping(16)}
            exiting={FadeOutLeft.duration(260)}
          >
            <FavouriteRow
              recipe={item}
              onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: item.id } })}
              onRemove={() => toggleFavourite(item.id)}
            />
          </Animated.View>
        )}
        ListEmptyComponent={
          <Animated.View style={styles.empty} entering={FadeIn.delay(150).duration(400)}>
            <Animated.View entering={ZoomIn.delay(250).springify().damping(9)}>
              <Heart size={44} color={colors.textMuted} strokeWidth={1.3} />
            </Animated.View>
            <Text style={styles.emptyTitle}>No favourites yet</Text>
            <Text style={styles.emptyText}>
              Tap the heart or “Add to Favourite” on any recipe and it will show up here.
            </Text>
            <Button label="Browse recipes" variant="outline" onPress={back} style={{ marginTop: 8, alignSelf: 'stretch' }} />
          </Animated.View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 14,
    paddingBottom: 18,
  },
  title: { fontSize: 24, color: colors.text, fontFamily: fonts.medium, fontWeight: '500' },
  count: { minWidth: 26, textAlign: 'right', fontSize: 16, color: colors.textMuted, fontFamily: fonts.medium },
  list: { paddingHorizontal: 22, paddingBottom: 40 },
  emptyWrap: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 40, paddingBottom: 80 },
  empty: { alignItems: 'center', gap: 10 },
  emptyTitle: { fontSize: 19, color: colors.text, fontFamily: fonts.medium, fontWeight: '500', marginTop: 6 },
  emptyText: { fontSize: 14.5, lineHeight: 21, textAlign: 'center', color: colors.textMuted, fontFamily: fonts.regular },
});
