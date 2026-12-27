# Business Requirements Document (BRD) — Wishlist Feature (`ECommerce-RN-c20` Strategy)

- **Document ID:** `BRD-wishlist-standalone`
- **Feature Slug:** `wishlist-standalone` *(retained from Stage 1 Rev 1 for traceability; scope updated to connected working Wishlist + minimal repo shell)*
- **Revision:** `Rev 2` (2026-12-26)
- **Status:** `Approved — Hard Gate 1 (2026-12-26)`
- **Owner:** `business-analyst` (Stage 1)
- **Reference Repository:** `https://github.com/john-safwat/ECommerce-RN-c20`
- **Stakeholders:** Product Owner / User, Mobile Architect, React Native Developer, QA Engineer, Security Auditor
- **Design System Reference:** `.agents/skills/design-system/SKILL.md` (Screen 10 — Wishlist `FavoriteTab`, Screen 4/7 — `HomeTab` product list, Screens 2–3 — Auth)

---

## 1. Business Context & Strategic Objectives

Following Stage 1 Rev 1, the user provided the reference repository **`ECommerce-RN-c20`** and redirected scope to bring over the **needed files, assets, and screens** from that repo so that **Wishlist functionality works end-to-end** (adding from a real product list on `HomeTab`, viewing in `FavoriteTab`, removing via heart icon, searching/filtering, and adding to Cart with live cart badge) using the **same `ECommerce-RN-c20` architecture and strategy**.

Simultaneously, all newly built and modified UI/components will eliminate known starter anti-patterns from `ECommerce-RN-c20` and align with `AGENT.md` and `.agents/skills/design-system/` (canonical `AppColors`/`AppTypography`/`AppSpacing`/`AppRadii`/`AppShadows`/`AppIconSizes`, relative `AppAssets`, logical RTL styling, `react-native-safe-area-context`, fixed visible search input text, WCAG AA contrast, `>= 48 dp` touch targets, and deterministic `testID`s).

---

## 2. Stakeholders & User Personas

| Persona | Description | Access Model |
| --- | --- | --- |
| **Authenticated Shopper** | Signs in via `LoginScreen` / `RegistrationScreen` (using `ECommerce-RN-c20` Route API auth flow), browses live products on `HomeTab`, toggles wishlist hearts to add/remove items, views/manages saved items in `FavoriteTab`, and adds items to Cart. | Token stored via `LocalStorage` (`@react-native-async-storage/async-storage`) and sent via `token` HTTP header on protected endpoints (`/api/v1/wishlist*`, `/api/v2/cart*`). |
| **Guest Shopper** | Launches directly to `LoginScreen` / `RegistrationScreen`. *(Note: `GET /api/v1/products` is public, while wishlist/cart require a valid `token`.)* | Auth-gated access to `HomeScreen` tabs (`AuthStack` vs `AppStack`). |
| **QA / Design Reviewer** | Validates live end-to-end Wishlist flows against the Route mockup, EN/AR RTL layout, WCAG AA contrast, `>= 48 dp` touch targets, and `testID` contracts. | Uses real Route API (`https://ecommerce.routemisr.com`) with optional test account. |

---

## 3. Success Metrics & KPIs

| KPI | Baseline | Target | Measurement Source |
| --- | --- | --- | --- |
| End-to-end Wishlist flows working | 0% (`<NewAppScreen />`) | 100% live Add (`POST /api/v1/wishlist`), List (`GET /api/v1/wishlist`), Remove (`DELETE /api/v1/wishlist/:productId`), and Add-to-Cart (`POST /api/v2/cart`) | QA manual + Jest/RNTL + Appium E2E |
| Visual fidelity vs. Route Wishlist mockup | 0% | 100% layout, color (`#004182`, `#06004F`, `#FFFFFF`), typography, and spacing match on `FavoriteTab` | QA visual inspection |
| Starter anti-pattern elimination | N/A | 0 hardcoded `/Users/john/...` paths, 0 white-on-white invisible search text, 0 neon tab stub colors, 0 deprecated RN `SafeAreaView` in touched screens | Static review / lint / QA |
| Design-token & a11y compliance | N/A | 0 raw hex/`fontSize`/magic spacing literals in `FavoriteTab`, `WishlistItemCard`, `RouteSearchHeader`, `BottomTabBar`; WCAG AA contrast & `>= 48 dp` hit targets | Code review + QA audit |
| Test coverage (`lib/`) | 0% | `>= 70%` line coverage across new/touched business logic & UI | Jest (`--coverage`) |
| Static health | Template baseline | `npx tsc --noEmit`, `npm run lint`, and `npx prettier --check .` exit `0` | CLI quality gates |

