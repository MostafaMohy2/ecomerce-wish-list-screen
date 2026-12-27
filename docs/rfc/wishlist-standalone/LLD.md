# Low-Level Design (LLD) — Wishlist Feature (`ECommerce-RN-c20` Strategy)

- **Document ID:** `LLD-wishlist-standalone`
- **Feature Slug:** `wishlist-standalone`
- **RFC Reference:** [RFC.md](./RFC.md) (`RFC-001`)
- **Upstream Specs:** [BRD.md](./BRD.md) (Approved Hard Gate 1) · [PRD.md](./PRD.md) (Approved Hard Gate 1) · [HLD.md](./HLD.md) (Approved Hard Gate 1)
- **Companion Document:** [SWD.md](./SWD.md)
- **Status:** `Draft — Awaiting Hard Gate 3 User Approval`
- **Owner:** `mobile-architect` (Stage 3)
- **Target Runtime:** React Native `0.89.1`, React `19.3.0`, TypeScript `6.0.3`, `react-native-safe-area-context` `^5.5.2`

---

## 1. Traceability Map (`FR-*` & `AC-*` → Concrete Artefacts)

| `FR-*` | `AC-*` | Concrete Files / Hooks / Components |
| --- | --- | --- |
| `FR-001` | `AC-001`, `AC-002` | `App.tsx`, `lib/core/navigation/RootNavigator.tsx`, `lib/core/navigation/NavigationTypes.ts`, `lib/core/local/LocalStorage.ts`, `lib/core/context/AuthContext.tsx` |
| `FR-002` | `AC-005`, `AC-010` | `lib/core/components/RouteSearchHeader.tsx`, `lib/core/constants/AppAssets.ts` |
| `FR-003` | — | `[DEPRECATED — Rev 2]` (replaced by `FR-012`) |
| `FR-004` | `AC-005`, `AC-009` | `lib/features/commerce/components/WishlistItemCard.tsx`, `lib/core/components/AppImage.tsx`, `lib/core/components/AppButton.tsx` |
| `FR-005` | `AC-008` | `lib/features/commerce/hooks/useWishlistScreen.ts`, `lib/features/commerce/hooks/useHomeProducts.ts`, `lib/core/components/RouteSearchHeader.tsx` |
| `FR-006` | `AC-006` | `lib/features/commerce/context/WishlistCartContext.tsx`, `lib/features/commerce/api/wishlistApi.ts`, `lib/core/utils/Toaster.ts` |
| `FR-007` | `AC-007` | `lib/features/commerce/context/WishlistCartContext.tsx`, `lib/features/commerce/api/cartApi.ts`, `lib/core/components/RouteSearchHeader.tsx` |
| `FR-008` | `AC-008` | `lib/core/components/defaults/EmptyStateView.tsx`, `lib/features/commerce/screens/tabs/FavoriteTab.tsx` |
| `FR-009` | `AC-005`, `AC-009` | `lib/core/components/BottomTabBar.tsx`, `lib/features/commerce/screens/HomeScreen.tsx` |
| `FR-010` | `AC-005`, `AC-010` | `lib/core/utils/AppFormatters.ts` |
| `FR-011` | — | `[DEPRECATED — Rev 2]` (replaced by `FR-012`–`FR-015`) |
| `FR-012` | `AC-005`, `AC-006` | `lib/features/commerce/screens/tabs/FavoriteTab.tsx`, `lib/features/commerce/api/wishlistApi.ts`, `lib/core/components/shimmer/RowShimmer.tsx`, `lib/core/components/defaults/DefaultErrorView.tsx` |
| `FR-013` | `AC-003`, `AC-004` | `lib/features/commerce/screens/tabs/HomeTab.tsx`, `lib/features/commerce/components/ProductCard.tsx`, `lib/features/commerce/api/productsApi.ts`, `lib/core/components/shimmer/ProductGridShimmer.tsx` |
| `FR-014` | `AC-001`, `AC-002` | `lib/features/auth/screens/LoginScreen.tsx`, `lib/features/auth/screens/RegistrationScreen.tsx`, `lib/features/auth/hooks/useLogin.ts`, `lib/features/auth/hooks/useRegister.ts`, `lib/features/auth/api/AuthApiClient.ts` |
| `FR-015` | `AC-002` | `lib/core/network/ApiClient.ts`, `lib/core/network/ErrorParser.ts`, `lib/core/context/AuthContext.tsx` |
| `FR-016` | — | `lib/features/commerce/screens/tabs/CategoriesTab.tsx` (clean `#FFFFFF` placeholder), `lib/features/commerce/screens/tabs/ProfileTab.tsx` (**verbatim from `ECommerce-RN-c20`** per `DEC-002`) |

---

## 2. Exact File Tree & `ECommerce-RN-c20` Provenance Map

### 2.1 Complete Target Tree (`assets/`, `lib/`, `__tests__/`)

