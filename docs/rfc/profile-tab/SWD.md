# SWD — Account / Profile Tab (`ProfileTab` — Screen 11)

| Field | Value |
| --- | --- |
| **RFC ID** | `RFC-002` |
| **Feature Slug** | `profile-tab` |
| **Document Type** | Software Design Document (Stage 3) |
| **Status** | `Draft — Awaiting Hard Gate 3 User Approval` |
| **Author** | `mobile-architect` |
| **Platform Scope** | Android-focused (no iOS build steps) |
| **Upstream Specs** | [RFC.md](./RFC.md) · [BRD.md](./BRD.md) · [PRD.md](./PRD.md) · [HLD.md](./HLD.md) · [LLD.md](./LLD.md) |
| **Created** | 2026-12-27 |

---

## 1. Module Architecture & Dependency Boundaries

All dependencies flow downward; `lib/core/` never imports `lib/features/`, and no cross-feature internal imports are added.

```mermaid
flowchart TD
    HomeScreen["HomeScreen.tsx (activeTab !== 'Profile')"] --> RouteHeader["core/components/RouteSearchHeader.tsx"]
    HomeScreen --> ProfileTab["commerce/screens/tabs/ProfileTab.tsx"]
    ProfileTab --> ProfileShimmer["commerce/components/ProfileShimmer.tsx"]
    ProfileTab --> ChangePwModal["commerce/components/ChangePasswordModal.tsx"]
    ProfileTab --> SignOutModal["commerce/components/SignOutConfirmModal.tsx"]
    ProfileTab --> AppTextField["core/components/AppTextField.tsx"]
    ProfileTab --> AppButton["core/components/AppButton.tsx"]
    ProfileTab --> DefaultErrorView["core/components/defaults/DefaultErrorView.tsx"]
    ProfileTab --> UseProfile["commerce/hooks/useProfile.ts"]
    ChangePwModal --> UseChangePw["commerce/hooks/useChangePassword.ts"]
    UseProfile --> Validation["commerce/utils/profileValidation.ts"]
    UseChangePw --> Validation
    UseProfile --> ProfileApi["commerce/api/profileApi.ts"]
    UseChangePw --> ProfileApi
    ProfileApi --> ApiClient["core/network/ApiClient.ts"]
    UseProfile --> LocalStorage["core/local/LocalStorage.ts"]
    UseProfile --> CartSlice["order/slice/CartSlice.ts (clearCart)"]
    UseProfile --> NavRef["core/navigation/navigationRef.ts"]
```

### State Ownership Matrix

| State | Owner | Persistence |
| --- | --- | --- |
| Active tab route (`'Home' \| 'Categories' \| 'Favorite' \| 'Profile'`) | `HomeScreen.tsx` (`useState`) | Ephemeral |
| Profile fields, `editingField`, `isDirty`, `isLoading`, `isSaving`, `loadError`, `primaryAddress` | `useProfile.ts` (`useState`) | Non-sensitive display cache (`user_profile`) in `LocalStorage` |
| Change Password modal form (`currentPassword`, `password`, `rePassword`, visibility toggles) | `useChangePassword.ts` (`useState`) | **Never persisted**; cleared on close/success |
| Sign Out modal visibility | `ProfileTab.tsx` / `useProfile.ts` | Ephemeral |
| Auth JWT token | `LocalStorage` (`'token'`) via `AuthApiClient` / `ApiClient` | Cleared unconditionally on `401` or Sign Out |
| Cart items & badge count | Redux Toolkit `CartSlice` | Cleared via `clearCart()` on Sign Out |

---

## 2. Architectural Decision Records (ADRs)

| ADR | Decision | Alternatives Considered | Rationale & Trade-offs |
| --- | --- | --- | --- |
| `ADR-001` | Stay on existing `feat/home-tab` stack (Redux Toolkit + Axios + `LocalStorage` + `getTranslations()`). | Migrate to TanStack Query + Zustand + i18next. | Zero unnecessary dependency churn; matches `DEC-005` and keeps the diff surgical. |
| `ADR-002` | Hide `<RouteSearchHeader />` in `HomeScreen.tsx` via `Tab.Navigator` `screenListeners` (`state` event). | Move `<RouteSearchHeader />` into `HomeTab`, `CategoriesTab`, and `FavoriteTab`. | Single-file change in `HomeScreen.tsx`; leaves the other 3 tabs untouched and preserves existing props. |
| `ADR-003` | Create shared `AppTextField.tsx` in `lib/core/components/` matching `design-system/references/components.md` §2. | Inline `TextInput` wrappers inside `ProfileTab.tsx` and `ChangePasswordModal.tsx`. | Eliminates duplication across Profile & Password modal; ready for Auth screen cleanup later; zero new dependencies. |
| `ADR-004` | Use React Native `Modal` (transparent backdrop `AppColors.scrimDark`) for `ChangePasswordModal` and `SignOutConfirmModal`. | Add `@gorhom/bottom-sheet` or call raw `Alert.alert`. | Avoids adding a native dependency not yet in `package.json` while banning raw `Alert.alert` and delivering brand-styled, accessible, RTL-safe dialogs. |
| `ADR-005` | Merge `GET /api/v1/auth/verifyToken` claims with non-sensitive `LocalStorage` `'user_profile'` cache (`name`, `email`, `phone`). | Call an undocumented profile-read endpoint or leave `email`/`phone` blank. | Strictly avoids inventing endpoints while gracefully hydrating fields omitted by `verifyToken`. |
| `ADR-006` | Add `clearCart` reducer to `CartSlice.ts` for Sign Out cleanup. | Leave stale cart state in Redux after `resetToLogin()`. | Prevents next logged-in user on the same device from seeing the previous user's cart count. |
| `ADR-007` | Non-optimistic mutations for `updateMe()` and `changeMyPassword()`. | Optimistic UI updates. | Per `AGENT.md` §13 and `BRD.md` §5, account & password writes must wait for server confirmation before mutating displayed state or showing success. |

