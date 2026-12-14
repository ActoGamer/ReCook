import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius } from '@/theme';

/** Numbered preparation steps for the glass card. */
export function StepList({ steps }: { steps: string[] }) {
  if (!steps.length) return null;
  return (
    <View style={{ gap: 12 }}>
      <Text style={styles.heading}>Preparation</Text>
      {steps.map((text, i) => (
        <View key={i} style={styles.row}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{i + 1}</Text>
          </View>
          <Text style={styles.text}>{text}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { color: colors.white, fontSize: 16, fontFamily: fonts.medium, fontWeight: '500' },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  badge: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    backgroundColor: colors.glassPill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: colors.white, fontSize: 12, fontFamily: fonts.semibold, fontWeight: '600' },
  text: { flex: 1, color: colors.white, fontSize: 14, lineHeight: 20, paddingTop: 2, fontFamily: fonts.regular },
});
