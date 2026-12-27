# BRD — Account / Profile Tab (`ProfileTab` — Screen 11)

| Field | Value |
| --- | --- |
| **Feature Slug** | `profile-tab` |
| **Target Screen** | Screen 11 — Account (`ProfileTab`) |
| **Document Type** | Business Requirements Document (Stage 1) |
| **Status** | `Approved — Hard Gate 1 (2026-12-27)` |
| **Branch** | `feat/wishlist-screen` (Android-focused) |
| **Created** | 2026-12-27 |

---

## 1. Business Context & Strategic Objectives

`ProfileTab` is currently a lime-green placeholder (`#cdff60`) inside `HomeScreen.tsx`. Additionally, `HomeScreen.tsx` renders `<RouteSearchHeader />` unconditionally across all four bottom tabs, conflicting with the canonical Screen 11 design where only the blue `Route` brand logo appears at the top.

Replacing the placeholder with a production-grade Account screen completes the 4-tab bottom navigation experience, gives authenticated customers direct visibility and control over their personal details, and provides a clear Sign Out path that safely terminates the session.

### Objectives
- Deliver a clean, brand-aligned Account tab matching Screen 11 of the Route E-Commerce design system.
- Enable authenticated shoppers to view and manage their profile details (`name`, `email`, `phone`) backed by verified Route E-Commerce endpoints.
- Provide secure, explicit session termination (`Sign Out`) so users can switch accounts safely on shared devices.
- Align top-chrome visibility so `ProfileTab` displays only the blue `Route` logo without the search pill or cart icon.

---

## 2. Stakeholders & User Personas

| Persona | Needs & Expectations |
| --- | --- |
| **Authenticated Customer** | Wants to see their greeting, email, mobile number, and address; quickly edit outdated details; change their password securely; and sign out when needed. |
| **Product / QA Team** | Needs deterministic `testID`s, clear loading/empty/error states, WCAG AA contrast, and EN/AR RTL parity. |
| **Security / Platform** | Requires zero plaintext password exposure, safe JWT handling via the `token` header, proper `401` forced logout, and non-optimistic profile/password mutations. |

---

## 3. Success Metrics & KPIs

| KPI | Target | Measurement Source |
| --- | --- | --- |
| Profile load success rate | ≥ 99% (excluding offline/401) | Network telemetry / QA test runs |
| Profile update completion rate | ≥ 95% valid submissions succeed | API `PUT /api/v1/users/updateMe/` responses |
| Sign Out clean-state rate | 100% token & cart cleared, redirected to `LoginScreen` | Unit + Appium E2E verification |
| Visual & a11y compliance | 0 contrast failures, all tap targets ≥ 48 dp | Design-system QA audit |

---

## 4. Numbered Business Requirements (`BR-*`)

| ID | Requirement | Priority (MoSCoW) | Rationale |
| --- | --- | --- | --- |
| `BR-001` | Authenticated users shall view their account greeting (`Welcome, <name>`) and core profile fields (`name`, `email`, masked `password`, `phone`, `address`) in `ProfileTab`. | **Must** | Core Screen 11 requirement replacing the `#cdff60` placeholder. |
| `BR-002` | `ProfileTab` top chrome shall show only the blue `Route` logo (no search input and no cart icon), while `Home`, `Categories`, and `Favorite` retain `<RouteSearchHeader />`. | **Must** | Matches Screen 11 mockup and `.agents/skills/design-system/references/screens.md`. |
| `BR-003` | Authenticated users shall be able to edit and save their `name`, `email`, and `phone` via `PUT /api/v1/users/updateMe/` with client-side validation and non-optimistic confirmation. | **Must** | Core account self-service capability supported by a verified backend endpoint. |
| `BR-004` | Authenticated users shall be able to sign out via an explicit confirmation step that clears the stored auth token, resets in-memory session/cart state, and navigates to `LoginScreen`. | **Must** | Essential session security and account switching capability. |
| `BR-005` | Authenticated users shall have a dedicated entry point on the masked password field (`••••••`) to change their password via `PUT /api/v1/users/changeMyPassword` inside a modal/sheet (never displaying the raw password). | **Must** *(Approved Gate 1)* | Verified backend endpoint; directly wired to Screen 11 password pencil icon. |
| `BR-006` | Authenticated users shall view their primary saved address from `GET /api/v1/addresses` as a read-only field (showing a localized placeholder if none). Adding/editing addresses is deferred. | **Must** *(Approved Gate 1)* | Screen 11 displays an address field; MVP keeps it read-only to avoid scope creep. |
| `BR-007` | Authenticated users shall be able to switch app language between `English` and `العربية` from the account utilities footer. | **Won't (Deferred)** *(Approved Gate 1)* | Deferred to a future app-wide i18n/RTL RFC; keep RTL-safe logical styling now. |
| `BR-008` | When an auth token is expired or invalid (`401` on `verifyToken` or mutations), the app shall clear stored credentials and redirect cleanly to `LoginScreen`. | **Must** | Matches existing `ApiClient.ts` `resetToLogin()` contract. |

