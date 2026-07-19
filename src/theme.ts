import '@/global.css';

import { Platform } from 'react-native';

export const colors = {
  bg: '#FFF7EA',
  card: '#FFFFFF',
  text: '#3D3229',
  subtle: '#8A7F73',
  primary: '#FF8A3D',
  primaryPressed: '#F0762A',
  primarySoft: '#FFE8D4',
  green: '#2BB25A',
  greenSoft: '#E3F6E9',
  track: '#F1E8D7',
  border: '#EDE2CE',
  gold: '#F5B301',
  disabled: '#D9CFC0',
  danger: '#E5484D',
  dangerSoft: '#FDEAEA',
} as const;

export const radius = {
  sm: 12,
  md: 16,
  lg: 24,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

/** Rounded display font where available; falls back to system sans. */
export const roundedFont = Platform.select({
  ios: 'ui-rounded',
  web: 'var(--font-rounded)' as string,
  default: undefined,
});

export const cardShadow = {
  boxShadow: '0px 2px 8px rgba(61, 50, 41, 0.08)',
} as const;
