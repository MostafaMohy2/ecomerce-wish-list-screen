# PRD — Account / Profile Tab (`ProfileTab` — Screen 11)

| Field | Value |
| --- | --- |
| **Feature Slug** | `profile-tab` |
| **Target Screen** | Screen 11 — Account (`ProfileTab`) |
| **Document Type** | Product Requirements Document (Stage 1) |
| **Status** | `Approved — Hard Gate 1 (2026-12-27)` |
| **Design Reference** | [`.agents/skills/design-system/references/screens.md`](../../../.agents/skills/design-system/references/screens.md) (Screen 11) |
| **Created** | 2026-12-27 |

---

## 1. User Stories

| ID | Story | Traces To |
| --- | --- | --- |
| `US-001` | As an authenticated customer, I want to see my greeting, email, and saved profile fields on the Account tab so that I can verify my account information at a glance. | `BR-001` |
| `US-002` | As an authenticated customer, I want a clean Account header showing only the Route logo so that the screen feels focused and matches the app design. | `BR-002` |
| `US-003` | As an authenticated customer, I want to tap the edit icon next to my name, email, or phone, update the value, and save changes so that my account stays accurate. | `BR-003` |
| `US-004` | As an authenticated customer, I want to sign out with confirmation so that I can protect my account or switch users on a shared device. | `BR-004` |
| `US-005` | As an authenticated customer, I want to tap the password edit icon to securely update my password via a modal/sheet. | `BR-005` |
| `US-006` | As an authenticated customer, I want to view my primary saved address (or a clear placeholder if none). | `BR-006` |
| `US-007` | *[DEFERRED — Gate 1]* As an Arabic or English speaker, I want to switch languages (`English` / `العربية`) from my Account screen. | `BR-007` |

---

## 2. Functional Requirements (`FR-*`)

| ID | Requirement | Traces To |
| --- | --- | --- |
| `FR-001` | Render `ProfileTab` inside `HomeScreen`'s `Profile` tab with `SafeAreaView` (`edges={['top']}`) and canonical `AppColors.surface` background. | `BR-001` |
| `FR-002` | Hide `<RouteSearchHeader />` when the active bottom tab is `Profile`; display only the blue `Route` wordmark aligned to start (`flex-start`) at the top of `ProfileTab`. | `BR-002` |
| `FR-003` | On mount, fetch session verification (`GET /api/v1/auth/verifyToken`) and merge with cached user profile metadata (and optional `GET /api/v1/addresses` if in scope). | `BR-001`, `BR-008` |
| `FR-004` | Display a greeting header: `"Welcome, <name>"` (`AppTypography.titleSmall`, `AppColors.textPrimary`) and email subtitle (`AppTypography.bodyMedium`, `AppColors.textSecondary`). | `BR-001` |
| `FR-005` | Render 5 outlined profile fields (`Your full name`, `Your E-mail`, `Your password`, `Your mobile number`, `Your Address`), locked/read-only by default with trailing `create-outline` pencil actions. | `BR-001`, `BR-003` |
| `FR-006` | Tapping the edit pencil on Full Name, E-mail, or Mobile Number unlocks and focuses that field (`AppColors.borderStrong` + `AppBorderWidths.medium`). | `BR-003` |
| `FR-007` | When any editable field is dirty, display a primary `"Save Changes"` CTA (`minHeight: 52`). Validate fields before calling `PUT /api/v1/users/updateMe/` with `{ name, email, phone }`. Show inline `ActivityIndicator` while submitting; disable button until response resolves (non-optimistic). | `BR-003` |
| `FR-008` | Show inline validation errors (`AppColors.error`, `AppTypography.bodySmall`, `accessibilityLiveRegion="polite"`) below invalid fields (`name` non-empty, valid `email`, valid Egyptian `phone`). | `BR-003` |
| `FR-009` | Password field always displays static masked bullets (`••••••••••••`). Tapping its pencil opens a Change Password modal/sheet with `currentPassword`, `password`, and `rePassword` calling `PUT /api/v1/users/changeMyPassword` (non-optimistic, inline validation, masked inputs). | `BR-005` |
| `FR-010` | Address field displays the primary saved address string from `GET /api/v1/addresses` in **read-only** mode, or a muted placeholder (`No address saved yet`) when empty. No address pencil/edit action is required in MVP. | `BR-006` |
| `FR-011` | Render a `Sign Out` footer row (`log-out-outline`, `AppColors.error`). Pressing opens a confirmation dialog/sheet; confirming clears `token` (and cached user data) from `LocalStorage`, resets Redux cart state, and calls `resetToLogin()`. | `BR-004` |
| `FR-012` | *[DEFERRED — Gate 1]* Language Switcher row (`English` / `العربية`) deferred to a future app-wide i18n RFC; RTL-safe logical styling remains required on all elements. | `BR-007` |
| `FR-013` | On HTTP `401` during initial load or any mutation, rely on `ApiClient` interceptor to clear token and execute `resetToLogin()`. | `BR-008` |