---

## 4. Business Requirements (`BR-*`)

> Note: Existing IDs `BR-001`–`BR-009` are preserved; retired standalone-only items are marked `[DEPRECATED]` per change-control policy and superseded by `BR-010`–`BR-015`.

| ID | Priority (MoSCoW) | Requirement | Rationale | Owner |
| --- | --- | --- | --- | --- |
| `BR-001` | **Must** | Render the Route E-Commerce **Wishlist (`FavoriteTab`)** matching the uploaded mockup (top `RouteSearchHeader`, scrollable horizontal `WishlistItemCard` rows, rounded-top `#004182` `BottomTabBar` with Wishlist active in a white circle). | Core user deliverable. | Product / User |
| `BR-002` | **Must** `[DEPRECATED — Rev 2]` | *(Superseded by `BR-012`)* Display 3 hardcoded mockup seed items only. | User switched to live `ECommerce-RN-c20` API data so Add/Remove works end-to-end. | Product / User |
| `BR-003` | **Must** | Follow `AGENT.md` & `.agents/skills/design-system/` token and component rules (`AppColors`, `AppTypography`, `AppSpacing`, `AppRadii`, `AppShadows`, `AppIconSizes`, `AppMotion`) with zero raw hex, spacing, or `fontSize` literals in new/upgraded UI. | Preserves visual parity & repo architecture. | Architect / Dev |
| `BR-004` | **Must** `[DEPRECATED — Rev 2]` | *(Superseded by `BR-010` & `BR-011`)* Keep app 100% standalone with zero HTTP calls or navigation. | User explicitly asked to reuse `ECommerce-RN-c20` files/screens and show live Wishlist working. | Product / User |
| `BR-005` | **Must** | Support real-time Wishlist interactions with immediate user feedback: remove via filled blue heart (`DELETE /api/v1/wishlist/:productId`), add from `HomeTab` (`POST /api/v1/wishlist`), add to Cart (`POST /api/v2/cart`) updating header cart badge, and client-side search filtering via `RouteSearchHeader`. | Core functional goal of Rev 2. | Product / User |
| `BR-006` | **Must** | Enforce EN (LTR) & AR (RTL)-ready layout using logical React Native style properties (`marginStart`/`End`, `paddingStart`/`End`, `start`/`end`, `borderTopStartRadius`/`EndRadius`) and localized strings (`useTranslation()` or typed EN/AR helper). | Mandatory repo guardrail (`AGENT.md` §§5, 20). | Architect / QA |
| `BR-007` | **Must** | Meet WCAG 2.1 AA contrast (`AppColors.priceStrikethrough` `4.77:1`, `textPrimary` `18.74:1`, `textInverse` on `primary` `10.10:1`), `>= 48 × 48 dp` touch targets, dynamic font scaling with selective caps, and deterministic `testID`s on every interactive control. | Mandatory accessibility & QA contract. | QA / Dev |
| `BR-008` | **Should** | Provide a clean `EmptyStateView` when the wishlist is empty with an action CTA (`"Explore Products"`) that navigates directly to **`HomeTab`** so users can immediately add items. | Connects empty Wishlist directly to working Add flow. | Product / QA |
| `BR-009` | **Won't** | Do not build full `CategoriesTab`, `ProfileTab`, `ProductDetailsScreen`, `CartScreen`, `CheckoutScreen`, `OrdersScreen`, or `AddressesScreen` in this phase (`CategoriesTab` is a minimal clean placeholder; **`ProfileTab` is kept verbatim from `ECommerce-RN-c20`** per Hard Gate 1 decision — no Sign Out button or UI changes). | Keeps scope tight to proving Wishlist end-to-end. | Product / User |
| `BR-010` | **Must** *(New — Rev 2)* | Reuse/adapt the needed foundation files and assets from `ECommerce-RN-c20`: `assets/images/*`, `lib/core/local/LocalStorage.ts`, `lib/core/network/ApiClient.ts`, `lib/core/theme/{AppColors,AppTheme}`, `lib/core/util/SnackBarMessage.tsx` (wrapped/upgraded as `Toaster`), `lib/features/auth/*` (API, models, components, `LoginScreen`, `RegistrationScreen`), `RouteSearchHeader`, and `HomeScreen` tab shell. | Directly satisfies user request ("get the needed files/screens from the repo"). | Product / Architect |
| `BR-011` | **Must** *(New — Rev 2)* | Match `ECommerce-RN-c20`'s exact runtime strategy: React Navigation v7 (`native-stack` + `bottom-tabs`), Axios `ApiClient` hitting `https://ecommerce.routemisr.com` with custom `token` HTTP header, `react-native-snackbar`, `react-native-vector-icons/Ionicons`, and `@react-native-async-storage/async-storage` for token persistence. *(Note: `AGENT.md` §7 Keychain/MMKV upgrade is documented as a tracked security follow-up.)* | User explicitly requested "use the same strategy". | Product / Architect |
| `BR-012` | **Must** *(New — Rev 2)* | Include a functional **`HomeTab`** displaying live products from `GET /api/v1/products` with wishlist heart toggle buttons (`heart-outline` / filled `heart`) and add-to-cart buttons so users can add/remove items live and immediately verify updates inside **`FavoriteTab`**. | Proves Wishlist Add & Remove working end-to-end against the real backend. | Product / User |
| `BR-013` | **Must** *(New — Rev 2)* | Synchronize wishlist IDs and cart item count cleanly between `HomeTab`, `FavoriteTab`, and `RouteSearchHeader` (refreshing on focus / mutation so adding or removing on one tab immediately reflects on the other). | Prevents stale UI between tabs. | Architect / Dev |
| `BR-014` | **Must** *(New — Rev 2)* | Eliminate starter bugs from copied/touched `ECommerce-RN-c20` files: fix invisible white-on-white `TextInput` in `RouteSearchHeader`, replace hardcoded `/Users/john/...` paths with relative `require(...)` via `AppAssets.ts`, replace raw `"red"` error text (`2.53:1` FAIL) on `#004182` auth screens with `AppColors.errorOnPrimary` (`#FFD6D6`, `7.62:1` AA), replace deprecated RN `SafeAreaView` with `react-native-safe-area-context`, and replace the neon stub background on `CategoriesTab` with a clean `#FFFFFF` placeholder (`ProfileTab` kept verbatim from `ECommerce-RN-c20` per Hard Gate 1 decision). | Required by `design-system` Skill & `AGENT.md` §0.2. | Dev / QA |
| `BR-015` | **Should** *(New — Rev 2)* | Keep `LocalStorage` token handling isolated behind `lib/core/local/LocalStorage.ts` and never log tokens/passwords/PII or commit hardcoded demo credentials in `useState` initial values. Document `react-native-keychain` + `react-native-mmkv` migration as a Stage 6 security follow-up. | Balances `ECommerce-RN-c20` strategy parity with `AGENT.md` §7 security hygiene. | Security / Architect |

