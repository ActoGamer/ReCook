import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius } from '@/theme';

export function TagList({ tags }: { tags: string[] }) {
  if (!tags.length) return null;
  return (
    <View style={styles.wrap}>
      {tags.map((t) => (
        <View key={t} style={styles.pill}>
          <Text style={styles.text}>{t}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  pill: {
    backgroundColor: colors.glassPill,
    borderRadius: radius.pill,
    paddingHorizontal: 15,
    paddingVertical: 6,
  },
  text: { color: colors.white, fontSize: 13, fontFamily: fonts.regular },
});