---

## 3. Screen 11 Layout & Visual Specification

Aligned with [`.agents/skills/design-system/references/screens.md`](../../../.agents/skills/design-system/references/screens.md) (Screen 11 — Account):

```text
SafeAreaView (edges=['top'], backgroundColor: AppColors.surface)
├── Brand Logo Header (paddingHorizontal: AppSpacing.screenGutter, paddingTop: AppSpacing.xs)
│   └── Image (blue Route wordmark, width: 66–80dp, height: 24dp, alignSelf: 'flex-start')
├── KeyboardAvoidingView (flex: 1)
│   └── ScrollView (keyboardShouldPersistTaps="handled", padding: AppSpacing.screenGutter)
│       ├── Greeting Header (marginTop: AppSpacing.md, marginBottom: AppSpacing.xl)
│       │   ├── "Welcome, <name>" (AppTypography.titleSmall, AppColors.textPrimary)
│       │   └── "<email>" (AppTypography.bodyMedium, AppColors.textSecondary)
│       ├── Profile Fields (gap: AppSpacing.lg)
│       │   ├── Outlined Field: Your full name + trailing pencil icon
│       │   ├── Outlined Field: Your E-mail + trailing pencil icon
│       │   ├── Outlined Field: Your password (••••••••••••) + trailing pencil icon
│       │   ├── Outlined Field: Your mobile number + trailing pencil icon
│       │   └── Outlined Field: Your Address (read-only; placeholder if empty)
│       ├── Conditional "Save Changes" Button (primary, shown when dirty)
│       └── Account Utilities Footer (marginTop: AppSpacing.xl, gap: AppSpacing.sm)
│           └── Sign Out Row (log-out-outline + AppColors.error text)
│   └── Change Password Modal / Sheet (triggered by password pencil icon)
│       ├── Current Password, New Password, Confirm New Password (masked)
│       └── Submit ("Update Password") + Cancel actions
└── BottomTabBar (persistent from HomeScreen; Profile icon active in white circle)
```

### Canonical Design Tokens
- Background: `AppColors.surface`
- Primary ink: `AppColors.textPrimary`; secondary ink: `AppColors.textSecondary`
- Field containers: `minHeight: 54`, `AppRadii.lg`, `AppBorderWidths.thin`, `AppColors.borderMuted` (`AppColors.borderStrong` + `AppBorderWidths.medium` when editing; `AppColors.borderError` when invalid)
- Validation & Sign Out ink: `AppColors.error` (WCAG AA compliant on white)
- Pencil icon: `Ionicons` `create-outline`, `AppIconSizes.sm`, `AppTouchTargets.hitSlopIcon24`

---

## 4. UI States

| State | Expected Behavior |
| --- | --- |
| **Loading (Shimmer)** | Greeting bar shimmer + 5× row shimmers (`height: 54`) while initial profile verification request is pending. |
| **Populated** | Greeting + locked fields populated; `"Save Changes"` hidden until a field is modified. |
| **Empty (Optional Fields)** | Missing address displays muted placeholder (`AppColors.textPlaceholder`) rather than blank space. |
| **Validation Error** | Inline error below invalid field in `AppColors.error` (`accessibilityLiveRegion="polite"`), submission blocked. |
| **API / Network Error** | Initial load failure renders error state with `"Retry"` button; mutation failure shows error toast/snackbar and preserves user edits so nothing is lost. |
| **Offline** | Clear offline/network error message on load or save; Sign Out remains fully functional locally. |
| **EN (LTR) & AR (RTL)** | Brand logo aligns start (`flex-start`) and never mirrors; pencil icons sit at logical end; `log-out-outline` mirrors in RTL; email/phone inputs remain cleanly readable in RTL. |

---

## 5. Interactive Elements & `testID` Contract

| Control | Min Touch Target | `testID` |
| --- | --- | --- |
| Root screen container | — | `account.screen` |
| Full Name input / edit pencil | `minHeight: 54` / `48 × 48` | `account.input.fullName` / `account.edit.fullName` |
| E-mail input / edit pencil | `minHeight: 54` / `48 × 48` | `account.input.email` / `account.edit.email` |
| Password input / edit pencil | `minHeight: 54` / `48 × 48` | `account.input.password` / `account.edit.password` |
| Mobile Number input / edit pencil | `minHeight: 54` / `48 × 48` | `account.input.phone` / `account.edit.phone` |
| Address field (read-only) | `minHeight: 54` | `account.input.address` |
| Change Password modal fields | `minHeight: 54` | `account.password.current`, `account.password.new`, `account.password.confirm` |
| Change Password submit / cancel | `minHeight: 48` | `account.password.submit`, `account.password.cancel` |
| Save Changes CTA | `minHeight: 52` | `account.button.save` |
| Sign Out button | `minHeight: 48` | `account.button.signOut` |
| Sign Out confirm / cancel | `minHeight: 48` | `account.signOut.confirm` / `account.signOut.cancel` |

