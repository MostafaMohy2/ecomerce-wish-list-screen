import { Platform, type ViewStyle } from 'react-native';
import { AppColors } from './AppColors';

export const AppShadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  card: Platform.select<ViewStyle>({
    ios: {
      shadowColor: AppColors.textPrimary,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 6,
    },
    default: { elevation: 2 },
  }),
  floatingBadge: Platform.select<ViewStyle>({
    ios: {
      shadowColor: AppColors.textPrimary,
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.14,
      shadowRadius: 8,
    },
    default: { elevation: 4 },
  }),
  stickyBar: Platform.select<ViewStyle>({
    ios: {
      shadowColor: AppColors.textPrimary,
      shadowOffset: { width: 0, height: -4 },
      shadowOpacity: 0.1,
      shadowRadius: 12,
    },
    default: { elevation: 8 },
  }),
} as const satisfies Record<string, ViewStyle>;

export const AppOpacity = {
  disabled: 0.45,
  pressed: 0.85,
  muted: 0.6,
  scrim: 0.45,
  full: 1,
} as const;
