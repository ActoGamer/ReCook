import { Image } from 'expo-image';
import { Clock } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { DifficultyMeter } from '@/components/detail/DifficultyMeter';
import { HeartButton } from '@/components/ui/HeartButton';
import { PressableScale } from '@/components/ui/PressableScale';
import { colors, fonts, radius, shadow } from '@/theme';
import type { Recipe } from '@/types/recipe';
import { authorLabel, formatDuration } from '@/utils/recipes';

interface Props {
  recipe: Recipe;
  onPress: () => void;
  onRemove: () => void;
}

/**
 * The open-recipe area and the heart are sibling Pressables (not nested):
 * on web each Pressable with role="button" renders a <button>, and a
 * <button> inside a <button> is invalid HTML.
 */
export function FavouriteRow({ recipe, onPress, onRemove }: Props) {
  // Un-fill the heart first, then let the row slide out.
  const [removing, setRemoving] = useState(false);
  const remove = () => {
    if (removing) return;
    setRemoving(true);
    setTimeout(onRemove, 220);
  };

  return (
    <View style={styles.card}>
      <PressableScale
        onPress={onPress}
        activeScale={0.97}
        style={styles.main}
        accessibilityRole="button"
        accessibilityLabel={`Open ${recipe.title}`}
      >
        <Image source={{ uri: recipe.imageUrl }} style={styles.image} contentFit="cover" transition={200} />

        <View style={styles.body}>
          <Text style={styles.title} numberOfLines={2}>
            {recipe.title}
          </Text>
          <Text style={styles.author} numberOfLines={1}>
            {authorLabel(recipe.author)}
          </Text>
          <View style={styles.meta}>
            <Clock size={13} color={colors.textMuted} />
            <Text style={styles.metaText}>{formatDuration(recipe.timeMinutes)}</Text>
            <View style={styles.dot} />
            <DifficultyMeter value={recipe.difficulty} variant="dark" showLabel={false} size={11} />
          </View>
        </View>
      </PressableScale>

      <HeartButton
        active={!removing}
        onPress={remove}
        color={colors.text}
        size={22}
        style={styles.heart}
        accessibilityLabel={`Remove ${recipe.title} from favourites`}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    ...shadow,
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14 },
  image: { width: 86, height: 86, borderRadius: radius.md, backgroundColor: '#ECEAE0' },
  body: { flex: 1, gap: 3 },
  title: { fontSize: 16.5, color: colors.text, fontFamily: fonts.semibold, fontWeight: '600' },
  author: { fontSize: 12.5, color: colors.textMuted, fontFamily: fonts.medium },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 },
  metaText: { fontSize: 12.5, color: colors.textMuted, fontFamily: fonts.regular },
  dot: { width: 3, height: 3, borderRadius: 2, backgroundColor: colors.textMuted, marginHorizontal: 3 },
  heart: { paddingHorizontal: 12, alignSelf: 'stretch', justifyContent: 'center' },
});
