# 13 — Feature: Auth (`LoginScreen`, `RegistrationScreen`, `AuthContext`)

Authentication flow gating access to the commerce experience (`HomeScreen`).

---

## 1. Screen Inventory & Navigation Gate

Navigator: `lib/core/navigation/RootNavigator.tsx` (`createNativeStackNavigator<RootStackParamList>`)

| State | Screen(s) Rendered |
| --- | --- |
| `isHydrating === true` | Brand-blue boot view (`testID="app.bootView"`) while reading JWT from `LocalStorage` |
| `isAuthenticated === false` | `LoginScreen` (`lib/features/auth/screens/LoginScreen.tsx`), `RegistrationScreen` (`lib/features/auth/screens/RegistrationScreen.tsx`) |
| `isAuthenticated === true` | `HomeScreen` (see [13-feature-commerce.md](./13-feature-commerce.md)) |

---

## 2. `AuthContext` (`lib/core/context/AuthContext.tsx`)

```ts
export interface AuthContextValue {
  readonly token: string | null;
  readonly isHydrating: boolean;
  readonly isAuthenticated: boolean;
  readonly signIn: (token: string) => Promise<void>;
  readonly signOut: (reason?: string) => Promise<void>;
}
```

- Hydrates the JWT from `LocalStorage.getToken()` on mount.
- `signIn(token)` persists the token, resets the `ApiClient` single-shot `401` guard (`resetUnauthorizedGuard()`), and sets `token` state.
- `signOut(reason?)` clears the stored token, resets `token` to `null`, and displays `Toaster.showError(reason)` when provided.
- Registers `setUnauthorizedHandler(() => signOut(t('errors.unauthorized')))` with `ApiClient` on mount and cleans up on unmount.

---

## 3. Feature Hooks & Validation

| Module | File Path | Purpose |
| --- | --- | --- |
| `useLogin` | `lib/features/auth/hooks/useLogin.ts` | Manages email/password state, visibility toggle, field validation, `AuthApiClient.loginUser`, `signIn`, and success/error toasts. |
| `useRegister` | `lib/features/auth/hooks/useRegister.ts` | Manages fullName/phone/email/password state, validation, `AuthApiClient.registerUser` (`rePassword: password`), `signIn`, and toasts. |
| `Validation` | `lib/core/utils/Validation.ts` | Email regex, password `>= 6` chars, full name `>= 3` chars, Egyptian phone regex (`/^01[0125][0-9]{8}$/`). |

---

## 4. API & Types

- `lib/features/auth/api/AuthApiClient.ts`
  - `loginUser(payload: LoginRequest): Promise<AuthResponse>` → `POST /api/v1/auth/signin`
  - `registerUser(payload: RegisterRequest): Promise<AuthResponse>` → `POST /api/v1/auth/signup`
- `lib/features/auth/types.ts` — `LoginRequest`, `RegisterRequest`, `AuthUser`, `AuthResponse`

See [09-network-layer.md](./09-network-layer.md) for full network details.

---

## 5. Deterministic `testID` Map

| Screen | Element | `testID` |
| --- | --- | --- |
| Boot | Hydration view | `app.bootView` |
| `LoginScreen` | Email input / error | `login.input.email` · `login.input.email.error` |
| `LoginScreen` | Password input / error | `login.input.password` · `login.input.password.error` |
| `LoginScreen` | Toggle password button | `login.button.togglePassword` |
| `LoginScreen` | Submit button | `login.button.submit` |
| `LoginScreen` | Create Account link | `login.link.createAccount` |
| `RegistrationScreen` | Full name input | `register.input.fullName` |
| `RegistrationScreen` | Phone input | `register.input.phone` |
| `RegistrationScreen` | Email input | `register.input.email` |
| `RegistrationScreen` | Password input | `register.input.password` |
| `RegistrationScreen` | Toggle password button | `register.button.togglePassword` |
| `RegistrationScreen` | Submit button | `register.button.submit` |
| `RegistrationScreen` | Sign in link | `register.link.signIn` |

---

## 6. Cross-Feature Integration

| Feature | Integration |
| --- | --- |
| `commerce` ([13-feature-commerce.md](./13-feature-commerce.md)) | Unlocks `HomeScreen` after sign-in/sign-up. Receives `401` logout triggers from protected commerce endpoints (`wishlistApi`, `cartApi`). |

---

## 7. Localization & Known Gaps

- Uses `auth.*`, `auth.errors.*`, `common.brandName`, and `errors.*` keys in `assets/translations/{en,ar}.json`.
- **Known Gaps:** Forgot/Reset Password flows are out of scope. Token persistence uses `AsyncStorage` (follow-up: migrate to `react-native-keychain` per `DEC-001`/`RSK-002`).