---

## 5. Business Rules & Policies

1. **Backend Endpoint Contract (Verified from `docs/postman-collection.json` / `ECommerce-RN-c20`):**
   - Base URL: `https://ecommerce.routemisr.com` (via `ApiClient`).
   - Auth header: Custom HTTP header `token: <jwt>` (NOT `Authorization: Bearer`).
   - Auth (public): `POST /api/v1/auth/signin`, `POST /api/v1/auth/signup`.
   - Products (public): `GET /api/v1/products`.
   - Wishlist (auth required): `GET /api/v1/wishlist`, `POST /api/v1/wishlist` (`{ productId }`), `DELETE /api/v1/wishlist/:productId`.
   - Cart v2 (auth required): `GET /api/v2/cart`, `POST /api/v2/cart` (`{ productId }`).
2. **Currency Formatting:** Prices render in Egyptian Pounds (`EGP`) via `AppFormatters.formatCurrency` (`priceAfterDiscount` when present and `< price`, with `price` rendered as strikethrough).
3. **Wishlist Toggle Rule:** On `HomeTab`, tapping an unfilled heart calls `POST /api/v1/wishlist` and fills the heart; tapping a filled heart calls `DELETE /api/v1/wishlist/:productId` and unfills it. On `FavoriteTab`, tapping the filled heart calls `DELETE /api/v1/wishlist/:productId` and removes the row.
4. **Optimistic Feedback & Rollback Rule:** Wishlist heart toggles and removals may update UI immediately and **must** roll back to the previous list/state + show `Toaster.showError` if the API request fails (`AGENT.md` §13).
5. **Add to Cart Rule:** Tapping `"Add to Cart"` calls `POST /api/v2/cart` with `{ productId }`, updates `numOfCartItems` badge in `RouteSearchHeader`, shows `Toaster.showSuccess`, and leaves the item in the wishlist.
6. **Unauthorized (`401`) Handling:** If any protected wishlist/cart request returns `401`, clear the stored token via `LocalStorage`, notify the user, and return cleanly to `LoginScreen`.

