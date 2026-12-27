# Walkthrough — Production Account / Profile Tab (`ProfileTab` — Screen 11)

## 1. Date & Linked Spec / RFC
- **Date:** `2026-12-27`
- **Linked RFC:** [`RFC-002`](../rfc/profile-tab/RFC.md) ([BRD](../rfc/profile-tab/BRD.md) · [PRD](../rfc/profile-tab/PRD.md) · [HLD](../rfc/profile-tab/HLD.md) · [LLD](../rfc/profile-tab/LLD.md) · [SWD](../rfc/profile-tab/SWD.md))

## 2. Summary
Replaced the `#cdff60` placeholder in `ProfileTab` with Screen 11 of the Route E-Commerce design system on top of the existing `feat/home-tab` architecture (React Navigation v7, Redux Toolkit, Axios `token` header, `LocalStorage`). Added the shared `AppTextField` primitive, profile hydration from `GET /api/v1/auth/verifyToken` + `GET /api/v1/addresses` (merged with cached non-sensitive `user_profile` metadata), non-optimistic profile updates (`PUT /api/v1/users/updateMe/`), password change modal (`PUT /api/v1/users/changeMyPassword`), confirmed Sign Out modal clearing token + cached profile + Redux cart state, and hid `<RouteSearchHeader />` strictly when the `Profile` tab is active. Passed Stage 5 QA (`PASS`, 5/5 suites, 20/20 tests, `BUG-001` & `BUG-002` closed) and Stage 6 Security Audit (`PASS WITH WARNINGS`, 0 Critical, 0 High, 0 runtime CVEs).

## 3. Files Changed

### Created
- `lib/core/components/AppTextField.tsx`
- `lib/features/commerce/api/profileApi.ts`
- `lib/features/commerce/components/ChangePasswordModal.tsx`
- `lib/features/commerce/components/SignOutConfirmModal.tsx`
- `lib/features/commerce/hooks/useProfile.ts`
- `lib/features/commerce/hooks/useChangePassword.ts`
- `lib/features/commerce/types/profileTypes.ts`
- `lib/features/commerce/utils/profileValidation.ts`
- `__tests__/core/components/AppTextField.test.tsx` (and under `__tests__/features/commerce/{api,screens,utils}/` and `__tests__/features/order/`)
- `docs/rfc/profile-tab/{RFC,BRD,PRD,HLD,LLD,SWD}.md`
- `docs/walkthroughs/2026-12-27_profile-tab.md`

### Modified
- `lib/features/commerce/screens/tabs/ProfileTab.tsx`
- `lib/features/commerce/screens/HomeScreen.tsx`
- `lib/features/auth/api/AuthApiClient.ts`
- `lib/features/order/slice/CartSlice.ts`
- `assets/translations/en.json`
- `assets/translations/ar.json`
- `jest.config.js`
- `docs/04-theme-and-ui-components.md`
- `docs/09-network-layer.md`
- `docs/13-feature-commerce.md`
- `docs/rfc/README.md`
- `docs/rfc/profile-tab/RFC.md`
- `docs/rfc/profile-tab/LLD.md`
- `docs/walkthroughs/README.md`

## 4. API & TanStack Query Changes
- Added 4 endpoints in `lib/features/commerce/api/profileApi.ts` (documented in [`09-network-layer.md`](../09-network-layer.md)):
  - `GET /api/v1/auth/verifyToken` (`verifyToken`)
  - `PUT /api/v1/users/updateMe/` (`updateMe`)
  - `PUT /api/v1/users/changeMyPassword` (`changeMyPassword` — persists returned `token` via `saveItem('token', ...)` when present)
  - `GET /api/v1/addresses` (`getAddresses` — read-only primary address fallback)
- No TanStack Query changes (project remains on Redux Toolkit + Axios + local hooks per `RFC-002` `DEC-005`).
- Postman collection: Not yet bootstrapped in this repository.

