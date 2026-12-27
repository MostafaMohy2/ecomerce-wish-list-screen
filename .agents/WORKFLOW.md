# Ecommerce Wishlist — Mandatory Multi-Agent Delivery Workflow

> **NON-NEGOTIABLE RULE:** Every new feature, bug fix, or change in `Ecommerce_Wishlist` **MUST** follow this workflow in exact stage order. Never skip a stage, never bypass a user approval gate, and never jump straight to writing code before explicit user approvals are granted.
>
> **UI & DESIGN-SYSTEM CONTRACT:** For all UI, theme, token, screen, and component work across **Stages 1, 3, 4, 5, and 7**, load and enforce the **`design-system`** skill (`.agents/skills/design-system/SKILL.md`, `.agents/skills/design-system/references/tokens.md`, `.agents/skills/design-system/references/components.md`, and `.agents/skills/design-system/references/screens.md`).

---

## Visual Pipeline

```mermaid
flowchart TD
    Start["New Feature / Bug Fix / Change Request"] --> S1

    S1["Stage 1: Business Analysis\n(business-analyst)\nReview idea, chat with user,\nbuild/update BRD, PRD, HLD"]
    S1 --> G1{"HARD GATE 1\nUser Approved\nBRD + PRD + HLD?"}
    G1 -- "No / Revisions" --> S1
    G1 -- "Approved" --> S2

    S2["Stage 2: RFC Alignment\n(business-analyst)\nConsolidate RFC.md & verify\nBRD / PRD / HLD / Plans match"]
    S2 --> G2{"HARD GATE 2\nUser Approved\nRFC Package?"}
    G2 -- "No / Revisions" --> S2
    G2 -- "Approved" --> S3

    S3["Stage 3: Architecture Design\n(mobile-architect)\nBuild/update LLD & SWD\naligned with RFC & AGENT.md"]
    S3 --> G3{"HARD GATE 3\nUser Approved\nLLD & SWD?"}
    G3 -- "No / Revisions" --> S3
    G3 -- "Spec Gap" --> S1
    G3 -- "Approved" --> S4

    S4["Stage 4: Development Cycle\n(react-native-developer)\nImplement per LLD/SWD & AGENT.md\nRun tsc, lint, prettier, Jest >=70%"]
    S4 --> S5

    S5["Stage 5: QA Verification\n(mobile-qa-engineer)\nVerify vs BRD & PRD via Jest/RNTL\n+ Appium on live device/sim/emulator"]
    S5 --> G5{"QA Verdict\n100% Match\nZero Bugs?"}
    G5 -- "Bugs / Mismatches Found" --> S4
    G5 -- "PASS" --> S6

    S6["Stage 6: Security Audit\n(security-auditor)\nOWASP MASVS, AGENT.md §§4 & 7,\nsecrets, native, npm audit"]
    S6 --> G6{"Security Verdict\nOK (Zero Blockers)?"}
    G6 -- "Findings to Fix" --> S4
    G6 -- "OK / PASS" --> S7

    S7["Stage 7: Documentation Phase\n(documentation-agent)\nUpdate docs/01-13, Catalogue, Postman,\nWalkthrough, docs/README, RFC status"]
    S7 --> S8

    S8["Stage 8: Final Git Update\n(git-expert)\nPre-commit hygiene gates, atomic\nConventional Commits & branch status"]
    S8 --> Done["Task Complete"]
```

---

## Stage-by-Stage Mandatory Protocol