---

## 6. In-Scope vs. Out-of-Scope Matrix

| Capability | In Scope (Rev 2 — Connected Wishlist) | Out of Scope (Non-Goals) |
| --- | --- | --- |
| Copied & cleaned `ECommerce-RN-c20` foundation (`ApiClient`, `LocalStorage`, `SnackBarMessage`, `Auth*`, `assets/images/*`, `HomeScreen` shell, `RouteSearchHeader`) | Yes | Full refactor to TanStack Query / Zustand / Keychain / MMKV (tracked follow-up) |
| Live `LoginScreen` & `RegistrationScreen` (Route Auth API) | Yes | Forgot Password / OTP Reset screens |
| Functional `HomeTab` (`GET /api/v1/products` + heart toggle + add to cart) | Yes | Home Promo banners, Category circles carousel |
| Full mockup-matched `FavoriteTab` (Wishlist `GET`/`DELETE`, search filter, add to cart, empty state → `HomeTab`) | Yes | `ProductDetailsScreen` navigation |
| Live Cart badge count (`GET /api/v2/cart` + `POST /api/v2/cart`) | Yes | Full `CartScreen`, `CheckoutScreen`, `OrdersScreen` |
| Minimal clean placeholder for `CategoriesTab`; `ProfileTab` kept **as-is (verbatim)** from `ECommerce-RN-c20` | Yes | Full split-pane `CategoriesTab`, editable `ProfileTab` form, or Sign Out button |
| RN `0.89.1` dependency install (`@react-navigation/*`, `axios`, `snackbar`, `vector-icons`, `async-storage`, `screens`) | Yes | `reanimated`, `flash-list`, `fast-image`, `firebase` |

---

## 7. Dependencies, Risks & Security Notes

### Required Packages (Matching `ECommerce-RN-c20`, installed for RN `0.89.1`)
- `@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs`
- `react-native-screens` (already have `react-native-safe-area-context` `^5.5.2`)
- `axios`
- `react-native-snackbar`
- `react-native-vector-icons` (+ Android font asset setup in `android/app/build.gradle`)
- `@react-native-async-storage/async-storage`

### Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| Native dependency version compatibility on React Native `0.89.1` (vs. `0.88.1` in reference repo) | Medium | High | Install latest compatible versions, run `npx tsc --noEmit` + Android debug build verification after install. (Note: Windows cannot run iOS `pod install`.) |
| `AsyncStorage` stores JWT unencrypted (conflicts with `AGENT.md` §7 Keychain rule) | Known | Medium | Explicitly accepted to match `ECommerce-RN-c20` strategy for this demo; **must** be documented in Stage 6 Security Audit as a tracked follow-up (`react-native-keychain` migration before production release). |
| `ecommerce.routemisr.com` API temporary downtime or slow response | Low–Medium | Medium | Handle network/timeout errors cleanly with `DefaultErrorView` + Retry button and `Toaster.showError`. |
| Hardcoded `/Users/john/...` paths & white-on-white `RouteSearchHeader` text copied from reference repo | High if unguarded | High | Explicit cleanup requirement (`BR-014`) verified in QA (`Stage 5`). |
