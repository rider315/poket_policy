/**
 * One place for colours, spacing and type scale so every screen looks the same.
 * Components import from here instead of hard-coding hex values.
 */

export const colors = {
  background: '#F2F5F9',
  surface: '#FFFFFF',
  surfaceMuted: '#F7F9FC',
  border: '#E3E9F0',
  text: '#101828',
  textMuted: '#667085',
  textSubtle: '#98A2B3',

  primary: '#1D4ED8',
  primaryDark: '#1739A8',
  primarySoft: '#E8EEFE',

  success: '#15803D',
  successSoft: '#DCFCE7',
  warning: '#B45309',
  warningSoft: '#FEF3C7',
  danger: '#B42318',
  dangerSoft: '#FEE4E2',
  neutral: '#475467',
  neutralSoft: '#EAEEF4',

  white: '#FFFFFF',
  overlay: 'rgba(16, 24, 40, 0.45)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  xxxl: 40,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

export const typography = {
  display: { fontSize: 26, fontWeight: '700' as const, letterSpacing: -0.4 },
  title: { fontSize: 20, fontWeight: '700' as const, letterSpacing: -0.2 },
  heading: { fontSize: 17, fontWeight: '600' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  bodyStrong: { fontSize: 15, fontWeight: '600' as const },
  label: { fontSize: 13, fontWeight: '600' as const },
  caption: { fontSize: 12, fontWeight: '500' as const },
} as const;

/** A soft card shadow that reads the same on Android and iOS. */
export const shadow = {
  shadowColor: '#101828',
  shadowOpacity: 0.06,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 2 },
  elevation: 2,
} as const;
