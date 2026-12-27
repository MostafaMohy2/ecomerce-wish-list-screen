import { Snackbar } from 'react-native-snackbar';
import { AppColors } from '../theme/AppTheme';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

const VARIANT_BACKGROUND: Record<ToastVariant, string> = {
  success: AppColors.success,
  error: AppColors.error,
  warning: AppColors.warning,
  info: AppColors.primary,
};

function showToast(
  message: string,
  variant: ToastVariant,
  duration: number = Snackbar.LENGTH_SHORT,
): void {
  if (!message) {
    return;
  }
  Snackbar.show({
    text: message,
    duration,
    backgroundColor: VARIANT_BACKGROUND[variant],
    textColor: AppColors.textInverse,
  });
}

export const Toaster = {
  showSuccess(message: string, duration?: number): void {
    showToast(message, 'success', duration);
  },

  showError(message: string, duration: number = Snackbar.LENGTH_LONG): void {
    showToast(message, 'error', duration);
  },

  showWarning(message: string, duration?: number): void {
    showToast(message, 'warning', duration);
  },

  showInfo(message: string, duration?: number): void {
    showToast(message, 'info', duration);
  },

  dismiss(): void {
    Snackbar.dismiss();
  },
} as const;
