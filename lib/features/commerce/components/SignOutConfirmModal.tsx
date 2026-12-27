import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '../../../core/components/AppButton';
import {
  AppColors,
  AppRadii,
  AppShadows,
  AppSpacing,
  AppTouchTargets,
  AppTypography,
} from '../../../core/theme/AppTheme';
import { getTranslations } from '../../../core/utils/translations';

export interface SignOutConfirmModalProps {
  visible: boolean;
  isSigningOut?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  testID?: string;
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: AppColors.scrimDark,
    paddingHorizontal: AppSpacing.screenGutter,
  },
  card: {
    backgroundColor: AppColors.surface,
    borderRadius: AppRadii.xl,
    padding: AppSpacing.xl,
    gap: AppSpacing.md,
    ...AppShadows.card,
  },
  title: {
    ...AppTypography.titleSmall,
    color: AppColors.textPrimary,
    textAlign: 'auto',
  },
  message: {
    ...AppTypography.bodyMedium,
    color: AppColors.textSecondary,
    textAlign: 'auto',
  },
  actions: {
    marginTop: AppSpacing.xs,
    gap: AppSpacing.xs,
  },
  cancelButton: {
    minHeight: AppTouchTargets.minSize,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: AppRadii.pill,
  },
  cancelLabel: {
    ...AppTypography.bodyLarge,
    color: AppColors.textSecondary,
  },
});

export function SignOutConfirmModal({
  visible,
  isSigningOut = false,
  onConfirm,
  onCancel,
  testID = 'account.signOut.modal',
}: SignOutConfirmModalProps) {
  const t = getTranslations();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
      accessibilityViewIsModal
    >
      <View testID={testID} style={styles.backdrop}>
        <View style={styles.card}>
          <Text allowFontScaling style={styles.title}>
            {t.profile.signOutConfirmTitle}
          </Text>
          <Text allowFontScaling style={styles.message}>
            {t.profile.signOutConfirmMessage}
          </Text>
          <View style={styles.actions}>
            <AppButton
              testID="account.signOut.confirm"
              title={t.profile.signOutConfirmAction}
              isLoading={isSigningOut}
              disabled={isSigningOut}
              onPress={onConfirm}
            />
            <Pressable
              testID="account.signOut.cancel"
              accessibilityRole="button"
              accessibilityLabel={t.profile.cancel}
              accessibilityState={{ disabled: isSigningOut }}
              disabled={isSigningOut}
              onPress={onCancel}
              style={styles.cancelButton}
            >
              <Text allowFontScaling style={styles.cancelLabel}>
                {t.profile.cancel}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
