# LLD — Account / Profile Tab (`ProfileTab` — Screen 11)

| Field | Value |
| --- | --- |
| **RFC ID** | `RFC-002` |
| **Feature Slug** | `profile-tab` |
| **Target Screen** | Screen 11 — Account (`ProfileTab`) |
| **Document Type** | Low-Level Design (Stage 3) |
| **Status** | `Draft — Awaiting Hard Gate 3 User Approval` |
| **Author** | `mobile-architect` |
| **Platform Scope** | Android-focused (no iOS build steps) |
| **Upstream Specs** | [RFC.md](./RFC.md) · [BRD.md](./BRD.md) · [PRD.md](./PRD.md) · [HLD.md](./HLD.md) |
| **Design System** | [`.agents/skills/design-system/SKILL.md`](../../../.agents/skills/design-system/SKILL.md) (Screen 11) |
| **Created** | 2026-12-27 |

> **Stack Fidelity Note:** Per `DEC-005` (approved in `RFC-002`), this design deliberately builds on the existing `feat/home-tab` stack (`React Navigation v7`, `Redux Toolkit`, `Axios` via `lib/core/network/ApiClient.ts`, `AsyncStorage` via `lib/core/local/LocalStorage.ts`, and `getTranslations()`/`formatTemplate()` in `lib/core/utils/translations.ts`). No TanStack Query, Zustand, or i18next migration is introduced.

---

## 1. Traceability Map (`FR-*` / `AC-*` → Concrete Files & Units)

| FR / AC | Concrete Files / Units | API / State |
| --- | --- | --- |
| `FR-001`, `AC-001` | `lib/features/commerce/screens/tabs/ProfileTab.tsx`, `ProfileTab.styles.ts` | `SafeAreaView` (`edges={['top']}`), `AppColors.surface` |
| `FR-002`, `AC-001` | `lib/features/commerce/screens/HomeScreen.tsx` | Track active tab route via `screenListeners` (`state`/`focus`); hide `<RouteSearchHeader />` strictly when `activeTab === 'Profile'` |
| `FR-003`, `AC-002`, `AC-009` | `lib/features/commerce/api/profileApi.ts` (`verifyToken`, `getAddresses`), `lib/features/commerce/hooks/useProfile.ts`, `ProfileShimmer.tsx` | Parallel `Promise.allSettled([verifyToken(), getAddresses()])` + `LocalStorage` profile cache merge |
| `FR-004`, `AC-002` | `ProfileTab.tsx` (Greeting header) | `formatTemplate(t.account.welcome, { name })` + `email` subtitle |
| `FR-005`, `AC-002` | `lib/core/components/AppTextField.tsx`, `ProfileTab.tsx` | 5 `outlined` fields locked read-only by default (`editable={false}`) with `create-outline` pencil action |
| `FR-006`, `AC-003` | `useProfile.ts`, `AppTextField.tsx` | Pencil toggles `editingField` (`'name' \| 'email' \| 'phone'`), focuses via `inputRef.current?.focus()` |
| `FR-007`, `AC-005` | `profileApi.ts` (`updateMe`), `useProfile.ts`, `AppButton.tsx` | Non-optimistic `PUT /api/v1/users/updateMe/` when dirty; `isSaving` drives `AppButton` `isLoading` |
| `FR-008`, `AC-004` | `lib/features/commerce/utils/profileValidation.ts`, `useProfile.ts`, `AppTextField.tsx` | Inline `AppColors.error` messages (`accessibilityLiveRegion="polite"`); blocks submit when invalid |
| `FR-009`, `AC-011` | `profileApi.ts` (`changeMyPassword`), `lib/features/commerce/hooks/useChangePassword.ts`, `lib/features/commerce/components/ChangePasswordModal.tsx` | Non-optimistic `PUT /api/v1/users/changeMyPassword`; masked bullets `••••••••••••` in main form |
| `FR-010`, `AC-012` | `profileApi.ts` (`getAddresses`), `useProfile.ts`, `ProfileTab.tsx` | Read-only primary address string formatted from `addresses[0]`, or `t.account.addressPlaceholder` |
| `FR-011`, `AC-006`, `AC-007` | `lib/features/commerce/components/SignOutConfirmModal.tsx`, `lib/features/order/slice/CartSlice.ts` (`clearCart`), `lib/core/local/LocalStorage.ts`, `lib/core/navigation/navigationRef.ts` | RN `Modal` confirm (no raw `Alert.alert`) → `removeItem('token')`, `removeItem('user_profile')`, `dispatch(clearCart())`, `resetToLogin()` |
| `FR-012`, `AC-010` | All new styles & `assets/translations/{en,ar}.json` | Language switcher **deferred** (`DEC-004`); RTL-safe logical styles (`marginStart`, `paddingEnd`, `flex-start`, mirrored `log-out-outline`) enforced |
| `FR-013`, `AC-008` | `lib/core/network/ApiClient.ts` (existing) | Existing `401` interceptor clears `token`, shows error toast, executes `resetToLogin()` |