---

## 3. Error Handling & Resilience Matrix

| Failure Mode | `AppError.kind` | User-Facing Behavior | Data / State Impact |
| --- | --- | --- | --- |
| Offline / DNS failure (initial load) | `network` | `DefaultErrorView` with localized message + **Retry** CTA | No profile fabricated; retry re-runs `loadProfile()` |
| Request timeout (initial load) | `timeout` | `DefaultErrorView` + **Retry** CTA | Safe to retry |
| `401 Unauthorized` (any endpoint) | `loginRequired` | `ApiClient` interceptor calls `removeItem('token')`, shows error toast, executes `resetToLogin()` | Clean redirect to `LoginScreen`; Sign Out also clears `user_profile` & cart |
| `GET /api/v1/addresses` fails (while `verifyToken` succeeds) | Any | Silent graceful fallback (no blocking error screen) | `Your Address` renders `t.account.addressPlaceholder` |
| Validation failure (name, email, Egyptian phone, weak password, mismatch) | Client-side | Inline `AppColors.error` (`accessibilityLiveRegion="polite"`) below invalid field | API request **blocked**; typed values preserved |
| Duplicate email / server 4xx on `updateMe/` | `server` / `justMessage` | `Toaster.showError(err.message)` | User edits preserved; `isSaving = false`; Save button re-enabled |
| Wrong `currentPassword` / server 4xx on `changeMyPassword` | `server` / `justMessage` | Inline error message inside modal + `Toaster.showError(err.message)` | Modal stays open; inputs preserved so user can correct |
| Network error during Sign Out | N/A (local-only) | Still succeeds cleanly | Always removes `token` & `user_profile`, dispatches `clearCart()`, calls `resetToLogin()` |

---

## 4. Security & Privacy Controls (`AGENT.md` §§4, 7, 14, 15)

- **Masked Password Policy:** The main Profile password field displays a static constant (`'••••••••••••'`). Plaintext password is never stored, fetched, cached, or revealed in the profile screen.
- **No Sensitive Caching:** `LocalStorage` key `'user_profile'` stores only `{ name, email, phone }` (never `password`, `currentPassword`, `rePassword`, or JWT duplicates). It is removed unconditionally on Sign Out.
- **Zero PII / Secret Logging:** No `console.log`/`console.warn`/`console.error` in new code. `ApiClient.ts` already redacts `token`, `authorization`, `password`, `repassword`, and `resetcode` in dev logs. Do not log `email`, `phone`, or `name`.
- **Auth Header Handling:** `profileApi.ts` never sets `headers.token` manually; `ApiClient`'s request interceptor injects it automatically.
- **Non-Optimistic Security Writes:** Both `updateMe()` and `changeMyPassword()` wait for `2xx` confirmation; `changeMyPassword()` saves a rotated `token` if the backend returns one.
- **Zero Raw `Alert.alert`:** Confirmations use `SignOutConfirmModal` with `accessibilityViewIsModal={true}`.
- **Native / Permission Impact:** Zero new native dependencies, zero new permissions, zero Android manifest changes.

---

## 5. Performance & Accessibility Plan

- **Render Isolation:** `HomeScreen.tsx` tracks only `activeTab` string; `ProfileTab` keeps `ChangePasswordModal` and `SignOutConfirmModal` state isolated so typing in the password modal never re-renders the main profile field list.
- **Async Cleanup:** Track `isMountedRef` (or ignore-flag inside `useEffect`) in `useProfile.ts` so unmounting mid-fetch never calls `setState`.
- **Keyboard Handling:** Wrap form inside `KeyboardAvoidingView` (`behavior={Platform.OS === 'ios' ? 'padding' : 'height'}`) + `ScrollView` with `keyboardShouldPersistTaps="handled"` so Android software keyboard never obscures Save or modal submit buttons.
- **Canonical Tokens:** Zero raw hex, spacing, or `fontSize` literals. All colors, typography, spacing, radii, borders, icon sizes, and touch targets imported from `lib/core/theme/AppTheme.tsx`.
- **Touch Targets & Contrast:** Every button/pencil/eye meets `>= 48 × 48 dp` (`hitSlop={AppTouchTargets.hitSlopIcon24}` on trailing icons). All text/error/surface pairs pass WCAG AA (`>= 4.5:1`). `allowFontScaling` remains enabled.
- **RTL Readiness:** Logical properties everywhere (`flex-start`, `marginStart`/`marginEnd`, `paddingStart`/`paddingEnd`, `paddingHorizontal`), `textAlign: 'auto'`, and `log-out-outline` mirrored when `I18nManager.isRTL` is `true`.

