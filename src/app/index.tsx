import { router } from 'expo-router';
import { X } from 'lucide-react-native';
import { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInLeft,
  FadeInRight,
  FadeOutUp,
  LinearTransition,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FEED_TABS, FeedTabs } from '@/components/home/FeedTabs';
import { PopularSection } from '@/components/home/PopularSection';
import { RecipeCarousel } from '@/components/home/RecipeCarousel';
import { SearchBar } from '@/components/home/SearchBar';
import { useRecipes } from '@/context/RecipesContext';
import { colors, fonts, radius } from '@/theme';
import type { CategorySlug, FeedTab } from '@/types/recipe';
import { filterFeed } from '@/utils/recipes';

export default function HomeScreen() {
  const { recipes, categories, loading, favourites } = useRecipes();
  const [tab, setTab] = useState<FeedTab>('lunch');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategorySlug | null>(null);
  const [popularExpanded, setPopularExpanded] = useState(false);

  const feed = useMemo(
    () => filterFeed(recipes, { tab, query, category }),
    [recipes, tab, query, category],
  );

  const filtering = !!query.trim() || !!category;
  const categoryTitle = categories.find((c) => c.slug === category)?.title;

  // Slide the carousel in from the side of the tab you moved towards.
  const direction = useRef<1 | -1>(1);
  const selectTab = (t: FeedTab) => {
    direction.current = FEED_TABS.indexOf(t) >= FEED_TABS.indexOf(tab) ? 1 : -1;
    setTab(t);
    setQuery('');
    setCategory(null);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View style={styles.padded} entering={FadeInDown.duration(500).springify().damping(18)}>
          <SearchBar
            value={query}
            onChangeText={setQuery}
            onPressAdd={() => router.push('/create')}
            onPressFavourites={() => router.push('/favourites')}
            favouritesCount={favourites.size}
          />
          <View style={{ height: 26 }} />
          <FeedTabs active={tab} dimmed={filtering} onChange={selectTab} />
        </Animated.View>

        {filtering && (
          <Animated.View
            style={[styles.padded, styles.filterRow]}
            entering={FadeInDown.duration(250)}
            exiting={FadeOutUp.duration(150)}
          >
            <Text style={styles.filterText} numberOfLines={1}>
              {feed.length} result{feed.length === 1 ? '' : 's'}
              {categoryTitle ? ` in ${categoryTitle}` : ''}
              {query.trim() ? ` for “${query.trim()}”` : ''}
            </Text>
            <Pressable
              onPress={() => {
                setQuery('');
                setCategory(null);
              }}
              style={styles.clear}
              hitSlop={8}
              accessibilityLabel="Clear filters"
            >
              <X size={14} color={colors.white} strokeWidth={2.5} />
            </Pressable>
          </Animated.View>
        )}

        {loading ? (
          <View style={styles.loading}>
            <ActivityIndicator color={colors.text} />
          </View>
        ) : (
          <Animated.View
            key={`${tab}|${category}|${query.trim()}`}
            layout={LinearTransition.duration(250)}
            entering={
              filtering
                ? FadeIn.duration(300)
                : (direction.current === 1 ? FadeInRight : FadeInLeft).springify().damping(20).mass(0.8)
            }
          >
            <RecipeCarousel
              recipes={feed}
              onPressRecipe={(r) => router.push({ pathname: '/recipe/[id]', params: { id: r.id } })}
              emptyText={
                tab === 'news' && !filtering
                  ? 'No community recipes yet.\nTap + to publish the first one!'
                  : 'No recipes match. Try another search.'
              }
            />
          </Animated.View>
        )}

        <Animated.View style={[styles.padded, { marginTop: 18 }]} layout={LinearTransition.duration(250)}>
          <PopularSection
            categories={categories}
            selected={category}
            onSelect={(slug) => {
              setCategory(slug);
              setQuery('');
            }}
            expanded={popularExpanded}
            onToggleExpanded={() => setPopularExpanded((e) => !e)}
          />
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingTop: 22, paddingBottom: 40 },
  padded: { paddingHorizontal: 28 },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    gap: 12,
  },
  filterText: { flex: 1, color: colors.textMuted, fontSize: 14, fontFamily: fonts.regular },
  clear: {
    width: 22,
    height: 22,
    borderRadius: radius.pill,
    backgroundColor: colors.dark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loading: { height: 380, alignItems: 'center', justifyContent: 'center' },
});
