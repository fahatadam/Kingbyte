import { Platform, type ViewStyle } from 'react-native';

export const AuthPalette = {
  background: '#F9FCFF',
  text: '#040A1C',
  field: '#EDF2F8',
  placeholder: '#797E8A',
  muted: '#596475',
  primary: '#1035C2',
  focus: 'rgba(16, 53, 194, 0.40)',
  border: '#E0E5EB',
  white: '#FFFFFF',
  navy: '#020C34',
  cyan: '#00CFF7',
  green: '#12CB76',
  error: '#C61928',
} as const;

export const authBodyFont = Platform.select({
  web: 'Inter, ui-sans-serif, system-ui, sans-serif',
});

export const authDisplayFont = Platform.select({
  web: '"Space Grotesk", Inter, sans-serif',
});

export const authGradient = Platform.select<ViewStyle>({
  web: {
    backgroundColor: AuthPalette.primary,
    backgroundImage: 'linear-gradient(135deg, oklch(18% .08 265), oklch(42% .22 265) 50%, oklch(78% .16 215))',
  } as ViewStyle,
  default: {
    backgroundColor: AuthPalette.primary,
    experimental_backgroundImage: 'linear-gradient(135deg, #020C34, #1035C2 50%, #00CFF7)',
  },
});
