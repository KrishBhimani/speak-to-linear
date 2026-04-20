export const COLOR = {
  bg: '#08090A',
  bgElevated: '#0F1011',
  bgRow: '#111214',
  bgRowHover: '#18191C',
  bgOverlay: 'rgba(8, 9, 10, 0.72)',

  border: '#1C1D20',
  borderStrong: '#26272B',
  borderFocus: '#3A3B40',

  text: '#F7F8F8',
  textSecondary: '#8A8F98',
  textTertiary: '#62636C',
  textInverse: '#0A0A0A',

  accent: '#5E6AD2',
  accentHover: '#6E7AE2',
  accentSoft: 'rgba(94, 106, 210, 0.14)',
  accentBorder: 'rgba(94, 106, 210, 0.40)',

  red: '#EB5757',
  redSoft: 'rgba(235, 87, 87, 0.14)',
  green: '#4CB782',
  amber: '#F2C94C',
} as const;

export const FONT = {
  display: 'GeistMedium',
  displayBold: 'GeistBold',
  body: 'GeistRegular',
  bodyMedium: 'GeistMedium',
  bodySemibold: 'GeistSemiBold',
  mono: 'GeistMonoRegular',
  monoMedium: 'GeistMonoMedium',
} as const;

export const SIZE = {
  xs: 11,
  sm: 12,
  base: 13,
  md: 14,
  lg: 16,
  xl: 20,
  xxl: 26,
  xxxl: 34,
} as const;

export const SPACE = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const RADIUS = {
  sm: 4,
  md: 6,
  lg: 8,
  xl: 12,
  pill: 999,
} as const;
