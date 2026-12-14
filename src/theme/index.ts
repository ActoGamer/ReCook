import { Platform } from 'react-native';

export const colors = {
  background: '#F7F6F0',
  surface: '#FFFFFF',
  text: '#1E1E1E',
  textMuted: '#8C8A80',
  border: '#E6E4DA',
  dark: '#1E1E1E',
  white: '#FFFFFF',
  whiteMuted: 'rgba(255,255,255,0.78)',
  glassPill: 'rgba(20,20,20,0.55)',
  glassChip: 'rgba(20,20,20,0.45)',
  glassFallback: 'rgba(40,36,32,0.35)',
  overlay: 'rgba(0,0,0,0.38)',
  star: '#FFFFFF',
  starEmpty: 'rgba(255,255,255,0.35)',
  danger: '#C2483C',
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 22,
  xl: 28,
  pill: 999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

/** Avenir Next (iOS) is the closest system font to the reference design. */
export const fonts = {
  regular: Platform.select({ ios: 'Avenir Next', default: undefined }),
  medium: Platform.select({ ios: 'AvenirNext-Medium', default: undefined }),
  semibold: Platform.select({ ios: 'AvenirNext-DemiBold', default: undefined }),
  bold: Platform.select({ ios: 'AvenirNext-Bold', default: undefined }),
} as const;

export const shadow = Platform.select({
  ios: {
    shadowColor: '#000',
    shadowOpacity: 0.22,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
  },
  default: { elevation: 8 },
});
