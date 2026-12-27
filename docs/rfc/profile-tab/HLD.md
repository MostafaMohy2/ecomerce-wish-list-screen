# HLD — Account / Profile Tab (`ProfileTab` — Screen 11)

| Field | Value |
| --- | --- |
| **Feature Slug** | `profile-tab` |
| **Target Screen** | Screen 11 — Account (`ProfileTab`) |
| **Document Type** | High-Level Design (Stage 1) |
| **Status** | `Approved — Hard Gate 1 (2026-12-27)` |
| **Repo Stack** | `ECommerce-RN-c20` `feat/home-tab` (React Navigation v7, Redux Toolkit, Axios, AsyncStorage) |
| **Created** | 2026-12-27 |

---

## 1. System Context & Architecture Overview

`ProfileTab` plugs directly into the existing **`feat/home-tab`** stack without introducing new state libraries (no TanStack Query or Zustand migration in this task):

```mermaid
flowchart LR
    Home["HomeScreen.tsx (BottomTabs)"] -->|"active tab != Profile"| Header["RouteSearchHeader"]
    Home -->|"Profile tab"| Profile["ProfileTab.tsx"]
    Profile --> Api["ProfileApiClient (or AuthApiClient extension)"]
    Api --> Axios["lib/core/network/ApiClient.ts (token header + 401 resetToLogin)"]
    Axios --> Backend["Route E-Commerce API (/api/v1/*)"]
    Profile --> Storage["lib/core/storage/LocalStorage.ts (AsyncStorage: token)"]
    Profile --> Redux["StoreConfig.ts (CartSlice reset on Sign Out)"]
```

---

## 2. `RouteSearchHeader` Visibility Fix (`HomeScreen.tsx`)

Currently, `lib/features/commerce/screens/HomeScreen.tsx` renders `<RouteSearchHeader cartCount={cartCount} />` **unconditionally** above `<Tab.Navigator>`, which would leak the search bar and cart icon onto `ProfileTab`.

**Proposed Change (High Level):**
- Either conditionally render `<RouteSearchHeader cartCount={cartCount} />` inside `HomeScreen.tsx` only when the active tab route is **not** `'Profile'` (listening via `navigation`/`state` or `screenListeners`), **or** move `<RouteSearchHeader />` into `HomeTab`, `CategoriesTab`, and `FavoriteTab`.
- `ProfileTab` owns its own top `SafeAreaView` (`edges={['top']}`) and renders only the blue `Route` wordmark (`alignSelf: 'flex-start'`).
- Bottom tab bar styling and height stay untouched inside `HomeScreen.tsx`.

---

## 3. Feature-Module & Design-System Alignment

- **Screen Owner:** `lib/features/commerce/screens/tabs/ProfileTab.tsx` (existing route inside `HomeTabParamList`, keeping navigation contracts minimal and zero churn).
- **API Client:** Extend existing `lib/features/auth/api/AuthApiClient.ts` or add a focused `ProfileApiClient` under `lib/features/auth/api/` (calling `lib/core/network/ApiClient.ts` — never importing `axios` directly).
- **Shared Core Touchpoints:**
  - `lib/core/network/ApiClient.ts` — automatic `token` header injection, `statusMsg === 'fail'` check, and `401` → clear token + `resetToLogin()`.
  - `lib/core/storage/LocalStorage.ts` — read/remove `token` (and optional non-sensitive cached user profile fields if `verifyToken` omits `email`/`phone`).
  - `lib/core/store/StoreConfig.ts` & `lib/features/order/slice/CartSlice.ts` — clear cart state on Sign Out so the next logged-in user never sees stale counts.
  - `lib/core/theme/AppTheme.ts` (and `lib/core/theme/*`) — canonical `AppColors`, `AppTypography`, `AppSpacing`, `AppRadii`, `AppIconSizes`, `AppBorderWidths`, `AppTouchTargets`.
- **Canonical Components Referenced:** Outlined editable field rows, shimmer skeletons, primary CTA button, error/retry view, confirmation modal/sheet, toast/snackbar feedback.

