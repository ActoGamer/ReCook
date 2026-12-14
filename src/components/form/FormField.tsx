import type { ReactNode } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { colors, fonts, radius } from '@/theme';

interface FieldProps {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}

/** Label + control + error/hint wrapper. */
export function Field({ label, error, hint, children }: FieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
      {error ? (
        <Animated.Text key={error} entering={FadeIn.duration(200)} style={styles.error}>
          {error}
        </Animated.Text>
      ) : hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  );
}

export function Input({ style, invalid, ...props }: TextInputProps & { invalid?: boolean }) {
  return (
    <TextInput
      placeholderTextColor={colors.textMuted}
      {...props}
      style={[styles.input, props.multiline && styles.multiline, invalid && styles.invalid, style]}
    />
  );
}

/** `index` staggers the section's entrance when the screen opens. */
export function FormSection({ title, index = 0, children }: { title: string; index?: number; children: ReactNode }) {
  return (
    <Animated.View style={styles.section} entering={FadeInDown.delay(120 + index * 90).springify().damping(18)}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={{ gap: 16 }}>{children}</View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 14 },
  sectionTitle: {
    fontSize: 21,
    color: colors.text,
    fontFamily: fonts.medium,
    fontWeight: '500',
  },
  field: { gap: 7 },
  label: {
    fontSize: 13,
    letterSpacing: 0.4,
    color: colors.textMuted,
    fontFamily: fonts.medium,
    textTransform: 'uppercase',
  },
  input: {
    minHeight: 46,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 16,
    color: colors.text,
    fontFamily: fonts.regular,
  },
  multiline: { minHeight: 96, textAlignVertical: 'top' },
  invalid: { borderColor: colors.danger },
  error: { color: colors.danger, fontSize: 13, fontFamily: fonts.regular },
  hint: { color: colors.textMuted, fontSize: 12.5, fontFamily: fonts.regular },
});
