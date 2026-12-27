import { getTranslations } from '../../../core/utils/translations';
import type {
  ChangePasswordFormErrors,
  ChangePasswordFormValues,
  ProfileFormErrors,
  ProfileFormValues,
} from '../types/profileTypes';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EGYPTIAN_PHONE_REGEX = /^(?:\+20|0)?1[0125]\d{8}$/;
const MIN_NAME_LENGTH = 2;
const MIN_PASSWORD_LENGTH = 6;

export function validateFullName(name: string): string | undefined {
  const t = getTranslations();
  if (name.trim().length < MIN_NAME_LENGTH) {
    return t.profile.validationNameRequired;
  }
  return undefined;
}

export function validateEmail(email: string): string | undefined {
  const t = getTranslations();
  const trimmed = email.trim();
  if (!trimmed || !EMAIL_REGEX.test(trimmed)) {
    return t.profile.validationEmailInvalid;
  }
  return undefined;
}

export function validateEgyptianPhone(phone: string): string | undefined {
  const t = getTranslations();
  const normalized = phone.replace(/[\s-]/g, '');
  if (!normalized || !EGYPTIAN_PHONE_REGEX.test(normalized)) {
    return t.profile.validationPhoneInvalid;
  }
  return undefined;
}

export function validatePassword(password: string): string | undefined {
  const t = getTranslations();
  if (!password || password.length < MIN_PASSWORD_LENGTH) {
    return t.profile.validationPasswordWeak;
  }
  return undefined;
}

export function validateConfirmPassword(
  password: string,
  confirmPassword: string,
): string | undefined {
  const t = getTranslations();
  if (!confirmPassword || password !== confirmPassword) {
    return t.profile.validationPasswordMismatch;
  }
  return undefined;
}

export function validateProfileForm(
  values: ProfileFormValues,
): ProfileFormErrors {
  const errors: ProfileFormErrors = {};
  const nameError = validateFullName(values.name);
  const emailError = validateEmail(values.email);
  const phoneError = validateEgyptianPhone(values.phone);

  if (nameError) {
    errors.name = nameError;
  }
  if (emailError) {
    errors.email = emailError;
  }
  if (phoneError) {
    errors.phone = phoneError;
  }
  return errors;
}

export function validateChangePasswordForm(
  values: ChangePasswordFormValues,
): ChangePasswordFormErrors {
  const t = getTranslations();
  const errors: ChangePasswordFormErrors = {};

  if (!values.currentPassword.trim()) {
    errors.currentPassword = t.profile.validationPasswordCurrentRequired;
  }
  const passwordError = validatePassword(values.password);
  if (passwordError) {
    errors.password = passwordError;
  }
  const confirmError = validateConfirmPassword(
    values.password,
    values.rePassword,
  );
  if (confirmError) {
    errors.rePassword = confirmError;
  }
  return errors;
}
