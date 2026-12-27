const PrimitivePalette = {
  blue900: '#002B57',
  blue800: '#003366',
  blue700: '#004182',
  blue600: '#195B9E',
  blue300: '#7DA2C7',
  navy900: '#06004F',
  white: '#FFFFFF',
  slate50: '#EDF1F5',
  slate100: '#F5F7FA',
  slate150: '#F5F8FB',
  slate200: '#E6ECF2',
  gray200: '#E5E7EB',
  gray500: '#6B7280',
  gray600: '#666666',
  amber400: '#FDD835',
  green700: '#15803D',
  green100: '#DCFCE7',
  red700: '#D32F2F',
  red300: '#FFB4AB',
  red200: '#FFD6D6',
  red100: '#FEE2E2',
  amber800: '#B45309',
  amber100: '#FEF3C7',
  sky700: '#0369A1',
  sky100: '#E0F2FE',
  swatchBlack: '#2F2929',
  swatchRed: '#BC3018',
  swatchBlue: '#0973DD',
  swatchGreen: '#02B935',
  swatchCoral: '#FF645A',
  swatchOrange: '#F97316',
} as const;

export const AppColors = {
  // Brand
  primary: PrimitivePalette.blue700,
  primaryPressed: PrimitivePalette.blue800,
  primarySoft: PrimitivePalette.blue600,
  primaryTint: 'rgba(0, 65, 130, 0.10)',
  splashGlowInner: 'rgba(255, 255, 255, 0.45)',
  splashGlowOuter: 'rgba(125, 162, 199, 0.00)',

  // Surfaces & Shimmer
  surface: PrimitivePalette.white,
  surfaceTint: PrimitivePalette.slate50,
  surfaceSubtle: PrimitivePalette.slate100,
  surfaceDisabled: PrimitivePalette.gray200,
  shimmerBase: PrimitivePalette.slate200,
  shimmerHighlight: PrimitivePalette.slate150,

  // Scrims
  scrimDark: 'rgba(6, 0, 79, 0.45)',
  scrimLight: 'rgba(255, 255, 255, 0.80)',

  // Borders
  borderStrong: PrimitivePalette.blue700,
  borderMuted: 'rgba(0, 65, 130, 0.30)',
  borderSubtle: 'rgba(0, 65, 130, 0.15)',
  borderError: PrimitivePalette.red700,
  borderErrorOnPrimary: PrimitivePalette.red300,

  // Text Inks
  textPrimary: PrimitivePalette.navy900,
  textSecondary: 'rgba(6, 0, 79, 0.60)',
  textPlaceholder: PrimitivePalette.gray600,
  textDisabled: PrimitivePalette.gray500,
  textInverse: PrimitivePalette.white,
  textInverseMuted: 'rgba(255, 255, 255, 0.85)',
  priceStrikethrough: 'rgba(0, 65, 130, 0.72)',

  // Semantic States
  ratingStar: PrimitivePalette.amber400,
  success: PrimitivePalette.green700,
  successSurface: PrimitivePalette.green100,
  error: PrimitivePalette.red700,
  errorSurface: PrimitivePalette.red100,
  errorOnPrimary: PrimitivePalette.red200,
  warning: PrimitivePalette.amber800,
  warningSurface: PrimitivePalette.amber100,
  info: PrimitivePalette.sky700,
  infoSurface: PrimitivePalette.sky100,

  // Product Swatches
  swatchBlack: PrimitivePalette.swatchBlack,
  swatchRed: PrimitivePalette.swatchRed,
  swatchBlue: PrimitivePalette.swatchBlue,
  swatchGreen: PrimitivePalette.swatchGreen,
  swatchCoral: PrimitivePalette.swatchCoral,
  swatchOrange: PrimitivePalette.swatchOrange,

  // Legacy starter aliases — keep until starter files migrate
  /** @deprecated Use AppColors.primary */
  main: PrimitivePalette.blue700,
  /** @deprecated Use AppColors.textPrimary */
  text: PrimitivePalette.navy900,
  /** @deprecated Use AppColors.borderStrong */
  border: PrimitivePalette.blue700,
  /** @deprecated Use AppColors.textSecondary */
  description: PrimitivePalette.navy900,
  /** @deprecated Use AppColors.surface or AppColors.textInverse */
  white: PrimitivePalette.white,
} as const;

export type AppColorKey = keyof typeof AppColors;