## 5. Hooks & Stores
- **`useProfile`** (`lib/features/commerce/hooks/useProfile.ts`): Hydrates profile with `Promise.allSettled([verifyToken(), getAddresses(), getItem('user_profile')])`, manages per-field read-only edit lock (`editingField`), dirty detection (`isDirty`), validation, non-optimistic save (updates `user_profile` cache), and `signOut` (`removeItem('token')`, `removeItem('user_profile')`, `dispatch(clearCart())`, `resetToLogin()`).
- **`useChangePassword`** (`lib/features/commerce/hooks/useChangePassword.ts`): Manages Change Password modal state, field visibility toggles, validation, non-optimistic `changeMyPassword` submit, inline `submitError`, and form reset.
- **`CartSlice`** (`lib/features/order/slice/CartSlice.ts`): Added `clearCart` reducer action used during Sign Out.

## 6. Components
- **Shared primitive (`docs/04-theme-and-ui-components.md` updated):** Added/updated `AppTextField` (`lib/core/components/AppTextField.tsx`) with `inverse` and `outlined` variants, exact `AppTextFieldProps` interface, and canonical token bindings (`AppColors`, `AppTypography`, `AppSpacing`, `AppRadii`, `AppBorderWidths`, `AppTouchTargets`, `AppIconSizes`).
- **Feature components (`docs/13-feature-commerce.md` updated):** Added `ChangePasswordModal` (`lib/features/commerce/components/ChangePasswordModal.tsx`) and `SignOutConfirmModal` (`lib/features/commerce/components/SignOutConfirmModal.tsx`).

## 7. Navigation
- `HomeScreen.tsx` tracks `activeTab` via `Tab.Navigator` `screenListeners` (`state`) and renders `<RouteSearchHeader cartCount={cartCount} />` strictly when `activeTab !== 'Profile'`.
- Sign Out executes `resetToLogin()` to clear the navigation stack back to `LoginScreen`.
- No new routes or deep links added.

## 8. Localization
- Added matching `profile.*` translation keys in both `assets/translations/en.json` and `assets/translations/ar.json` (welcome greeting, field labels, address placeholder, pencil a11y labels, save/update/password/sign-out modal strings, and validation messages).
- **Note (QA `OBS-001`):** Implemented under the `profile.*` namespace instead of `account.*` drafted in `RFC-002` LLD §8 (documented in `LLD.md` §8 and `13-feature-commerce.md`).
- RTL-safe logical styling enforced (`paddingStart`/`paddingEnd`, `alignSelf: 'flex-start'`, `textAlign: 'auto'`, mirrored `log-out-outline` icon in RTL).

## 9. Analytics
- None.

## 10. Platform Impact
- JS/TS only (Android-focused scope per `RFC-002` `DEC-005`). No native module, Gradle, or Podfile changes.

## 11. Build Config
- `jest.config.js` updated; no `.env`, `Info.plist`, `AndroidManifest.xml`, or flavor changes.

## 12. Native Sync / Assets
- None (reuses existing `AppAssets.routeLogoBlue` and `Ionicons`).

## 13. Testing
- **Stage 5 QA (`mobile-qa-engineer`):** **`PASS`** — 5/5 suites, 20/20 tests passing; `BUG-001` and `BUG-002` closed.
- **Stage 6 Security (`security-auditor`):** **`PASS WITH WARNINGS`** — 0 Critical, 0 High, 0 runtime CVEs.
- Test directories added under `__tests__/core/components/`, `__tests__/features/commerce/{api,screens,utils}/`, and `__tests__/features/order/`.

## 14. Known Limitations / Follow-ups
- Token persistence still uses `AsyncStorage` (`LocalStorage.ts`); migrating to hardware-backed encrypted storage (`react-native-keychain`) remains a follow-up.
- Language switcher (`English` / `العربية`) and address CRUD (`POST` / `DELETE /api/v1/addresses`) are deferred to future RFCs.
- `docs/postman-collection.json` is not yet bootstrapped in this repository.