---

## 2. Exact Module & File Structure

No existing source files outside this list are touched. All files stay well within `AGENT.md` §9.1 budgets (≤ 400 lines/file, ≤ 100 lines JSX return, ≤ 30 lines/function or hook).

```text
lib/
├── core/
│   └── components/
│       └── AppTextField.tsx                        # [NEW] Shared outlined/inverse input primitive (~160 lines)
├── features/
│   ├── auth/
│   │   └── api/
│   │       └── AuthApiClient.ts                    # [MOD] Persist non-sensitive user_profile cache on login/signup (+10 lines)
│   ├── commerce/
│   │   ├── api/
│   │   │   └── profileApi.ts                       # [NEW] verifyToken, updateMe, changeMyPassword, getAddresses (~75 lines)
│   │   ├── components/
│   │   │   ├── ProfileShimmer.tsx                  # [NEW] Greeting + 5x RowShimmer({ height: 54 }) (~45 lines)
│   │   │   ├── ChangePasswordModal.tsx             # [NEW] Masked 3-field password modal (~150 lines)
│   │   │   └── SignOutConfirmModal.tsx             # [NEW] Brand-aligned Sign Out confirmation modal (~110 lines)
│   │   ├── hooks/
│   │   │   ├── useProfile.ts                       # [NEW] Profile hydration, edit lock, validation, save & sign-out (~170 lines)
│   │   │   └── useChangePassword.ts                # [NEW] Password modal state, validation & submit (~105 lines)
│   │   ├── screens/
│   │   │   ├── HomeScreen.tsx                      # [MOD] Hide RouteSearchHeader when active tab === 'Profile' (+12 lines)
│   │   │   └── tabs/
│   │   │       └── ProfileTab.tsx                  # [MOD] Replace #cdff60 stub with Screen 11 (~185 lines)
│   │   ├── types/
│   │   │   └── profileTypes.ts                     # [NEW] Strict TS contracts (~85 lines)
│   │   └── utils/
│   │       └── profileValidation.ts                # [NEW] Name, email, Egyptian phone, password validators (~70 lines)
│   └── order/
│       └── slice/
│           └── CartSlice.ts                        # [MOD] Add clearCart reducer action (+8 lines)
assets/
└── translations/
    ├── en.json                                     # [MOD] Add account.* namespace keys
    └── ar.json                                     # [MOD] Add matching Arabic account.* keys
__tests__/
├── core/components/
│   └── AppTextField.test.tsx                       # [NEW] Variants, read-only, error, eye/pencil a11y
└── features/
    ├── commerce/
    │   ├── api/
    │   │   └── profileApi.test.ts                  # [NEW] Endpoints, headers, error propagation
    │   ├── components/
    │   │   ├── ChangePasswordModal.test.tsx        # [NEW] Submit, mismatch, inline error, cancel
    │   │   └── SignOutConfirmModal.test.tsx        # [NEW] Confirm vs cancel callbacks
    │   ├── hooks/
    │   │   ├── useProfile.test.ts                  # [NEW] Load, fallback cache, edit, validate, save, signOut
    │   │   └── useChangePassword.test.ts           # [NEW] Validation, non-optimistic submit, error retention
    │   ├── screens/
    │   │   ├── HomeScreen.test.tsx                 # [NEW/MOD] RouteSearchHeader hidden strictly on Profile
    │   │   └── tabs/
    │   │       └── ProfileTab.test.tsx             # [NEW] Shimmer, populated, edit/save, error/retry, signOut, RTL
    │   └── utils/
    │       └── profileValidation.test.ts           # [NEW] Email, Egyptian phone, full name, password rules
    └── order/
        └── slice/
            └── CartSlice.clearCart.test.ts         # [NEW] Verifies clearCart resets cart, snapshots & errors
```

