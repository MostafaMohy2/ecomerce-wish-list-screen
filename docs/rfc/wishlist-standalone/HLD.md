# High-Level Design (HLD) — Wishlist Feature (`ECommerce-RN-c20` Strategy)

- **Document ID:** `HLD-wishlist-standalone`
- **Feature Slug:** `wishlist-standalone` *(retained from Rev 1 for traceability)*
- **Revision:** `Rev 2` (2026-12-26)
- **Status:** `Approved — Hard Gate 1 (2026-12-26)`
- **Owner:** `business-analyst` (Stage 1)
- **Reference Repository:** `https://github.com/john-safwat/ECommerce-RN-c20`
- **Target Repo Runtime:** React Native `0.89.1`, React `19.3.0`, TypeScript `6.0.3`, `react-native-safe-area-context` `^5.5.2`

---

## 1. System Context & Architecture Overview

This Rev 2 design adopts **`ECommerce-RN-c20`'s exact working strategy** (React Navigation v7 stack + bottom tabs, Axios `ApiClient` hitting `https://ecommerce.routemisr.com` with custom `token` HTTP header, `LocalStorage` via `@react-native-async-storage/async-storage`, `react-native-snackbar`, and `react-native-vector-icons/Ionicons`), while upgrading the visual layer and core primitives to match `AGENT.md` and `.agents/skills/design-system/`.

```mermaid
flowchart TD
    App["App.tsx (SafeAreaProvider + NavigationContainer)"] --> Root["RootNavigator (AuthStack vs AppStack)"]
    Root --> Auth["AuthStack: LoginScreen & RegistrationScreen (from ECommerce-RN-c20, cleaned)"]
    Root --> HomeShell["AppStack: HomeScreen (BottomTabNavigator + custom BottomTabBar)"]

    HomeShell --> HomeTab["HomeTab (GET /api/v1/products + Wishlist toggle + Add to Cart)"]
    HomeShell --> CatTab["CategoriesTab (clean #FFFFFF placeholder)"]
    HomeShell --> FavTab["FavoriteTab (Wishlist — Screen 10 mockup parity)"]
    HomeShell --> ProfTab["ProfileTab (verbatim from ECommerce-RN-c20)"]

    HomeTab --> Header["RouteSearchHeader (fixed visible text + live cart badge)"]
    FavTab --> Header

    HomeTab --> SharedState["useCommerceWishlist / WishlistContext (syncs wishlistIds & cartCount across tabs)"]
    FavTab --> SharedState

    Auth --> AuthApi["AuthApiClient (POST /api/v1/auth/signin, signup)"]
    SharedState --> WishApi["wishlistApi (GET/POST/DELETE /api/v1/wishlist)"]
    SharedState --> CartApi["cartApi (GET/POST /api/v2/cart)"]
    HomeTab --> ProdApi["productsApi (GET /api/v1/products)"]

    AuthApi --> ApiClient["lib/core/network/ApiClient.ts (Axios -> https://ecommerce.routemisr.com)"]
    WishApi --> ApiClient
    CartApi --> ApiClient
    ProdApi --> ApiClient
    ApiClient --> LocalStorage["lib/core/local/LocalStorage.ts (AsyncStorage token)"]
```

---

## 2. File Reuse & Adaptation Map (from `ECommerce-RN-c20`)

| Source Path in `ECommerce-RN-c20` | Target Path in `Ecommerce_Wishlist` | Action | Key Upgrades Applied |
| --- | --- | --- | --- |
| `assets/images/{eye.png, eye_slash.png, images.jpeg, route_logo.png, seaarch_logo.png}` | `assets/images/*` + `lib/core/constants/AppAssets.ts` | Copy + wrap | Replace all hardcoded `/Users/john/...` paths with relative `require(...)` |
| `lib/core/local/LocalStorage.ts` | `lib/core/local/LocalStorage.ts` | Copy + tidy | Typed token helpers (`getToken`, `setToken`, `clearToken`); note Keychain follow-up |
| `lib/core/network/ApiClient.ts` | `lib/core/network/ApiClient.ts` | Copy + extend | Keep `https://ecommerce.routemisr.com`, attach `token` header automatically, clean `401` callback hook |
| `lib/core/theme/{AppColors.ts, AppTheme.tsx}` | `lib/core/theme/{AppColors,AppTypography,AppSpacing,AppRadii,AppShadows,AppIconSizes,AppMotion,AppTheme}.ts(x)` | Upgrade | Keep legacy aliases temporarily while exporting full canonical 3-layer tokens |
| `lib/core/util/SnackBarMessage.tsx` | `lib/core/utils/Toaster.ts` | Upgrade | Wrap `react-native-snackbar` with `showSuccess`/`showError`/`showWarning`/`showInfo` |
| `lib/features/auth/*` | `lib/features/auth/*` | Copy + clean | Fix `SafeAreaView`, relative logo asset, `AppColors.errorOnPrimary` (`#FFD6D6`), remove hardcoded demo credentials |
| `lib/features/commerce/compoenents/RouteSearchHeader.tsx` | `lib/core/components/RouteSearchHeader.tsx` | Move + fix | Fix typoed folder name, fix invisible white-on-white `TextInput` color → `AppColors.textPrimary`, add cart badge + clear button + `testID`s |
| `lib/features/commerce/screens/HomeScreen.tsx` | `lib/features/commerce/screens/HomeScreen.tsx` | Copy + upgrade | Logical `borderTopStartRadius`/`borderTopEndRadius` via `BottomTabBar`, wrap with shared wishlist/cart sync state |
| `lib/features/commerce/screens/tabs/FavoriteTab.tsx` | `lib/features/commerce/screens/tabs/FavoriteTab.tsx` | Replace stub | Full Screen 10 mockup implementation (`WishlistItemCard`, search filter, `RowShimmer`, `EmptyStateView`, `DefaultErrorView`) |
| `lib/features/commerce/screens/tabs/HomeTab.tsx` | `lib/features/commerce/screens/tabs/HomeTab.tsx` | Replace stub | Functional 2-column product grid (`GET /api/v1/products`) with heart toggle + add to cart |
| `lib/features/commerce/screens/tabs/CategoriesTab.tsx` | Same path | Replace stub | Remove `#ff1919` neon background → clean `#FFFFFF` placeholder |
| `lib/features/commerce/screens/tabs/ProfileTab.tsx` | Same path | Copy verbatim | Kept **as-is** from `ECommerce-RN-c20` per Hard Gate 1 user decision (no Sign Out button or edits) |
| *(New)* | `lib/core/components/{AppButton,AppImage,BottomTabBar}.tsx`, `defaults/{EmptyStateView,DefaultErrorView}.tsx`, `shimmer/{ShimmerBox,RowShimmer,ProductGridShimmer}.tsx`, `utils/AppFormatters.ts` | Create | Strictly aligned with `.agents/skills/design-system/references/components.md` |
| *(New)* | `lib/features/commerce/{components/{WishlistItemCard,ProductCard}.tsx, api/{productsApi,wishlistApi,cartApi}.ts, hooks/{useWishlist,useHomeProducts}.ts, types.ts}` | Create | Clean separation of concerns (`screens/` → `hooks/` → `api/`) |

