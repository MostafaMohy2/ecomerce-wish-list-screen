# RFC-002 — Account / Profile Tab (`ProfileTab` — Screen 11)

| Field | Value |
| --- | --- |
| **RFC ID** | `RFC-002` |
| **Feature Slug** | `profile-tab` |
| **Title** | Production Account / Profile Tab (`ProfileTab` — Screen 11) |
| **Status** | `Implemented` |
| **Owner** | `business-analyst` |
| **Stakeholders** | Product Owner, `mobile-architect`, `react-native-developer`, `mobile-qa-engineer`, `security-auditor` |
| **Branch** | `feat/wishlist-screen` (Android-focused) |
| **Created** | 2026-12-27 |
| **Updated** | 2026-12-27 |

---

## 1. Executive Summary & Problem Statement

`ProfileTab` is currently a lime-green placeholder (`#cdff60`) inside `HomeScreen.tsx`, and `<RouteSearchHeader />` is rendered unconditionally across all four bottom tabs — conflicting with Screen 11 of the Route E-Commerce design system where only the blue `Route` logo appears at the top.

This RFC defines the minimal, verified, Android-focused implementation of Screen 11 on top of the existing `ECommerce-RN-c20` `feat/home-tab` architecture (React Navigation v7, Redux Toolkit, Axios `token` header + `401` `resetToLogin()`, `LocalStorage.ts` AsyncStorage wrapper, canonical theme tokens).

---

## 2. Goals & Explicit Non-Goals

### Goals
- Replace the `#cdff60` placeholder in `ProfileTab` with Screen 11 UI matching canonical design tokens.
- Hide `<RouteSearchHeader />` when `Profile` tab is active so only the blue `Route` logo is displayed (`Home`, `Categories`, and `Favorite` retain `<RouteSearchHeader />`).
- Display greeting, profile fields (`name`, `email`, masked `password`, `phone`, read-only primary `address`) hydrated from `GET /api/v1/auth/verifyToken` and `GET /api/v1/addresses` (plus cached metadata where `verifyToken` omits fields).
- Enable validated, non-optimistic profile editing via `PUT /api/v1/users/updateMe/` and password updates via a Change Password modal/sheet calling `PUT /api/v1/users/changeMyPassword`.
- Provide confirmed Sign Out clearing `LocalStorage` token + Redux cart state and calling `resetToLogin()`.
- Meet WCAG AA contrast, ≥ 48 dp touch targets, deterministic `testID`s, shimmer/empty/error states, and RTL-safe logical styling.

### Explicit Non-Goals
- Language switcher (`English` / `العربية`) and app-wide i18n/RTL migration *(deferred to future RFC)*.
- Adding/editing/deleting addresses (`POST` / `DELETE /api/v1/addresses`, `AddressesScreen`) *(deferred)*.
- `My Orders` history screen, avatar upload, account deletion, social login/2FA.
- Migration to TanStack Query or Zustand (stay on existing `feat/home-tab` Redux/Axios/AsyncStorage stack).
- iOS-specific native build or release steps.

---

## 3. Document Package Index

| Document | Purpose | Owner | Status |
| --- | --- | --- | --- |
| [BRD.md](./BRD.md) | Business context, KPIs, `BR-001`–`BR-008`, scope & risks | `business-analyst` | `Approved — Hard Gate 1 (2026-12-27)` |
| [PRD.md](./PRD.md) | User stories, `FR-001`–`FR-013`, `NFR-001`–`NFR-005`, `AC-001`–`AC-012`, Screen 11 UX & `testID`s | `business-analyst` | `Approved — Hard Gate 1 (2026-12-27)` |
| [HLD.md](./HLD.md) | Architecture on `feat/home-tab`, `RouteSearchHeader` fix, verified endpoints, sequences | `business-analyst` | `Approved — Hard Gate 1 (2026-12-27)` |
| [LLD.md](./LLD.md) | Low-Level Design (files, types, component hierarchy, styles, testIDs, sequences) | `mobile-architect` | `Implemented` |
| [SWD.md](./SWD.md) | Software Design (boundaries, ADRs, resilience, security, test & build sequence) | `mobile-architect` | `Implemented` |

---

## 4. End-to-End Traceability Matrix (`BR-* ↔ FR-* ↔ AC-* ↔ API`)

