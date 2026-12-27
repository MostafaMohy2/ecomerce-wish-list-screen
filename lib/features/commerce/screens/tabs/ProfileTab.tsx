import React, { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  I18nManager,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { AppButton } from '../../../../core/components/AppButton';
import { AppTextField } from '../../../../core/components/AppTextField';
import { DefaultErrorView } from '../../../../core/components/defaults/DefaultErrorView';
import { RowShimmer } from '../../../../core/components/shimmer/RowShimmer';
import { AppAssets } from '../../../../core/constants/AppAssets';
import {
  AppColors,
  AppIconSizes,
  AppRadii,
  AppSpacing,
  AppTouchTargets,
  AppTypography,
} from '../../../../core/theme/AppTheme';
import {
  formatTemplate,
  getTranslations,
} from '../../../../core/utils/translations';
import { ChangePasswordModal } from '../../components/ChangePasswordModal';
import { SignOutConfirmModal } from '../../components/SignOutConfirmModal';
import { useProfile } from '../../hooks/useProfile';
import type { EditableProfileField } from '../../types/profileTypes';

const MASKED_PASSWORD = '••••••••••••';

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: AppColors.surface,
  },
  logoHeader: {
    paddingHorizontal: AppSpacing.screenGutter,
    paddingTop: AppSpacing.xs,
    paddingBottom: AppSpacing.xxs,
  },
  logo: {
    width: 68,
    height: 24,
    alignSelf: 'flex-start',
    resizeMode: 'contain',
  },
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: AppSpacing.screenGutter,
    paddingBottom: AppSpacing.xl,
  },
  shimmerWrap: {
    paddingHorizontal: AppSpacing.screenGutter,
    paddingTop: AppSpacing.lg,
    gap: AppSpacing.lg,
  },
  greeting: {
    marginTop: AppSpacing.md,
    marginBottom: AppSpacing.xl,
  },
  welcomeTitle: {
    ...AppTypography.titleSmall,
    color: AppColors.textPrimary,
    textAlign: 'auto',
  },
  emailSubtitle: {
    ...AppTypography.bodyMedium,
    color: AppColors.textSecondary,
    marginTop: AppSpacing.xxs,
    textAlign: 'auto',
  },
  fieldsGroup: {
    gap: AppSpacing.lg,
  },
  saveWrapper: {
    marginTop: AppSpacing.xl,
  },
  signOutWrapper: {
    marginTop: AppSpacing.xl,
  },
  signOutButton: {
    minHeight: AppTouchTargets.minSize,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: AppSpacing.xs,
    paddingEnd: AppSpacing.md,
  },
  signOutIconRtl: {
    transform: [{ scaleX: -1 }],
  },
  signOutText: {
    ...AppTypography.bodyLarge,
    color: AppColors.error,
  },
});

