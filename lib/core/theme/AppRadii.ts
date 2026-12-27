import { StyleSheet } from 'react-native';

export const AppRadii = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

export const AppBorderWidths = {
  hairline: StyleSheet.hairlineWidth,
  thin: 1,
  medium: 1.5,
  indicator: 6,
} as const;