```text
App.tsx                                      # SafeAreaProvider + AuthProvider + NavigationContainer + RootNavigator
assets/
├── images/
│   ├── eye.png                              # [VERBATIM] from ECommerce-RN-c20
│   ├── eye_slash.png                        # [VERBATIM] from ECommerce-RN-c20
│   ├── images.jpeg                          # [VERBATIM] from ECommerce-RN-c20
│   ├── route_logo.png                       # [VERBATIM] from ECommerce-RN-c20 (blue Route wordmark)
│   └── seaarch_logo.png                     # [VERBATIM] from ECommerce-RN-c20 (white Route logo / legacy asset)
└── translations/
    ├── en.json                              # [NEW] EN string dictionary
    └── ar.json                              # [NEW] AR string dictionary (key parity enforced by test)

lib/
├── core/
│   ├── components/
│   │   ├── AppButton.tsx                    # [NEW] primary | inverse | compact | outline
│   │   ├── AppImage.tsx                     # [NEW] RN Image wrapper w/ shimmer backing & icon fallback
│   │   ├── AppTextField.tsx                 # [NEW] replaces TextFromFieldComponenet (inverse | outlined)
│   │   ├── BottomTabBar.tsx                 # [NEW] #004182 rounded-top 24dp bar + 38dp active white circle
│   │   ├── RouteSearchHeader.tsx            # [UPGRADED] moved from commerce/compoenents/, fixed text color & badge
│   │   ├── defaults/
│   │   │   ├── DefaultErrorView.tsx         # [NEW] error state + Retry button
│   │   │   └── EmptyStateView.tsx           # [NEW] empty/no-search-match state + optional CTA
│   │   └── shimmer/
│   │       ├── ShimmerBox.tsx               # [NEW] UI-thread Animated shimmer pulse (respects Reduce Motion)
│   │       ├── RowShimmer.tsx               # [NEW] FavoriteTab initial skeleton (height 114, count 4)
│   │       └── ProductGridShimmer.tsx       # [NEW] HomeTab 2-col initial skeleton (count 6)
│   ├── constants/
│   │   ├── AppAssets.ts                     # [NEW] relative require(...) map (zero /Users/john/ paths)
│   │   └── StorageKeys.ts                   # [NEW] AsyncStorage key constants
│   ├── context/
│   │   └── AuthContext.tsx                  # [NEW] token hydration, signIn, signOut, 401 handler
│   ├── l10n/
│   │   └── i18n.ts                          # [NEW] lightweight typed EN/AR translator helper (zero extra dep)
│   ├── local/
│   │   └── LocalStorage.ts                  # [UPGRADED] typed getToken/setToken/clearToken over AsyncStorage
│   ├── logger/
│   │   └── AppLogger.ts                     # [NEW] __DEV__-gated logger with sensitive-key redaction
│   ├── navigation/
│   │   ├── NavigationTypes.ts               # [NEW] RootStackParamList & HomeTabParamList
│   │   └── RootNavigator.tsx                # [NEW] AuthStack vs AppStack conditional gating
│   ├── network/
│   │   ├── ApiClient.ts                     # [UPGRADED] Axios + token interceptor + ErrorParser + 401 hook
│   │   └── ErrorParser.ts                   # [NEW] Axios/business error -> AppError normalizer
│   ├── theme/
│   │   ├── AppColors.ts                     # [UPGRADED] 3-layer palette + legacy aliases (@deprecated)
│   │   ├── AppIconSizes.ts                  # [NEW] Ionicons size ramp
│   │   ├── AppMotion.ts                     # [NEW] duration & shimmer constants
│   │   ├── AppRadii.ts                      # [NEW] AppRadii & AppBorderWidths
│   │   ├── AppShadows.ts                    # [NEW] AppShadows & AppOpacity
│   │   ├── AppSpacing.ts                    # [NEW] 4pt grid & AppTouchTargets
│   │   ├── AppTypography.ts                 # [NEW] scale, AppFontFamilies, AppFontScaling
│   │   └── AppTheme.tsx                     # [UPGRADED] re-exports + AppComponentTokens + StyleSheet scaffolds
│   ├── types/
│   │   └── AppError.ts                      # [NEW] discriminated union AppError
│   └── utils/
│       ├── AppFormatters.ts                 # [NEW] Intl EGP currency & number formatting
│       ├── Toaster.ts                       # [UPGRADED] wraps react-native-snackbar (replaces SnackBarMessage.tsx)
│       └── Validation.ts                    # [NEW] centralized email, password, fullName, Egyptian phone checks
└── features/
    ├── auth/
    │   ├── api/
    │   │   └── AuthApiClient.ts             # [UPGRADED] signin/signup via ApiClient (no manual token save leak)
    │   ├── hooks/
    │   │   ├── useLogin.ts                  # [NEW] Pattern B useState login hook (empty initial values)
    │   │   └── useRegister.ts               # [NEW] Pattern B useState register hook (empty initial values)
    │   ├── screens/
    │   │   ├── LoginScreen.tsx              # [UPGRADED] safe-area, AppAssets, AppTextField, AppButton, KAV
    │   │   └── RegistrationScreen.tsx       # [UPGRADED] safe-area, AppAssets, AppTextField, AppButton, KAV
    │   └── types.ts                         # [UPGRADED] merges AuthResponse, User, LoginRequest, RegisterRequest
    └── commerce/
        ├── api/
        │   ├── cartApi.ts                   # [NEW] GET/POST /api/v2/cart
        │   ├── productsApi.ts               # [NEW] GET /api/v1/products
        │   └── wishlistApi.ts               # [NEW] GET/POST/DELETE /api/v1/wishlist
        ├── components/
        │   ├── ProductCard.tsx              # [NEW] 2-col card, floating heart toggle, + FAB, React.memo
        │   └── WishlistItemCard.tsx         # [NEW] Screen 10 horizontal row, filled heart, EGP price, compact CTA
        ├── context/
        │   └── WishlistCartContext.tsx      # [NEW] cross-tab synced wishlistItems, wishlistIds, cartCount
        ├── hooks/
        │   ├── useHomeProducts.ts           # [NEW] GET /api/v1/products + search filter + pull-to-refresh
        │   └── useWishlistScreen.ts         # [NEW] search filter + empty/search-empty state derivation
        ├── screens/
        │   ├── HomeScreen.tsx               # [UPGRADED] BottomTabNavigator + WishlistCartProvider + BottomTabBar
        │   └── tabs/
        │       ├── CategoriesTab.tsx        # [NEW] clean #FFFFFF EmptyStateView placeholder (replaces #ff1919)
        │       ├── FavoriteTab.tsx          # [NEW] Screen 10 Wishlist implementation
        │       ├── HomeTab.tsx              # [NEW] 2-col live product grid + heart toggle + add to cart
        │       └── ProfileTab.tsx           # [VERBATIM] exact 5-line copy from ECommerce-RN-c20 (DEC-002)
        └── types.ts                         # [NEW] Product, Wishlist, Cart DTOs & filter helper types

__tests__/
├── setup.ts                                 # global mocks (AsyncStorage, vector-icons, snackbar, safe-area)
├── utils/
│   ├── testHarness.tsx                      # renderWithProviders (SafeArea, Auth, WishlistCart, Navigation)
│   └── builders/commerceBuilders.ts         # makeProduct(), makeCartResponse() builders
├── core/
│   ├── l10n/i18n.test.ts                    # EN/AR key parity + interpolation check
│   ├── network/ApiClient.test.ts            # token header injection, 401 handler, error normalization
│   ├── network/ErrorParser.test.ts          # network/timeout/server/statusMsg==='fail'/401 mapping
│   ├── local/LocalStorage.test.ts           # getToken/setToken/clearToken
│   ├── utils/AppFormatters.test.ts          # EGP formatting & locale digits
│   ├── utils/Validation.test.ts             # email/password/phone/fullName validators
│   ├── utils/Toaster.test.ts                # Snackbar delegation & color tokens
│   └── components/
│       ├── AppButton.test.tsx
│       ├── AppTextField.test.tsx
│       ├── RouteSearchHeader.test.tsx
│       ├── BottomTabBar.test.tsx
│       ├── EmptyStateView.test.tsx
│       └── DefaultErrorView.test.tsx
└── features/
    ├── auth/
    │   ├── api/AuthApiClient.test.ts
    │   ├── hooks/useLogin.test.ts
    │   └── hooks/useRegister.test.ts
    └── commerce/
        ├── api/productsApi.test.ts
        ├── api/wishlistApi.test.ts
        ├── api/cartApi.test.ts
        ├── context/WishlistCartContext.test.tsx  # optimistic add/remove + rollback + badge sync + busy guard
        ├── components/ProductCard.test.tsx
        ├── components/WishlistItemCard.test.tsx
        ├── screens/HomeTab.test.tsx
        └── screens/FavoriteTab.test.tsx
```

