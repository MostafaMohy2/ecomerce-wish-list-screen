# Ecommerce Wishlist (React Native) — AI Agent Development Rules

> Read and follow every rule and the **Mandatory Multi-Agent Delivery Workflow (`.agents/WORKFLOW.md`)** before starting **any** task (new feature, bug fix, change, refactor, chore, hot-fix, spike). "It's only a small change" never excuses skipping a stage, approval gate, or rule.
> A task ends only after passing the full pipeline: **BA (BRD/PRD/HLD + user approval) → RFC alignment (+ user approval) → Architect (LLD/SWD + user approval) → Dev ⇄ QA loop (Jest + Appium until 100% BRD/PRD match) → Security Audit → Documentation (§24) → Final Git Update (§2)**. Code that compiles + passes `npx tsc --noEmit` and `npm run lint` is not "done".
> Scope: React Native codebase at `Ecommerce_Wishlist/` (React Native `0.89.1`, React `19.3`, TypeScript `6.0`, Node `>= 22.11.0`, New Architecture + Hermes), Android (`com.ecommerce_wishlist`) + iOS (`Ecommerce_Wishlist`). Source lives under `lib/` with root entrypoints `index.js` and `App.tsx`.
> Bootstrap note: if a referenced `docs/*.md` file does not exist yet in this repo, initialize it in the same PR the first time you touch that area (§24).

---

## 0. Mandatory Delivery Workflow & Pre-Task Checklist

### 0.1 Mandatory Multi-Agent Delivery Workflow (`.agents/WORKFLOW.md`)

**Every new feature, bug fix, or change MUST execute the following stages strictly in order — never skip a stage or bypass a user approval gate:**

1. **Stage 1 — Business Analysis (`.agents/agents/business-analyst.md`):** Always start here. Review the idea/fix/change, discuss interactively with the user, and build/update `docs/rfc/<slug>/BRD.md`, `PRD.md`, and `HLD.md`. **HARD GATE 1: Wait for explicit user approval** of BRD, PRD, and HLD before moving on.
2. **Stage 2 — RFC Consolidation (`.agents/agents/business-analyst.md`):** Create/update `docs/rfc/<slug>/RFC.md` (and `docs/rfc/README.md`) to ensure all documents (`BRD.md`, `PRD.md`, `HLD.md`) and plans match cleanly. **HARD GATE 2: Wait for explicit user approval** of the RFC before invoking the architect.
3. **Stage 3 — Architecture & Low-Level Design (`.agents/agents/mobile-architect.md`):** After RFC approval, build/update `docs/rfc/<slug>/LLD.md` and `SWD.md` strictly aligned with the approved RFC and this `AGENT.md`. **HARD GATE 3: Wait for explicit user approval** of LLD/SWD — **never proceed to development without user approval.**
4. **Stage 4 — Development Cycle (`.agents/agents/react-native-developer.md`):** Implement the approved LLD/SWD strictly following every rule in `AGENT.md` (including `testID`/`accessibilityLabel` hooks, EN/AR parity, ≥ 70% coverage, and passing `tsc`, `lint`, `prettier`, `jest`).
5. **Stage 5 — QA Verification Loop (`.agents/agents/mobile-qa-engineer.md` ⇄ `react-native-developer`):** Pass the result to `mobile-qa-engineer` to verify against the approved BRD & PRD via Jest/RNTL and Appium (`https://appium.io/docs/en/latest/`) on the available running real device, emulator, or simulator. **Mandatory Loop:** Whenever QA finds ANY bug or mismatch, hand defects back to `react-native-developer` to fix and re-submit to `mobile-qa-engineer` — **repeat until everything matches BRD & PRD with zero open defects (`PASS`).**
6. **Stage 6 — Security Audit (`.agents/agents/security-auditor.md`):** Once QA returns `PASS`, run a security check (OWASP MASVS, `AGENT.md` §§4 & 7, secrets/PII, native configs, `npm audit`). If blockers/actionable findings exist, remediate via `react-native-developer` (+ `mobile-architect` if design-level), re-verify regressions if behavior changed, and re-audit until Security verdict is **OK / `PASS`**.
7. **Stage 7 — Documentation Phase (`.agents/agents/documentation-agent.md`):** After QA and Security are both OK, update all affected `docs/01`–`docs/13`, component catalogue (`docs/04`), `docs/postman-collection.json`, walkthrough (`docs/walkthroughs/`), `docs/README.md`, and RFC status (§§1, 3, 24).
8. **Stage 8 — Final Git Update (`.agents/agents/git-expert.md`):** After documentation is complete, run pre-commit hygiene gates and create clean, atomic Conventional Commits on the target branch (§§2, 25; never push without explicit user instruction).

See `.agents/WORKFLOW.md` (and skill `.agents/skills/development-workflow/SKILL.md`) for full handoff contracts and escalation paths, and the **`design-system`** skill (`.agents/skills/design-system/SKILL.md`) for mandatory UI, theme, token, screen, and component standards.

### 0.2 Pre-Task Implementation Checklist

1. Read this `AGENT.md` file and `.agents/WORKFLOW.md` in full.
2. Confirm **Hard Gates 1, 2, and 3** are explicitly approved by the user (`BRD`/`PRD`/`HLD` → `RFC` → `LLD`/`SWD`) before writing any application code.
3. Load the **`design-system`** skill (`.agents/skills/design-system/SKILL.md`, `.agents/skills/design-system/references/tokens.md`, `.agents/skills/design-system/references/components.md`, and `.agents/skills/design-system/references/screens.md`) and inspect the theme/UI catalogue (`docs/04-theme-and-ui-components.md`), `lib/core/theme/` (`AppColors.ts`, `AppTheme.tsx`, and canonical token modules `AppColors`, `AppTypography`, `AppSpacing`, `AppRadii`, `AppShadows`, `AppIconSizes`, `AppMotion`), and `lib/core/components/` before inventing any colour, typography style, radius, spacing, shadow, icon size, motion timing, button, input, toast, or sheet — zero raw hex, spacing, or `fontSize` literals. Never add a new shared `App*` component without confirming none covers the need.
4. Check the API reference (`docs/09-network-layer.md` + `docs/postman-collection.json`, backend `/api/v1/*`). If a required endpoint is missing, **stop and report exactly which** — no fabricated endpoints or mock workarounds.
5. If modifying a feature, re-read its feature doc (`docs/13-feature-*.md` …) and inspect `lib/features/<feature>/` (`api/`, `components/`, `hooks/`, `screens/`, `types.ts`).
6. Grep `lib/` for existing API clients, TanStack Query hooks, query keys, business-logic hooks, components, and utilities before reinventing.
7. **Cross-reference existing code, specs, and contracts before writing new code**:
   - Verify active branch (`git branch --show-current`) and `git status`.
   - For every screen/hook/query/mutation built or modified, verify all actions, states, query invalidations, and validations against the feature spec and API contract.
   - Flag and clean up starter anti-patterns when touching a file: hardcoded machine-specific asset paths (e.g. `require('/Users/...')`), hardcoded demo credentials in `useState`, `// @ts-ignore` or `any` navigation props, deprecated `SafeAreaView` from `react-native`, `Animated.View`/`Animated.ScrollView` used as static layout containers, or misspelled folder/file names (`compoenents/`, `Componenet`).
8. State the plan and wait for approval on any destructive action (`rm -rf node_modules`, `rm -rf ios/Pods`, `./gradlew clean` on a busy build, keystore overwrite, force-push, storage schema migration, deleting generated/native files).

---

## 1. Component Catalogue

- Canonical design-system reference: **`.agents/skills/design-system/SKILL.md`** plus `.agents/skills/design-system/references/tokens.md`, `.agents/skills/design-system/references/components.md`, and `.agents/skills/design-system/references/screens.md`.
- Shared-UI catalogue: `lib/core/components/`, documented in `docs/04-theme-and-ui-components.md` (kept synchronized with `.agents/skills/design-system/SKILL.md` and its `references/` manuals whenever shared primitives or tokens evolve).
- Every new shared component gets a row in `docs/04-theme-and-ui-components.md` (and matching spec in `.agents/skills/design-system/references/components.md`) before commit: component name, file path, full TypeScript Props interface (optional flags + defaults), one-line purpose.
- Check `.agents/skills/design-system/references/components.md` and `docs/04-theme-and-ui-components.md` before building any UI primitive; extend/parameterise rather than duplicate. Update both entries when props change.
- Feature-specific components stay in `lib/features/<feature>/components/` and are **not** catalogued in `docs/04-theme-and-ui-components.md` — the catalogue is for cross-feature primitives.
- Use `App*` prefix only for shared core primitives wrapping/replacing bare React Native primitives (`AppButton`, `AppTextField`, `AppImage`).

