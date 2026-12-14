import { Star } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/theme';

interface Props {
  rating: number;
  count: number;
}

export function RatingStars({ rating, count }: Props) {
  const filled = Math.round(rating);
  return (
    <View style={styles.row} accessibilityLabel={`Rated ${rating.toFixed(1)} out of 5 by ${count} people`}>
      <View style={styles.stars}>
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            size={15}
            color={i <= filled ? colors.star : colors.starEmpty}
            fill={i <= filled ? colors.star : colors.starEmpty}
            strokeWidth={0}
          />
        ))}
      </View>
      <Text style={styles.count}>
        {count > 0 ? `${count} people score` : 'No ratings yet'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stars: { flexDirection: 'row', gap: 3 },
  count: { color: colors.white, fontSize: 12.5, fontFamily: fonts.regular },
});
