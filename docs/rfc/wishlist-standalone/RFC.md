# RFC-001: Wishlist Feature (`FavoriteTab` + Minimal `ECommerce-RN-c20` Shell)

- **RFC ID:** `RFC-001`
- **Feature Slug:** `wishlist-standalone` *(retained from Stage 1 Rev 1 for traceability)*
- **Title:** Working Route E-Commerce Wishlist (`FavoriteTab`) with Minimal `ECommerce-RN-c20` Repo Shell
- **Status:** `Implemented`
- **Owner:** `business-analyst` (Stage 2)
- **Stakeholders:** Product Owner / User, Mobile Architect, React Native Developer, Mobile QA Engineer, Security Auditor
- **Reference Repository:** `https://github.com/john-safwat/ECommerce-RN-c20`
- **Created:** 2026-12-26
- **Updated:** 2026-12-26

---

## 1. Executive Summary & Problem Statement

`Ecommerce_Wishlist` is currently a fresh **React Native `0.89.1`** bootstrap displaying `<NewAppScreen />`. The user wants to deliver the **Route E-Commerce Wishlist screen (`FavoriteTab`)** matching the uploaded mockup **with working end-to-end Wishlist functionality** (adding from a live product grid, viewing saved items, removing via heart button, searching/filtering, and adding to Cart with a live cart badge) by reusing the needed foundation files, assets, and screens from **`ECommerce-RN-c20`** and keeping the **same architecture and strategy** — while eliminating starter UI/accessibility anti-patterns and complying with `AGENT.md` and `.agents/skills/design-system/`.

---

## 2. Goals & Explicit Non-Goals

### Goals
- Reuse and clean up the needed foundation files, assets, and screens from `ECommerce-RN-c20` (`assets/images/*`, `LocalStorage`, `ApiClient`, `AppColors`/`AppTheme`, `Toaster` wrapping `SnackBarMessage`, `auth/*` screens/API/models, fixed `RouteSearchHeader`, `HomeScreen` shell).
- Implement full mockup-matched **`FavoriteTab`** (Screen 10) backed by live Route API endpoints (`GET /api/v1/wishlist`, `DELETE /api/v1/wishlist/:productId`, `POST /api/v2/cart`).
- Implement a functional **`HomeTab`** (`GET /api/v1/products`) with heart toggle (`POST`/`DELETE /api/v1/wishlist`) and `+` add-to-cart buttons synced across tabs (`HomeTab` ↔ `FavoriteTab` ↔ `RouteSearchHeader` cart badge).
- Keep **`ProfileTab.tsx` verbatim as-is from `ECommerce-RN-c20`** (no Sign Out button or edits) and **`CategoriesTab.tsx`** as a clean `#FFFFFF` minimal placeholder.
- Enforce canonical design tokens, WCAG 2.1 AA contrast, `>= 48 × 48 dp` touch targets, EN/AR dictionary + RTL logical styling, deterministic `testID`s, and `>= 70%` Jest coverage.

### Explicit Non-Goals
- Do **not** build full `CategoriesTab`, `ProfileTab` (nor add a Sign Out button to `ProfileTab`), `ProductDetailsScreen`, `CartScreen`, `CheckoutScreen`, `OrdersScreen`, `AddressesScreen`, or Forgot/Reset Password flows.
- Do **not** migrate to TanStack Query, Zustand, `react-native-keychain`, `react-native-mmkv`, `@d11/react-native-fast-image`, or Firebase in this phase (`AsyncStorage` → Keychain/MMKV is logged as a tracked Stage 6 security follow-up).
- Do **not** add mock/offline data fallbacks — network failures surface `DefaultErrorView` with Retry and `Toaster.showError`.

---

## 3. Document Package Index & Sync Status

| Document | Owner | Status | Sync Notes |
| --- | --- | --- | --- |
| [BRD.md](./BRD.md) | `business-analyst` | `Approved — Hard Gate 1 (2026-12-26)` | Rev 2 aligned (`BR-002`/`BR-004` deprecated; `BR-010`–`BR-015` active; `ProfileTab` verbatim) |
| [PRD.md](./PRD.md) | `business-analyst` | `Approved — Hard Gate 1 (2026-12-26)` | Rev 2 aligned (`FR-003`/`FR-011` deprecated; `FR-012`–`FR-016` active; `ProfileTab` verbatim) |
| [HLD.md](./HLD.md) | `business-analyst` | `Approved — Hard Gate 1 (2026-12-26)` | Rev 2 aligned (reuse map, Mermaid flows, RN `0.89.1` packages, `ProfileTab` verbatim) |
| [LLD.md](./LLD.md) | `mobile-architect` | `Approved — Hard Gate 3 (2026-12-26)` | Stage 3 complete: exact tree, TS DTOs, API/interceptors, `WishlistCartContext`, `testID`/a11y, Mermaid sequence diagrams |
| [SWD.md](./SWD.md) | `mobile-architect` | `Approved — Hard Gate 3 (2026-12-26)` | Stage 3 complete: module boundaries, 6 ADRs, error matrix, security controls, ≥ 70% test blueprint, 7-slice dev plan |