### 2.2 Explicit `ECommerce-RN-c20` Reuse Classification

| Classification | Files |
| --- | --- |
| **Copied Verbatim** | `lib/features/commerce/screens/tabs/ProfileTab.tsx` *(exempt from design-system/token refactor per `DEC-002`)*, `assets/images/{eye.png, eye_slash.png, images.jpeg, route_logo.png, seaarch_logo.png}` |
| **Upgraded / Refactored** | `AppColors.ts`, `AppTheme.tsx`, `ApiClient.ts`, `LocalStorage.ts`, `Toaster.ts` *(from `SnackBarMessage.tsx`)*, `RouteSearchHeader.tsx` *(moved from `compoenents/`)*, `HomeScreen.tsx`, `AuthApiClient.ts`, `auth/types.ts` *(merged `models/*.ts`)*, `LoginScreen.tsx`, `RegistrationScreen.tsx` |
| **Retired / Replaced** | `AuthButtonCompoenent.tsx` → `AppButton.tsx`, `TextFromFieldComponenet.tsx` → `AppTextField.tsx`, `CategoriesTab.tsx` `#ff1919` stub → `#FFFFFF` placeholder, `HomeTab.tsx` stub → live grid, `FavoriteTab.tsx` `#4bff19` stub → Screen 10 Wishlist |
| **Newly Authored** | `AppImage`, `BottomTabBar`, `DefaultErrorView`, `EmptyStateView`, `ShimmerBox`, `RowShimmer`, `ProductGridShimmer`, `AppTypography`, `AppSpacing`, `AppRadii`, `AppShadows`, `AppIconSizes`, `AppMotion`, `AppAssets`, `StorageKeys`, `AppError`, `ErrorParser`, `AppLogger`, `AppFormatters`, `Validation`, `i18n` + `en.json`/`ar.json`, `AuthContext`, `RootNavigator`, `NavigationTypes`, `WishlistCartContext`, `productsApi`, `wishlistApi`, `cartApi`, `ProductCard`, `WishlistItemCard`, `useHomeProducts`, `useWishlistScreen`, `useLogin`, `useRegister` |