### Existing Anti-Patterns Scheduled for Cleanup
- `lib/features/commerce/screens/tabs/ProfileTab.tsx`: lime-green `#cdff60` placeholder removed completely.
- `lib/features/commerce/screens/HomeScreen.tsx`: unconditional `<RouteSearchHeader />` fixed so `ProfileTab` shows only the blue `Route` logo.

---

## 3. Strict TypeScript Data Contracts

### 3.1 Domain & API Types (`lib/features/commerce/types/profileTypes.ts`)

```ts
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

export interface ChangePasswordFormErrors {
  currentPassword?: string;
  password?: string;
  rePassword?: string;
}
```

### 3.2 Component Props Contracts

#### `AppTextFieldProps` (`lib/core/components/AppTextField.tsx`)

```ts
import type { RefObject } from 'react';
import type {
  KeyboardTypeOptions,
  ReturnKeyTypeOptions,
  TextInput,
  TextInputProps,
} from 'react-native';

export type AppTextFieldVariant = 'inverse' | 'outlined';

export interface AppTextFieldProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  variant?: AppTextFieldVariant;                     // default: 'outlined'
  placeholder?: string;
  error?: string;
  isPassword?: boolean;                              // default: false
  isPasswordVisible?: boolean;
  onTogglePasswordVisibility?: () => void;
  editable?: boolean;                                // default: true
  trailingActionIcon?: string;                       // Ionicons glyph, e.g. 'create-outline'
  trailingActionLabel?: string;                      // localized a11y label
  onTrailingActionPress?: () => void;
  inputRef?: RefObject<TextInput | null>;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: TextInputProps['autoCapitalize'];
  textContentType?: TextInputProps['textContentType'];
  autoComplete?: TextInputProps['autoComplete'];
  returnKeyType?: ReturnKeyTypeOptions;
  onSubmitEditing?: () => void;
  onBlur?: () => void;
  accessibilityHint?: string;
  testID?: string;
  trailingActionTestID?: string;
}
```

#### `ChangePasswordModalProps` (`lib/features/commerce/components/ChangePasswordModal.tsx`)

```ts
export interface ChangePasswordModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
  testID?: string;                                   // default: 'account.password.modal'
}
```

#### `SignOutConfirmModalProps` (`lib/features/commerce/components/SignOutConfirmModal.tsx`)

```ts
export interface SignOutConfirmModalProps {
  visible: boolean;
  isSigningOut?: boolean;                            // default: false
  onConfirm: () => void;
  onCancel: () => void;
  testID?: string;                                   // default: 'account.signOut.modal'
}
```

---

## 4. Verified API Layer (`lib/features/commerce/api/profileApi.ts`)

All functions import the default `apiClient` from `../../../core/network/ApiClient` (which injects the `token` header automatically, rejects `statusMsg === 'fail'`, parses failures into typed `AppError`, and handles `401` → `removeItem('token')` + `resetToLogin()`).

| Function | Method & Path | Payload | Returns | Error Semantics |
| --- | --- | --- | --- | --- |
| `verifyToken()` | `GET /api/v1/auth/verifyToken` | — | `Promise<VerifyTokenResponse>` | Rejects `AppError`; `401` auto-resets to `LoginScreen` |
| `updateMe(payload)` | `PUT /api/v1/users/updateMe/` *(trailing slash)* | `UpdateProfileRequest` | `Promise<UpdateProfileResponse>` | Non-optimistic; rejects `AppError` (e.g. duplicate email) |
| `changeMyPassword(payload)` | `PUT /api/v1/users/changeMyPassword` | `ChangePasswordRequest` | `Promise<ChangePasswordResponse>` | Non-optimistic; if response returns `token`, persist via `saveItem('token', token)` |
| `getAddresses()` | `GET /api/v1/addresses` | — | `Promise<AddressesResponse>` | Read-only; failure falls back gracefully to empty address placeholder without blocking profile |

