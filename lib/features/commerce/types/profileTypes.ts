export interface UserProfile {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly phone: string;
  readonly role?: string;
}

export interface CachedUserMetadata {
  readonly name?: string;
  readonly email?: string;
  readonly phone?: string;
}

export interface AddressItem {
  readonly _id: string;
  readonly name: string;
  readonly details: string;
  readonly phone: string;
  readonly city: string;
}

export interface VerifyTokenResponse {
  readonly message: string;
  readonly decoded?: {
    readonly id?: string;
    readonly name?: string;
    readonly role?: string;
    readonly iat?: number;
    readonly exp?: number;
  };
}

export interface UpdateProfileRequest {
  readonly name: string;
  readonly email: string;
  readonly phone: string;
}

export interface UpdateProfileResponse {
  readonly message: string;
  readonly user?: {
    readonly name?: string;
    readonly email?: string;
    readonly role?: string;
    readonly phone?: string;
  };
}

export interface ChangePasswordRequest {
  readonly currentPassword: string;
  readonly password: string;
  readonly rePassword: string;
}

export interface ChangePasswordResponse {
  readonly message: string;
  readonly token?: string;
  readonly user?: {
    readonly name?: string;
    readonly email?: string;
    readonly role?: string;
  };
}

export interface AddressesResponse {
  readonly results?: number;
  readonly status?: string;
  readonly data?: readonly AddressItem[];
}

export type EditableProfileField = 'name' | 'email' | 'phone';

export interface ProfileFormValues {
  name: string;
  email: string;
  phone: string;
}

export interface ProfileFormErrors {
  name?: string;
  email?: string;
  phone?: string;
}

export interface ChangePasswordFormValues {
  currentPassword: string;
  password: string;
  rePassword: string;
}

export interface ChangePasswordFormErrors {
  currentPassword?: string;
  password?: string;
  rePassword?: string;
}