---

## 6. Non-Functional Requirements (`NFR-*`)

| ID | Category | Requirement |
| --- | --- | --- |
| `NFR-001` | **Accessibility (WCAG AA)** | All text/error/button pairs meet ≥ 4.5:1 contrast; all interactive targets meet ≥ 48 × 48 dp (using `hitSlop` on trailing icons); all controls expose `accessibilityLabel` and `accessibilityRole`. |
| `NFR-002` | **Security & Privacy** | Never log raw JWTs, passwords, emails, or phones; never reveal plaintext passwords; clear token & cart state completely on Sign Out. |
| `NFR-003` | **Design System Compliance** | Zero raw hex colors, raw spacing numbers, or raw `fontSize` literals — canonical tokens from `lib/core/theme/*` only. |
| `NFR-004` | **Localization & RTL** | Logical flex/alignment styles (`flex-start`, `paddingEnd`, `marginStart`) supporting both EN (LTR) and AR (RTL) without clipping on 360 dp phones. |
| `NFR-005` | **Performance** | No unnecessary re-renders on sibling tabs; abort/ignore unmounted async updates cleanly. |

---

## 7. Testable Acceptance Criteria (`AC-*`)

| ID | Given / When / Then | Traces To |
| --- | --- | --- |
| `AC-001` | **Given** an authenticated user is on `HomeScreen`, **When** they tap the `Profile` tab, **Then** `<RouteSearchHeader />` is hidden, the blue `Route` logo is displayed at the top start edge, and the lime placeholder is replaced with the Account screen. | `BR-002`, `FR-001`, `FR-002` |
| `AC-002` | **Given** the user opens `ProfileTab`, **When** `verifyToken` is pending, **Then** shimmer placeholders appear for the greeting and 5 field rows; **When** it resolves, **Then** the greeting and read-only profile fields render with the password field masked as `••••••••••••`. | `BR-001`, `FR-003`, `FR-004`, `FR-005` |
| `AC-003` | **Given** the user taps the edit pencil next to Full Name, E-mail, or Mobile Number, **When** they modify the value, **Then** the input becomes editable with focused border styling and `"Save Changes"` appears. | `BR-003`, `FR-006`, `FR-007` |
| `AC-004` | **Given** the user enters an invalid email or Egyptian phone number and taps `"Save Changes"`, **When** validation runs, **Then** an inline `AppColors.error` message renders beneath the field and no API request is sent. | `BR-003`, `FR-008` |
| `AC-005` | **Given** the user edits valid `name`, `email`, and `phone` and taps `"Save Changes"`, **When** `PUT /api/v1/users/updateMe/` is in flight, **Then** the button shows an inline loading indicator and is disabled; **When** it returns 2xx, **Then** fields lock, `"Save Changes"` hides, and a success message is shown. | `BR-003`, `FR-007` |
| `AC-006` | **Given** the user taps `Sign Out`, **When** they confirm in the confirmation sheet/dialog, **Then** `token` is removed from `LocalStorage`, Redux cart state is cleared, and navigation resets to `LoginScreen`. | `BR-004`, `FR-011` |
| `AC-007` | **Given** the user cancels the Sign Out confirmation, **When** dismissed, **Then** the user remains on `ProfileTab` with session intact. | `BR-004`, `FR-011` |
| `AC-008` | **Given** any API call on `ProfileTab` returns HTTP `401`, **When** the response interceptor runs, **Then** the stored token is cleared and the user is redirected to `LoginScreen`. | `BR-008`, `FR-013` |
| `AC-009` | **Given** `ProfileTab` fails to load initially with no network, **When** the user taps `"Retry"`, **Then** the profile fetch runs again cleanly. | `BR-001`, `FR-003` |
| `AC-010` | **Given** `ProfileTab` is rendered in AR (RTL) mode on a 360 dp viewport, **When** inspected, **Then** the Route logo aligns right, pencil icons align left, and no text clips or overlaps. | `NFR-004` |
| `AC-011` | **Given** the user taps the password edit pencil icon, **When** the Change Password modal opens and they submit valid `currentPassword`, `password`, and matching `rePassword`, **Then** `PUT /api/v1/users/changeMyPassword` is called with an inline loading indicator, closes on 2xx with a success toast, and shows inline error feedback without clearing inputs on mismatch or API failure. | `BR-005`, `FR-009` |
| `AC-012` | **Given** `GET /api/v1/addresses` returns one or more addresses, **When** `ProfileTab` renders, **Then** `Your Address` displays the primary address in read-only mode; **When** it returns an empty list, **Then** the muted placeholder (`No address saved yet`) renders cleanly. | `BR-006`, `FR-010` |
