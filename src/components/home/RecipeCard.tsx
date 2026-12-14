import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { BadgeCheck } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius } from '@/theme';
import type { Recipe } from '@/types/recipe';
import { authorLabel, ingredientSummary } from '@/utils/recipes';

interface Props {
  recipe: Recipe;
  width: number;
  height: number;
}

/** Vertical carousel card: dark-faded photo, title, author and short ingredient list. */
export function RecipeCard({ recipe, width, height }: Props) {
  return (
    <View style={[styles.card, { width, height }]}>
      <Image
        source={{ uri: recipe.imageUrl }}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        transition={250}
        recyclingKey={recipe.id}
      />
      {/* Darken top (for the text) and bottom (depth), like the reference. */}
      <LinearGradient
        colors={['rgba(0,0,0,0.72)', 'rgba(0,0,0,0.25)', 'rgba(0,0,0,0)']}
        locations={[0, 0.38, 0.6]}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.45)']}
        locations={[0.6, 1]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {recipe.title}
        </Text>
        <View style={styles.authorRow}>
          {recipe.author.isOfficial && (
            <BadgeCheck size={13} color={colors.white} strokeWidth={2.2} />
          )}
          <Text style={styles.author} numberOfLines={1}>
            {authorLabel(recipe.author)}
          </Text>
        </View>
        <Text style={styles.ingredients} numberOfLines={3}>
          {ingredientSummary(recipe)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: '#2A2A28',
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 18,
  },
  title: {
    color: colors.white,
    fontSize: 21,
    fontWeight: '700',
    fontFamily: fonts.bold,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  author: {
    color: colors.whiteMuted,
    fontSize: 12.5,
    fontFamily: fonts.medium,
  },
  ingredients: {
    color: colors.white,
    fontSize: 16,
    lineHeight: 22,
    marginTop: 6,
    fontFamily: fonts.regular,
  },
});