---

## 4. Cross-Document Traceability Matrix (`BR-*` ↔ `FR-*` ↔ `AC-*` ↔ API)

| `BR-*` | `FR-*` | `AC-*` | Backend API Endpoint (`https://ecommerce.routemisr.com`) | Status |
| --- | --- | --- | --- | --- |
| `BR-001` | `FR-002`, `FR-004`, `FR-009` | `AC-005` | `GET /api/v1/wishlist` (`token` header) | Active |
| `BR-002` | `FR-003` | — | N/A (replaced by live API) | `[DEPRECATED — Rev 2]` |
| `BR-003` | `FR-004`, `FR-010` | `AC-005`, `AC-010` | N/A (design system & `AppFormatters`) | Active |
| `BR-004` | `FR-011` | — | N/A (replaced by live API) | `[DEPRECATED — Rev 2]` |
| `BR-005` | `FR-005`, `FR-006`, `FR-007`, `FR-008` | `AC-004`, `AC-006`, `AC-007`, `AC-008` | `POST /api/v1/wishlist`, `DELETE /api/v1/wishlist/:productId`, `POST /api/v2/cart` | Active |
| `BR-006` | `FR-004`, `FR-009`, `FR-010` | `AC-009` | N/A (EN/AR dictionary + logical RTL styles) | Active |
| `BR-007` | `FR-002`, `FR-004`, `FR-009` | `AC-009` | N/A (WCAG AA, ≥ 48 dp, `testID`s) | Active |
| `BR-008` | `FR-008` | `AC-008` | N/A (`EmptyStateView` → `HomeTab`) | Active |
| `BR-009` | `FR-016` | — | N/A (`CategoriesTab` minimal `#FFFFFF`; `ProfileTab` verbatim) | Active |
| `BR-010` | `FR-001`, `FR-009`, `FR-014` | `AC-001` | `POST /api/v1/auth/signin`, `POST /api/v1/auth/signup` | Active |
| `BR-011` | `FR-001`, `FR-014`, `FR-015` | `AC-002` | All protected endpoints (`token` header, `401` → `LoginScreen`) | Active |
| `BR-012` | `FR-012`, `FR-013` | `AC-003`, `AC-004`, `AC-005` | `GET /api/v1/products`, `GET /api/v1/wishlist` | Active |
| `BR-013` | `FR-006`, `FR-007`, `FR-012`, `FR-013` | `AC-004`, `AC-006`, `AC-007` | `GET/POST/DELETE /api/v1/wishlist`, `GET/POST /api/v2/cart` | Active |
| `BR-014` | `FR-002`, `FR-014` | `AC-001`, `AC-010` | N/A (starter bug cleanup) | Active |
| `BR-015` | `FR-015` | `AC-001`, `AC-010` | N/A (security isolation & follow-up) | Active |

---

## 5. Verified API Contract & Package Summary

### Backend Endpoints (Verified from `ECommerce-RN-c20/docs/postman-collection.json`)
- **Base URL:** `https://ecommerce.routemisr.com` (Axios `ApiClient`, custom `token` HTTP header for protected routes)
- `POST /api/v1/auth/signin` · `POST /api/v1/auth/signup` (public)
- `GET /api/v1/products` (public — populates `HomeTab`)
- `GET /api/v1/wishlist` · `POST /api/v1/wishlist` (`{ productId }`) · `DELETE /api/v1/wishlist/:productId` (`token` header)
- `GET /api/v2/cart` · `POST /api/v2/cart` (`{ productId }`) (`token` header)

### Packages to Install on React Native `0.89.1`
- `@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs`
- `react-native-screens` (`react-native-safe-area-context` `^5.5.2` already installed)
- `axios`
- `react-native-snackbar`
- `react-native-vector-icons` (+ Android font setup in `android/app/build.gradle`)
- `@react-native-async-storage/async-storage`

*(Android build verified locally on Windows; iOS `pod install` deferred to macOS.)*

---

## 6. Key Decisions Log