---

## 2. Git Commits

- Commit after every completed, working unit. Format:

  ```
  <type>(<scope>): <short description>

  <body — what & why, if non-obvious>
  ```

- Types: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `build`.
- Scopes: `auth`, `home`, `categories`, `products`, `search`, `cart`, `wishlist`, `checkout`, `orders`, `addresses`, `profile`, `network`, `navigation`, `theme`, `l10n`, `ci`, `android`, `ios`.
- **Never commit:**
  - secrets/signing files: `.env`, `.env.*` (except `.env.example`), `keystore.properties`, `*.keystore` (except RN's `android/app/debug.keystore`), `*.jks`, `*.p8`, `*.p12`, `*.mobileprovision`, `google-services.json`, `GoogleService-Info.plist`;
  - build/tooling artefacts: `node_modules/`, `ios/Pods/`, `ios/build/`, `ios/DerivedData/`, `android/build/`, `android/.gradle/`, `android/app/build/`, `android/app/release/`, `android/local.properties`, `*.jsbundle`, `coverage/`, `.metro-health-check*`, `.idea/`, `*.iml`, `.DS_Store`;
  - failing tests; stray `console.log`/`console.warn`/`console.error` in release paths (use `AppLogger`, §15); commented-out code; hardcoded credentials in component state; hardcoded absolute local paths; native dependency changes without updated `package-lock.json` and `ios/Podfile.lock` (§25).
- Never `--no-verify`, `git push --force` on `main`/`development`/`release/*`, or `git reset --hard` without explicit user instruction.

---

## 3. Walkthrough History

- After every completed feature, fix, or significant refactor: create/update `docs/walkthroughs/YYYY-MM-DD_<slug>.md` and add a one-line entry to `docs/walkthroughs/README.md`.
- Contents: **Date**; **Summary** (one paragraph); **Files changed** (all created/modified); **API & TanStack Query changes** (endpoints, query keys, invalidations, Postman updated); **Hooks & Stores** (new feature hooks or Zustand stores); **Components** (+ `docs/04` change); **Navigation** (screens, typed params, deep links, auth gates); **Localization** (new keys in both `en.json` and `ar.json` + type verification); **Analytics** (new `AppEvent`/properties); **Platform impact** (JS/TS vs iOS/Android native / TurboModule / Podfile / Gradle); **Build config** (flavor/scheme, `.env.*`, `Info.plist`, `AndroidManifest.xml`, Gradle); **Native sync / Assets** (`pod install`, RN Codegen, fonts, `AppAssets`); **Testing** (what + coverage); **Known limitations / follow-ups**.

---

## 4. Secrets & Environment

- All base URLs, API keys, and third-party credentials live in `.env.<flavor>` at repo root (`.env.dev`, `.env.staging`, `.env.prod`) — nowhere else. All `.env*` files are gitignored except `.env.example` (every key, empty values).
- Load via `react-native-config` and expose exclusively through a typed `AppEnvironment` singleton (`lib/core/config/AppEnvironment.ts`) — never import `Config` directly at call sites and never hardcode base URLs (`https://ecommerce.routemisr.com`) in source code.
- Required keys: `APP_ENV` (`dev | staging | prod`), `API_BASE_URL`, plus any analytics, Sentry/Crashlytics, push, maps, or payment public keys as features are added.
- Firebase (if/when integrated): Android `android/app/src/{dev,staging,prod}/google-services.json`; iOS `ios/Ecommerce_Wishlist/Firebase/{Dev,Staging,Prod}/GoogleService-Info.plist` — both gitignored and wired per flavor/scheme in Gradle and Xcode Build Phases.
- Android release signing: `android/keystore.properties` + release `.keystore`/`.jks` (gitignored). Never ship release builds signed with `debug.keystore`. iOS signing via Xcode/App Store Connect — never commit `*.mobileprovision`/`.p12`.
- `AppEnvironment.assertConfigured()` must throw and refuse to boot on any missing required key — never silently fall back to empty strings or dev URLs in production.
- Native SDK keys are injected via Gradle `manifestPlaceholders`/`resValue` (from `react-native-config`) and iOS `Info.plist` build settings (`$(KEY_NAME)`). Never hardcode secrets in `AndroidManifest.xml` or `Info.plist`.

---

## 5. Localisation (EN / AR)

- **Every** user-facing string is localised — no raw English or Arabic literals in JSX.
  - Only literal-string exception: the two language-picker buttons (`"العربية"`, `"English"`).
- Stack: `i18next` + `react-i18next`. Locales: `en` (LTR) and `ar` (RTL). Choice persisted in non-sensitive storage (`Preferences`, §7) under `StorageKeys.appLanguage`.
- Files: `assets/translations/en.json` + `assets/translations/ar.json`, namespaced by feature (`auth.*`, `home.*`, `categories.*`, `products.*`, `cart.*`, `wishlist.*`, `checkout.*`, `orders.*`, `profile.*`, `errors.*`, `common.*`).
- Type safety: augment `i18next` `CustomTypeOptions` in `lib/core/l10n/i18next.d.ts` from `en.json` so invalid translation keys fail `npx tsc --noEmit`.
- In React components/hooks: always call `const { t } = useTranslation();` so UI re-renders on locale switch. Outside React (API helpers, validators, error parsers): call `i18n.t(...)` directly.
- Adding a string: add to **both** `en.json` and `ar.json` in the same PR. Keep a unit test verifying key parity between `en.json` and `ar.json`.
- Parametrised strings use `i18next` interpolation (`{{name}}`, `{{count}}`); plurals use `i18next` plural suffixes (`_zero`, `_one`, `_two`, `_few`, `_many`, `_other` for Arabic). Date/number/currency formatting lives in `AppFormatters` (§6).
- **RTL-first styling:** use logical style properties everywhere — `marginStart`/`marginEnd`, `paddingStart`/`paddingEnd`, `start`/`end`, `borderStartWidth` — never hardcode `marginLeft`/`marginRight`/`paddingLeft`/`paddingRight` or `left`/`right` for directional layout (symmetric `marginHorizontal`/`paddingHorizontal` is fine). RTL bugs are release blockers. Handle layout direction switches via `I18nManager.allowRTL(true)` + `I18nManager.forceRTL(isArabic)` (plus clean app reload when direction flips), and mirror directional icons (`chevron`, `arrow`) based on `I18nManager.isRTL`.
- **Server i18n:** when API payloads expose bilingual fields (`nameEn`/`nameAr` or `name_en`/`name_ar`), pick via active locale (`i18n.language === 'ar'`), falling back to English when missing.

---

## 6. Timestamps, Currency & Timezones

- Backend returns UTC ISO-8601 strings. Keep timestamps as ISO-8601 strings (or epoch ms) inside query cache, state, and navigation params so data remains serialisable.
- Render all dates, relative times, numbers, and prices (e.g. EGP) via `AppFormatters` (`lib/core/utils/AppFormatters.ts`) using `Intl.DateTimeFormat`, `Intl.NumberFormat`, and `Intl.RelativeTimeFormat` with the active `i18n.language` (`formatDateLong`, `formatRelativeTime`, `formatCurrency`, `formatCountdown`). Never call `date.toString()`, raw `toLocaleDateString()`, or hardcode currency string concatenation in screens/components.
- Always send `date.toISOString()` (UTC ISO-8601) to the API; never send locally formatted strings.
- Countdown timers (OTP resend, flash deals) recompute from wall-clock each tick (`targetMs - Date.now()`), never by blindly decrementing a counter, and re-sync when `AppState` transitions back to `'active'`. Always clear intervals on unmount.

---

## 7. Security Checklist (run before every commit)

- [ ] No token, secret, API key, or hardcoded demo credentials in source or logs.
- [ ] `accessToken`/`refreshToken` never logged, never in query strings/URLs, never in `AsyncStorage` or plain MMKV — stored **only** in Keychain / Android Keystore via `SecureStorage` (`react-native-keychain`).
- [ ] All persistence goes through `SecureStorage` (sensitive) or `Preferences` (non-sensitive, `react-native-mmkv`) — never raw `AsyncStorage`/`Keychain` calls in feature code.
- [ ] Authed HTTP rides the shared `ApiClient` (`lib/core/network/ApiClient.ts`); `AuthInterceptor` attaches the auth header automatically — never attach manually in features.
- [ ] No PII logged (phone, name, email, address, password, OTP, token, payment details). Never bypass `AppLogger` redaction.
- [ ] No new `console.log`/`console.warn`/`console.error` in release paths — use `AppLogger.d/i/w/e` (no-op when `!__DEV__`).
- [ ] New SDK keys via `.env.<flavor>` → `AppEnvironment` / Gradle placeholders / Xcode build settings — never hard-coded.
- [ ] Cleartext HTTP disallowed on release: Android `usesCleartextTraffic=false` on release builds + `network_security_config.xml` restricting cleartext to dev/localhost only; iOS `NSAppTransportSecurity` keeps `NSAllowsArbitraryLoads=false` (`NSAllowsLocalNetworking=true` for Metro dev only).
- [ ] TLS pinning (when configured in native network layer) unchanged unless explicitly tasked; self-signed bypass gated strictly on `AppEnvironment.env !== 'prod'`.
- [ ] Deep-link URIs validated against typed `RootStackParamList` + `linking` allowlist; external URLs validated for `https://` before `Linking.openURL`. Any new App Link / Universal Link updates `AndroidManifest.xml` intent-filters + `assetlinks.json` + iOS Associated Domains (`applinks:`) in the same PR.
- [ ] Sensitive permissions (`CAMERA`, `ACCESS_FINE_LOCATION`, `POST_NOTIFICATIONS`, iOS `NS*UsageDescription`) added only with clear user-facing justification strings (never ship empty `<string></string>` entries in `Info.plist`).

---

## 8. Testing (≥ 70 % coverage)

- Every new API function / TanStack Query hook (`api/`), business-logic hook (`hooks/`), shared utility (`lib/core/utils/`), Zustand store, and shared component has tests.
- Min **70 % line coverage**; run `npm test -- --coverage --collectCoverageFrom='lib/**/*.{ts,tsx}'`. Do not commit if coverage drops. CI fails the PR if coverage falls > 1 % below the previous commit.

| Layer | Location | Tools |
| --- | --- | --- |
| API & Query/Mutation Hooks | `__tests__/features/<feature>/api/...` | `jest`, `axios-mock-adapter` (or `msw`), `renderHook` + test `QueryClient` |
| Business Logic Hooks & Stores | `__tests__/features/<feature>/hooks/...` | `jest`, `@testing-library/react-native` (`renderHook`, `act`, `waitFor`) |
| Components & Screens | `__tests__/features/<feature>/...` | `@testing-library/react-native` (`render`, `userEvent`, `waitFor`) |
| Core Utils (Validators, Formatters, ErrorParser) | `__tests__/core/...` | `jest` |
| E2E / Integration | `e2e/appium/` | Appium (`UiAutomator2` / `XCUITest`, `https://appium.io/docs/en/latest/`) via `mobile-qa-engineer` on available real device, emulator, or simulator |
| Manual | — | React Native DevTools, real iOS + Android devices |

- Mirror `lib/` paths under `__tests__/`: `lib/features/auth/hooks/useLogin.ts` → `__tests__/features/auth/hooks/useLogin.test.ts`. One unit per test file. Names: `describe('<Unit>', () => { it('<action>_<expectation>', ...) })`.
- Always create a fresh `QueryClient` per test with `defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } }` so tests never leak cache or hang on retries. Reset mocks in `beforeEach` (`jest.clearAllMocks()`). Global RN native mocks live in `__tests__/setup.ts` wired in `jest.config.js`.
- Component/screen/hook tests use `renderWithProviders(ui)` / `createTestWrapper()` from `__tests__/utils/testHarness.tsx` (fresh `QueryClientProvider`, `SafeAreaProvider`, `NavigationContainer`, `I18nextProvider`).
- Never use `setTimeout` / arbitrary sleeps in tests — use `waitFor`, `findBy*`, or `jest.useFakeTimers()` + `jest.advanceTimersByTime()`. Shared test fixtures/builders live in `__tests__/utils/builders/`.

---

## 9. Feature-Module Architecture (Self-Contained Modules + TanStack Query)

Project & feature layout under `lib/`:

```
lib/
├── core/                         # App-wide shared infrastructure (never imports features/)
│   ├── components/               # Shared cross-feature UI primitives (catalogued in docs/04)
│   │   ├── shimmer/              # ProductGridShimmer, CategoryListShimmer, RowShimmer, BannerShimmer
│   │   └── defaults/             # DefaultErrorView, EmptyStateView
│   ├── config/                   # AppEnvironment.ts
│   ├── constants/                # AppAssets.ts, StorageKeys.ts
│   ├── events/                   # AppEventBus.ts
│   ├── hooks/                    # Shared core hooks (useDebounce, useAppState, etc.)
│   ├── l10n/                     # i18n.ts, i18next.d.ts
│   ├── logger/                   # AppLogger.ts
│   ├── navigation/               # RootNavigator.tsx, NavigationTypes.ts, navigationRef.ts, linking.ts
│   ├── network/                  # ApiClient.ts, AuthInterceptor.ts, RefreshInterceptor.ts, ErrorParser.ts, queryClient.ts
│   ├── platform/                 # specs/Native*.ts TurboModule specs & wrappers
│   ├── store/                    # Shared client Zustand stores (useAuthSessionStore.ts)
│   ├── storage/                  # SecureStorage.ts, Preferences.ts
│   ├── theme/                    # AppColors.ts, AppTypography.ts, AppTheme.tsx
│   ├── types/                    # AppError.ts, Pagination.ts
│   └── utils/                    # Validation.ts, AppFormatters.ts, Toaster.ts, BottomSheetHost.ts
└── features/                     # Self-contained domain modules
    ├── auth/
    │   ├── api/                  # API calls & TanStack Query hooks
    │   ├── components/           # Feature-specific UI
    │   ├── hooks/                # Business logic hooks
    │   ├── screens/              # Feature screens (LoginScreen.tsx, RegistrationScreen.tsx)
    │   ├── types.ts              # Feature types (requests, responses, domain & form types)
    │   └── index.ts              # (Optional) explicit public exports for cross-feature consumers
    ├── commerce/                 # Home, categories, products, search, wishlist, cart (split into own modules as they grow)
    └── checkout/
        ├── api/
        ├── components/
        ├── hooks/
        ├── screens/
        └── types.ts
```

Top-level: `index.js`, `App.tsx`, `assets/` (`images/`, `fonts/`, `translations/`), `lib/`, `__tests__/`, `docs/`, `android/`, `ios/`.

### 9.1 Limits
TypeScript file ≤ 400 lines; component JSX return ≤ 100 lines (else extract sub-components in `components/`); function / hook ≤ 30 lines (else extract helpers — each extracted logic helper gets its own unit test). If `types.ts` approaches 400 lines, split into a `types/` folder re-exported from `types.ts`. Applies to every artefact.

### 9.2 Structure
Organise strictly by **self-contained domain feature** (`lib/features/<feature>/`), never by global technical layer (no global `lib/hooks/` for feature logic or global `lib/api/` for feature endpoints). Do **not** add Clean Architecture layers (use cases, repository interfaces/impls, DI containers) or MVI boilerplate (action/reducer/effect switches) — keep the architecture lean and idiomatic React Native.

### 9.3 API Layer (`features/<feature>/api/`)
Owns API calls (via `ApiClient`), query key factories, and TanStack Query hooks (`use*Query`, `use*InfiniteQuery`, `use*Mutation`). Errors are normalised centrally by `ApiClient`'s response interceptor (§11, §15), so API functions stay concise.

```ts
// lib/features/auth/api/authApi.ts
import api from '../../../core/network/ApiClient';
import type { AuthResponse, LoginRequest } from '../types';

export const authKeys = {
  all: ['auth'] as const,
  me: () => [...authKeys.all, 'me'] as const,
};

export async function loginUser(payload: LoginRequest): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/api/v1/auth/signin', payload);
  return data;
}

// lib/features/auth/api/useLoginMutation.ts
import { useMutation } from '@tanstack/react-query';
import type { AppError } from '../../../core/types/AppError';
import type { AuthResponse, LoginRequest } from '../types';
import { loginUser } from './authApi';

export function useLoginMutation() {
  return useMutation<AuthResponse, AppError, LoginRequest>({
    mutationFn: loginUser,
  });
}
```

- Every query function passes `{ signal }` from TanStack Query into Axios (`api.get(url, { signal })`) so unmounted screens cancel in-flight requests automatically.
- Only reshape/transform API responses when the backend payload genuinely needs cleaning; do not write boilerplate 1:1 mappers.
- `api/` files never import from `screens/`, `components/`, `@react-navigation/*`, or `Toaster`.
- Always export a typed `<feature>Keys` factory for every feature with queries so invalidation and optimistic cache updates never use raw string arrays.

### 9.4 Business Logic Hooks (`features/<feature>/hooks/`)
Owns feature business logic and flow orchestration using idiomatic React (`useState` or `react-hook-form`, `api/` TanStack Query hooks, `Validation.*`, and `useAuthSessionStore`).

```ts
// lib/features/auth/hooks/useLogin.ts
import { useState } from 'react';
import { Validation } from '../../../core/utils/Validation';
import { Toaster } from '../../../core/utils/Toaster';
import { useAuthSessionStore } from '../../../core/store/useAuthSessionStore';
import { useLoginMutation } from '../api/useLoginMutation';

export function useLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string>();
  const [passwordError, setPasswordError] = useState<string>();
  const [passwordVisible, setPasswordVisible] = useState(false);

  const signIn = useAuthSessionStore(s => s.signIn);
  const { mutate, isPending } = useLoginMutation();

  const submit = () => {
    const nextEmailErr = Validation.validateEmail(email);
    const nextPassErr = Validation.validatePassword(password);
    setEmailError(nextEmailErr);
    setPasswordError(nextPassErr);
    if (nextEmailErr || nextPassErr) { return; }

    mutate(
      { email: email.trim(), password },
      {
        onSuccess: async data => {
          if (data.token) { await signIn(data.token, data.user); }
        },
        onError: err => Toaster.showError(err.message),
      },
    );
  };

  return {
    email,
    setEmail,
    password,
    setPassword,
    emailError,
    passwordError,
    passwordVisible,
    togglePasswordVisible: () => setPasswordVisible(v => !v),
    isSubmitting: isPending,
    submit,
  };
}
```

- Keep hooks focused and testable via `renderHook` from `@testing-library/react-native`.
- Hooks never import `axios` directly and never inspect raw `AxiosError` shapes (`ApiClient`'s interceptor already normalises errors to `AppError`).

### 9.5 Screen Views (`features/<feature>/screens/`)
Functional components typed with `NativeStackScreenProps<RootStackParamList, '<Screen>'>` (or `CompositeScreenProps` for tabs) — never `{ navigation }: any` or `// @ts-ignore`:

```tsx
export default function LoginScreen({ navigation }: LoginScreenProps) {
  const login = useLogin();

  return (
    <SafeAreaView style={AppTheme.authScreen}>
      {/* Declarative layout using components/ & lib/core/components/ */}
      <AppButton title={t('auth.login')} isLoading={login.isSubmitting} onPress={login.submit} />
      <Pressable onPress={() => navigation.navigate('RegistrationScreen')}>
        {/* ... */}
      </Pressable>
    </SafeAreaView>
  );
}
```

- Screens stay thin and declarative: compose `hooks/`, `components/`, and `lib/core/components/` (or read-only `api/` queries directly when no extra logic is needed). Zero `axios` imports and zero inline validation regexes.
- Wrap top-level screen containers in `SafeAreaView` from `react-native-safe-area-context` (never deprecated `SafeAreaView` from `react-native`).
- Import `View` and `ScrollView` directly from `react-native` (never `Animated.View` / `Animated.ScrollView` when not animating).

### 9.6 Feature Types (`features/<feature>/types.ts`)
- Holds plain TypeScript interfaces and types for the feature: request/response shapes, domain entities, query filter params, and shared hook return types.
- **Forbidden:** class-based models with methods, `any`, `// @ts-ignore`, `fp-ts`/`neverthrow`/`Either`, legacy Redux/MobX/Recoil.
- Keep all cached/state types JSON-serialisable (never store functions, `AbortController`, JSX, or navigation objects inside state or query data).

### 9.7 Async, Cancellation & Subscriptions
- All server I/O goes through `features/<feature>/api/` TanStack Query hooks. Never call `axios` directly inside JSX handlers.
- Always forward TanStack Query's `{ signal }` to cancellable `GET` calls in `queryFn`.
- Long-running listeners (`NetInfo`, `AppState`, push notifications, `AppEventBus`) live in `lib/core/` services and unsubscribe in `useEffect` cleanup functions.
- Debounce search inputs cleanly via `useDebounce` (`lib/core/hooks/useDebounce.ts`) feeding into a query key (e.g. `productKeys.list({ search: debouncedQuery })`) so TanStack Query automatically cancels stale requests and caches prior searches.

### 9.8 Naming

| Artefact | Location | Convention | Example |
| --- | --- | --- | --- |
| Shared UI primitive | `lib/core/components/` | PascalCase, `App` prefix only when replacing RN primitive | `AppButton.tsx`, `AppTextField.tsx`, `AppImage.tsx` |
| Feature UI component | `lib/features/<f>/components/` | PascalCase descriptive | `CartItemRow.tsx`, `CheckoutSummaryCard.tsx` |
| Screen | `lib/features/<f>/screens/` | `<Name>Screen.tsx` / `<Name>Tab.tsx` | `LoginScreen.tsx`, `CheckoutScreen.tsx`, `HomeTab.tsx` |
| Business logic hook | `lib/features/<f>/hooks/` | `use<Flow>.ts` | `useLogin.ts`, `useCheckout.ts`, `useCartActions.ts` |
| API client & keys | `lib/features/<f>/api/` | `<feature>Api.ts` | `authApi.ts`, `checkoutApi.ts` |
| Query / Mutation hook | `lib/features/<f>/api/` | `use<Noun>Query.ts` / `use<Verb><Noun>Mutation.ts` | `useProductsQuery.ts`, `useCreateOrderMutation.ts` |
| Feature types | `lib/features/<f>/types.ts` | Plain interfaces & union types | `LoginRequest`, `AuthResponse`, `CheckoutParams` |
| Shared Zustand store | `lib/core/store/` | `use<Domain>Store.ts` | `useAuthSessionStore.ts`, `useAppConfigStore.ts` |

### 9.9 TypeScript, ESLint & Prettier
- `tsconfig.json` enforces `strict: true`. Never disable `react-hooks/exhaustive-deps`, `no-unused-vars`, or `@typescript-eslint/no-explicit-any`. No `// eslint-disable` or `// @ts-expect-error` without an inline justification + tracked issue/TODO.
- `.prettierrc.js` (`singleQuote: true`, `trailingComma: 'all'`, `arrowParens: 'avoid'`).
- Before every commit run:
  ```bash
  npx tsc --noEmit
  npm run lint
  npx prettier --check .
  npm test
  ```
  All four must exit 0.

---

## 10. Separation of Concerns

- `screens/` → composes feature `hooks/` (or simple read-only `api/` queries) and renders `components/` + `lib/core/components/`. Never imports `ApiClient`/`axios`.
- `components/` → pure presentational UI taking typed props & callbacks. Never calls APIs, mutations, storage, or navigation directly.
- `hooks/` → owns feature business logic, validation, local state, and composes `api/` TanStack Query hooks + `core/store/` slices. Never imports `axios` directly.
- `api/` → calls `lib/core/network/ApiClient.ts`, defines query keys, and exports TanStack Query hooks. Never imports from `screens/` or `components/`.
- **Module boundaries:** `lib/core/` never imports from `lib/features/`. `lib/features/<X>/` never reaches into `lib/features/<Y>/` internals — cross-feature dependencies go through `lib/core/` or a tiny documented public export in `lib/features/<Y>/index.ts` (document in both feature docs).

---

## 11. API Integration & TanStack Query Standards

- HTTP rides the single Axios instance in `lib/core/network/ApiClient.ts` via `features/<feature>/api/<feature>Api.ts`. Never import `axios` in `screens/`, `components/`, or `hooks/`.
- **Centralised error normalisation (`ApiClient` interceptor):**
  - `ApiClient`'s response interceptor checks backend business-error payloads (e.g. `statusMsg === 'fail'`) and rejects every HTTP/network/timeout/parse failure as a typed `AppError` via `ErrorParser.parse`.
  - Feature `api/` functions simply `await api.get/post(...)` and return `response.data`; TanStack Query receives typed `AppError` objects automatically in `error` / `onError`. No raw `AxiosError` ever escapes `lib/core/network/`.
- **Global `QueryClient` (`lib/core/network/queryClient.ts`):**
  - Single shared instance mounted at `App.tsx` via `<QueryClientProvider client={queryClient}>`.
  - Wire `onlineManager` to `@react-native-community/netinfo` and `focusManager` to React Native `AppState` so refetch-on-reconnect and refetch-on-foreground work natively.
  - Default `retry` retries only transient `network`/`timeout`/5xx `AppError`s (max 2 attempts) — never retries 4xx validation or `loginRequired` errors.
  - Global `QueryCache` / `MutationCache` `onError` handles `error.kind === 'loginRequired'` centrally (§14–§16).
- **Pagination & Payload Shaping:** Standard paginated endpoints use `PaginatedResponse<T>` (`results`, `metadata: { currentPage, numberOfPages, limit, nextPage }`, `data: T[]`) with `useInfiniteQuery`. Only write transform helpers in `api/` (or TanStack Query's `select`) when an API shape genuinely needs cleanup.
- New endpoint → same PR updates `docs/09-network-layer.md` + `docs/postman-collection.json`. Never hardcode URLs — `ApiClient` reads `AppEnvironment.apiBaseUrl`.

---

## 12. Loading — Shimmer

- All list, grid, and detail initial loads use shimmer skeletons — never full-screen spinners, blank screens, or progress bars. `ActivityIndicator` is allowed **only** inside a button (`isLoading: true` on `AppButton`) or a single-action blocking dialog.
- Shared primitives in `lib/core/components/shimmer/`: `ProductGridShimmer({ count = 6 })`, `CategoryListShimmer({ count = 6 })`, `RowShimmer({ height, count })`, `BannerShimmer()`.
- Feature shimmers live in `lib/features/<feature>/components/<Screen>Shimmer.tsx`, matching real content geometry to prevent layout jump.
- **TanStack Query loading rules:**
  - Show shimmer strictly on `query.isPending` (no cached data yet).
  - Never replace already-rendered data with a shimmer on background refresh (`query.isFetching && !query.isPending` — use pull-to-refresh `RefreshControl` on `query.isRefetching` or a subtle inline indicator).
  - Paginated footer uses `isFetchingNextPage`.
  - On `query.isError` (with no data), render `DefaultErrorView({ error: query.error, onRetry: query.refetch })`; on empty data, render `EmptyStateView` from `lib/core/components/defaults/`.

---

## 13. Optimistic UI

- Mutating actions update UI immediately (happy path) **where safe** (e.g. toggling wishlist/favorite, updating cart quantity, removing a cart item) using TanStack Query's optimistic update lifecycle inside `features/<feature>/api/use*Mutation.ts`:
  1. `onMutate`: `await queryClient.cancelQueries({ queryKey })` → snapshot `previous = queryClient.getQueryData(queryKey)` → apply optimistic `queryClient.setQueryData(queryKey, next)` → return `{ previous }`.
  2. `onError`: roll back silently (`if (ctx?.previous) queryClient.setQueryData(queryKey, ctx.previous)`) + show error toast (`Toaster.showError(error.message)`).
  3. `onSettled`: `queryClient.invalidateQueries({ queryKey })` to reconcile canonical server state.
- **Do not** apply optimistic updates where a wrong state causes financial confusion or data loss — rely on `mutation.isPending` and wait: checkout / order placement, payment capture, login/registration, password changes, address creation/deletion, account deletion.
- For per-item pending indicators inside lists (e.g. deleting one address/order row), track the active `variables` ID (`mutation.isPending && mutation.variables?.id === item.id`) or a per-ID pending Set in the feature hook.

---

## 14. Token Management & Auth Interceptors

- Token expiry is never surfaced while a valid refresh mechanism exists. All token injection and 401 handling live in `AuthInterceptor` + `RefreshInterceptor` attached to the shared `ApiClient`; only `features/auth/api/` and `useAuthSessionStore` touch tokens otherwise.
- Flow:
  1. `AuthInterceptor` (request interceptor) attaches the auth header (`token` / `Authorization: Bearer` per backend contract), skipping whitelisted paths.
  2. `RefreshInterceptor` (response error interceptor) intercepts `401` (not in `EXCLUDED_RETRY_PATHS`).
  3. When a refresh endpoint is supported, serialize concurrent 401s behind a single in-flight `refreshPromise: Promise<string> | null` using a **separate Axios instance** without `RefreshInterceptor`, persist the new token, and replay all queued requests (N concurrent 401s → at most 1 refresh).
  4. On refresh failure (or stateless JWT expiration with no refresh endpoint), emit `LoginRequired({ forceLogout: true })` via `AppEventBus` → clears session via `useAuthSessionStore.getState().signOut()` + `queryClient.clear()` + resets navigation to `LoginScreen`.
- Tokens live **only** in `SecureStorage` (`react-native-keychain`).
- Whitelist (no auth header): `/api/v1/auth/signin`, `/api/v1/auth/signup`, `/api/v1/auth/forgotPasswords`, `/api/v1/auth/verifyResetCode`, `/api/v1/auth/resetPassword`.
- Exclude-from-retry adds: `/api/v1/users/changeMyPassword`, `/api/v1/auth/logout`.
- Push / FCM device tokens (`StorageKeys.deviceToken`) are distinct from auth tokens; managed by `PushService` and synced via its mutation hook.

---

## 15. Error Handling & Notifications

- Every error flows as `AppError` (discriminated union in `lib/core/types/AppError.ts`) — never raw `Error`, `AxiosError`, or `unknown`:

```ts
export type AppError =
  | { readonly kind: 'network'; readonly message: string }
  | { readonly kind: 'timeout'; readonly message: string }
  | { readonly kind: 'parse'; readonly message: string; readonly cause?: unknown }
  | { readonly kind: 'server'; readonly statusCode: number; readonly code?: string; readonly message: string }
  | { readonly kind: 'loginRequired'; readonly forceLogout: boolean; readonly message: string }
  | { readonly kind: 'justMessage'; readonly message: string }
  | { readonly kind: 'platform'; readonly code?: string; readonly message: string }
  | { readonly kind: 'unknown'; readonly message: string; readonly cause?: unknown };
```

- `ErrorParser.parse` (`lib/core/network/ErrorParser.ts`) maps `AxiosError`, `SyntaxError`, backend `statusMsg === 'fail'` payloads, and `unknown` into `AppError` with a localised user-friendly `message`. Feature code never inspects raw `AxiosError` shapes.
- User feedback goes only through `Toaster` (`lib/core/utils/Toaster.ts`, wrapping `react-native-snackbar` with `showSuccess`, `showError`, `showWarning`) or `BottomSheetHost` (`lib/core/utils/BottomSheetHost.ts`). Never import `react-native-snackbar` or call `Alert.alert` directly from feature screens/components.
- Auth-critical reactions (`loginRequired`, `forceLogout`) are handled centrally in `ApiClient`'s `RefreshInterceptor`, `queryClient`'s global `QueryCache`/`MutationCache` `onError`, and `AppEventBus` — never duplicated per screen. Raw server strings surface only via `kind: 'justMessage'`. Toasts auto-dismiss (`LENGTH_SHORT` / `LENGTH_LONG`); non-dismissable prompts use a non-dismissable sheet via `BottomSheetHost`.
- Logging: only `AppLogger.d/i/w/e` (`lib/core/logger/AppLogger.ts`), gated on `__DEV__` with automatic redaction of sensitive keys (`password`, `token`, `authorization`, `phone`, `email`). Unhandled JS errors (`ErrorUtils.setGlobalHandler` + root `ErrorBoundary`) report to Crashlytics/Sentry in production — never `console.log`.

---

## 16. Auth-Gated UI & Navigation Guards

- No role-based UI unless explicitly requested — features are **auth-gated**:
  - Guest stack: `LoginScreen`, `RegistrationScreen`, `ForgotPasswordScreen`, `VerifyResetCodeScreen`, `ResetPasswordScreen`.
  - Authenticated stack: `HomeScreen` (`Home`, `Categories`, `Favorite`, `Profile` tabs), `ProductDetailsScreen`, `CartScreen`, `CheckoutScreen`, `OrdersScreen`, `AddressesScreen`.
- Auth state lives in `useAuthSessionStore` (`lib/core/store/useAuthSessionStore.ts`). Check `isAuthenticated` (never `user !== null`).
- Gate routes structurally in `RootNavigator.tsx` using conditional React Navigation v7 groups (`isAuthenticated ? <AppStack /> : <AuthStack />`). Force-logout calls `signOut()` to swap cleanly back to `AuthStack` with zero back-stack leakage (never `navigation.push('LoginScreen')`).
- Logout / account deletion wipes local state unconditionally (even if network fails): deletes tokens from `SecureStorage`, calls `useAuthSessionStore.getState().signOut()`, calls `queryClient.clear()` (wiping all cached server data for the signed-out user), and resets any user-scoped Zustand stores.
- `useAuthSessionStore.getState().hydrate()` runs at app boot while showing the splash screen before mounting navigators.

---

## 17. Form State (Hooks + Centralised Validators)

Pick one pattern per screen:

- **Pattern A — `react-hook-form` + `zod`** (multi-field / cross-field forms: Registration, Checkout, Address): schemas live in `lib/core/utils/Validation.ts` (or feature `types.ts` composing core validators); feature hook in `hooks/` wires `useForm` to the `api/` `useMutation`.
- **Pattern B — Feature hook with `useState`** (compact 1–2 field forms: Login, Forgot Password, OTP): hook in `features/<f>/hooks/` holds field values + error strings, validates via `Validation.*`, and triggers `api/` `useMutation`.

Shared rules:
- Validation is centralised in `lib/core/utils/Validation.ts` (`validateEgyptianPhone` `^(01[0125]\d{8}|(\+20|20)1[0125]\d{8})$`, `validatePassword` ≥ 8 chars + upper/lower/digit/special, `validateFullName`, `validateEmail`, `validateConfirmPassword`, `validateOtp`), returning a localised `string | undefined`. Never scatter inline regex literals across screens — add a validator helper.
- Never commit hardcoded demo credentials into `useState` initial values.
- Always configure keyboard handling (`KeyboardAvoidingView` + `ScrollView` with `keyboardShouldPersistTaps="handled"`), `autoCapitalize="none"` on email/password, `textContentType`/`autoComplete` autofill hints, and `returnKeyType` / `onSubmitEditing` focus chaining.
- Submit buttons pass `disabled={isSubmitting || !isValid}` + `isLoading={isSubmitting}` (driven by `mutation.isPending`). Reset forms cleanly after success. Multi-step flows (e.g. checkout) use separate typed routes in `RootStackParamList` or a dedicated step state in `features/checkout/hooks/`.

---

## 18. Performance

- **Selective Subscriptions:** Use TanStack Query's `select` option to subscribe components only to the slice of server data they need (structural sharing prevents needless re-renders). Subscribe to narrow Zustand slices (`useAuthSessionStore(s => s.isAuthenticated)`), never whole stores.
- **Large lists:** Never render > 20 items via `.map()` inside a `ScrollView`. Use `FlatList` (or `@shopify/flash-list` for large product/category grids) paired with `useInfiniteQuery` (`onEndReached` → `fetchNextPage()` when `hasNextPage && !isFetchingNextPage`, `onEndReachedThreshold={0.4}`), stable `keyExtractor={item => item.id}` (never array index), `React.memo` item cards, memoized `renderItem` (`useCallback`), and `getItemLayout` / `estimatedItemSize`.
- **Re-renders:** Define styles via `StyleSheet.create(...)` at module scope (never allocate inline style objects inside list items). Memoize callbacks (`useCallback`) and derived data (`useMemo`) when passed to memoized children.
- **Animations:** Run gestures and animations on the UI thread via `react-native-reanimated` (or `useNativeDriver: true`). Never drive frame-by-frame animations on the JS thread.
- **Bundle & Startup:** Keep Hermes enabled. Inspect bundle/native impact before adding dependencies (`npm ls`). Keep `features/<f>/index.ts` narrow (export only intentional cross-feature public APIs, never `export *` barrel dumps that hurt Metro startup or create circular dependencies).
- **Images & Assets:**
  - Network images go through `AppImage` (`lib/core/components/AppImage.tsx`, backed by `@d11/react-native-fast-image` when installed, with disk/memory caching, shimmer placeholder, and error fallback) — never bare `<Image source={{ uri }} />` without error handling.
  - Local static assets live in `assets/images/` and are imported **only** through `lib/core/constants/AppAssets.ts` via relative `require(...)` — never hardcoded absolute paths (`/Users/...`). Prefer `react-native-svg` for illustrations and `react-native-vector-icons` (`Ionicons`/`MaterialIcons`) for UI icons; provide `@1x/@2x/@3x` PNG/WebP variants for raster graphics.

---

## 19. State Management Boundaries

| State type | Lives in |
| --- | --- |
| Server state (products, categories, cart, wishlist, orders, profile, pagination, caching) | **TanStack Query** (`lib/features/<feature>/api/`) |
| Feature business logic, form state, multi-step flow orchestration | **Feature hooks** (`lib/features/<feature>/hooks/`) |
| Ephemeral UI-only (modal open, password visibility, accordion, scroll ref) | Component `useState` / `useRef` |
| Cross-feature client state (auth session, app language, theme, offline banner) | **Zustand** (`lib/core/store/`) |
| Cross-feature fire-and-forget signals (force-logout, language change, push received) | `AppEventBus` (`lib/core/events/AppEventBus.ts`) |
| Route-serialisable args | Typed `RootStackParamList` / `HomeTabParamList` params (primitive IDs only — never pass entities or functions in route params) |

- **Never duplicate server data into Zustand or `useState`.** TanStack Query is the single source of truth for anything fetched from the backend (e.g. cart badge count derives from `useCartQuery({ select: cart => cart.numOfCartItems })`, not a mirrored Zustand copy).
- Never lift state higher than needed. `AppEventBus` carries signals, not state (no replay). Global session writes (`useAuthSessionStore.signIn`, `SecureStorage.set*`) happen only in auth hooks/interceptors.

---

## 20. Accessibility

- **Design-system & canonical tokens:** Follow `.agents/skills/design-system/SKILL.md`, `.agents/skills/design-system/references/tokens.md`, `.agents/skills/design-system/references/components.md`, and `.agents/skills/design-system/references/screens.md`. Style every screen and component exclusively with canonical token namespaces (`AppColors`, `AppTypography`, `AppSpacing`, `AppRadii`, `AppShadows`, `AppIconSizes`, `AppMotion`) — zero raw hex color literals (`"red"`, `"#fff"`), raw spacing literals, or scattered raw `fontSize` values in feature code.
- Every icon-only button (`Pressable`) sets `accessibilityRole="button"`, a localised `accessibilityLabel`, and `accessibilityState={{ disabled, busy: isLoading, selected }}`, plus stable `testID` props per `.agents/skills/design-system/references/components.md` and `.agents/skills/design-system/references/screens.md`.
- Every input is explicitly labelled (`AppTextField` enforces visible `label`, `accessibilityLabel`, and `accessibilityHint`) with `accessibilityLiveRegion="polite"` on error text.
- Touch targets ≥ 48 × 48 dp (`AppButton` enforces ≥ 48 dp height; compact icon buttons add `hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}` or `minHeight/minWidth: 48`).
- Contrast meets WCAG AA (4.5:1 normal / 3:1 large) using `lib/core/theme/AppColors.ts` and `.agents/skills/design-system/references/tokens.md` — no raw hex literals in feature code.
- RTL: logical properties (`marginStart`/`marginEnd`, `paddingStart`/`paddingEnd`, `start`/`end`) only; verify both EN (LTR) and AR (RTL).
- Honour OS dynamic font scaling: never disable `allowFontScaling` globally; use `AppTheme` / `AppTypography` tokens (no scattered raw `fontSize`), capping with `maxFontSizeMultiplier={1.5}` only where overflow breaks critical navigation bars.

---

## 21. HTTP Caching & Deduplication (TanStack Query)

All HTTP caching, background revalidation, and concurrent request deduplication are owned by **TanStack Query** (`lib/core/network/queryClient.ts` + `lib/features/<f>/api/`). Never write manual in-memory cache maps, custom TTL objects, or Axios cache interceptors.

- **Cache policies (`staleTime` / `gcTime`):**
  - Frequently read, rarely mutated shared data (categories, brands, static config): `staleTime: 5 * 60_000` (5–30 min) so navigating across tabs serves instantly from cache.
  - Dynamic user data (cart, wishlist, orders, profile): `staleTime: 30_000`–`60_000`, explicitly invalidated via `queryClient.invalidateQueries({ queryKey })` inside every mutating `useMutation`'s `onSuccess`/`onSettled`.
  - Checkout pricing / payment validation / live stock checks: `staleTime: 0` (always fresh before purchase).
  - Never cache `POST`/`PUT`/`PATCH`/`DELETE` responses as queries — always use `useMutation`.
- **Deduplication:** Multiple mounted components calling the same query hook with identical query keys automatically share one in-flight HTTP request. Keep query key parameters deterministic (plain sorted/primitive objects) so cache hits and dedup work reliably.
- **Prefetching:** For predictable transitions (e.g. tapping a product card), optionally call `queryClient.prefetchQuery(...)` or seed detail cache via `initialData` from list cache when shapes match.

---

## 22. Dead Code, Module Boundaries & Sanctioned Stack

- Run `npx tsc --noEmit`, `npm run lint`, and `npx prettier --check .` before every commit. Delete unused imports, symbols, query keys, styles, files, and props on sight (never comment them out).
- Boundaries: `lib/features/<X>` never imports `lib/features/<Y>` internals — communicate via `lib/core/` (`useAuthSessionStore`, `queryClient`, `AppEventBus`, `BottomSheetHost`, `Toaster`, `navigationRef`) or a documented public export in `lib/features/<Y>/index.ts`. `lib/core/` never imports `lib/features/`.
- **Sanctioned stack:**
  - *Installed:* `react` 19, `react-native` 0.88 (New Arch + Hermes), `typescript` 6, `@react-navigation/native` + `native-stack` + `bottom-tabs`, `react-native-screens`, `react-native-safe-area-context`, `axios`, `react-native-snackbar` (under `Toaster`), `react-native-vector-icons`, `jest`, `eslint`, `prettier`.
  - *Core architecture additions:* `@tanstack/react-query` (server state, caching, pagination, optimistic updates), `zustand` (shared client/session state), `@react-native-community/netinfo` (TanStack Query `onlineManager`), `react-native-keychain` (secure token storage), `react-native-mmkv` (fast non-sensitive storage), `i18next` + `react-i18next` (EN/AR l10n), `react-native-config` (flavors/env).
  - *UI & DX additions:* `react-native-reanimated` + `react-native-gesture-handler`, `@gorhom/bottom-sheet` (under `BottomSheetHost`), `@shopify/flash-list`, `@d11/react-native-fast-image` (under `AppImage`), `react-native-svg`, `react-hook-form` + `zod`, `@testing-library/react-native`, `axios-mock-adapter` / `msw`, `date-fns`.
- **Forbidden (PR blocker):** legacy Redux (`redux`/`redux-saga`/`redux-thunk`), `mobx`, `recoil`, `swr` (use TanStack Query only), manual server-cache maps duplicating TanStack Query, `fp-ts`/`neverthrow`/`Either`, React class components, `moment`, full `lodash`, runtime CSS-in-JS (`styled-components`/`emotion`), `any`/`@ts-ignore` escape hatches, hardcoded absolute file paths.
- Every PR touching native config or dependencies passes both `cd android && ./gradlew assembleDebug` and an iOS debug build cleanly.

---

## 23. Check Before Building

1. Read `docs/01-project-overview.md` and this `AGENT.md`.
2. Inspect `lib/features/<target>/` (`api/`, `components/`, `hooks/`, `screens/`, `types.ts`) + review design specs/API contracts to map every screen state, query key, invalidation, validation, and edge case.
3. Read the matching feature doc (`docs/13-feature-*.md`) if in an existing feature.
4. Read the relevant infra doc (`02 Base & Error Handling`, `03 Navigation`, `04 Theme & Components`, `05 L10n`, `06 Analytics`, `07 Push Notifications`, `08 State & Stores`, `09 Network, TanStack Query & Postman`, `10 Event Bus`).
5. Read `docs/11-android.md` / `docs/12-ios.md` before touching Android/iOS native code, Gradle, Podfile, or permissions.
6. Confirm the endpoint exists in `docs/postman-collection.json` (else stop & report).
7. Grep `lib/` for existing API functions, query keys, TanStack Query hooks, business-logic hooks, or components.
8. Extend/reuse if it exists (document why).
9. Create new only if extension would break callers or violate SRP (flag the trade-off in the plan).

---

## 24. Post-Task Documentation Updates

**Every task ends with a docs update** — "code works" / "tests pass" ≠ "done". For each bullet that applies, update (or initialize on first touch) the matching doc in the same PR:

1. **Feature docs (`docs/13-feature-*.md`):** touched a feature's `api/`, `hooks/`, `components/`, `screens/`, or `types.ts` → update the relevant sub-section (including query keys & invalidation graph); screen added/removed → Screen inventory; cross-feature dep → Integration table in **both** docs; new key → §Localisation.
2. **Infra docs (`docs/02`–`docs/10`):** touched `core/types/`, navigation, theme/components, l10n, analytics, push, Zustand stores, network/`queryClient`, or event bus → update that doc's relevant + Golden Rules section. New `AppError` variant → `docs/02` + `docs/09`. Changed `ApiClient` interceptors, `ErrorParser`, or `queryClient` defaults → `docs/02` + `docs/09`.
3. **Catalogue (`docs/04-theme-and-ui-components.md`):** new/modified shared component in `lib/core/components/` → add/update entry with full TypeScript Props interface and keep synchronized with `.agents/skills/design-system/SKILL.md`, `.agents/skills/design-system/references/tokens.md`, `.agents/skills/design-system/references/components.md`, and `.agents/skills/design-system/references/screens.md`; new image/font/icon asset → Assets section.
4. **Network (`docs/09-network-layer.md` + `docs/postman-collection.json`):** endpoint added/changed/removed → update **both** (keeping `{{baseUrl}}`/`{{token}}` vars) + document query key & invalidation rules; payload shape → payload section + Postman body; `ErrorParser` change → Error section.
5. **Analytics (`docs/06-analytics.md`):** new `AppEvent` → event catalogue + mapper; new user property → user properties section.
6. **Navigation (`docs/03-navigation.md`):** new screen → screen inventory + `RootStackParamList`; new deep link → linking section (+ manifest + Associated Domains + `assetlinks.json`); new typed param → params table.
7. **State & Stores (`docs/08-state-and-stores.md`):** new Zustand store or `queryClient` policy → add entry + ownership scope.
8. **Native (`docs/11-android.md` / `docs/12-ios.md`):** new TurboModule → Native Interop section in both docs; new permission, manifest entry, `Info.plist` key, entitlement, Gradle config, or Podfile change → matching section; new flavor/scheme → Build Configurations section.
9. **Index (`docs/README.md`):** new/renamed doc → update TOC + check for stale cross-refs with `grep -rn`.
10. **Walkthrough (`docs/walkthroughs/`):** required for every non-trivial task (§3) + update `docs/walkthroughs/README.md`.

Cross-cutting: update Golden Rules when a rule changes; add to Gaps when introducing a known limitation and remove when closing one; fix any code↔docs drift noticed along the way.

Verify before commit:

```bash
grep -rn "<renamed-symbol-or-obsolete-term>" docs/   # no stale references
git status docs/                                      # expect changes matching the task
git diff docs/
```

If `git status docs/` shows no changes after a code change, stop and verify whether a docs update was genuinely unnecessary (default: it was needed).

---

## 25. Code Generation, Assets & Native Sync Hygiene

| Source | Output / Sync Action | Commit Policy |
| --- | --- | --- |
| Native packages in `package.json` | `npm install` + `cd ios && bundle exec pod install` | **Commit** `package-lock.json` + `ios/Podfile.lock` (`node_modules/` & `ios/Pods/` stay gitignored) |
| TurboModule / Fabric specs (`lib/core/platform/specs/Native*.ts`) | React Native Codegen (runs during Gradle build & `pod install`) | **Commit** `Native*.ts` specs (`ios/build/generated` & `android/.../build/generated` stay gitignored) |
| Translations (`assets/translations/{en,ar}.json`) | Typed augmentation `lib/core/l10n/i18next.d.ts` + key-parity test | **Commit** both JSONs + type file |
| Static images (`assets/images/*`) | Central registry `lib/core/constants/AppAssets.ts` | **Commit** images + registry |
| Fonts / icon fonts | `ios/Ecommerce_Wishlist/Info.plist` (`UIAppFonts`) + `android/app/build.gradle` (`fonts.gradle`) / `npx react-native-asset` | **Commit** font binaries + native config |
| App icons / splash screens | iOS `Images.xcassets` + `LaunchScreen.storyboard`; Android `mipmap-*` + drawable resources | **Commit** generated native assets |

Rules: never hand-edit `package-lock.json` or `ios/Podfile.lock`. Always run `bundle exec pod install` (matching `Gemfile`) after adding/removing/upgrading any native React Native dependency. Split major dependency upgrade lockfile diffs into a dedicated `chore(deps)` commit.

---

## 26. Build Flavors & Schemes

Three environments — **dev / staging / prod** — each with its own app ID / bundle ID, display name, API base URL, Firebase project (when added), and signing:

```
.env.dev / .env.staging / .env.prod             (gitignored; .env.example committed)
android/app/src/{dev,staging,prod,main}/        (app_name "Commerce Dev" / "Commerce Staging" / "Commerce")
ios/Ecommerce_Wishlist/Config/{Dev,Staging,Prod}.xcconfig
ios/Ecommerce_Wishlist.xcodeproj/xcshareddata/xcschemes/{Dev,Staging,Prod}.xcscheme
```

- Single source of truth for runtime config: `.env.<flavor>` loaded via `react-native-config` and exposed through `AppEnvironment`.
- Android (`android/app/build.gradle`): `flavorDimensions "env"` with `dev`, `staging`, `prod` `productFlavors` (`applicationIdSuffix ".dev"` / `".staging"` / none), `project.ext.envConfigFiles` mapping flavors to `.env.<flavor>`, and `react { debuggableVariants = [...] }` updated for all debug flavor variants.
- iOS: three Xcode schemes mapping to `Dev`/`Staging`/`Prod` build configurations and `.xcconfig` files with bundle IDs `com.ecommerce_wishlist.dev`, `com.ecommerce_wishlist.staging`, `com.ecommerce_wishlist`, plus scheme pre-action pointing `react-native-config` to the matching `.env.<flavor>`.
- Expose npm scripts per flavor (`android:dev`, `android:staging`, `android:prod`, `ios:dev`, `ios:staging`, `ios:prod`).
- Touching flavor/scheme config → verify all three flavors build on Android & iOS, update `docs/01`, `docs/11`, `docs/12`, and add a walkthrough.

---

## 27. Native Modules & TurboModules (New Architecture Interop)

For capabilities not achievable in JS/TS or sanctioned community packages (custom payment/scanner SDKs, OS biometrics/security extensions, background services), use React Native **TurboModules** (or Fabric Native Components) — never legacy Bridge `NativeModules`.

```
lib/core/platform/
├── specs/Native<Feature>.ts        (TurboModule Spec extending TurboModule)
└── <Feature>Module.ts              (thin TS wrapper mapping native errors → AppError)
android/app/src/main/java/com/ecommerce_wishlist/platform/<Feature>Module.kt
ios/Ecommerce_Wishlist/Platform/<Feature>Module.swift
```

- TS side exposes `<Feature>Module.ts` wrapping the TurboModule spec so feature hooks stay decoupled from native internals and Jest tests mock `<Feature>Module` cleanly.
- Spec files follow RN Codegen naming (`Native<Feature>.ts`) and resolve via `TurboModuleRegistry.getEnforcing<Spec>('<Feature>')`.
- Payloads use strict JSON-serialisable primitives/interfaces (no `any` or untyped dictionaries).
- Native exceptions/rejections are caught inside `<Feature>Module.ts` and rethrown as `{ kind: 'platform', code, message }` (`AppError`). One TurboModule per feature capability.
- Background modes / foreground services (Android `android:foregroundServiceType`, iOS `UIBackgroundModes`) require explicit written justification (App Store / Play Store review blockers). Test `<Feature>Module` via `jest.mock` in unit tests; test native implementations manually on physical Android & iOS devices.

---

## Quick Reference — Mandatory Actions Per Task

All task types **MUST** execute the Mandatory Delivery Workflow (`.agents/WORKFLOW.md`): **`business-analyst` (BRD/PRD/HLD + approval) → RFC (+ approval) → `mobile-architect` (LLD/SWD + approval) → `react-native-developer` ⇄ `mobile-qa-engineer` loop → `security-auditor` → `documentation-agent` (Walkthrough + Docs Update) → `git-expert` (Commit)**. The table covers conditional technical extras.

| Task | Theme+a11y | API & Query | Catalogue | Shimmer | Optimistic | Codegen / Sync | Tests |
| --- | --- | --- | --- | --- | --- | --- | --- |
| New feature/screen | ✅ | ✅ Keys+Hooks | ✅ Update | ✅ `isPending` | if safe mut. | nav types | ≥70 % |
| New shared component | ✅ | if used | ✅ Add | if fetching | if safe mut. | — | ≥70 % |
| Modified component | ✅ | if changed | ✅ Update | if fetching | if safe mut. | — | ≥70 % |
| New feature hook (`hooks/`) | — | if calls `api/` | — | — | if safe mut. | — | ≥70 % |
| New form | ✅ | ✅ Mutation | ✅ Add | if fetching | if safe mut. | — | ≥70 % |
| New endpoint / query / mut. | — | ✅ Postman+Keys | — | — | if safe mut. | `types.ts` | API+Hook |
| New analytics event | — | — | — | — | — | — | ✅ |
| New route/deep link | — | — | — | — | — | nav types+linking | ✅ |
| New Zustand store | — | — | — | — | — | — | ✅ |
| New storage key | — | — | — | — | — | — | ✅ |
| New bus event | — | — | — | — | — | — | ✅ |
| New translation key | — | — | — | — | — | `en`+`ar`+types | Parity test |
| New TurboModule | — | — | — | — | — | Codegen+pods | ✅ Mock |
| New flavor/scheme | — | — | — | — | — | Gradle+Xcode | All flavors |
| Bug fix | if UI | if API/cache | if changed | if affected | if affected | if native/deps | Regression |
| Refactor | if UI | if API/keys | if changed | if affected | if affected | if native/deps | ≥70 % |
| New shared utility | — | — | — | — | — | — | ≥70 % |
| Native Android/iOS | if UI | — | if affected | — | — | pods/Gradle | ✅ |
| Secret/env change | — | — | — | — | — | `.env.example` | — |
| Question → change | if UI | if API/cache | if changed | if affected | if affected | if native/deps | if code changed |

Auth Interceptors / Auth Gate / Notifications / TanStack Query Caching apply per the relevant section whenever the task touches authed requests, gated routes, user feedback, or server data respectively.
