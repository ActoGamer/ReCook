import { Image } from 'expo-image';
import { ImagePlus } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius } from '@/theme';

import { Input } from './FormField';

interface Props {
  value: string;
  onChange: (url: string) => void;
}

/**
 * Photo by URL with live preview. When you add storage (S3, Supabase…), swap
 * the input for expo-image-picker + upload and keep the same `onChange(url)`.
 */
export function ImageField({ value, onChange }: Props) {
  const url = value.trim();
  return (
    <View style={{ gap: 10 }}>
      <View style={styles.preview}>
        {url ? (
          <Image source={{ uri: url }} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
        ) : (
          <View style={styles.placeholder}>
            <ImagePlus size={30} color={colors.textMuted} strokeWidth={1.5} />
            <Text style={styles.placeholderText}>Paste an image URL below</Text>
          </View>
        )}
      </View>
      <Input
        value={value}
        onChangeText={onChange}
        placeholder="https://images.unsplash.com/..."
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  preview: {
    height: 180,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: '#ECEAE0',
  },
  placeholder: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  placeholderText: { color: colors.textMuted, fontSize: 14, fontFamily: fonts.regular },
});
