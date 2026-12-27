# Software Design Document (SWD) — Wishlist Feature (`ECommerce-RN-c20` Strategy)

- **Document ID:** `SWD-wishlist-standalone`
- **Feature Slug:** `wishlist-standalone`
- **RFC Reference:** [RFC.md](./RFC.md) (`RFC-001`)
- **Companion Document:** [LLD.md](./LLD.md)
- **Status:** `Draft — Awaiting Hard Gate 3 User Approval`
- **Owner:** `mobile-architect` (Stage 3)

---

## 1. Module Architecture & Dependency Boundaries

Strict unidirectional layering guarantees `lib/core/` never imports `lib/features/`, and `lib/features/auth/` never imports `lib/features/commerce/` internals (`AGENT.md` §10):

```mermaid
flowchart TD
    App["App.tsx"] --> Nav["lib/core/navigation/RootNavigator"]
    App --> AuthCtx["lib/core/context/AuthContext"]

    Nav --> AuthScreens["lib/features/auth/screens/{Login,Registration}Screen"]
    Nav --> HomeScreen["lib/features/commerce/screens/HomeScreen"]

    HomeScreen --> SyncCtx["lib/features/commerce/context/WishlistCartContext"]
    HomeScreen --> Tabs["HomeTab / FavoriteTab / CategoriesTab / ProfileTab (verbatim)"]

    AuthScreens --> AuthHooks["features/auth/hooks/{useLogin,useRegister}"]
    AuthHooks --> AuthApi["features/auth/api/AuthApiClient"]
    AuthHooks --> AuthCtx

    Tabs --> CommHooks["features/commerce/hooks/{useHomeProducts,useWishlistScreen}"]
    Tabs --> CommComp["features/commerce/components/{ProductCard,WishlistItemCard}"]
    Tabs --> SyncCtx

    SyncCtx --> CommApi["features/commerce/api/{wishlistApi,cartApi}"]
    CommHooks --> ProdApi["features/commerce/api/productsApi"]

    AuthApi --> CoreNet["lib/core/network/{ApiClient,ErrorParser}"]
    CommApi --> CoreNet
    ProdApi --> CoreNet
    CoreNet --> Local["lib/core/local/LocalStorage"]
    CoreNet --> Logger["lib/core/logger/AppLogger"]

    AuthScreens --> CoreUI["lib/core/components/* & lib/core/theme/*"]
    Tabs --> CoreUI
    CommComp --> CoreUI
```

### State Ownership Matrix

| State | Owner | Lifetime | Persistence |
| --- | --- | --- | --- |
| Auth JWT token & hydration status | `AuthContext` (`lib/core/context/`) | App session | `LocalStorage` (`AsyncStorage`) |
| `wishlistItems`, `wishlistIds`, `cartCount`, `addingToCartIds` | `WishlistCartContext` (`lib/features/commerce/context/`) | Authenticated `HomeScreen` shell | Server-backed (`GET /api/v1/wishlist`, `GET /api/v2/cart`) |
| `products[]`, loading, error, search query | `useHomeProducts` (`HomeTab`) | `HomeTab` mount | Memory only |
| Wishlist search query | `useWishlistScreen` (`FavoriteTab`) | `FavoriteTab` mount | Memory only |
| Login / Register form values & inline errors | `useLogin` / `useRegister` | Screen mount | Memory only (cleared on unmount) |

---

## 2. Architectural Decision Records (ADRs)

