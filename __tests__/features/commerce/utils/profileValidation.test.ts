import {
  validateChangePasswordForm,
  validateConfirmPassword,
  validateEgyptianPhone,
  validateEmail,
  validateFullName,
  validatePassword,
  validateProfileForm,
} from '../../../../lib/features/commerce/utils/profileValidation';

describe('profileValidation', () => {
  it('validates full name', () => {
    expect(validateFullName('')).toBeTruthy();
    expect(validateFullName(' A ')).toBeTruthy();
    expect(validateFullName('Ahmed Ali')).toBeUndefined();
  });

  it('validates email format', () => {
    expect(validateEmail('')).toBeTruthy();
    expect(validateEmail('invalid-email')).toBeTruthy();
    expect(validateEmail('ahmed@route.com')).toBeUndefined();
  });

  it('validates Egyptian mobile numbers', () => {
    expect(validateEgyptianPhone('01012345678')).toBeUndefined();
    expect(validateEgyptianPhone('01112345678')).toBeUndefined();
    expect(validateEgyptianPhone('01212345678')).toBeUndefined();
    expect(validateEgyptianPhone('01512345678')).toBeUndefined();
    expect(validateEgyptianPhone('+201012345678')).toBeUndefined();
    expect(validateEgyptianPhone('01912345678')).toBeTruthy();
    expect(validateEgyptianPhone('12345')).toBeTruthy();
  });

  it('validates password strength and confirmation', () => {
    expect(validatePassword('123')).toBeTruthy();
    expect(validatePassword('123456')).toBeUndefined();
    expect(validateConfirmPassword('123456', '654321')).toBeTruthy();
    expect(validateConfirmPassword('123456', '123456')).toBeUndefined();
  });

  it('validates full profile form and change password form', () => {
    expect(
      validateProfileForm({
        name: 'A',
        email: 'bad',
        phone: '000',
      }),
    ).toEqual({
      name: expect.any(String),
      email: expect.any(String),
      phone: expect.any(String),
    });

    expect(
      validateProfileForm({
        name: 'Ahmed Ali',
        email: 'ahmed@example.com',
        phone: '01012345678',
      }),
    ).toEqual({});

    expect(
      validateChangePasswordForm({
        currentPassword: '',
        password: '123',
        rePassword: '456',
      }),
    ).toEqual({
      currentPassword: expect.any(String),
      password: expect.any(String),
      rePassword: expect.any(String),
    });
  });
});
