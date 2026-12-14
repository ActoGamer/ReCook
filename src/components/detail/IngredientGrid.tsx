import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/theme';
import type { Ingredient } from '@/types/recipe';

/** Two-column "Name   qty" list, filled row by row like the reference. */
export function IngredientGrid({ ingredients }: { ingredients: Ingredient[] }) {
  return (
    <View style={styles.grid}>
      {ingredients.map((i) => (
        <View key={i.id} style={styles.cell}>
          <Text style={styles.name} numberOfLines={2}>
            {i.name}
          </Text>
          <Text style={styles.qty} numberOfLines={1}>
            {i.quantity}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 10, columnGap: 20 },
  cell: {
    width: '46%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 8,
  },
  name: {
    flexShrink: 1,
    color: colors.white,
    fontSize: 15.5,
    fontWeight: '600',
    fontFamily: fonts.semibold,
  },
  qty: { color: colors.white, fontSize: 14.5, fontFamily: fonts.regular },
});