| ADR | Decision | Context | Alternatives Considered | Trade-Offs & Follow-Up |
| --- | --- | --- | --- | --- |
| **`ADR-001`** | **Match `ECommerce-RN-c20` runtime stack (React Navigation v7 + Axios + `AsyncStorage` + `react-native-snackbar` + `react-native-vector-icons`)** | Explicit user request (`DEC-001`, `BR-011`) to preserve the reference repo's working strategy on RN `0.89.1`. | Full `AGENT.md` §22 stack (`TanStack Query`, `Zustand`, `Keychain`, `MMKV`, `FastImage`, `i18next`). | Faster delivery & exact parity with `ECommerce-RN-c20`. Trade-off: `AsyncStorage` JWT is unencrypted (`RSK-002`) — isolated behind `LocalStorage.ts` so Keychain migration is a single-file swap. |
| **`ADR-002`** | **Scoped `WishlistCartContext` for cross-tab sync instead of Redux / Zustand** | `HomeTab`, `FavoriteTab`, and `RouteSearchHeader` must reflect live wishlist IDs and `cartCount` immediately on mutations. | (a) Redux Toolkit (heavy boilerplate, violates `AGENT.md` §9.2); (b) Zustand (extra dependency); (c) `useFocusEffect` refetch only (causes flash/lag). | Zero extra dependencies, minimal code (< 150 lines), instant optimistic updates with rollback, cleanly scoped to `HomeScreen` (auto-disposed on sign-out). |
| **`ADR-003`** | **Use built-in RN `Image` inside `AppImage` wrapper (no `FastImage`)** | `@d11/react-native-fast-image` is explicitly excluded in `RFC.md` §2 Non-Goals. | Bare `<Image>` in feature cards. | Wrapping RN `Image` inside `AppImage` still enforces shimmer backing, `fallbackIcon`, rounded corners, and a single swap point if `FastImage` is adopted later. |
| **`ADR-004`** | **Lightweight typed EN/AR helper (`lib/core/l10n/i18n.ts`) over `assets/translations/{en,ar}.json`** | `BR-006` / `DEC-004` requires EN/AR dictionary + RTL-ready logical styles without adding `i18next` native setup in this phase. | Hardcoding English strings (violates `BR-006`); installing `i18next` + `react-i18next`. | Zero extra runtime deps, compile-time typed keys derived from `en.json`, enforced EN/AR key-parity unit test, clean swap path to `i18next`. |
| **`ADR-005`** | **Zero raw literals in all new/upgraded UI; `ProfileTab.tsx` exempted verbatim** | `DEC-002` explicitly instructs keeping `ProfileTab.tsx` verbatim as-is from `ECommerce-RN-c20` while all other touched/new files satisfy `design-system` tokens. | Refactoring `ProfileTab.tsx` to `AppColors.surface`. | Preserves user decision (`DEC-002`) with explicit QA exemption (`RSK-004`). |
| **`ADR-006`** | **Centralized `ErrorParser` + `AppError` discriminated union inside `ApiClient`** | Starter `ApiClient.ts` rejected raw `AxiosError` and logged full response payloads via `console.log`. | Per-screen `try/catch` inspecting `error.response?.data`. | Single normalization path, consistent localized messages, single `401` force-logout guard, zero raw `AxiosError` leakage into hooks/UI. |

---

## 3. Error Handling & Resilience Matrix

| Failure Mode | `AppError.kind` | Trigger | Cache / UI State | User-Facing UX |
| --- | --- | --- | --- | --- |
| No internet / DNS fail | `'network'` | `!error.response && error.code !== 'ECONNABORTED'` | Initial load → `DefaultErrorView`; mutation → optimistic rollback | Localized `errors.network` + Retry button (or `Toaster.showError`) |
| Request timeout (`> 30s`) | `'timeout'` | `error.code === 'ECONNABORTED'` | Initial load → `DefaultErrorView`; mutation → rollback | Localized `errors.timeout` + Retry button |
| `401 Unauthorized` | `'loginRequired'` | `status === 401` on protected route | Guarded single-shot `AuthContext.signOut()` clears token + unmounts `HomeScreen` | `Toaster.showError(t('errors.unauthorized'))` → `LoginScreen` |
| `4xx` / `statusMsg: 'fail'` | `'justMessage'` / `'server'` | Bad credentials, duplicate email, validation error | Form keeps user input; mutation rolls back | Inline message (auth) or `Toaster.showError(serverMsg)` |
| `5xx` Server error | `'server'` | `status >= 500` | Initial load → `DefaultErrorView`; mutation → rollback | Localized `errors.server` + Retry button |
| Invalid JSON / unexpected shape | `'parse'` | Missing expected payload structure | Initial load → `DefaultErrorView` | Localized `errors.parse` |
| Empty wishlist (`[]`) | N/A (200 OK) | API returns `data: []` | Render `EmptyStateView` (`heart-outline`) | `"Explore Products"` CTA switches tab to `Home` |
| Empty search match | N/A (client filter) | Filter returns `[]` | Render `EmptyStateView` (`search-outline`) | `"Clear Search"` CTA resets search input |

---

## 4. Security & Privacy Design Controls (`AGENT.md` §§4, 7, 14, 16)

