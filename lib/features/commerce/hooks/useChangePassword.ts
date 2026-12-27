import { useCallback, useState } from 'react';
import { ErrorParser } from '../../../core/network/ErrorParser';
import { Toaster } from '../../../core/utils/Toaster';
import { getTranslations } from '../../../core/utils/translations';
import { changeMyPassword } from '../api/profileApi';
import type {
  ChangePasswordFormErrors,
  ChangePasswordFormValues,
} from '../types/profileTypes';
import { validateChangePasswordForm } from '../utils/profileValidation';

const EMPTY_VALUES: ChangePasswordFormValues = {
  currentPassword: '',
  password: '',
  rePassword: '',
};

export function useChangePassword(onSuccess: () => void) {
  const t = getTranslations();
  const [values, setValues] = useState<ChangePasswordFormValues>(EMPTY_VALUES);
  const [errors, setErrors] = useState<ChangePasswordFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const setField = useCallback(
    (field: keyof ChangePasswordFormValues, value: string) => {
      setValues(prev => ({ ...prev, [field]: value }));
      setErrors(prev =>
        prev[field] ? { ...prev, [field]: undefined } : prev,
      );
      if (submitError) {
        setSubmitError(null);
      }
    },
    [submitError],
  );

  const reset = useCallback(() => {
    setValues(EMPTY_VALUES);
    setErrors({});
    setSubmitError(null);
    setShowCurrent(false);
    setShowNew(false);
    setShowConfirm(false);
  }, []);

  const submit = useCallback(async () => {
    if (isSubmitting) {
      return false;
    }

    const validationErrors = validateChangePasswordForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return false;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await changeMyPassword(values);
      reset();
      Toaster.showSuccess(t.profile.passwordUpdated);
      onSuccess();
      return true;
    } catch (error) {
      const parsed = ErrorParser.parse(error);
      setSubmitError(parsed.message);
      Toaster.showError(parsed.message);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, [isSubmitting, onSuccess, reset, t.profile.passwordUpdated, values]);

  return {
    values,
    errors,
    submitError,
    isSubmitting,
    showCurrent,
    showNew,
    showConfirm,
    setField,
    toggleCurrent: () => setShowCurrent(prev => !prev),
    toggleNew: () => setShowNew(prev => !prev),
    toggleConfirm: () => setShowConfirm(prev => !prev),
    reset,
    submit,
  };
}