| ID | Date | Decision | Rationale | Approved By |
| --- | --- | --- | --- | --- |
| `DEC-001` | 2026-12-26 | Pivot from standalone fixture-only Wishlist (Rev 1) to connected **`ECommerce-RN-c20`** strategy (Rev 2) with working `HomeTab` + `FavoriteTab`. | Demonstrates live Wishlist add/remove/cart flows end-to-end. | User |
| `DEC-002` | 2026-12-26 | Keep **`ProfileTab.tsx` verbatim as-is** from `ECommerce-RN-c20` (no Sign Out button or UI edits). | Explicit user instruction at Hard Gate 1. | User |
| `DEC-003` | 2026-12-26 | Use live Route API (`https://ecommerce.routemisr.com`, `token` header) with `DefaultErrorView` + Retry on network errors (no mock fallback). | Verified endpoints in `ECommerce-RN-c20/docs/postman-collection.json`. | User |
| `DEC-004` | 2026-12-26 | Include EN + AR dictionary with RTL-ready logical layout properties (`AGENT.md` §5). | Approved default at Hard Gate 1. | User |
| `DEC-005` | 2026-12-26 | Clean starter bugs in copied/touched files (relative `AppAssets`, visible `RouteSearchHeader` text, `AppColors.errorOnPrimary`, `react-native-safe-area-context`, `#FFFFFF` `CategoriesTab`). | Required by `design-system` Skill & `AGENT.md` §0.2. | User |

---

## 7. Open Questions & Risks Table

| ID | Risk / Follow-Up | Owner | Impact | Mitigation | Target Resolution |
| --- | --- | --- | --- | --- | --- |
| `RSK-001` | Native package compatibility on RN `0.89.1` (vs. `0.88.1` in reference repo) | `mobile-architect` / `react-native-developer` | High | Verify versions during install + run `tsc`, Jest, and Android debug build | Stage 3–4 |
| `RSK-002` | `AsyncStorage` stores JWT unencrypted (conflicts with `AGENT.md` §7 Keychain rule) | `security-auditor` | Medium | Keep isolated behind `lib/core/local/LocalStorage.ts`; log Keychain/MMKV migration as follow-up | Stage 6 (documented) |
| `RSK-003` | iOS `pod install` cannot run on Windows host | `react-native-developer` | Low | Document macOS `pod install` step in Stage 7 walkthrough | Post-delivery (macOS) |
| `RSK-004` | `ProfileTab.tsx` kept verbatim retains starter stub styling (`#cdff60`) | `mobile-qa-engineer` | Low | Explicitly exempted per `DEC-002`; QA must NOT file a defect on `ProfileTab` styling | Stage 5 |

---

## 8. Revision History & Sign-Off Checklist

### Revision History
| Date | Version | Author | Summary |
| --- | --- | --- | --- |
| 2026-12-26 | `0.1` (Rev 1) | `business-analyst` | Initial Stage 1 standalone fixture-only `BRD.md`, `PRD.md`, `HLD.md` |
| 2026-12-26 | `0.2` (Rev 2) | `business-analyst` | Pivoted to `ECommerce-RN-c20` live API + minimal repo shell; Hard Gate 1 approved with `DEC-002` (`ProfileTab` verbatim) |
| 2026-12-26 | `1.0` | `business-analyst` | Stage 2: Consolidated `RFC.md` & `docs/rfc/README.md`; verified cross-document alignment |
| 2026-12-26 | `1.1` | `mobile-architect` | Stage 3: Authored `LLD.md` & `SWD.md`; marked Hard Gate 2 Approved |
| 2026-12-26 | `1.2` | `documentation-agent` | Stage 7: Marked `Implemented` after Stage 5 QA `PASS` (`81.45%` lines) & Stage 6 Security `PASS WITH WARNINGS`; linked feature docs & walkthrough |

### Sign-Off Checklist
- [x] **Hard Gate 1 — Business / Product (`BRD.md`, `PRD.md`, `HLD.md`):** Approved by User (2026-12-26)
- [x] **Hard Gate 2 — Master RFC (`RFC.md`):** Approved by User (2026-12-26)
- [x] **Hard Gate 3 — Architecture (`LLD.md`, `SWD.md`):** Approved by User (2026-12-26)
- [x] **Engineering & QA Verification (`PASS`):** Completed (`17/17` suites, `49/49` tests, `81.45%` line coverage; Appium E2E `BLOCKED` — CLI not installed)
- [x] **Security Audit (`PASS WITH WARNINGS`):** Completed (`0 Critical`, `0 High`, `0` runtime CVEs; `SEC-001`–`SEC-004` & `DEC-001` Keychain follow-ups logged)
- [x] **Documentation (`Stage 7`):** Completed ([`docs/README.md`](../../README.md), [`13-feature-commerce.md`](../../13-feature-commerce.md), [`13-feature-auth.md`](../../13-feature-auth.md), [`walkthrough`](../../walkthroughs/2026-12-26_wishlist-screen.md))