### `RSK-001` Resolution — Hydrating `email` and `phone`
`GET /api/v1/auth/verifyToken` returns `{ message, decoded: { id, name, role } }` and may omit `email` and `phone`.
- **Strategy:** Store non-sensitive `CachedUserMetadata` (`{ name, email, phone }` — **never** password or token) under key `'user_profile'` via `saveObject('user_profile', ...)` inside:
  1. `AuthApiClient.ts` (`loginUser` and `registerUser`) using `response.data.user` / request `email`/`phone`.
  2. `useProfile.ts` after a successful `updateMe()` response.
- On `ProfileTab` load, merge `verifyToken().decoded` (authoritative `id`, `name`, `role`) with cached `user_profile` (`email`, `phone` fallback). If still absent, display `''` with localized placeholder so the user can fill and save cleanly.
- On Sign Out, call `removeItem('user_profile')` alongside `removeItem('token')`.

---

## 5. `HomeScreen.tsx` Header Visibility Fix (`FR-002`)

Instead of refactoring the other 3 tabs (which would touch unrelated files), track the active tab route cleanly inside `HomeScreen.tsx` using React Navigation's `screenListeners`:

```tsx
const [activeTab, setActiveTab] = useState<keyof HomeTabParamList>('Home');
const showSearchHeader = activeTab !== 'Profile';

// Inside HomeScreen return:
<View style={styles.scaffold}>
  {showSearchHeader ? <RouteSearchHeader cartCount={cartCount} /> : null}
  <Tab.Navigator
    screenListeners={{
      state: e => {
        const navState = e.data.state;
        const route = navState.routes[navState.index];
        if (route?.name) {
          setActiveTab(route.name as keyof HomeTabParamList);
        }
      },
    }}
    ...
  >
```
- `Home`, `Categories`, `Favorite`: `<RouteSearchHeader cartCount={cartCount} />` remains visible and unchanged.
- `Profile`: `<RouteSearchHeader />` unmounts; `ProfileTab` owns `SafeAreaView` (`edges={['top']}`) and renders only the blue `Route` wordmark (`AppAssets.routeLogoBlue`, `alignSelf: 'flex-start'`).
- Bottom tab bar height, icons, and styling remain untouched.

---

## 6. Screen 11 Layout Hierarchy & Component Reuse