---

## 4. Verified Backend API Integration

All endpoints are verified from `ECommerce-RN-c20/docs/09-network-layer.md` (custom HTTP header `token: <jwt>` injected by `ApiClient`):

| Capability | Method & Path | Request Body | Scope Status |
| --- | --- | --- | --- |
| Verify session & get decoded claims | `GET /api/v1/auth/verifyToken` | None | **In Scope** (`BR-001`, `BR-008`) |
| Update profile data | `PUT /api/v1/users/updateMe/` *(trailing slash)* | `{ name, email, phone }` | **In Scope** (`BR-003`) |
| Change password | `PUT /api/v1/users/changeMyPassword` | `{ currentPassword, password, rePassword }` | **In Scope** (`BR-005`) |
| Read saved addresses | `GET /api/v1/addresses` | None | **In Scope — Read-only** (`BR-006`) |
| Add/manage addresses | `POST /api/v1/addresses` | `{ name, details, phone, city }` | **Deferred** *(future RFC)* |

No backend contract changes are required.

---

## 5. High-Level Data & Sign-Out Flow

```mermaid
sequenceDiagram
    participant U as User
    participant P as ProfileTab
    participant A as ApiClient
    participant B as Backend API
    participant L as LocalStorage
    participant R as Redux Store

    U->>P: Opens Profile tab
    P->>A: GET /api/v1/auth/verifyToken
    A->>B: Request with token header
    alt 200 OK
        B-->>A: Decoded user claims
        A-->>P: Populate greeting & fields
    else 401 Unauthorized
        B-->>A: 401
        A->>L: Remove token
        A-->>U: resetToLogin() -> LoginScreen
    end

    U->>P: Edits fields & taps Save Changes
    P->>A: PUT /api/v1/users/updateMe/ { name, email, phone }
    alt 2xx Success
        B-->>A: Updated user object
        A-->>P: Lock fields, hide Save CTA, show toast
    else Error
        B-->>A: AppError
        A-->>P: Keep edits, show inline/toast error
    end

    U->>P: Taps Sign Out -> Confirm
    P->>L: Remove token (+ cached profile metadata)
    P->>R: Clear CartSlice state
    P-->>U: resetToLogin() -> LoginScreen
```

---

## 6. State, Caching & Optimistic-UI Strategy

- **Local Component State / Redux:** Fetch profile state inside a dedicated hook (`useProfile` or screen-level state) using `ApiClient`. No TanStack Query migration is included in this task.
- **Persistence:** `LocalStorage` (`AsyncStorage`) persists `token` (existing repo pattern) and optionally non-sensitive display cache (`name`, `email`, `phone`) if `verifyToken` does not return `email`/`phone`. Never persist passwords.
- **Optimistic UI:** **Disallowed** for profile update, password change, address creation, and Sign Out (must confirm with server / complete local cleanup deterministically).

---

## 7. Security, Privacy & Platform Impact

- **Sensitive Data:** Never log `token`, `password`, `currentPassword`, `rePassword`, `email`, or `phone`. Password field is strictly masked static bullets.
- **OS Permissions:** None required.
- **Native Modules / Builds:** Zero new native dependencies. Android-focused verification only (per branch instruction — no iOS build steps).

---

## 8. Handoff Notes for Stage 3 (`mobile-architect`)

Once Hard Gate 1 & Hard Gate 2 are approved, `LLD.md` / `SWD.md` should resolve:
1. Exact approach for hiding `<RouteSearchHeader />` on `Profile` inside `HomeScreen.tsx` (active route state vs moving header into the other 3 tabs).
2. Strategy for hydrating `email` and `phone` when `GET /api/v1/auth/verifyToken` returns only `{ id, name, role }`.
3. Whether `CartSlice` already exposes a `clearCart` / `resetCart` action or needs one added for Sign Out.
4. Reuse of existing `AuthResponse`/`User` types and validation helpers (`Validation.*`).
