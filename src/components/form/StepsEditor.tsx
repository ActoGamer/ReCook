import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOutLeft, LinearTransition } from 'react-native-reanimated';

import type { StepValue } from '@/hooks/useRecipeForm';
import { colors, fonts, radius } from '@/theme';

import { Input } from './FormField';

interface Props {
  steps: StepValue[];
  error?: string;
  onChange: (id: string, text: string) => void;
  onAdd: () => void;
  onRemove: (id: string) => void;
  onMove: (id: string, dir: -1 | 1) => void;
}

/** Numbered, reorderable list of preparation steps. */
export function StepsEditor({ steps, error, onChange, onAdd, onRemove, onMove }: Props) {
  return (
    <View style={{ gap: 12 }}>
      {steps.map((step, idx) => (
        <Animated.View
          key={step.id}
          style={styles.row}
          entering={FadeInDown.duration(260)}
          exiting={FadeOutLeft.duration(200)}
          layout={LinearTransition.springify().damping(18)}
        >
          <View style={styles.number}>
            <Text style={styles.numberText}>{idx + 1}</Text>
          </View>

          <Input
            value={step.text}
            onChangeText={(t) => onChange(step.id, t)}
            placeholder={idx === 0 ? 'Preheat the oven to 180 °C…' : 'Describe this step'}
            multiline
            style={styles.input}
            invalid={!!error && idx === 0}
          />

          <View style={styles.tools}>
            <Pressable
              onPress={() => onMove(step.id, -1)}
              disabled={idx === 0}
              hitSlop={6}
              style={idx === 0 && styles.disabled}
              accessibilityLabel={`Move step ${idx + 1} up`}
            >
              <ChevronUp size={18} color={colors.textMuted} />
            </Pressable>
            <Pressable
              onPress={() => onMove(step.id, 1)}
              disabled={idx === steps.length - 1}
              hitSlop={6}
              style={idx === steps.length - 1 && styles.disabled}
              accessibilityLabel={`Move step ${idx + 1} down`}
            >
              <ChevronDown size={18} color={colors.textMuted} />
            </Pressable>
            <Pressable
              onPress={() => onRemove(step.id)}
              disabled={steps.length <= 1}
              hitSlop={6}
              style={steps.length <= 1 && styles.disabled}
              accessibilityLabel={`Remove step ${idx + 1}`}
            >
              <Trash2 size={17} color={colors.textMuted} />
            </Pressable>
          </View>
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
          <Text style={styles.addText}>Add step</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  number: {
    width: 28,
    height: 28,
    marginTop: 9,
    borderRadius: radius.pill,
    backgroundColor: colors.dark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberText: { color: colors.white, fontSize: 13, fontFamily: fonts.semibold, fontWeight: '600' },
  input: { flex: 1, minHeight: 72 },
  tools: { gap: 6, paddingTop: 4, alignItems: 'center' },
  disabled: { opacity: 0.25 },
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
