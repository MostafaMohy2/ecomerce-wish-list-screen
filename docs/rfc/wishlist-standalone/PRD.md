# Product Requirements Document (PRD) — Wishlist Feature (`ECommerce-RN-c20` Strategy)

- **Document ID:** `PRD-wishlist-standalone`
- **Feature Slug:** `wishlist-standalone` *(retained from Rev 1 for traceability)*
- **Revision:** `Rev 2` (2026-12-26)
- **Status:** `Approved — Hard Gate 1 (2026-12-26)`
- **Owner:** `business-analyst` (Stage 1)
- **Reference Repository:** `https://github.com/john-safwat/ECommerce-RN-c20`
- **Design System Reference:**
  - `.agents/skills/design-system/SKILL.md`
  - `.agents/skills/design-system/references/tokens.md`
  - `.agents/skills/design-system/references/components.md` (`AppButton`, `AppImage`, `RouteSearchHeader`, `BottomTabBar`, `EmptyStateView`, `DefaultErrorView`, `RowShimmer`, `ProductGridShimmer`, `Toaster`, `WishlistItemCard`, `ProductCard`)
  - `.agents/skills/design-system/references/screens.md` (Screens 2, 3, 4/7, 10)

---

## 1. Epics & User Stories

| Story ID | Traces To | User Story |
| --- | --- | --- |
| `US-001` | `BR-010`, `BR-011` | As a shopper, I want to sign in or create an account via `LoginScreen` / `RegistrationScreen` (with my session token persisted via `LocalStorage`), so that I can access my personal wishlist and cart on the Route API. |
| `US-002` | `BR-012`, `BR-013` | As a shopper, I want to browse live products on `HomeTab` (`GET /api/v1/products`) and tap the heart icon on any product to add/remove it from my wishlist (`POST`/`DELETE /api/v1/wishlist`), so that I can see Wishlist add/remove working live. |
| `US-003` | `BR-001`, `BR-005` | As a shopper, I want to open `FavoriteTab` and view all my saved wishlist items (`GET /api/v1/wishlist`) styled identically to the Route mockup, remove any item via its filled blue heart icon, and see `EmptyStateView` if none remain. |
| `US-004` | `BR-005`, `BR-013` | As a shopper, I want to tap `"Add to Cart"` on a product or wishlist card (`POST /api/v2/cart`), so that the item is added to my real cart and the `RouteSearchHeader` cart badge updates live. |
| `US-005` | `BR-005` | As a shopper, I want to search/filter items in `FavoriteTab` (and `HomeTab`) via the top `RouteSearchHeader` search pill, so that I can quickly locate items by title or brand/category. |
| `US-006` | `BR-008` | As a shopper with an empty wishlist, I want to tap `"Explore Products"` inside `EmptyStateView` to switch directly to `HomeTab`, so that I can add products immediately. |
| `US-007` | `BR-006`, `BR-007` | As an English (LTR) or Arabic (RTL) user, I want logical layouts, readable contrast (`>= 4.5:1`), `>= 48 × 48 dp` touch targets, and deterministic `testID`s across all screens. |

---

## 2. Functional Requirements (`FR-*`)

> Note: Existing IDs `FR-001`–`FR-011` preserved; superseded standalone-only clauses marked `[DEPRECATED — Rev 2]`.