### Stage 1 — Business Analysis & Discovery (`business-analyst`)
- **Owner:** [business-analyst.md](./agents/business-analyst.md) (`business-analyst`)
- **Trigger:** Immediately upon receiving **any** new feature, bug fix, or change request.
- **Actions:**
  1. Inspect existing repository state (`AGENT.md`, `.agents/skills/design-system/SKILL.md`, `.agents/skills/design-system/references/screens.md`, `.agents/skills/design-system/references/components.md`, `docs/`, `docs/rfc/`, `lib/features/`, `docs/postman-collection.json`).
  2. Review the idea, bug, or change and **discuss interactively with the user** (clarifying business goals, user journeys, edge cases, acceptance criteria, scope vs non-goals, EN/AR rules, backend contracts).
  3. Author or update:
     - `docs/rfc/<slug>/BRD.md` (Business Requirements Document — `BR-*` IDs)
     - `docs/rfc/<slug>/PRD.md` (Product Requirements Document — `FR-*`, `NFR-*`, Given/When/Then `AC-*` IDs, aligning screen-by-screen UX flows, component terminology, and UI states with `.agents/skills/design-system/references/screens.md` and `.agents/skills/design-system/references/components.md`)
     - `docs/rfc/<slug>/HLD.md` (High-Level Design aligned with canonical screen topology and shared UI touchpoints)
  4. *(For bug fixes or incremental changes to an existing feature: update the feature's existing `BRD.md`, `PRD.md`, and `HLD.md`—or create a concise change/fix RFC package under `docs/rfc/<slug>/` if none exists yet—recording the exact affected requirements and expected behavior.)*
- **HARD GATE 1 — User Approval Required:**
  - Present the BRD, PRD, and HLD summary (plus any open questions/decisions) to the user and discuss until the user gives **explicit approval**.
  - **DO NOT** move to Stage 2 until the user approves BRD, PRD, and HLD.

---

### Stage 2 — RFC Consolidation & Alignment (`business-analyst`)
- **Owner:** [business-analyst.md](./agents/business-analyst.md) (`business-analyst`)
- **Entry Gate:** User explicitly approved `BRD.md`, `PRD.md`, and `HLD.md` (Hard Gate 1).
- **Actions:**
  1. Create or update `docs/rfc/<slug>/RFC.md` (and update `docs/rfc/README.md`).
  2. Perform a cross-document consistency audit ensuring **every** `BR-*`, `FR-*`, `AC-*`, scope item, API assumption, risk, decision, and plan aligns cleanly across `BRD.md`, `PRD.md`, `HLD.md`, and `RFC.md`.
  3. Resolve any contradictions with the user before finalizing.
- **HARD GATE 2 — User RFC Approval Required:**
  - Present the aligned `RFC.md` package to the user and wait for **explicit user approval** of the RFC.
  - **DO NOT** invoke `mobile-architect` until the user approves the RFC.

---

### Stage 3 — Architecture & Low-Level Design (`mobile-architect`)
- **Owner:** [mobile-architect.md](./agents/mobile-architect.md) (`mobile-architect`)
- **Entry Gate:** User explicitly approved `RFC.md` + `BRD.md` + `PRD.md` + `HLD.md` (Hard Gate 2).
- **Actions:**
  1. Read `AGENT.md` in full, the approved RFC package, the **`design-system`** skill (`.agents/skills/design-system/SKILL.md`, `.agents/skills/design-system/references/tokens.md`, `.agents/skills/design-system/references/components.md`, and `.agents/skills/design-system/references/screens.md`), and the existing codebase (`lib/core/`, `lib/features/`, `docs/04`, `docs/09`, `docs/postman-collection.json`).
  2. Author or update:
     - `docs/rfc/<slug>/LLD.md` (Low-Level Design: exact module/file tree, TS contracts, TanStack Query keys/invalidations/optimistic rules, hooks, UI hierarchy & shared `App*` primitives aligned with `.agents/skills/design-system/SKILL.md` and canonical tokens `AppColors`/`AppTypography`/`AppSpacing`/`AppRadii`/`AppShadows`/`AppIconSizes`/`AppMotion`, shimmer/error/empty states, screen layouts, `testID`/`accessibilityLabel` contract, navigation/auth/l10n, sequence diagrams)
     - `docs/rfc/<slug>/SWD.md` (Software Design Document: module dependency boundaries, ADRs, error/resilience matrix, security controls, performance/accessibility & design-token plan, mirrored `__tests__/` blueprint, commit-sized implementation sequence)
  3. Update `docs/rfc/<slug>/RFC.md` to link `LLD.md` and `SWD.md`.
  4. If a missing backend endpoint or requirements contradiction is discovered, **STOP** and escalate back to the user and `business-analyst` before finalizing.
- **HARD GATE 3 — User LLD / SWD Approval Required:**
  - Present `LLD.md` and `SWD.md` to the user and wait for **explicit user approval**.
  - **DO NOT proceed to development (`react-native-developer`) without explicit user approval.**

---

### Stage 4 — Development Cycle (`react-native-developer`)
- **Owner:** [react-native-developer.md](./agents/react-native-developer.md) (`react-native-developer`)
- *(Pre-dev branch hygiene: optionally invoke [git-expert.md](./agents/git-expert.md) first if starting a new feature/fix branch so work never happens directly on `main`.)*
- **Entry Gate:** User explicitly approved `LLD.md` and `SWD.md` (Hard Gate 3), OR returning from Stage 5 (QA defects) / Stage 6 (Security findings).
- **Actions:**
  1. Implement the feature/fix/change strictly following **`AGENT.md`** (§§0–27), the **`design-system`** skill (`.agents/skills/design-system/SKILL.md`, `.agents/skills/design-system/references/tokens.md`, `.agents/skills/design-system/references/components.md`, and `.agents/skills/design-system/references/screens.md` — using canonical tokens `AppColors`, `AppTypography`, `AppSpacing`, `AppRadii`, `AppShadows`, `AppIconSizes`, `AppMotion` with zero raw hex/spacing/fontSize literals), and the approved **`LLD.md` / `SWD.md`**.
  2. Include stable `testID` and `accessibilityLabel` props per LLD and the `design-system` skill so Appium QA tests can target every interactive element.
  3. Write/update mirrored unit tests under `__tests__/` (≥ 70% line coverage, no > 1% drop) and EN/AR translation key parity tests.
  4. Run and pass all quality gates before handing off:
     - `npx tsc --noEmit`
     - `npm run lint`
     - `npx prettier --check .`
     - `npm test -- --coverage --collectCoverageFrom='lib/**/*.{ts,tsx}'`
     - Native debug builds if native code/dependencies changed.
- **Exit Handoff:** Deliver structured implementation handoff (changed files, `testID` map, endpoints/query keys, coverage, build status) to `mobile-qa-engineer`.

---

### Stage 5 — QA Verification & Dev ⇄ QA Fix Loop (`mobile-qa-engineer` ⇄ `react-native-developer`)
- **Owner:** [mobile-qa-engineer.md](./agents/mobile-qa-engineer.md) (`mobile-qa-engineer`)
- **Entry Gate:** `react-native-developer` completed implementation with passing static checks and unit tests.
- **Actions:**
  1. Build Requirements Traceability Matrix (RTM) against approved `BRD.md` and `PRD.md` (`BR-*`, `FR-*`, `AC-*`).
  2. Execute Jest/RNTL tests (and add missing test cases for any uncovered acceptance criteria) and verify coverage ≥ 70%.
  3. Discover any available running real device, Android emulator, or iOS simulator and run **Appium** (`https://appium.io/docs/en/latest/`) E2E tests (`e2e/appium/`) covering functional flows, design-system compliance (`.agents/skills/design-system/SKILL.md`, `.agents/skills/design-system/references/tokens.md`, `.agents/skills/design-system/references/components.md`, and `.agents/skills/design-system/references/screens.md`: brand tokens, WCAG AA contrast, ≥ 48 dp touch targets, shimmer/empty/error states, EN/AR RTL layout, and `testID` contracts), and auth-gating.
- **MANDATORY DEV ⇄ QA LOOP:**
  - **If QA finds ANY bug, failure, regression, or BRD/PRD mismatch (`FAIL` / open defects):**
    1. QA hands the structured defect report (`BUG-*`, repro steps, expected vs actual per BRD/PRD, logs/screenshots) back to `react-native-developer`.
    2. `react-native-developer` fixes all reported defects and re-runs all quality gates (`tsc`, `lint`, `prettier`, `jest`).
    3. `mobile-qa-engineer` re-verifies the fixes (unit + Appium E2E + regressions).
    4. **Repeat this loop until EVERYTHING matches BRD & PRD with zero open defects (`PASS`).**
  - *(If a defect reveals a requirement ambiguity or spec conflict, pause and consult the user + `business-analyst` / `mobile-architect` to update RFC/LLD first.)*
- **Exit Handoff:** Only when QA Verdict is **`PASS`** (zero open defects, full BRD/PRD match), proceed to Stage 6 (`security-auditor`).

---

### Stage 6 — Security Audit & Remediation Gate (`security-auditor` ⇄ `react-native-developer`)
- **Owner:** [security-auditor.md](./agents/security-auditor.md) (`security-auditor`)
- **Entry Gate:** `mobile-qa-engineer` returned **`PASS`** with zero open defects.
- **Actions:**
  1. Perform read-only security audit across changed and affected JS/TS (`lib/`), Android (`android/`), iOS (`ios/`), configs, and dependencies against OWASP MASVS and `AGENT.md` §§2, 4, 7, 14, 15, 16, 27.
  2. Run secret/PII scans, network/ATS/cleartext/deep-link checks, permission checks, and `npm audit`.
- **MANDATORY SECURITY GATE:**
  - **If `security-auditor` reports Critical, High, or release-blocking security findings (`FAIL — RELEASE BLOCKER` or unresolved actionable risks):**
    1. Route findings to `react-native-developer` (and `mobile-architect` if a design change is needed).
    2. After remediation, re-run `mobile-qa-engineer` regression verification (if runtime behavior changed) and re-run `security-auditor`.
    3. **Repeat until Security Verdict is `PASS` (all blockers resolved; any accepted low/info observations explicitly approved by the user).**
- **Exit Handoff:** Only when BOTH QA (`PASS`) and Security (`PASS` / OK) are green, proceed to Stage 7 (`documentation-agent`).

---

### Stage 7 — Documentation Phase (`documentation-agent`)
- **Owner:** [documentation-agent.md](./agents/documentation-agent.md) (`documentation-agent`)
- **Entry Gate:** QA (`PASS`) AND Security Audit (`PASS` / OK).
- **Actions:**
  1. Update (or initialize on first touch) all affected docs per `AGENT.md` §§1, 3, 24:
     - `docs/13-feature-<feature>.md`
     - Affected infra/native docs (`docs/01`–`docs/12`)
     - Shared component catalogue (`docs/04-theme-and-ui-components.md`, kept synchronized with `.agents/skills/design-system/SKILL.md`, `.agents/skills/design-system/references/tokens.md`, `.agents/skills/design-system/references/components.md`, and `.agents/skills/design-system/references/screens.md` whenever tokens or shared primitives evolve)
     - Network docs + `docs/postman-collection.json` (`docs/09-network-layer.md`)
     - Mandatory walkthrough (`docs/walkthroughs/YYYY-MM-DD_<slug>.md` + `docs/walkthroughs/README.md`)
     - Master index (`docs/README.md`) and RFC status (`docs/rfc/<slug>/RFC.md` → `Implemented` + `docs/rfc/README.md`)
  2. Verify zero stale references (`grep -rn`), valid JSON (`docs/postman-collection.json`), and non-empty `git status docs/`.
- **Exit Handoff:** Hand off verified documentation summary to `git-expert`.

---

### Stage 8 — Final Git Update (`git-expert`)
- **Owner:** [git-expert.md](./agents/git-expert.md) (`git-expert`)
- **Entry Gate:** Stage 7 (`documentation-agent`) complete.
- **Actions:**
  1. Audit `git status`, `git diff`, and branch state (`AGENT.md` §§2, 24, 25).
  2. Verify pre-commit hygiene gates: zero secrets/forbidden files, lockfile parity (`package-lock.json`, `ios/Podfile.lock`), `docs/` updates included, and passing `tsc` / `lint` / `prettier` / `jest`.
  3. Stage explicit paths and create clean, atomic Conventional Commits (`<type>(<scope>): <short description>`).
  4. Report branch status, commit SHAs, and PR/push readiness (never pushing to remote without explicit user instruction).

---

## Hard Rules Summary (Never Violate)

| Gate | Must Happen Before Proceeding |
| --- | --- |
| **Before any RFC consolidation** | `business-analyst` builds/updates BRD + PRD + HLD and gets **explicit user approval**. |
| **Before `mobile-architect` runs** | `business-analyst` aligns `RFC.md` with BRD/PRD/HLD and gets **explicit user approval**. |
| **Before `react-native-developer` writes code** | `mobile-architect` builds `LLD.md` (+ `SWD.md`) and gets **explicit user approval**. |
| **Before `security-auditor` runs** | `mobile-qa-engineer` completes Jest + Appium verification (looping with `react-native-developer` on every defect) until verdict is **`PASS`**. |
| **Before `documentation-agent` runs** | `security-auditor` completes audit (looping with `react-native-developer` on any blockers) until verdict is **OK / `PASS`**. |
| **Before `git-expert` final commit** | `documentation-agent` updates all `AGENT.md` §24 docs + walkthrough. |
