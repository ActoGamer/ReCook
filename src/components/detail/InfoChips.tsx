import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius } from '@/theme';
import type { Recipe } from '@/types/recipe';
import { formatDuration } from '@/utils/recipes';

/** Time · Temperature · Method blocks. */
export function InfoChips({ recipe }: { recipe: Recipe }) {
  const items = [
    formatDuration(recipe.timeMinutes),
    recipe.temperatureC ? `${recipe.temperatureC} °C` : '— °C',
    recipe.method || '—',
  ];
  return (
    <View style={styles.row}>
      {items.map((label, i) => (
        <View key={i} style={styles.chip}>
          <Text style={styles.text} numberOfLines={1} adjustsFontSizeToFit>
            {label}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  chip: {
    flex: 1,
    maxWidth: 96,
    height: 44,
    borderRadius: radius.sm,
    backgroundColor: colors.glassChip,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  text: { color: colors.white, fontSize: 15, fontFamily: fonts.medium },
});
