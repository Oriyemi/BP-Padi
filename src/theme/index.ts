
export const COLORS = {
  background: '#CBE4F5',
  primary: '#00665A',
  primaryDark: '#00564C',

  text: '#10232B',
  textSecondary: '#52636A',

  surface: '#FFFFFF',
  border: '#08796C',

  muted: '#EAF3F8',
  disabled: '#A9C5D0',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 20,
  xl: 28,
  full: 999,
} as const;

export const TYPOGRAPHY = {
  fontFamily: 'System',

  sizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 20,
    xl: 24,
    xxl: 32,
    display: 64,
  },

  weights: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
} as const;

export const SCREEN_PADDING = 24;