1. **No Hardcoded Credentials:** `useLogin` and `useRegister` initialize all fields to `''`. Zero demo emails/passwords committed anywhere.
2. **Header Injection Exclusively via Interceptor:** Only `ApiClient`'s request interceptor reads `LocalStorage.getToken()` and sets `config.headers.token`. Public routes (`/signin`, `/signup`, `/products`) are explicitly allowlisted to skip token attachment.
3. **Zero Token / PII Logging:** `AppLogger` is a strict no-op when `!__DEV__` and recursively redacts keys matching `token`, `password`, `rePassword`, `email`, `phone`, `authorization`. Zero `console.log`/`warn`/`error` in `lib/`.
4. **Release Cleartext Hygiene:** Target base URL is HTTPS (`https://ecommerce.routemisr.com`). Do not add `usesCleartextTraffic="true"` on release builds or weaken iOS `NSAppTransportSecurity`.
5. **Tracked Production Follow-Up (`RSK-002`):** `LocalStorage` currently uses `@react-native-async-storage/async-storage` to match `ECommerce-RN-c20`. Document in Stage 6 Security Audit as a mandatory pre-production upgrade to `react-native-keychain` (`SecureStorage`) + `react-native-mmkv` (`Preferences`), plus `.env` `AppEnvironment` base URL extraction.
6. **Clean Sign-Out Isolation:** `WishlistCartContext` lives inside `HomeScreen`, so transitioning back to `AuthStack` automatically unmounts and clears in-memory wishlist/cart state.

---

## 5. Performance, Accessibility, RTL & Design-Token Plan

| Concern | Concrete Engineering Measure |
| --- | --- |
| **List Virtualization** | `HomeTab` (2-col `FlatList`, `numColumns={2}`) and `FavoriteTab` (`FlatList`) use stable `keyExtractor={item => item.id}`, `React.memo` on `ProductCard`/`WishlistItemCard`, memoized `renderItem`, and module-scope `StyleSheet.create(...)`. |
| **Shimmer & Motion** | `ShimmerBox` animates opacity via RN `Animated` (`useNativeDriver: true`, `AppMotion.shimmerCycle` `1200ms`) and checks `AccessibilityInfo.isReduceMotionEnabled()` to stay static when Reduce Motion is active. |
| **WCAG 2.1 AA Contrast** | `textPrimary` on `surface` (`18.74:1`), `textInverse` on `primary` (`10.10:1`), `errorOnPrimary` `#FFD6D6` on `primary` (`7.62:1`), `priceStrikethrough` `rgba(0,65,130,0.72)` (`4.77:1`). `ratingStar` `#FDD835` is strictly paired with numeric text. |
| **Touch Targets (`>= 48dp`)** | `AppTouchTargets.hitSlopCompact` expands `30dp` heart & `+` FAB to `48×48dp`; `hitSlopStandard` expands compact `"Add to Cart"` pill to `>= 48dp` height; `hitSlopIcon24` expands eye/clear icons to `48×48dp`. |
| **RTL & Dynamic Type** | Logical props only (`marginStart`/`End`, `paddingStart`/`End`, `start`/`end`, `borderEndWidth`, `borderTopStartRadius`/`EndRadius`). `allowFontScaling={true}` everywhere with `AppFontScaling.cappedCard` (`1.5`) / `cappedNav` (`1.35`) caps on dense rows. |
| **Zero Raw Literals** | All new/upgraded components import solely from `lib/core/theme/` (`ProfileTab.tsx` exempted per `DEC-002`). |

---

## 6. Mirrored `__tests__/` Testing Blueprint (Target: ≥ 70% Coverage)

### Global Setup (`__tests__/setup.ts` + `jest.config.js`)
- Mock `@react-native-async-storage/async-storage` (official Jest mock)
- Mock `react-native-snackbar` (`show`, `dismiss`, `LENGTH_SHORT`, `LENGTH_LONG`)
- Mock `react-native-vector-icons/Ionicons` (simple `Text` element forwarding `name`, `testID`)
- Mock `react-native-safe-area-context` (`SafeAreaProvider`, `SafeAreaView`, `useSafeAreaInsets` returning `{ top: 0, right: 0, bottom: 0, left: 0 }`)
- Mock `axios` cleanly in API tests (`jest.mock` or `axios-mock-adapter`) — never hit live network in unit tests.

### Test Suite Matrix