export default function ProfileTab() {
  const t = getTranslations();
  const {
    profile,
    formValues,
    formErrors,
    primaryAddress,
    editingField,
    isLoading,
    isSaving,
    isSigningOut,
    isDirty,
    loadError,
    reloadProfile,
    toggleEditField,
    setFieldValue,
    saveProfile,
    signOut,
  } = useProfile();

  const [isPasswordModalVisible, setIsPasswordModalVisible] = useState(false);
  const [isSignOutModalVisible, setIsSignOutModalVisible] = useState(false);

  const nameRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const emailRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const phoneRef = useRef<ComponentRef<typeof TextInput> | null>(null);

  useEffect(() => {
    const refs: Record<EditableProfileField, ComponentRef<typeof TextInput> | null> = {
      name: nameRef.current,
      email: emailRef.current,
      phone: phoneRef.current,
    };
    if (editingField) {
      refs[editingField]?.focus();
    }
  }, [editingField]);

  const handleConfirmSignOut = async () => {
    setIsSignOutModalVisible(false);
    await signOut();
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={styles.safeArea}
      testID="account.screen"
    >
      <View style={styles.logoHeader}>
        <Image source={AppAssets.routeLogoBlue} style={styles.logo} />
      </View>

      {isLoading ? (
        <View style={styles.shimmerWrap} testID="account.shimmer">
          <RowShimmer count={1} height={44} borderRadius={AppRadii.sm} />
          <RowShimmer count={5} height={54} borderRadius={AppRadii.lg} />
        </View>
      ) : loadError && !profile ? (
        <DefaultErrorView
          error={loadError}
          onRetry={reloadProfile}
          retryLabel={t.common.retry}
          testID="account.error"
        />
      ) : (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.content}
          >
            <View style={styles.greeting}>
              <Text allowFontScaling style={styles.welcomeTitle}>
                {formatTemplate(t.profile.welcome, {
                  name: profile?.name ?? '',
                })}
              </Text>
              {profile?.email ? (
                <Text allowFontScaling style={styles.emailSubtitle}>
                  {profile.email}
                </Text>
              ) : null}
            </View>

            <View style={styles.fieldsGroup}>
              <AppTextField
                testID="account.input.fullName"
                trailingActionTestID="account.edit.fullName"
                inputRef={nameRef}
                variant="outlined"
                label={t.profile.fullNameLabel}
                value={formValues.name}
                onChangeText={value => setFieldValue('name', value)}
                error={formErrors.name}
                editable={editingField === 'name'}
                trailingActionIcon="create-outline"
                trailingActionLabel={t.profile.editFullNameLabel}
                onTrailingActionPress={() => toggleEditField('name')}
                autoComplete="name"
                textContentType="name"
              />

              <AppTextField
                testID="account.input.email"
                trailingActionTestID="account.edit.email"
                inputRef={emailRef}
                variant="outlined"
                label={t.profile.emailLabel}
                value={formValues.email}
                onChangeText={value => setFieldValue('email', value)}
                error={formErrors.email}
                editable={editingField === 'email'}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                textContentType="emailAddress"
                trailingActionIcon="create-outline"
                trailingActionLabel={t.profile.editEmailLabel}
                onTrailingActionPress={() => toggleEditField('email')}
              />

              <AppTextField
                testID="account.input.password"
                trailingActionTestID="account.edit.password"
                variant="outlined"
                label={t.profile.passwordLabel}
                value={MASKED_PASSWORD}
                onChangeText={() => undefined}
                editable={false}
                trailingActionIcon="create-outline"
                trailingActionLabel={t.profile.changePasswordLabel}
                onTrailingActionPress={() => setIsPasswordModalVisible(true)}
              />

              <AppTextField
                testID="account.input.phone"
                trailingActionTestID="account.edit.phone"
                inputRef={phoneRef}
                variant="outlined"
                label={t.profile.phoneLabel}
                value={formValues.phone}
                onChangeText={value => setFieldValue('phone', value)}
                error={formErrors.phone}
                editable={editingField === 'phone'}
                keyboardType="phone-pad"
                autoComplete="tel"
                textContentType="telephoneNumber"
                trailingActionIcon="create-outline"
                trailingActionLabel={t.profile.editPhoneLabel}
                onTrailingActionPress={() => toggleEditField('phone')}
              />

              <AppTextField
                testID="account.input.address"
                variant="outlined"
                label={t.profile.addressLabel}
                value={primaryAddress}
                placeholder={t.profile.addressPlaceholder}
                onChangeText={() => undefined}
                editable={false}
              />
            </View>

            {isDirty ? (
              <View style={styles.saveWrapper}>
                <AppButton
                  testID="account.button.save"
                  title={t.profile.saveChanges}
                  isLoading={isSaving}
                  disabled={isSaving}
                  onPress={saveProfile}
                />
              </View>
            ) : null}

            <View style={styles.signOutWrapper}>
              <Pressable
                testID="account.button.signOut"
                accessibilityRole="button"
                accessibilityLabel={t.profile.signOut}
                onPress={() => setIsSignOutModalVisible(true)}
                style={styles.signOutButton}
              >
                <Ionicons
                  name="log-out-outline"
                  size={AppIconSizes.md}
                  color={AppColors.error}
                  style={
                    I18nManager.isRTL ? styles.signOutIconRtl : undefined
                  }
                />
                <Text allowFontScaling style={styles.signOutText}>
                  {t.profile.signOut}
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      )}

      <ChangePasswordModal
        visible={isPasswordModalVisible}
        onClose={() => setIsPasswordModalVisible(false)}
        onSuccess={() => setIsPasswordModalVisible(false)}
      />

      <SignOutConfirmModal
        visible={isSignOutModalVisible}
        isSigningOut={isSigningOut}
        onConfirm={handleConfirmSignOut}
        onCancel={() => setIsSignOutModalVisible(false)}
      />
    </SafeAreaView>
  );
}