```text
SafeAreaView (edges={['top']}, backgroundColor: AppColors.surface, testID="account.screen")
├── Brand Logo Header (paddingHorizontal: AppSpacing.screenGutter, paddingTop: AppSpacing.xs)
│   └── Image (AppAssets.routeLogoBlue, width: 68, height: 24, alignSelf: 'flex-start', resizeMode: 'contain')
├── [isLoading] -> ProfileShimmer (greeting bar + 5x RowShimmer({ height: 54 }))
├── [loadError && !profile] -> DefaultErrorView ({ error: loadError, onRetry: reloadProfile })
└── [profile loaded] -> KeyboardAvoidingView (flex: 1, behavior: 'padding' / 'height')
    └── ScrollView (keyboardShouldPersistTaps="handled", padding: AppSpacing.screenGutter, paddingBottom: AppSpacing.xl)
        ├── Greeting Header (marginTop: AppSpacing.md, marginBottom: AppSpacing.xl)
        │   ├── Text (formatTemplate(t.account.welcome, { name: profile.name }), AppTypography.titleSmall, AppColors.textPrimary)
        │   └── Text (profile.email, AppTypography.bodyMedium, AppColors.textSecondary, marginTop: AppSpacing.xxs)
        ├── Profile Fields (gap: AppSpacing.lg)
        │   ├── AppTextField (variant="outlined", label=t.account.fullNameLabel, editable={editingField === 'name'}, trailingActionIcon="create-outline")
        │   ├── AppTextField (variant="outlined", label=t.account.emailLabel, editable={editingField === 'email'}, keyboardType="email-address", autoCapitalize="none", trailingActionIcon="create-outline")
        │   ├── AppTextField (variant="outlined", label=t.account.passwordLabel, value="••••••••••••", editable={false}, trailingActionIcon="create-outline", onTrailingActionPress=openPasswordModal)
        │   ├── AppTextField (variant="outlined", label=t.account.phoneLabel, editable={editingField === 'phone'}, keyboardType="phone-pad", trailingActionIcon="create-outline")
        │   └── AppTextField (variant="outlined", label=t.account.addressLabel, value={primaryAddress}, placeholder={t.account.addressPlaceholder}, editable={false})
        ├── [isDirty] AppButton (variant="primary", title=t.account.saveChanges, isLoading={isSaving}, onPress=saveProfile, marginTop: AppSpacing.xl)
        └── Sign Out Footer (marginTop: AppSpacing.xl)
            └── Pressable (minHeight: AppTouchTargets.minSize, flexDirection: 'row', alignItems: 'center', gap: AppSpacing.xs, testID="account.button.signOut")
                ├── Ionicons ('log-out-outline', AppIconSizes.md, AppColors.error, mirrored in RTL)
                └── Text (t.account.signOut, AppTypography.bodyLarge, AppColors.error)
├── ChangePasswordModal (visible={isPasswordModalVisible})
└── SignOutConfirmModal (visible={isSignOutModalVisible})
```

### Reuse Table (`lib/core/components/` & `lib/core/theme/`)
| Need | Existing Primitive / Token Reused | New Addition? |
| --- | --- | --- |
| Primary CTA (`Save Changes`, modal submits) | `AppButton` (`lib/core/components/AppButton.tsx`) | No |
| Outlined profile & modal inputs | `AppTextField` (`lib/core/components/AppTextField.tsx`) | **Yes** (shared primitive per `references/components.md` §2) |
| Shimmer rows | `RowShimmer` (`lib/core/components/shimmer/RowShimmer.tsx`) | Wrapped by `ProfileShimmer.tsx` |
| Initial load failure | `DefaultErrorView` (`lib/core/components/defaults/DefaultErrorView.tsx`) | No |
| Success/error feedback | `Toaster` (`lib/core/utils/Toaster.ts`) | No |
| Brand logo | `AppAssets.routeLogoBlue` | No |
| Confirmation & password dialogs | React Native `Modal` (transparent backdrop `AppColors.scrimDark`, `AppRadii.xl` card/sheet) | Yes (`ChangePasswordModal`, `SignOutConfirmModal`) — zero raw `Alert.alert`, zero new `@gorhom/bottom-sheet` dependency |

---

## 7. Complete `testID` & Accessibility Contract

