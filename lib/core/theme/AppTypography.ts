import { I18nManager, Platform, type TextStyle } from 'react-native';

export const AppFontFamilies = {
  en: {
    regular: Platform.select({
      ios: 'Poppins-Regular',
      android: 'Poppins-Regular',
      default: 'System',
    }),
    medium: Platform.select({
      ios: 'Poppins-Medium',
      android: 'Poppins-Medium',
      default: 'System',
    }),
    semiBold: Platform.select({
      ios: 'Poppins-SemiBold',
      android: 'Poppins-SemiBold',
      default: 'System',
    }),
    bold: Platform.select({
      ios: 'Poppins-Bold',
      android: 'Poppins-Bold',
      default: 'System',
    }),
  },
  ar: {
    regular: Platform.select({
      ios: 'Cairo-Regular',
      android: 'Cairo-Regular',
      default: 'System',
    }),
    medium: Platform.select({
      ios: 'Cairo-Medium',
      android: 'Cairo-Medium',
      default: 'System',
    }),
    semiBold: Platform.select({
      ios: 'Cairo-SemiBold',
      android: 'Cairo-SemiBold',
      default: 'System',
    }),
    bold: Platform.select({
      ios: 'Cairo-Bold',
      android: 'Cairo-Bold',
      default: 'System',
    }),
  },
} as const;

export const AppFontScaling = {
  cappedNav: 1.35,
  cappedCard: 1.5,
} as const;

const arLineHeightBoost = I18nManager.isRTL ? 2 : 0;

export const AppTypography = {
  display: {
    fontSize: 32,
    lineHeight: 40 + arLineHeightBoost,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  titleLarge: {
    fontSize: 24,
    lineHeight: 32 + arLineHeightBoost,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  titleMedium: {
    fontSize: 20,
    lineHeight: 28 + arLineHeightBoost,
    fontWeight: '600',
    letterSpacing: 0,
  },
  titleSmall: {
    fontSize: 18,
    lineHeight: 24 + arLineHeightBoost,
    fontWeight: '600',
    letterSpacing: 0,
  },
  bodyLarge: {
    fontSize: 16,
    lineHeight: 24 + arLineHeightBoost,
    fontWeight: '500',
    letterSpacing: 0,
  },
  bodyMedium: {
    fontSize: 14,
    lineHeight: 20 + arLineHeightBoost,
    fontWeight: '400',
    letterSpacing: 0,
  },
  bodySmall: {
    fontSize: 12,
    lineHeight: 16 + arLineHeightBoost,
    fontWeight: '400',
    letterSpacing: 0.1,
  },
  caption: {
    fontSize: 11,
    lineHeight: 14 + arLineHeightBoost,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  priceCurrent: {
    fontSize: 16,
    lineHeight: 22 + arLineHeightBoost,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  priceCard: {
    fontSize: 14,
    lineHeight: 20 + arLineHeightBoost,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  priceStrikethrough: {
    fontSize: 12,
    lineHeight: 16 + arLineHeightBoost,
    fontWeight: '400',
    textDecorationLine: 'line-through',
    fontVariant: ['tabular-nums'],
  },
  buttonLabel: {
    fontSize: 18,
    lineHeight: 24 + arLineHeightBoost,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  buttonLabelCompact: {
    fontSize: 14,
    lineHeight: 20 + arLineHeightBoost,
    fontWeight: '500',
    letterSpacing: 0.1,
  },
} as const satisfies Record<string, TextStyle>;

export type AppTypographyKey = keyof typeof AppTypography;