### 2.3 File & Function Size Budgets (`AGENT.md` §9.1)

Every `.ts`/`.tsx` file stays **≤ 400 lines**, every JSX `return` **≤ 100 lines**, and every hook/helper function **≤ 30 lines** (split helpers into pure functions when needed).

---

## 3. Package Plan (React Native `0.89.1` & React `19.3.0`)

Installed dependencies matching `ECommerce-RN-c20` strategy (`package.json` already has `react-native-safe-area-context: ^5.5.2`):

| Package | Reference Version (`ECommerce-RN-c20`) | Purpose | Native Note |
| --- | --- | --- | --- |
| `@react-navigation/native` | `^7.5.3` | Navigation container & hooks | JS only |
| `@react-navigation/native-stack` | `^7.21.2` | Root `AuthStack` / `AppStack` | Requires `react-native-screens` |
| `@react-navigation/bottom-tabs` | `^7.22.1` | `HomeScreen` 4-tab shell | JS only |
| `react-native-screens` | `^4.31.0` | Native stack screen primitives | Autolinked (verify RN `0.89.1` build) |
| `axios` | `^1.22.0` | HTTP client (`ApiClient`) | JS only |
| `react-native-snackbar` | `^3.0.1` | Native toast behind `Toaster.ts` | Autolinked |
| `react-native-vector-icons` | `^10.3.0` | `Ionicons` glyph set | Add `Ionicons.ttf` Gradle font copy in `android/app/build.gradle` |
| `@react-native-async-storage/async-storage` | `^3.2.1` | Token storage behind `LocalStorage.ts` | Autolinked (Keychain migration tracked as Stage 6 follow-up) |
| `@types/react-native-vector-icons` *(dev)* | `^6.4.18` | TS declarations | Dev only |

*Note on iOS:* `pod install` cannot run on Windows and is documented as a macOS follow-up (`RSK-003`). Android debug build (`./gradlew assembleDebug`) is verified locally in Stage 4.

---

## 4. Strict TypeScript Data Contracts

### 4.1 Core Error (`lib/core/types/AppError.ts`)

```ts
export type AppError =
  | { readonly kind: 'network'; readonly message: string }
  | { readonly kind: 'timeout'; readonly message: string }
  | { readonly kind: 'parse'; readonly message: string; readonly cause?: unknown }
  | { readonly kind: 'server'; readonly statusCode: number; readonly code?: string; readonly message: string }
  | { readonly kind: 'loginRequired'; readonly forceLogout: boolean; readonly message: string }
  | { readonly kind: 'justMessage'; readonly message: string }
  | { readonly kind: 'unknown'; readonly message: string; readonly cause?: unknown };
```

### 4.2 Auth Types (`lib/features/auth/types.ts`)

```ts
export interface LoginRequest {
  readonly email: string;
  readonly password: string;
}

export interface RegisterRequest {
  readonly name: string;
  readonly email: string;
  readonly password: string;
  readonly rePassword: string;
  readonly phone: string;
}

export interface AuthUser {
  readonly name?: string;
  readonly email?: string;
  readonly role?: string;
}

export interface AuthResponse {
  readonly message?: string;
  readonly statusMsg?: string;
  readonly user?: AuthUser;
  readonly token?: string;
}
```

### 4.3 Commerce & Wishlist DTOs (`lib/features/commerce/types.ts`)

```ts
export interface BrandRef {
  readonly _id: string;
  readonly name: string;
  readonly slug?: string;
  readonly image?: string;
}

export interface CategoryRef {
  readonly _id: string;
  readonly name: string;
  readonly slug?: string;
  readonly image?: string;
}

export interface Product {
  readonly id: string;
  readonly _id: string;
  readonly title: string;
  readonly description?: string;
  readonly imageCover: string;
  readonly images?: readonly string[];
  readonly price: number;
  readonly priceAfterDiscount?: number;
  readonly ratingsAverage: number;
  readonly ratingsQuantity?: number;
  readonly quantity?: number;
  readonly sold?: number;
  readonly category?: CategoryRef;
  readonly brand?: BrandRef;
}

export interface ProductsListResponse {
  readonly results: number;
  readonly data: readonly Product[];
}

export interface WishlistListResponse {
  readonly status: 'success' | 'fail';
  readonly count: number;
  readonly data: readonly Product[];
}

export interface WishlistMutationResponse {
  readonly status: 'success' | 'fail';
  readonly message: string;
  readonly data: readonly string[]; // updated product ID array from Route API
}

export interface CartProductEntry {
  readonly count: number;
  readonly _id: string;
  readonly price: number;
  readonly product: Product | string; // GET returns populated Product; POST returns string ID
}

export interface CartResponse {
  readonly status: 'success' | 'fail';
  readonly numOfCartItems: number;
  readonly cartId?: string;
  readonly data?: {
    readonly _id: string;
    readonly totalCartPrice: number;
    readonly products: readonly CartProductEntry[];
  };
}
```