| Control | `testID` | `accessibilityRole` | `accessibilityLabel` | Min Target |
| --- | --- | --- | --- | --- |
| Root screen container | `account.screen` | — | — | Full screen |
| Shimmer container | `account.shimmer` | `progressbar` | `t.common.loading` | — |
| Full Name input | `account.input.fullName` | `text` | `t.account.fullNameLabel` | `minHeight: 54` |
| Full Name edit pencil | `account.edit.fullName` | `button` | `t.account.editFullNameLabel` | `48 × 48` (`hitSlopIcon24`) |
| E-mail input | `account.input.email` | `text` | `t.account.emailLabel` | `minHeight: 54` |
| E-mail edit pencil | `account.edit.email` | `button` | `t.account.editEmailLabel` | `48 × 48` (`hitSlopIcon24`) |
| Password input (masked) | `account.input.password` | `text` | `t.account.passwordLabel` | `minHeight: 54` |
| Password edit pencil | `account.edit.password` | `button` | `t.account.changePasswordLabel` | `48 × 48` (`hitSlopIcon24`) |
| Mobile Number input | `account.input.phone` | `text` | `t.account.phoneLabel` | `minHeight: 54` |
| Mobile Number edit pencil | `account.edit.phone` | `button` | `t.account.editPhoneLabel` | `48 × 48` (`hitSlopIcon24`) |
| Address field (read-only) | `account.input.address` | `text` | `t.account.addressLabel` | `minHeight: 54` |
| Save Changes CTA | `account.button.save` | `button` | `t.account.saveChanges` | `minHeight: 52` |
| Sign Out row | `account.button.signOut` | `button` | `t.account.signOut` | `minHeight: 48` |
| Change Password modal | `account.password.modal` | — | `t.account.changePasswordTitle` | Modal (`accessibilityViewIsModal`) |
| Current password input | `account.password.current` | `text` | `t.account.currentPasswordLabel` | `minHeight: 54` |
| New password input | `account.password.new` | `text` | `t.account.newPasswordLabel` | `minHeight: 54` |
| Confirm password input | `account.password.confirm` | `text` | `t.account.confirmPasswordLabel` | `minHeight: 54` |
| Update Password submit | `account.password.submit` | `button` | `t.account.updatePassword` | `minHeight: 52` |
| Cancel password modal | `account.password.cancel` | `button` | `t.account.cancel` | `minHeight: 48` |
| Sign Out modal | `account.signOut.modal` | — | `t.account.signOutConfirmTitle` | Modal (`accessibilityViewIsModal`) |
| Confirm Sign Out | `account.signOut.confirm` | `button` | `t.account.signOutConfirmAction` | `minHeight: 48` |
| Cancel Sign Out | `account.signOut.cancel` | `button` | `t.account.cancel` | `minHeight: 48` |

### WCAG AA & RTL Notes
- `AppColors.error` (`#D32F2F`) on `AppColors.surface` (`#FFFFFF`) = **4.98:1** (AA).
- `AppColors.textPrimary` (`#06004F`) on `AppColors.surface` = **18.74:1** (AAA).
- `AppColors.textSecondary` (`rgba(6,0,79,0.60)`) on `AppColors.surface` = **5.32:1** (AA).
- All inline validation errors render with `accessibilityLiveRegion="polite"`.
- Logical styles only: `alignSelf: 'flex-start'`, `marginStart`/`marginEnd`, `paddingStart`/`paddingEnd`, `paddingHorizontal`. `log-out-outline` applies `transform: [{ scaleX: -1 }]` when `I18nManager.isRTL` is `true`.

---

## 8. Localization Keys (`assets/translations/en.json` & `ar.json`)

> **Implementation Note (QA `OBS-001`):** In the implemented code, translation keys were placed under the **`profile.*`** namespace (matching the tab/feature name) rather than `account.*`. Both `en.json` and `ar.json` contain matching `profile.*` keys.

Add matching `profile` namespace object in both files (zero raw strings in JSX):

- `welcome` (`"Welcome, {{name}}"` / `"أهلاً، {{name}}"`)
- `fullNameLabel`, `emailLabel`, `passwordLabel`, `phoneLabel`, `addressLabel`
- `addressPlaceholder` (`"No address saved yet"` / `"لا يوجد عنوان محفوظ بعد"`)
- `editFullNameLabel`, `editEmailLabel`, `changePasswordLabel`, `editPhoneLabel`
- `saveChanges`, `profileUpdated`
- `changePasswordTitle`, `currentPasswordLabel`, `newPasswordLabel`, `confirmPasswordLabel`, `updatePassword`, `passwordUpdated`
- `signOut`, `signOutConfirmTitle`, `signOutConfirmMessage`, `signOutConfirmAction`, `cancel`
- `showPassword`, `hidePassword`
- Validation keys: `validationNameRequired`, `validationEmailInvalid`, `validationPhoneInvalid`, `validationPasswordCurrentRequired`, `validationPasswordWeak`, `validationPasswordMismatch`

---

## 9. Mermaid Sequence Diagrams

### 9.1 Load Profile (with Parallel Addresses & Fallback Cache)