| Layer | Test File | Key Assertions |
| --- | --- | --- |
| **Core L10n** | `__tests__/core/l10n/i18n.test.ts` | EN/AR 100% key parity, interpolation formatting, fallback |
| **Core Network** | `__tests__/core/network/ApiClient.test.ts` | `token` header attached on protected routes, skipped on public routes, single-shot `401` handler |
| **Core Errors** | `__tests__/core/network/ErrorParser.test.ts` | `network`, `timeout`, `401` → `loginRequired`, `statusMsg: 'fail'`, `5xx`, `unknown` |
| **Core Storage** | `__tests__/core/local/LocalStorage.test.ts` | `setToken`, `getToken`, `clearToken`, safe error handling |
| **Core Utils** | `__tests__/core/utils/{AppFormatters,Validation,Toaster}.test.ts` | EGP formatting, regex validators, `Snackbar` color token mapping |
| **Core UI** | `__tests__/core/components/{AppButton,AppTextField,RouteSearchHeader,BottomTabBar,EmptyStateView,DefaultErrorView}.test.tsx` | Variants, `isLoading`, error live region, clear search button, cart badge `"99+"` cap, `testID`s |
| **Auth** | `__tests__/features/auth/{api/AuthApiClient,hooks/useLogin,hooks/useRegister}.test.ts` | Empty initial state, validation gating, success `signIn`, API error toast |
| **Commerce API** | `__tests__/features/commerce/api/{productsApi,wishlistApi,cartApi}.test.ts` | Exact paths, payloads (`{ productId }`), abort `signal` forwarding |
| **Sync Context** | `__tests__/features/commerce/context/WishlistCartContext.test.tsx` | Optimistic heart toggle + rollback, optimistic remove + rollback, `addToCart` per-item busy guard + badge sync |
| **Commerce UI** | `__tests__/features/commerce/components/{ProductCard,WishlistItemCard}.test.tsx` | Heart toggle, `stopPropagation`, EGP strikethrough price, busy button spinner, `testID`s |
| **Screens** | `__tests__/features/commerce/screens/{HomeTab,FavoriteTab}.test.tsx` | Shimmer on cold load, populated render, search filtering, empty vs search-empty CTA, error Retry |

---

## 7. Commit-Sized Implementation Sequence (`react-native-developer`, Stage 4)

Each slice leaves `npx tsc --noEmit`, `npm run lint`, and `npm test` green:

1. **`build(deps): install RN 0.89.1 navigation, axios, async-storage, snackbar & vector-icons`** — Install packages, wire `Ionicons.ttf` in `android/app/build.gradle`, update `jest.config.js` & `__tests__/setup.ts`.
2. **`feat(theme): add canonical 3-layer Route design tokens & AppAssets`** — Copy `assets/images/*`, add `AppAssets.ts`, `StorageKeys.ts`, `AppColors`, `AppTypography`, `AppSpacing`, `AppRadii`, `AppShadows`, `AppIconSizes`, `AppMotion`, `AppTheme`.
3. **`feat(core): add l10n, AppFormatters, Validation, AppLogger, LocalStorage & Toaster`** — Add `en.json`/`ar.json`, `i18n.ts`, `AppError.ts`, `ErrorParser.ts`, `ApiClient.ts` (interceptors + `401` hook), plus unit tests.
4. **`feat(ui): add shared Route primitives (AppButton, AppTextField, AppImage, Shimmers, Defaults, RouteSearchHeader, BottomTabBar)`** — Build primitives & tests; fix white-on-white `RouteSearchHeader` text.
5. **`feat(auth): port & clean LoginScreen, RegistrationScreen, AuthContext & RootNavigator`** — Structural `AuthStack` vs `AppStack`, empty initial inputs, `errorOnPrimary` inline errors, unit tests.
6. **`feat(wishlist): add commerce APIs, WishlistCartContext, ProductCard, WishlistItemCard & tabs`** — Copy `ProfileTab.tsx` **verbatim**, replace `CategoriesTab` with clean `#FFFFFF` placeholder, build `HomeTab` & Screen 10 `FavoriteTab`, wire `HomeScreen` & `App.tsx`, add unit/component tests.
7. **`test(wishlist): verify coverage >= 70% and static gates`** — Run `tsc --noEmit`, `npm run lint`, `npx prettier --check .`, `npm test -- --coverage --collectCoverageFrom='lib/**/*.{ts,tsx}'`, and Android debug build (`./gradlew assembleDebug`).

### Stage 7 Documentation Updates (`documentation-agent`)
When QA (`PASS`) and Security (`OK`) complete, update:
- `docs/04-theme-and-ui-components.md` *(sync with `.agents/skills/design-system/`)*
- `docs/03-navigation.md`, `docs/09-network-layer.md`, `docs/13-feature-auth.md`, `docs/13-feature-commerce.md`
- `docs/walkthroughs/YYYY-MM-DD_wishlist-standalone.md` + `docs/walkthroughs/README.md`
- `docs/rfc/wishlist-standalone/RFC.md` (final status)
