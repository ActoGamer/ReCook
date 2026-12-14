import { Plus, Trash2 } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOutLeft, LinearTransition } from 'react-native-reanimated';

import { colors, fonts, radius } from '@/theme';
import type { Ingredient } from '@/types/recipe';

import { Input } from './FormField';

interface Props {
  ingredients: Ingredient[];
  error?: string;
  onChange: (id: string, patch: Partial<Ingredient>) => void;
  onAdd: () => void;
  onRemove: (id: string) => void;
}

export function IngredientsEditor({ ingredients, error, onChange, onAdd, onRemove }: Props) {
  return (
    <View style={{ gap: 10 }}>
      {ingredients.map((ing, idx) => (
        <Animated.View
          key={ing.id}
          style={styles.row}
          entering={FadeInDown.duration(260)}
          exiting={FadeOutLeft.duration(200)}
          layout={LinearTransition.springify().damping(18)}
        >
          <Input
            value={ing.name}
            onChangeText={(name) => onChange(ing.id, { name })}
            placeholder={idx === 0 ? 'Tomatoes' : 'Ingredient'}
            style={styles.name}
            invalid={!!error && idx === 0}
          />
          <Input
            value={ing.quantity}
            onChangeText={(quantity) => onChange(ing.id, { quantity })}
            placeholder={idx === 0 ? '1.5 kg' : 'Qty'}
            style={styles.qty}
          />
          <Pressable
            onPress={() => onRemove(ing.id)}
            disabled={ingredients.length <= 1}
            hitSlop={8}
            style={[styles.remove, ingredients.length <= 1 && { opacity: 0.3 }]}
            accessibilityLabel={`Remove ${ing.name || 'ingredient'}`}
          >
            <Trash2 size={18} color={colors.textMuted} />
          </Pressable>
        </Animated.View>
      ))}

      {error ? (
        <Animated.Text entering={FadeIn.duration(200)} style={styles.error}>
          {error}
        </Animated.Text>
      ) : null}

      <Animated.View layout={LinearTransition.springify().damping(18)}>
        <Pressable onPress={onAdd} style={styles.add} accessibilityRole="button">
          <Plus size={18} color={colors.text} />
          <Text style={styles.addText}>Add ingredient</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { flex: 1.6 },
  qty: { flex: 1 },
  remove: { width: 32, height: 46, alignItems: 'center', justifyContent: 'center' },
  add: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 44,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#CFCCBE',
  },
  addText: { fontSize: 15, color: colors.text, fontFamily: fonts.medium },
  error: { color: colors.danger, fontSize: 13, fontFamily: fonts.regular },
});