| ID | Traces To | Requirement |
| --- | --- | --- |
| `FR-001` | `BR-010`, `BR-011` | `App.tsx` wraps React Navigation v7 `NavigationContainer` inside `SafeAreaProvider` with a root native-stack (`AuthStack`: `LoginScreen`, `RegistrationScreen`; `AppStack`: `HomeScreen` tab navigator). Hydrates saved token from `LocalStorage` on boot. |
| `FR-002` | `BR-001`, `BR-014` | Render persistent top **`RouteSearchHeader`** (brand blue `Route` wordmark via `AppAssets`, pill search input with visible `AppColors.textPrimary` typing text, clear button when non-empty, trailing cart icon with live `numOfCartItems` badge capped `"99+"`). |
| `FR-003` | `BR-002` `[DEPRECATED — Rev 2]` | *(Superseded by `FR-012`)* Populate `FavoriteTab` with 3 static fixture items. |
| `FR-004` | `BR-001`, `BR-003` | Each **`WishlistItemCard`** on `FavoriteTab` renders: (a) `120dp` thumbnail (`AppImage`, `borderEndWidth: thin`, `AppColors.borderMuted`), (b) top row with 1-line title (`AppTypography.titleSmall`, `AppColors.textPrimary`) + floating `30dp` white circular filled-heart button (`AppShadows.floatingBadge`, `AppColors.primary`), (c) meta row with optional color dot / brand or category label (`AppTypography.bodyMedium`, `AppColors.textSecondary`), and (d) bottom row with `flexShrink: 1` EGP price group (`AppTypography.priceCurrent` + optional `AppTypography.priceStrikethrough` in `AppColors.priceStrikethrough`) + compact **`AppButton`** (`variant="compact"`, `"Add to Cart"`). |
| `FR-005` | `BR-005` | Typing in `RouteSearchHeader` filters items on the active tab (`FavoriteTab` / `HomeTab`) case-insensitively by product title/brand/category. Clear (`×`) button resets filter. |
| `FR-006` | `BR-005`, `BR-013` | Tapping the filled heart button (`wishlist.item.remove.<id>`) on `FavoriteTab` calls `DELETE /api/v1/wishlist/:productId` with `token` header, removes the item optimistically, rolls back + calls `Toaster.showError` on failure, and calls `Toaster.showSuccess` on success. |
| `FR-007` | `BR-005`, `BR-013` | Tapping `"Add to Cart"` (`wishlist.item.addToCart.<id>` or `home.product.addToCart.<id>`) calls `POST /api/v2/cart` with `{ productId }`, shows per-item loading state inside that button only, updates live `cartCount` badge, and shows `Toaster.showSuccess` (or `Toaster.showError` on failure). |
| `FR-008` | `BR-005`, `BR-008` | On empty `FavoriteTab` (API returns `[]`), render **`EmptyStateView`** (`heart-outline`) with `"Explore Products"` CTA switching to `HomeTab`. On empty search filter match, render **`EmptyStateView`** (`search-outline`) with `"Clear Search"` CTA. |
| `FR-009` | `BR-001`, `BR-010` | Render rounded-top `#004182` **`BottomTabBar`** (`borderTopStartRadius` / `borderTopEndRadius: AppRadii.xl` `24dp`, `AppShadows.stickyBar`, `height: 60 + insets.bottom`) with 4 working tabs: `Home`, `Categories` (minimal clean `#FFFFFF` placeholder), `Favorite` (`Wishlist` — active in `38dp` solid `#FFFFFF` circle), `Profile` (kept **verbatim** from `ECommerce-RN-c20` per Hard Gate 1 decision — no Sign Out button). |
| `FR-010` | `BR-003` | Format all prices via `AppFormatters.formatCurrency(amount, 'EGP')` (never raw `"EGP " + price`). Show `priceAfterDiscount` as current and `price` as strikethrough when `priceAfterDiscount < price`. |
| `FR-011` | `BR-004` `[DEPRECATED — Rev 2]` | *(Superseded by `FR-012`–`FR-015`)* Suppress all navigation and API calls on card/tab presses. |
| `FR-012` | `BR-012`, `BR-013` *(New — Rev 2)* | **`FavoriteTab`** fetches saved items via `GET /api/v1/wishlist` (with pull-to-refresh `RefreshControl`, `RowShimmer` on initial load, and `DefaultErrorView` with Retry on failure) and refreshes cleanly when focused. |
| `FR-013` | `BR-012`, `BR-013` *(New — Rev 2)* | **`HomeTab`** fetches live products via `GET /api/v1/products` (2-column `FlatList` of `ProductCard` rows, `ProductGridShimmer` on initial load, `DefaultErrorView` on error, pull-to-refresh) where each card displays product image, title, price (+ optional strikethrough), rating star + value, heart toggle button (`POST`/`DELETE /api/v1/wishlist`), and `+` add-to-cart button (`POST /api/v2/cart`). |
| `FR-014` | `BR-010`, `BR-011`, `BR-014` *(New — Rev 2)* | **`LoginScreen`** (`POST /api/v1/auth/signin`) and **`RegistrationScreen`** (`POST /api/v1/auth/signup`) are adapted from `ECommerce-RN-c20` with: relative `AppAssets.routeLogoWhite`, `react-native-safe-area-context` `SafeAreaView`, `AppColors.errorOnPrimary` (`#FFD6D6`) inline errors, clean empty initial state (no hardcoded demo credentials), token persistence in `LocalStorage`, and automatic transition into `HomeScreen`. |
| `FR-015` | `BR-011`, `BR-015` *(New — Rev 2)* | On `401` responses from protected endpoints (`/api/v1/wishlist*`, `/api/v2/cart*`), clear stored token via `LocalStorage`, show `Toaster.showError`, and navigate/swap back cleanly to `LoginScreen`. |
| `FR-016` | `BR-009` *(New — Rev 2)* | `CategoriesTab` renders a clean white (`AppColors.surface`) minimal placeholder view (replacing `ECommerce-RN-c20`'s `#ff1919` stub). **`ProfileTab` is kept verbatim as-is from `ECommerce-RN-c20`** (no Sign Out button, no profile UI changes) per explicit Hard Gate 1 user decision. |

---

## 3. Screen-by-Screen UX & State Specification

### A. Auth Screens (`LoginScreen`, `RegistrationScreen`) — Adapted from `ECommerce-RN-c20`
- Full-bleed `AppColors.primary` (`#004182`) background, centered `AppAssets.routeLogoWhite`, white `16dp`-rounded inputs, inverse white CTA button, `AppColors.errorOnPrimary` (`#FFD6D6`) validation errors.
- Clean `useState('')` initial values (no hardcoded demo credentials).
- `testID`s: `login.input.email`, `login.input.password`, `login.button.togglePassword`, `login.button.submit`, `login.link.createAccount`, `register.input.{fullName,phone,email,password}`, `register.button.submit`, `register.link.signIn`.

### B. `HomeTab` — Functional Product Grid (`GET /api/v1/products`)
- **Top:** Shared `RouteSearchHeader` (search filters products live; cart icon displays `numOfCartItems` badge).
- **Body:** 2-column `FlatList` of `ProductCard`s matching `components.md` §16 (`AppColors.borderMuted`, `AppRadii.lg`, floating `30dp` heart toggle, rating star + numeric average, `30dp` `#004182` `+` add-to-cart FAB).
- **States:** `ProductGridShimmer({ count: 6 })` on initial load → Populated grid (with live wishlist heart state) → `EmptyStateView` on search no-match → `DefaultErrorView` with Retry on API failure.
- **`testID`s:** `home.product.<id>`, `home.product.wishlist.<id>`, `home.product.addToCart.<id>`.

### C. `FavoriteTab` — Wishlist Screen (Screen 10 Mockup Parity)
- **Top:** Shared `RouteSearchHeader` (search filters saved items live; cart icon displays `numOfCartItems` badge).
- **Body:** Scrollable `FlatList` of horizontal `WishlistItemCard`s (`minHeight: 114`, `120dp` `AppImage` thumbnail, 1-line title, floating `30dp` filled blue heart remove button, brand/color meta row, `flexShrink: 1` EGP price + strikethrough, compact `"Add to Cart"` pill `AppButton`).
- **States:**
  - **Loading:** `RowShimmer({ height: 114, count: 4 })` on initial fetch (never full-screen spinner).
  - **Populated:** Real wishlist items from `GET /api/v1/wishlist` with pull-to-refresh `RefreshControl`.
  - **Per-Item Pending:** Inline `ActivityIndicator` inside that single card's `"Add to Cart"` `AppButton` only.
  - **Empty (Wishlist Empty):** `EmptyStateView` (`heart-outline`) + `"Explore Products"` button switching to `HomeTab`.
  - **Empty (Search No Match):** `EmptyStateView` (`search-outline`) + `"Clear Search"` button.
  - **Error (API/Network):** `DefaultErrorView` with Retry button; optimistic removal failure rolls back + `Toaster.showError`.
- **`testID`s:** `wishlist.item.<id>`, `wishlist.item.remove.<id>`, `wishlist.item.addToCart.<id>`, `emptyStateView.action`, `defaultErrorView.retry`.

### D. `CategoriesTab` & `ProfileTab`
- **`CategoriesTab`:** Pure white canvas (`AppColors.surface`), centered `EmptyStateView` placeholder copy (no `#ff1919` stub color).
- **`ProfileTab`:** Kept **verbatim as-is** from `ECommerce-RN-c20` per Hard Gate 1 user decision (no Sign Out button, no UI edits).

### E. Shared Chrome (`RouteSearchHeader` & `BottomTabBar`)
- `RouteSearchHeader`: `header.input.search`, `header.button.clearSearch`, `header.button.cart`, `header.cart.badge`.
- `BottomTabBar`: `tab.home`, `tab.categories`, `tab.favorite`, `tab.profile` (rounded-top `24dp`, `#004182` fill, `38dp` white circle around active icon).

---

## 4. Non-Functional Requirements (`NFR-*`)

| ID | Category | Requirement |
| --- | --- | --- |
| `NFR-001` | **Design Tokens** | Zero raw hex, raw `fontSize`, or magic spacing literals in `FavoriteTab`, `HomeTab`, `WishlistItemCard`, `ProductCard`, `RouteSearchHeader`, `BottomTabBar`, `AppButton`, `EmptyStateView`, `DefaultErrorView`. |
| `NFR-002` | **Accessibility (WCAG 2.1 AA)** | `>= 4.5:1` normal / `>= 3.0:1` large contrast (`priceStrikethrough` `4.77:1`, `errorOnPrimary` `7.62:1`, `textPrimary` `18.74:1`, `textInverse` on `primary` `10.10:1`). `allowFontScaling={true}` with selective caps (`AppFontScaling.cappedCard: 1.5`). |
| `NFR-003` | **Touch Targets** | 100% of interactive controls achieve `>= 48 × 48 dp` hit area via dimensions or `AppTouchTargets.hitSlop*`. |
| `NFR-004` | **RTL Logical Styling** | Zero physical `marginLeft`/`Right`, `paddingLeft`/`Right`, `left`/`right`, `borderTopLeft`/`RightRadius`, or `borderLeft`/`RightWidth`. Use logical properties exclusively. |
| `NFR-005` | **Performance** | `FlatList` uses stable `keyExtractor={item => item.id}`, `React.memo` item cards, memoized `renderItem`, module-scope `StyleSheet.create(...)`, and `useNativeDriver: true` for animations. |
| `NFR-006` | **Code Quality** | Strict TypeScript (`strict: true`, zero `any`, zero `// @ts-ignore`), passing `tsc --noEmit`, `npm run lint`, `npx prettier --check .`, and Jest `>= 70%` coverage. |
| `NFR-007` | **Safe Area & Containers** | `SafeAreaView` only from `react-native-safe-area-context`. Static `View`/`ScrollView` directly from `react-native`. |
| `NFR-008` | **Security Hygiene** | Zero hardcoded credentials, zero token/password/PII logs, relative `AppAssets` only (zero `/Users/john/...` paths). Document `AsyncStorage` → `react-native-keychain` follow-up per `AGENT.md` §7. |

---

## 5. Acceptance Criteria (`AC-*` — Given / When / Then)

| ID | Traces To | Acceptance Criterion |
| --- | --- | --- |
| `AC-001` | `BR-010`, `FR-001`, `FR-014` | **Given** no token exists in `LocalStorage`, **When** the app launches, **Then** `LoginScreen` renders on `#004182` with relative `Route` logo, empty email/password inputs, and WCAG AA `#FFD6D6` inline error styling. |
| `AC-002` | `BR-011`, `FR-014` | **Given** valid Route credentials, **When** the user submits `login.button.submit`, **Then** `POST /api/v1/auth/signin` returns a token, it is saved in `LocalStorage`, and navigation transitions to `HomeScreen`. |
| `AC-003` | `BR-012`, `FR-013` | **Given** an authenticated user on `HomeTab`, **When** `GET /api/v1/products` resolves, **Then** live product cards render in a 2-column grid with `ProductGridShimmer` shown only while initially loading. |
| `AC-004` | `BR-005`, `BR-012`, `BR-013` | **Given** a product on `HomeTab` is not wishlisted (`heart-outline`), **When** the user taps `home.product.wishlist.<id>`, **Then** `POST /api/v1/wishlist` succeeds, the heart turns filled `#004182`, and switching to `FavoriteTab` shows that product in the wishlist. |
| `AC-005` | `BR-001`, `FR-004`, `FR-012` | **Given** saved items exist on the backend, **When** the user opens `FavoriteTab`, **Then** horizontal `WishlistItemCard` rows render matching the mockup (`RouteSearchHeader`, `120dp` thumbnail, title, floating filled heart, meta row, EGP current/strikethrough prices, `"Add to Cart"` pill, rounded-top `#004182` `BottomTabBar` with Wishlist active). |
| `AC-006` | `BR-005`, `FR-006` | **Given** items are displayed in `FavoriteTab`, **When** the user taps `wishlist.item.remove.<id>`, **Then** the card disappears immediately, `DELETE /api/v1/wishlist/:productId` fires, and a confirmation toast displays; if the API fails, the card rolls back and `Toaster.showError` displays. |
| `AC-007` | `BR-005`, `FR-007` | **Given** a user views `FavoriteTab` or `HomeTab`, **When** they tap `"Add to Cart"`, **Then** `POST /api/v2/cart` runs with a per-item loading indicator, `header.cart.badge` increments from `numOfCartItems`, and a success toast appears. |
| `AC-008` | `BR-005`, `FR-005`, `FR-008` | **Given** items exist in `FavoriteTab`, **When** the user searches a non-matching query, **Then** `EmptyStateView` (`search-outline`) displays with `"Clear Search"`. **When** all wishlist items are removed, **Then** `EmptyStateView` (`heart-outline`) displays with `"Explore Products"` switching to `HomeTab`. |
| `AC-009` | `BR-006`, `BR-007`, `NFR-002`–`NFR-004` | **Given** automated RNTL/Appium checks on `FavoriteTab` and `HomeTab`, **Then** every interactive control exposes the documented `testID`, `accessibilityRole`, `>= 48 × 48 dp` hit target, WCAG AA contrast, and clean RTL layout with zero price/CTA collision. |
| `AC-010` | `BR-014`, `NFR-006` | **Given** the completed codebase, **When** `npx tsc --noEmit`, `npm run lint`, `npx prettier --check .`, and `npm test -- --coverage --collectCoverageFrom='lib/**/*.{ts,tsx}'` run, **Then** all exit `0` with `>= 70%` line coverage and zero hardcoded `/Users/john/` paths or white-on-white search text. |