---

## 3. High-Level Data & Interaction Flow

```mermaid
sequenceDiagram
    actor User
    participant Home as HomeTab
    participant Fav as FavoriteTab
    participant Sync as Shared Wishlist/Cart State
    participant API as ecommerce.routemisr.com
    participant Toast as Toaster

    User->>Home: Open HomeTab (authenticated)
    Home->>API: GET /api/v1/products
    Sync->>API: GET /api/v1/wishlist (token header)
    Sync->>API: GET /api/v2/cart (token header)
    API-->>Home: products[]
    API-->>Sync: wishlistIds[], wishlistItems[], numOfCartItems

    User->>Home: Tap heart on Product A
    Home->>Sync: toggleWishlist(productA)
    Sync->>API: POST /api/v1/wishlist { productId }
    API-->>Sync: 200 OK (updated wishlist IDs)
    Sync->>Toast: showSuccess("Added to wishlist")

    User->>Fav: Switch to FavoriteTab
    Fav->>Sync: Read synced wishlistItems[] (refetch on focus)
    Fav-->>User: Render Product A in WishlistItemCard

    User->>Fav: Tap "Add to Cart" on Product A
    Fav->>Sync: addToCart(productA.id)
    Sync->>API: POST /api/v2/cart { productId }
    API-->>Sync: 200 OK (numOfCartItems)
    Sync->>Toast: showSuccess("Added to cart")

    User->>Fav: Tap filled heart on Product A
    Fav->>Sync: removeFromWishlist(productA.id)
    Sync->>Sync: Optimistically remove Product A
    Sync->>API: DELETE /api/v1/wishlist/{id}
    alt 200 OK
        Sync->>Toast: showSuccess("Removed from wishlist")
    else Error / Network Fail
        Sync->>Sync: Rollback Product A into list
        Sync->>Toast: showError(error.message)
    end
```

---

## 4. Navigation & Auth-Gating Overview

- **Root Stack (`RootStackParamList`):**
  - `LoginScreen` (when unauthenticated)
  - `RegistrationScreen` (from Login)
  - `HomeScreen` (authenticated tab shell: `Home`, `Categories`, `Favorite`, `Profile`)
- **Auth Hydration:** On app launch, read token from `LocalStorage`; if present, land directly on `HomeScreen` (and if any protected request returns `401`, clear token and reset cleanly to `LoginScreen`).

---

## 5. Package & Security Considerations

### Packages to Install (Matching `ECommerce-RN-c20` on RN `0.89.1`)
- `@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs`
- `react-native-screens`
- `axios`
- `react-native-snackbar`
- `react-native-vector-icons` (+ Android font asset setup in `android/app/build.gradle`)
- `@react-native-async-storage/async-storage`

*(Note: `react-native-safe-area-context` `^5.5.2` is already installed. On Windows, Android native builds can be verified locally; iOS `pod install` will be noted as a macOS follow-up.)*

### Security & `AGENT.md` Alignment Notes
- **Tracked Follow-Up (Stage 6):** `ECommerce-RN-c20` persists auth tokens in `@react-native-async-storage/async-storage`, whereas `AGENT.md` §7 prescribes `react-native-keychain` (`SecureStorage`) + `react-native-mmkv` for production apps. Keeping `LocalStorage` isolated behind `lib/core/local/LocalStorage.ts` makes the future migration a single-file swap.
- **Zero Hardcoded Secrets / Paths:** Remove any starter hardcoded demo credentials and `/Users/john/...` paths during port.

---

## 6. Handoff Notes for `mobile-architect` (Stage 3 — Post Hard Gate 1 & 2)

1. Verify `package.json` dependency versions compatible with React Native `0.89.1` & React `19.3.0`.
2. Specify exact TypeScript contracts, `AppAssets`, `AppTheme`, `ApiClient` interceptors (token header + `401` sign-out callback), and `WishlistContext` / hook design in `LLD.md` & `SWD.md`.
3. Define Jest/RNTL test mocks for `AsyncStorage`, `react-native-vector-icons`, `react-native-snackbar`, and Axios responses targeting `>= 70%` coverage.
