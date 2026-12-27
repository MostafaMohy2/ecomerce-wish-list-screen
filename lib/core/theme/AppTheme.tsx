import { StyleSheet } from 'react-native';
import { AppColors } from './AppColors';
import { AppIconSizes } from './AppIconSizes';
import { AppMotion } from './AppMotion';
import { AppBorderWidths, AppRadii } from './AppRadii';
import { AppOpacity, AppShadows } from './AppShadows';
import { AppSpacing, AppTouchTargets } from './AppSpacing';
import {
  AppFontFamilies,
  AppFontScaling,
  AppTypography,
} from './AppTypography';

export {
  AppBorderWidths,
  AppColors,
  AppFontFamilies,
  AppFontScaling,
  AppIconSizes,
  AppMotion,
  AppOpacity,
  AppRadii,
  AppShadows,
  AppSpacing,
  AppTouchTargets,
  AppTypography,
};

export const AppComponentTokens = {
  bottomTabBar: {
    backgroundColor: AppColors.primary,
    borderTopRadius: AppRadii.xl,
    barHeight: 60,
    activeCircleSize: 38,
    activeCircleBg: AppColors.surface,
    activeIconColor: AppColors.primary,
    inactiveIconColor: AppColors.textInverse,
  },
  searchHeader: {
    backgroundColor: AppColors.surface,
    inputRadius: AppRadii.pill,
    inputBorderColor: AppColors.borderStrong,
    inputBorderWidth: AppBorderWidths.thin,
    iconColor: AppColors.primary,
    placeholderColor: AppColors.textSecondary,
    textColor: AppColors.textPrimary,
  },
  productCard: {
    backgroundColor: AppColors.surface,
    borderRadius: AppRadii.lg,
    borderColor: AppColors.borderMuted,
    borderWidth: AppBorderWidths.medium,
    floatingHeartSize: 30,
    addFabSize: 30,
    horizontalWidth: 168,
    imageHeight: 128,
  },
  categoryCircle: {
    itemWidth: 88,
    avatarSize: 84,
  },
  categoryRail: {
    backgroundColor: AppColors.surfaceTint,
    activeBackgroundColor: AppColors.surface,
    indicatorColor: AppColors.primary,
    indicatorWidth: AppBorderWidths.indicator,
    borderColor: AppColors.borderMuted,
  },
  quantityStepper: {
    backgroundColor: AppColors.primary,
    borderRadius: AppRadii.pill,
    height: 40,
    contentColor: AppColors.textInverse,
  },
  stickyCheckoutBar: {
    backgroundColor: AppColors.surface,
    borderTopColor: AppColors.borderSubtle,
    borderTopWidth: AppBorderWidths.hairline,
    ctaRadius: AppRadii.pill,
  },
} as const;

export const AppTheme = StyleSheet.create({
  titleLarge: {
    ...AppTypography.titleLarge,
    color: AppColors.textInverse,
  },
  titleSmall: {
    ...AppTypography.titleSmall,
    color: AppColors.textPrimary,
  },
  bodyLarge: {
    ...AppTypography.bodyLarge,
    color: AppColors.textInverse,
  },
  bodyMedium: {
    ...AppTypography.bodyMedium,
    color: AppColors.textPrimary,
  },
  bodySmall: {
    ...AppTypography.bodySmall,
    color: AppColors.textInverse,
  },
  authScreen: {
    flex: 1,
    backgroundColor: AppColors.primary,
  },
  commerceScreen: {
    flex: 1,
    backgroundColor: AppColors.surface,
  },
});