```mermaid
sequenceDiagram
    participant U as User
    participant P as ProfileTab / useProfile
    participant L as LocalStorage
    participant A as profileApi / ApiClient
    participant B as Backend (/api/v1)

    U->>P: Opens Profile tab (RouteSearchHeader hidden)
    P->>P: setIsLoading(true) -> renders ProfileShimmer
    par Verify token & fetch addresses
        P->>A: verifyToken()
        A->>B: GET /api/v1/auth/verifyToken (token header)
    and
        P->>A: getAddresses()
        A->>B: GET /api/v1/addresses (token header)
    and
        P->>L: getItem('user_profile')
    end
    alt verifyToken 200 OK
        B-->>A: { decoded: { id, name, role } }
        P->>P: Merge decoded + cached email/phone + addresses[0]
        P-->>U: Render Greeting + 5 read-only AppTextFields
    else verifyToken 401
        B-->>A: 401 Unauthorized
        A->>L: removeItem('token')
        A-->>U: Toaster.showError + resetToLogin()
    else Network / 5xx error
        B-->>A: AppError
        P-->>U: Render DefaultErrorView with Retry button
    end
```

### 9.2 Edit & Save Profile (Non-Optimistic)

```mermaid
sequenceDiagram
    participant U as User
    participant P as ProfileTab / useProfile
    participant V as profileValidation
    participant A as profileApi / ApiClient
    participant L as LocalStorage
    participant B as Backend (/api/v1)

    U->>P: Taps pencil on Email -> field unlocks & focuses
    U->>P: Types new email -> isDirty = true ("Save Changes" shown)
    U->>P: Taps "Save Changes"
    P->>V: validateProfileForm({ name, email, phone })
    alt Validation fails
        V-->>P: ProfileFormErrors
        P-->>U: Inline AppColors.error messages (no API call)
    else Valid
        P->>P: setIsSaving(true) (AppButton disabled + spinner)
        P->>A: updateMe({ name, email, phone })
        A->>B: PUT /api/v1/users/updateMe/
        alt 2xx Success
            B-->>A: Updated user object
            P->>L: saveObject('user_profile', updated)
            P->>P: Commit values, lock fields, isDirty = false
            P-->>U: Toaster.showSuccess(t.account.profileUpdated)
        else Error (e.g. duplicate email / network)
            B-->>A: AppError
            P->>P: Keep user edits intact, setIsSaving(false)
            P-->>U: Toaster.showError(err.message)
        end
    end
```

### 9.3 Change Password Modal (Non-Optimistic)

```mermaid
sequenceDiagram
    participant U as User
    participant P as ProfileTab
    participant M as ChangePasswordModal / useChangePassword
    participant A as profileApi / ApiClient
    participant L as LocalStorage
    participant B as Backend (/api/v1)

    U->>P: Taps password pencil icon
    P->>M: visible = true
    U->>M: Enters currentPassword, password, rePassword & taps "Update Password"
    M->>M: Validate non-empty current, strong password, matching rePassword
    alt Invalid
        M-->>U: Inline AppColors.error (keep typed inputs)
    else Valid
        M->>A: changeMyPassword({ currentPassword, password, rePassword })
        A->>B: PUT /api/v1/users/changeMyPassword
        alt 2xx Success
            B-->>A: { message, token? }
            opt response.token present
                M->>L: saveItem('token', response.token)
            end
            M->>M: Clear form & close modal
            M-->>U: Toaster.showSuccess(t.account.passwordUpdated)
        else Error / Wrong currentPassword
            B-->>A: AppError
            M-->>U: Inline/toast error, keep modal open & inputs intact
        end
    end
```

### 9.4 Sign Out Confirmation

```mermaid
sequenceDiagram
    participant U as User
    participant P as ProfileTab
    participant M as SignOutConfirmModal
    participant L as LocalStorage
    participant R as Redux Store (CartSlice)
    participant N as navigationRef

    U->>P: Taps "Sign Out"
    P->>M: visible = true
    alt User taps Cancel
        U->>M: Cancel
        M-->>P: visible = false (session intact)
    else User taps Confirm
        U->>M: Confirm
        P->>L: removeItem('token')
        P->>L: removeItem('user_profile')
        P->>R: dispatch(clearCart())
        P->>N: resetToLogin()
        N-->>U: Resets stack to LoginScreen (index: 0)
    end
```
