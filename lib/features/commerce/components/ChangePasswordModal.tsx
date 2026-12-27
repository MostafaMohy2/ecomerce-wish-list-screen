import React from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AppButton } from '../../../core/components/AppButton';
import { AppTextField } from '../../../core/components/AppTextField';
import {
  AppColors,
  AppRadii,
  AppShadows,
  AppSpacing,
  AppTouchTargets,
  AppTypography,
} from '../../../core/theme/AppTheme';
import { getTranslations } from '../../../core/utils/translations';
import { useChangePassword } from '../hooks/useChangePassword';

export interface ChangePasswordModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
  testID?: string;
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: AppColors.scrimDark,
    paddingHorizontal: AppSpacing.screenGutter,
  },
  keyboardWrap: {
    width: '100%',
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
  submitError: {
    ...AppTypography.bodySmall,
    color: AppColors.error,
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

export function ChangePasswordModal({
  visible,
  onClose,
  onSuccess,
  testID = 'account.password.modal',
}: ChangePasswordModalProps) {
  const t = getTranslations();
  const form = useChangePassword(onSuccess);

  const handleClose = () => {
    if (form.isSubmitting) {
      return;
    }
    form.reset();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
      accessibilityViewIsModal
    >
      <View testID={testID} style={styles.backdrop}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardWrap}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            bounces={false}
            contentContainerStyle={styles.card}
          >
            <Text allowFontScaling style={styles.title}>
              {t.profile.changePasswordTitle}
            </Text>

            <AppTextField
              testID="account.password.current"
              label={t.profile.currentPasswordLabel}
              value={form.values.currentPassword}
              onChangeText={value => form.setField('currentPassword', value)}
              error={form.errors.currentPassword}
              isPassword
              isPasswordVisible={form.showCurrent}
              onTogglePasswordVisibility={form.toggleCurrent}
              passwordToggleLabel={
                form.showCurrent
                  ? t.profile.hidePassword
                  : t.profile.showPassword
              }
              autoCapitalize="none"
              autoComplete="password"
              textContentType="password"
            />

            <AppTextField
              testID="account.password.new"
              label={t.profile.newPasswordLabel}
              value={form.values.password}
              onChangeText={value => form.setField('password', value)}
              error={form.errors.password}
              isPassword
              isPasswordVisible={form.showNew}
              onTogglePasswordVisibility={form.toggleNew}
              passwordToggleLabel={
                form.showNew ? t.profile.hidePassword : t.profile.showPassword
              }
              autoCapitalize="none"
              autoComplete="password-new"
              textContentType="newPassword"
            />

            <AppTextField
              testID="account.password.confirm"
              label={t.profile.confirmPasswordLabel}
              value={form.values.rePassword}
              onChangeText={value => form.setField('rePassword', value)}
              error={form.errors.rePassword}
              isPassword
              isPasswordVisible={form.showConfirm}
              onTogglePasswordVisibility={form.toggleConfirm}
              passwordToggleLabel={
                form.showConfirm
                  ? t.profile.hidePassword
                  : t.profile.showPassword
              }
              autoCapitalize="none"
              autoComplete="password-new"
              textContentType="newPassword"
              onSubmitEditing={form.submit}
            />

            {form.submitError ? (
              <Text
                testID="account.password.submitError"
                allowFontScaling
                accessibilityLiveRegion="polite"
                style={styles.submitError}
              >
                {form.submitError}
              </Text>
            ) : null}

            <View style={styles.actions}>
              <AppButton
                testID="account.password.submit"
                title={t.profile.updatePassword}
                isLoading={form.isSubmitting}
                disabled={form.isSubmitting}
                onPress={form.submit}
              />
              <Pressable
                testID="account.password.cancel"
                accessibilityRole="button"
                accessibilityLabel={t.profile.cancel}
                accessibilityState={{ disabled: form.isSubmitting }}
                disabled={form.isSubmitting}
                onPress={handleClose}
                style={styles.cancelButton}
              >
                <Text allowFontScaling style={styles.cancelLabel}>
                  {t.profile.cancel}
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