### 4.4 Shared Component Props Contracts

Full props match `.agents/skills/design-system/references/components.md` verbatim:

- **`AppButton`** (`lib/core/components/AppButton.tsx`): `title`, `onPress`, `variant?: 'primary' | 'inverse' | 'compact' | 'outline'`, `isLoading?: boolean`, `disabled?: boolean`, `leadingIcon?: string`, `trailingIcon?: string`, `mirrorTrailingIconInRtl?: boolean`, `fullWidth?: boolean`, `accessibilityLabel?: string`, `accessibilityHint?: string`, `testID?: string`, `style?: StyleProp<ViewStyle>`.
- **`AppTextField`** (`lib/core/components/AppTextField.tsx`): `label`, `value`, `onChangeText`, `variant?: 'inverse' | 'outlined'`, `placeholder?`, `error?`, `isPassword?`, `isPasswordVisible?`, `onTogglePasswordVisibility?`, `editable?`, `inputRef?`, `keyboardType?`, `autoCapitalize?`, `textContentType?`, `autoComplete?`, `returnKeyType?`, `onSubmitEditing?`, `onBlur?`, `testID?`, `trailingActionTestID?`.
- **`AppImage`** (`lib/core/components/AppImage.tsx`): `uri?: string | null`, `localSource?: ImageSourcePropType`, `resizeMode?: 'cover' | 'contain' | 'stretch' | 'center'`, `borderRadius?: number`, `showShimmerOnLoad?: boolean`, `fallbackIcon?: string`, `accessibilityLabel?`, `accessible?`, `testID?`, `style?`. *(Implemented over React Native's built-in `Image` in this phase because `@d11/react-native-fast-image` is out of scope per `RFC.md` §2.)*
- **`RouteSearchHeader`** (`lib/core/components/RouteSearchHeader.tsx`): `searchQuery: string`, `onChangeSearchQuery: (q: string) => void`, `onSubmitSearch?: () => void`, `onPressCart?: () => void`, `cartCount?: number`, `placeholder?: string`, `showLogo?: boolean`, `testIDPrefix?: string`.
- **`BottomTabBar`** (`lib/core/components/BottomTabBar.tsx`): `BottomTabBarProps` from `@react-navigation/bottom-tabs`.
- **`DefaultErrorView`** (`lib/core/components/defaults/DefaultErrorView.tsx`): `error: AppError`, `onRetry: () => void`, `title?: string`, `retryLabel?: string`, `compact?: boolean`, `testID?: string`.
- **`EmptyStateView`** (`lib/core/components/defaults/EmptyStateView.tsx`): `icon: string`, `title: string`, `subtitle?: string`, `actionLabel?: string`, `onAction?: () => void`, `compact?: boolean`, `testID?: string`.
- **`RowShimmer`** (`height = 114`, `count = 4`, `borderRadius = AppRadii.lg`, `testID = 'shimmer.row'`).
- **`ProductGridShimmer`** (`count = 6`, `testID = 'shimmer.productGrid'`).
- **`WishlistItemCard`**: `productId`, `title`, `imageUri`, `colorHex?`, `colorLabel?`, `formattedPrice`, `formattedOriginalPrice?`, `isAddingToCart?`, `onPress`, `onRemoveWishlist`, `onAddToCart`.
- **`ProductCard`**: `id`, `title`, `subtitle?`, `imageUri`, `formattedPrice`, `formattedOriginalPrice?`, `ratingAverage`, `isWishlisted`, `isAddingToCart?`, `layout?: 'grid' | 'horizontal'`, `onPress`, `onToggleWishlist`, `onAddToCart`, `testIDPrefix?`.

---

## 5. API Client, Interceptors & Endpoint Contracts

### 5.1 `ApiClient.ts` & `ErrorParser.ts`

- **Base URL:** `https://ecommerce.routemisr.com` (timeout `30000` ms). *(Note: `.env` / `AppEnvironment` migration deferred as tracked follow-up to match `ECommerce-RN-c20` strategy.)*
- **Request Interceptor (`attachTokenHeader`):**
  - Whitelisted public paths (no `token` header attached): `/api/v1/auth/signin`, `/api/v1/auth/signup`, `/api/v1/products`.
  - All other paths read `await LocalStorage.getToken()`; if non-empty, attach `config.headers.token = token` (Route API uses custom `token` header, **NOT** `Authorization: Bearer`).
- **Response Interceptor:**
  - **2xx business-error guard:** If `response.data?.statusMsg === 'fail'` or `response.data?.status === 'fail'`, reject with `ErrorParser.parse(response.data)`.
  - **Error path:** Parse via `ErrorParser.parse(error)` → always reject a typed `AppError`.
  - **`401` central hook:** If `appError.kind === 'loginRequired'`, invoke registered `onUnauthorizedHandler()` (wired by `AuthContext` to clear token, show `Toaster.showError`, and swap back to `AuthStack`). Guarded by an in-flight boolean so concurrent `401`s fire the handler once.
- **Logging:** Uses `AppLogger.d/w/e` (no-op when `!__DEV__`, automatically redacts `token`, `password`, `email`, `phone`, `authorization`).

### 5.2 Endpoint Table

| Method | Path | Auth (`token` header) | Request Body | Response DTO | Caller |
| --- | --- | --- | --- | --- | --- |
| `POST` | `/api/v1/auth/signin` | Public | `LoginRequest` | `AuthResponse` | `AuthApiClient.loginUser` |
| `POST` | `/api/v1/auth/signup` | Public | `RegisterRequest` | `AuthResponse` | `AuthApiClient.registerUser` |
| `GET` | `/api/v1/products` | Public | — (supports optional `signal`) | `ProductsListResponse` | `productsApi.fetchProducts` |
| `GET` | `/api/v1/wishlist` | Required | — (supports optional `signal`) | `WishlistListResponse` | `wishlistApi.fetchWishlist` |
| `POST` | `/api/v1/wishlist` | Required | `{ productId: string }` | `WishlistMutationResponse` | `wishlistApi.addToWishlist` |
| `DELETE` | `/api/v1/wishlist/:productId` | Required | — | `WishlistMutationResponse` | `wishlistApi.removeFromWishlist` |
| `GET` | `/api/v2/cart` | Required | — (supports optional `signal`) | `CartResponse` | `cartApi.fetchCart` |
| `POST` | `/api/v2/cart` | Required | `{ productId: string }` | `CartResponse` | `cartApi.addToCart` |

---

## 6. Cross-Tab Synchronized State (`WishlistCartContext`)

Mounted inside `HomeScreen.tsx` (scoped strictly to the authenticated tab shell) so `HomeTab`, `FavoriteTab`, and `RouteSearchHeader` stay 100% live in sync without Redux or TanStack Query:

```ts
export interface WishlistCartContextValue {
  readonly wishlistItems: readonly Product[];
  readonly wishlistIds: ReadonlySet<string>;
  readonly cartCount: number;
  readonly isWishlistLoading: boolean;     // true ONLY on initial cold fetch
  readonly isWishlistRefetching: boolean;  // pull-to-refresh / focus refresh
  readonly wishlistError: AppError | null;
  readonly addingToCartIds: ReadonlySet<string>; // per-item busy guard
  readonly refreshWishlist: (silent?: boolean) => Promise<void>;
  readonly refreshCartCount: () => Promise<void>;
  readonly toggleWishlist: (product: Product) => Promise<void>;
  readonly removeFromWishlist: (productId: string) => Promise<void>;
  readonly addToCart: (productId: string) => Promise<void>;
}
```

### Key State Guarantees
1. **Initial Hydration:** On mount of `HomeScreen`, concurrently invoke `refreshWishlist()` and `refreshCartCount()`.
2. **Focus Revalidation:** `FavoriteTab` calls `refreshWishlist(true)` via `useFocusEffect` (does **not** wipe rendered cards with shimmer; updates silently).
3. **Optimistic Toggle (`HomeTab`):**
   - Snapshot `prevItems` & `prevIds`.
   - If already wishlisted → remove optimistically, call `DELETE /api/v1/wishlist/:productId`. On error → restore `prevItems`/`prevIds` + `Toaster.showError(err.message)`. On success → `Toaster.showSuccess(t('wishlist.removed'))`.
   - If not wishlisted → prepend `product` optimistically, call `POST /api/v1/wishlist`. On error → restore snapshot + `Toaster.showError(err.message)`. On success → `Toaster.showSuccess(t('wishlist.added'))`.
4. **Optimistic Remove (`FavoriteTab`):**
   - Snapshot `prevItems` & `prevIds`, filter out `productId` immediately, call `DELETE /api/v1/wishlist/:productId`.
   - On error → restore snapshot at original position + `Toaster.showError(err.message)`.
   - On success → `Toaster.showSuccess(t('wishlist.removed'))`.
5. **Per-Item Busy Guard on `addToCart` (Non-Optimistic Count):**
   - If `addingToCartIds.has(productId)`, return early (prevents duplicate POSTs).
   - Add `productId` to `addingToCartIds` → call `POST /api/v2/cart` → set `cartCount = res.numOfCartItems` → `Toaster.showSuccess(t('cart.added'))` (or `Toaster.showError` on failure) → remove `productId` from `addingToCartIds` in `finally`.

---

## 7. Navigation & Auth Hydration

### 7.1 `lib/core/navigation/NavigationTypes.ts`

```ts
export type RootStackParamList = {
  LoginScreen: undefined;
  RegistrationScreen: undefined;
  HomeScreen: undefined;
};

export type HomeTabParamList = {
  Home: undefined;
  Categories: undefined;
  Favorite: undefined;
  Profile: undefined;
};
```

### 7.2 Structural Auth Gating (`RootNavigator.tsx`)

- `AuthContext` holds `{ token: string | null; isHydrating: boolean; signIn(token): Promise<void>; signOut(reason?: string): Promise<void> }`.
- On boot, `AuthContext` runs `LocalStorage.getToken()` while `RootNavigator` renders a minimal `AppColors.primary` brand boot view (no spinner).
- Conditional groups inside `createNativeStackNavigator<RootStackParamList>()`:
  - `isAuthenticated ? <Stack.Screen name="HomeScreen" ... /> : (<><Stack.Screen name="LoginScreen" ... /><Stack.Screen name="RegistrationScreen" ... /></>)`
- Calling `signOut()` clears `LocalStorage.clearToken()` and sets `token = null`, swapping cleanly back to `AuthStack` with zero back-stack leakage (`AGENT.md` §16).

---

## 8. Accessibility, `testID` & EN/AR RTL Contract

### 8.1 Complete `testID` Inventory

| Screen / Component | Element | `testID` | `accessibilityRole` | Min Hit Target |
| --- | --- | --- | --- | --- |
| `LoginScreen` | Email input | `login.input.email` | text field | `56dp` height |
| `LoginScreen` | Password input | `login.input.password` | text field | `56dp` height |
| `LoginScreen` | Eye toggle | `login.button.togglePassword` | `button` | `48×48dp` (`hitSlopIcon24`) |
| `LoginScreen` | Login CTA | `login.button.submit` | `button` | `56dp` height |
| `LoginScreen` | Create account link | `login.link.createAccount` | `link` | `48dp` height |
| `RegistrationScreen` | Full Name / Phone / Email / Password | `register.input.{fullName,phone,email,password}` | text field | `56dp` height |
| `RegistrationScreen` | Eye toggle | `register.button.togglePassword` | `button` | `48×48dp` (`hitSlopIcon24`) |
| `RegistrationScreen` | Sign up CTA | `register.button.submit` | `button` | `56dp` height |
| `RegistrationScreen` | Sign in link | `register.link.signIn` | `link` | `48dp` height |
| `RouteSearchHeader` | Search input | `header.input.search` | `search` | `48dp` height |
| `RouteSearchHeader` | Clear button | `header.button.clearSearch` | `button` | `48×48dp` (`hitSlopIcon24`) |
| `RouteSearchHeader` | Cart button & badge | `header.button.cart`, `header.cart.badge` | `button` | `48×48dp` |
| `BottomTabBar` | 4 Tab buttons | `tab.home`, `tab.categories`, `tab.favorite`, `tab.profile` | `tab` | `>= 48×60dp` |
| `HomeTab` / `ProductCard` | Card / Heart / `+` FAB | `home.product.<id>`, `home.product.wishlist.<id>`, `home.product.addToCart.<id>` | `button` | `30dp` + `hitSlopCompact` → `48×48dp` |
| `FavoriteTab` / `WishlistItemCard` | Card / Heart remove / Add to Cart | `wishlist.item.<id>`, `wishlist.item.remove.<id>`, `wishlist.item.addToCart.<id>` | `button` | `48×48dp` via `hitSlop` |
| `EmptyStateView` | Root / CTA button | `emptyStateView`, `emptyStateView.action` | `button` (CTA) | `52dp` height |
| `DefaultErrorView` | Root / Message / Retry | `defaultErrorView`, `defaultErrorView.message`, `defaultErrorView.retry` | `button` (Retry) | `52dp` height |
| Shimmers | Skeletons | `shimmer.row`, `shimmer.productGrid` | `progressbar` | Non-interactive |

### 8.2 EN / AR Translation Namespaces (`assets/translations/{en,ar}.json`)

- `common.*` (`brandName`, `searchPlaceholder`, `searchLabel`, `clearSearch`, `cartWithCount`, `loading`, `retry`)
- `tabs.*` (`home`, `categories`, `wishlist`, `account`)
- `auth.*` (`welcomeBack`, `signInSubtitle`, `emailLabel`, `emailPlaceholder`, `passwordLabel`, `passwordPlaceholder`, `fullNameLabel`, `phoneLabel`, `loginButton`, `signUpButton`, `createAccount`, `alreadyHaveAccount`, `showPassword`, `hidePassword`, `errors.*`)
- `home.*` (`emptySearchTitle`, `emptySearchSubtitle`, `clearSearch`, `review`)
- `wishlist.*` (`addToCart`, `removeItem`, `added`, `removed`, `emptyTitle`, `emptySubtitle`, `exploreProducts`, `emptySearchTitle`, `emptySearchSubtitle`, `clearSearch`, `colorMeta`)
- `cart.*` (`added`)
- `categories.*` (`placeholderTitle`, `placeholderSubtitle`)
- `errors.*` (`network`, `timeout`, `server`, `unauthorized`, `parse`, `unknown`)

### 8.3 RTL Rules
- Zero physical `marginLeft`/`Right`, `paddingLeft`/`Right`, `left`/`right`, `borderLeft`/`RightWidth`, or `borderTopLeft`/`RightRadius` in new/upgraded files.
- `WishlistItemCard` price group uses `flexShrink: 1` + `flexWrap: 'wrap'` to guarantee zero collision with `"أضف إلى السلة"` at 360dp width.
- Currency formatted exclusively via `AppFormatters.formatCurrency(amount, 'EGP')`.
- `ProfileTab.tsx` is explicitly exempted (`DEC-002` / `RSK-004`).

---

## 9. Sequence Diagrams

### (a) Initial Load (Auth Hydration → `HomeTab` & `FavoriteTab`)

```mermaid
sequenceDiagram
    actor User
    participant App as App / AuthContext
    participant Store as LocalStorage
    participant Home as HomeTab
    participant Sync as WishlistCartContext
    participant API as ecommerce.routemisr.com

    User->>App: Launch app
    App->>Store: getToken()
    Store-->>App: jwt token (or null)
    alt token present
        App->>Home: Mount AppStack (HomeScreen)
        par Parallel initial fetch
            Home->>API: GET /api/v1/products (public)
            Sync->>API: GET /api/v1/wishlist (token header)
            Sync->>API: GET /api/v2/cart (token header)
        end
        API-->>Home: products[] (replace ProductGridShimmer)
        API-->>Sync: wishlistItems[], wishlistIds
        API-->>Sync: numOfCartItems -> header.cart.badge
    else no token
        App->>User: Render AuthStack (LoginScreen)
    end
```

### (b) Toggle Heart on `HomeTab` (Optimistic Add/Remove)

```mermaid
sequenceDiagram
    actor User
    participant Card as ProductCard (HomeTab)
    participant Sync as WishlistCartContext
    participant API as ecommerce.routemisr.com
    participant Toast as Toaster

    User->>Card: Tap home.product.wishlist.<id>
    Card->>Sync: toggleWishlist(product)
    Sync->>Sync: Snapshot prevItems & prevIds
    alt Product NOT wishlisted
        Sync->>Sync: Optimistically add to wishlistIds & wishlistItems
        Sync->>API: POST /api/v1/wishlist { productId }
        alt 200 OK
            Sync->>Toast: showSuccess(t('wishlist.added'))
        else Error
            Sync->>Sync: Rollback snapshot
            Sync->>Toast: showError(err.message)
        end
    else Product IS wishlisted
        Sync->>Sync: Optimistically remove from wishlistIds & wishlistItems
        Sync->>API: DELETE /api/v1/wishlist/:productId
        alt 200 OK
            Sync->>Toast: showSuccess(t('wishlist.removed'))
        else Error
            Sync->>Sync: Rollback snapshot
            Sync->>Toast: showError(err.message)
        end
    end
```

### (c) Optimistic Remove + Rollback on `FavoriteTab`

```mermaid
sequenceDiagram
    actor User
    participant Fav as FavoriteTab
    participant Sync as WishlistCartContext
    participant API as ecommerce.routemisr.com
    participant Toast as Toaster

    User->>Fav: Tap wishlist.item.remove.<id>
    Fav->>Sync: removeFromWishlist(productId)
    Sync->>Sync: Snapshot prevItems & prevIds
    Sync->>Sync: Remove item immediately (UI updates at 0ms)
    Sync->>API: DELETE /api/v1/wishlist/:productId (token header)
    alt 200 OK
        Sync->>Toast: showSuccess(t('wishlist.removed'))
    else 401 Unauthorized
        API-->>Sync: AppError(kind: 'loginRequired')
        Sync->>Fav: AuthContext.signOut() -> LoginScreen
    else Network / 5xx Error
        Sync->>Sync: Restore prevItems & prevIds (card reappears)
        Sync->>Toast: showError(err.message)
    end
```

### (d) Add to Cart + Live Badge Sync (Per-Item Busy Guard)

```mermaid
sequenceDiagram
    actor User
    participant Card as WishlistItemCard / ProductCard
    participant Sync as WishlistCartContext
    participant Header as RouteSearchHeader
    participant API as ecommerce.routemisr.com
    participant Toast as Toaster

    User->>Card: Tap Add to Cart (productId)
    Card->>Sync: addToCart(productId)
    alt already in addingToCartIds
        Sync-->>Card: Ignore duplicate tap
    else idle
        Sync->>Sync: addingToCartIds.add(productId)
        Card-->>User: Show spinner ONLY inside this card's button
        Sync->>API: POST /api/v2/cart { productId } (token header)
        alt 200 OK
            API-->>Sync: { numOfCartItems: N }
            Sync->>Header: Update cartCount = N (header.cart.badge)
            Sync->>Toast: showSuccess(t('cart.added'))
        else Error
            Sync->>Toast: showError(err.message)
        end
        Sync->>Sync: addingToCartIds.delete(productId)
    end
```