---

## 5. Business Rules & Policies

- **Authentication Gate:** `ProfileTab` is accessible only inside `AppStack` (authenticated users). No guest profile view is required in this phase.
- **No Optimistic Profile/Password Writes:** Profile updates (`updateMe/`) and password changes (`changeMyPassword`) must wait for server confirmation before showing success or updating displayed account data.
- **Masked Credentials:** The password field displays static masked bullets (`••••••••••••`) and never stores or reveals the user's plaintext password.
- **Phone & Email Validation:** Email must match standard email syntax; phone must match Egyptian mobile format (per existing app validation rules).
- **Platform Scope:** Active branch `feat/wishlist-screen` is Android-focused; do not introduce iOS-specific build steps in this phase.
- **Language Literals Exception:** If the language switcher is included, `"English"` and `"العربية"` remain native literal labels per `AGENT.md` §5.

---

## 6. In-Scope vs. Out-of-Scope Matrix

| In Scope (Approved MVP) | Out of Scope (Non-Goals / Later RFC) |
| --- | --- |
| Replacing `ProfileTab` `#cdff60` placeholder with Screen 11 UI | `My Orders` history screen & order tracking (`OrdersScreen`) |
| Hiding `<RouteSearchHeader />` on `ProfileTab` (showing blue `Route` logo only) | Adding/editing/deleting addresses (`POST`/`DELETE /api/v1/addresses`, `AddressesScreen`) |
| Profile read (`GET /api/v1/auth/verifyToken`) & edit (`PUT /api/v1/users/updateMe/`) | Avatar photo upload / camera permissions |
| Sign Out with confirmation sheet/dialog, token & Redux cart clear, `resetToLogin()` | Account deletion / GDPR export workflows |
| Change Password modal/sheet (`PUT /api/v1/users/changeMyPassword`, `BR-005`) | Social login linking / 2FA settings |
| Read-only primary address display (`GET /api/v1/addresses`, `BR-006`) | Language switcher & app-wide i18n/RTL migration (`BR-007` — deferred) |
| Shimmer loading, error/retry, empty address placeholder, RTL-safe logical styling | iOS-specific native build or release steps |

---

## 7. Assumptions, Dependencies & Risks

| Type | Description | Mitigation |
| --- | --- | --- |
| **Assumption** | `GET /api/v1/auth/verifyToken` returns `{ message, decoded: { id, name, role } }` — it may **not** include `email` or `phone`. | Persist/hydrate user `email` & `phone` from signin/signup/updateMe responses in `LocalStorage` (or handle missing fields gracefully with empty placeholder). |
| **Dependency** | `PUT /api/v1/users/updateMe/` (note trailing slash in Postman) requires valid `token` header and `{ name, email, phone }`. | Send all three fields from validated form state; preserve trailing slash exactly as documented in `docs/09-network-layer.md`. |
| **Risk** | Editing `email` or changing password could invalidate or require re-authentication depending on backend behavior. | Handle `401` via existing interceptor (`resetToLogin()`) and verify `updateMe/` response contract during Stage 4 dev/QA. |
| **Risk** | Scope creep from Orders, full Addresses CRUD, and global i18n refactor. | Lock MVP boundary at Hard Gate 1 before creating `RFC.md`. |
