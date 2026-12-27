import type { Insets } from 'react-native';

export const AppSpacing = {
  none: 0,
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,

  // Semantic layout aliases
  screenGutter: 16,
  sectionGap: 24,
  cardPadding: 12,
  cardPaddingCompact: 8,
  gridGap: 16,
  subcategoryGridGap: 12,
} as const;

export const AppTouchTargets = {
  minSize: 48,
  hitSlopCompact: { top: 9, bottom: 9, left: 9, right: 9 } satisfies Insets,
  hitSlopStandard: { top: 8, bottom: 8, left: 8, right: 8 } satisfies Insets,
  hitSlopIcon24: { top: 12, bottom: 12, left: 12, right: 12 } satisfies Insets,
} as const;