---

## 6. Testing & Verification Blueprint (≥ 70% Coverage)

All unit/component tests mirror `lib/` under `__tests__/` and use Jest + `@testing-library/react-native` with zero `setTimeout` sleeps.

| Test File | Key Cases Verified |
| --- | --- |
| `__tests__/core/components/AppTextField.test.tsx` | `outlined`/`inverse` variants, read-only lock, focus border, inline error `accessibilityLiveRegion`, trailing pencil/eye button `48dp` + callbacks, `testID`s |
| `__tests__/features/commerce/utils/profileValidation.test.ts` | Empty name, valid/invalid email, valid/invalid Egyptian phones (`010/011/012/015`, `+20`), weak password, mismatch password |
| `__tests__/features/commerce/api/profileApi.test.ts` | Calls exact paths (`verifyToken`, `PUT /api/v1/users/updateMe/`, `PUT /api/v1/users/changeMyPassword`, `GET /api/v1/addresses`) via mocked `ApiClient`; persists rotated token on password change |
| `__tests__/features/order/slice/CartSlice.clearCart.test.ts` | `clearCart()` resets `cart`, `isLoading`, `error`, `latestRequestByProduct`, `snapshotsByProduct` |
| `__tests__/features/commerce/hooks/useProfile.test.ts` | Parallel load + cache merge, graceful address fallback, edit unlock, dirty tracking, validation blocking, non-optimistic save success/error, Sign Out clears `token`, `user_profile`, cart & calls `resetToLogin()` |
| `__tests__/features/commerce/hooks/useChangePassword.test.ts` | Validation errors, non-optimistic submit, closes & resets on 2xx, keeps open & retains inputs on error |
| `__tests__/features/commerce/components/ChangePasswordModal.test.tsx` | Renders 3 masked fields, visibility toggle, submit/cancel `testID`s, inline error |
| `__tests__/features/commerce/components/SignOutConfirmModal.test.tsx` | Confirm invokes `onConfirm`, Cancel invokes `onCancel`, disabled while `isSigningOut` |
| `__tests__/features/commerce/screens/HomeScreen.test.tsx` | `<RouteSearchHeader />` visible on `Home`/`Categories`/`Favorite`, hidden on `Profile` |
| `__tests__/features/commerce/screens/tabs/ProfileTab.test.tsx` | Shimmer while loading, populated greeting + masked password + read-only address/placeholder, edit/save flow, error/retry, Sign Out flow, RTL layout props |

Verification commands after implementation (Stage 4):
```bash
npx tsc --noEmit
npm run lint
npm test -- --coverage
```

---

## 7. Ordered Implementation Plan (Commit-Sized Slices)

1. **`feat(theme): add shared AppTextField primitive`** — `lib/core/components/AppTextField.tsx` + `AppTextField.test.tsx`.
2. **`feat(l10n): add EN/AR account translations`** — `assets/translations/en.json`, `assets/translations/ar.json`.
3. **`feat(cart): add clearCart reducer action`** — `lib/features/order/slice/CartSlice.ts` + `CartSlice.clearCart.test.ts`.
4. **`feat(profile): add profile types, validation and API client`** — `profileTypes.ts`, `profileValidation.ts`, `profileApi.ts`, `AuthApiClient.ts` metadata cache + unit tests.
5. **`feat(profile): add useProfile and useChangePassword hooks`** — `useProfile.ts`, `useChangePassword.ts` + hook unit tests.
6. **`feat(profile): add ProfileShimmer, ChangePasswordModal and SignOutConfirmModal`** — component files + component tests.
7. **`feat(profile): implement Screen 11 ProfileTab and hide search header`** — `ProfileTab.tsx`, `HomeScreen.tsx` + screen tests.

### Documentation Sync (Stage 7 — `documentation-agent`)
- Update `docs/04-theme-and-ui-components.md` (add `AppTextField` row matching `.agents/skills/design-system/references/components.md`).
- Update `docs/09-network-layer.md` (confirm `verifyToken`, `updateMe/`, `changeMyPassword`, `getAddresses` notes).
- Create walkthrough `docs/walkthroughs/YYYY-MM-DD_profile-tab.md` and update `docs/rfc/profile-tab/RFC.md` status to `Completed`.
