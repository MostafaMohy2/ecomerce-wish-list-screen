import { useCallback, useEffect, useRef, useState } from 'react';
import { getItem, removeItem, saveObject } from '../../../core/local/LocalStorage';
import { resetToLogin } from '../../../core/navigation/navigationRef';
import { ErrorParser } from '../../../core/network/ErrorParser';
import { useAppDispatch } from '../../../core/store/StoreConfig';
import type { AppError } from '../../../core/types/AppError';
import { Toaster } from '../../../core/utils/Toaster';
import { getTranslations } from '../../../core/utils/translations';
import { clearCart } from '../../order/slice/CartSlice';
import { getAddresses, updateMe, verifyToken } from '../api/profileApi';
import type {
  AddressItem,
  CachedUserMetadata,
  EditableProfileField,
  ProfileFormErrors,
  ProfileFormValues,
  UserProfile,
} from '../types/profileTypes';
import { validateProfileForm } from '../utils/profileValidation';

const USER_PROFILE_KEY = 'user_profile';

function parseCachedMetadata(raw: unknown): CachedUserMetadata {
  if (typeof raw !== 'string' || !raw.trim()) {
    return {};
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed === 'object' && parsed !== null) {
      return parsed as CachedUserMetadata;
    }
    return {};
  } catch {
    return {};
  }
}

function formatPrimaryAddress(addresses?: readonly AddressItem[]): string {
  const first = addresses?.[0];
  if (!first) {
    return '';
  }
  return [first.details, first.city].filter(Boolean).join(', ');
}

function mergeProfile(
  decoded: { id?: string; name?: string; role?: string } | undefined,
  cached: CachedUserMetadata,
): UserProfile {
  return {
    id: decoded?.id ?? '',
    name: decoded?.name ?? cached.name ?? '',
    email: cached.email ?? '',
    phone: cached.phone ?? '',
    role: decoded?.role,
  };
}

export function useProfile() {
  const dispatch = useAppDispatch();
  const t = getTranslations();
  const isMountedRef = useRef(true);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [formValues, setFormValues] = useState<ProfileFormValues>({
    name: '',
    email: '',
    phone: '',
  });
  const [formErrors, setFormErrors] = useState<ProfileFormErrors>({});
  const [primaryAddress, setPrimaryAddress] = useState('');
  const [editingField, setEditingField] = useState<EditableProfileField | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [loadError, setLoadError] = useState<AppError | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    const [verifyResult, addressResult, cachedRaw] = await Promise.allSettled([
      verifyToken(),
      getAddresses(),
      getItem(USER_PROFILE_KEY),
    ]);

    if (!isMountedRef.current) {
      return;
    }

    if (verifyResult.status === 'rejected') {
      setLoadError(ErrorParser.parse(verifyResult.reason));
      setIsLoading(false);
      return;
    }

    const cached =
      cachedRaw.status === 'fulfilled'
        ? parseCachedMetadata(cachedRaw.value)
        : {};
    const merged = mergeProfile(verifyResult.value.decoded, cached);

    setProfile(merged);
    setFormValues({
      name: merged.name,
      email: merged.email,
      phone: merged.phone,
    });
    setFormErrors({});
    setEditingField(null);

    if (addressResult.status === 'fulfilled') {
      setPrimaryAddress(formatPrimaryAddress(addressResult.value.data));
    } else {
      setPrimaryAddress('');
    }

    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const isDirty =
    profile !== null &&
    (formValues.name !== profile.name ||
      formValues.email !== profile.email ||
      formValues.phone !== profile.phone);

  const toggleEditField = useCallback((field: EditableProfileField) => {
    setEditingField(prev => (prev === field ? null : field));
  }, []);

  const setFieldValue = useCallback(
    (field: EditableProfileField, value: string) => {
      setFormValues(prev => ({ ...prev, [field]: value }));
      setFormErrors(prev =>
        prev[field] ? { ...prev, [field]: undefined } : prev,
      );
    },
    [],
  );

  const saveProfile = useCallback(async () => {
    if (!profile || isSaving) {
      return false;
    }

    const validationErrors = validateProfileForm(formValues);
    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors);
      return false;
    }

    setIsSaving(true);
    try {
      const payload = {
        name: formValues.name.trim(),
        email: formValues.email.trim(),
        phone: formValues.phone.trim(),
      };
      const response = await updateMe(payload);
      const updatedUser: UserProfile = {
        id: profile.id,
        name: response.user?.name ?? payload.name,
        email: response.user?.email ?? payload.email,
        phone: response.user?.phone ?? payload.phone,
        role: response.user?.role ?? profile.role,
      };

      await saveObject(USER_PROFILE_KEY, {
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
      });

      if (!isMountedRef.current) {
        return true;
      }

      setProfile(updatedUser);
      setFormValues({
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
      });
      setFormErrors({});
      setEditingField(null);
      Toaster.showSuccess(t.profile.profileUpdated);
      return true;
    } catch (error) {
      const parsed = ErrorParser.parse(error);
      Toaster.showError(parsed.message);
      return false;
    } finally {
      if (isMountedRef.current) {
        setIsSaving(false);
      }
    }
  }, [formValues, isSaving, profile, t.profile.profileUpdated]);

  const signOut = useCallback(async () => {
    setIsSigningOut(true);
    try {
      await removeItem('token');
      await removeItem(USER_PROFILE_KEY);
      dispatch(clearCart());
      resetToLogin();
    } finally {
      if (isMountedRef.current) {
        setIsSigningOut(false);
      }
    }
  }, [dispatch]);

  return {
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
    reloadProfile: loadProfile,
    toggleEditField,
    setFieldValue,
    saveProfile,
    signOut,
  };
}