| BR ID | Priority | FR ID(s) | AC ID(s) | Verified Backend Endpoint |
| --- | --- | --- | --- | --- |
| `BR-001` | Must | `FR-001`, `FR-003`, `FR-004`, `FR-005` | `AC-001`, `AC-002`, `AC-009` | `GET /api/v1/auth/verifyToken` |
| `BR-002` | Must | `FR-002` | `AC-001` | — (UI chrome in `HomeScreen.tsx`) |
| `BR-003` | Must | `FR-005`, `FR-006`, `FR-007`, `FR-008` | `AC-003`, `AC-004`, `AC-005` | `PUT /api/v1/users/updateMe/` |
| `BR-004` | Must | `FR-011` | `AC-006`, `AC-007` | — (Local cleanup + `resetToLogin()`) |
| `BR-005` | Must | `FR-009` | `AC-011` | `PUT /api/v1/users/changeMyPassword` |
| `BR-006` | Must | `FR-010` | `AC-012` | `GET /api/v1/addresses` *(read-only)* |
| `BR-007` | Won't *(Deferred)* | `FR-012` *(Deferred)* | `AC-010` *(RTL layout readiness)* | — |
| `BR-008` | Must | `FR-003`, `FR-013` | `AC-008` | `ApiClient` `401` interceptor |

---

## 5. Key Decisions Log

| ID | Date | Decision | Rationale | Approved By |
| --- | --- | --- | --- | --- |
| `DEC-001` | 2026-12-27 | Include Change Password modal/sheet (`PUT /api/v1/users/changeMyPassword`) in MVP. | Endpoint is verified and maps directly to Screen 11 password pencil icon. | User (Gate 1) |
| `DEC-002` | 2026-12-27 | Keep `Your Address` read-only from `GET /api/v1/addresses` with placeholder if empty. | Completes Screen 11 layout while deferring multi-address CRUD to a later RFC. | User (Gate 1) |
| `DEC-003` | 2026-12-27 | Hide `<RouteSearchHeader />` on `ProfileTab` (show blue `Route` logo only); keep it on `Home`, `Categories`, `Favorite`. | Matches canonical Screen 11 mockup. | User (Gate 1) |
| `DEC-004` | 2026-12-27 | Defer Language Switcher (`English` / `العربية`) to a future app-wide i18n RFC; keep RTL-safe logical styling. | Avoids partial i18n coupling while ensuring zero RTL breakage. | User (Gate 1) |
| `DEC-005` | 2026-12-27 | Stay on `feat/home-tab` Redux/Axios/AsyncStorage stack and Android-focused scope. | Minimal diff, zero unnecessary dependency churn. | User (Gate 1) |

---

## 6. Open Questions & Risks

| ID | Risk / Question | Impact | Mitigation | Owner |
| --- | --- | --- | --- | --- |
| `RSK-001` | `GET /api/v1/auth/verifyToken` may return only `{ id, name, role }` without `email` or `phone`. | Medium | Cache/hydrate non-sensitive `email`/`phone` from auth/update responses in `LocalStorage`, or show graceful empty state. Resolve exact helper in `LLD.md`. | `mobile-architect` |
| `RSK-002` | Backend `PUT /api/v1/users/updateMe/` or `changeMyPassword` may issue a new token or invalidate the current session. | Medium | Handle `401` via existing interceptor (`resetToLogin()`); update token if response returns a fresh one (verify during Dev/QA). | `react-native-developer` |
| `RSK-003` | `CartSlice` may need an explicit `resetCart` / `clearCart` reducer for clean Sign Out. | Low | Inspect `CartSlice.ts` in Stage 3 (`LLD.md`) and add minimal action if missing. | `mobile-architect` |

---

## 7. Revision History & Sign-Off Checklist

### Revision History
| Version | Date | Author | Summary |
| --- | --- | --- | --- |
| `0.1.0` | 2026-12-27 | `business-analyst` | Stage 1 drafts (`BRD.md`, `PRD.md`, `HLD.md`) created. |
| `0.2.0` | 2026-12-27 | `business-analyst` | Hard Gate 1 approved with 4 defaults; `RFC.md` consolidated and aligned (`Draft — Awaiting Hard Gate 2 User Approval`). |
| `0.3.0` | 2026-12-27 | `mobile-architect` | Hard Gate 2 approved; authored `LLD.md` and `SWD.md` (`Draft — Awaiting Hard Gate 3 User Approval`). |
| `1.0.0` | 2026-12-27 | `documentation-agent` | Implemented; QA `PASS` (5/5 suites, 20/20 tests), Security `PASS WITH WARNINGS` (0 Critical, 0 High, 0 runtime CVEs). Walkthrough: [2026-12-27_profile-tab.md](../../walkthroughs/2026-12-27_profile-tab.md). |

### Sign-Off Checklist
- [x] **Hard Gate 1 — Business/Product (BRD, PRD, HLD):** Approved by User (`2026-12-27`)
- [x] **Hard Gate 2 — RFC Alignment (`RFC-002`):** Approved by User (`2026-12-27`)
- [x] **Hard Gate 3 — Architecture (`LLD.md` / `SWD.md`):** Approved by User (`2026-12-27`)
- [x] **QA Verification (`mobile-qa-engineer`):** `PASS` (`2026-12-27` — 5/5 suites, 20/20 tests, `BUG-001` & `BUG-002` closed)
- [x] **Security Audit (`security-auditor`):** `PASS WITH WARNINGS` (`2026-12-27` — 0 Critical, 0 High, 0 runtime CVEs)
