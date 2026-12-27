---
name: development-workflow
description: >-
  Mandatory end-to-end multi-agent delivery workflow for any new feature, bug fix, or change in Ecommerce_Wishlist. Enforces the strict sequence: business-analyst (BRD/PRD/HLD + user approval) -> RFC alignment (+ user approval) -> mobile-architect (LLD/SWD + user approval) -> react-native-developer <-> mobile-qa-engineer loop -> security-auditor -> documentation-agent -> git-expert.
---

# Mandatory Delivery Workflow (`Ecommerce_Wishlist`)

Follow the canonical workflow in [WORKFLOW.md](../../WORKFLOW.md) and [AGENT.md](../../../AGENT.md) for **every** new feature, bug fix, or code/product change. Never skip a stage or bypass a user approval gate.

## Execution Procedure

### Step 1 — Business Analysis (`business-analyst`) + User Approval Gate 1
1. Invoke `business-analyst` to review the request/idea/fix, inspect existing repo context, and formulate clarifying questions.
2. Discuss with the user until requirements are unambiguous; have `business-analyst` author/update `docs/rfc/<slug>/BRD.md`, `PRD.md`, and `HLD.md`.
3. **STOP and wait for explicit user approval** of BRD, PRD, and HLD.

### Step 2 — RFC Consolidation (`business-analyst`) + User Approval Gate 2
1. Have `business-analyst` create/update `docs/rfc/<slug>/RFC.md` (and `docs/rfc/README.md`) verifying every requirement, plan, scope boundary, and contract matches across BRD, PRD, HLD, and RFC.
2. **STOP and wait for explicit user approval** of the consolidated RFC package.

### Step 3 — Architecture & Low-Level Design (`mobile-architect`) + User Approval Gate 3
1. Only after RFC approval, invoke `mobile-architect` to author/update `docs/rfc/<slug>/LLD.md` and `docs/rfc/<slug>/SWD.md` strictly aligned with the approved RFC and `AGENT.md`, and link them from `RFC.md`.
2. If `mobile-architect` identifies missing backend endpoints or spec conflicts, escalate back to the user and `business-analyst` before proceeding.
3. **STOP and wait for explicit user approval** of LLD and SWD. Never start development without approval.

### Step 4 — Development (`react-native-developer`)
1. *(Recommended before coding on `main`)* Use `git-expert` to ensure an appropriately named branch (`feat/<scope>-<slug>`, `fix/<scope>-<slug>`, etc.) is active.
2. Invoke `react-native-developer` to implement the approved `LLD.md`/`SWD.md` strictly following `AGENT.md` (including `testID`/`accessibilityLabel` hooks, EN/AR parity, and ≥ 70% Jest coverage).
3. Require passing `npx tsc --noEmit`, `npm run lint`, `npx prettier --check .`, and `npm test -- --coverage --collectCoverageFrom='lib/**/*.{ts,tsx}'` before moving to Step 5.

### Step 5 — QA Verification Loop (`mobile-qa-engineer` ⇄ `react-native-developer`)
1. Invoke `mobile-qa-engineer` with the approved `BRD.md`, `PRD.md`, and developer handoff to run Jest/RNTL verification AND Appium E2E tests (`https://appium.io/docs/en/latest/`) on the available running real device, emulator, or simulator.
2. **If QA finds ANY bugs, failures, or BRD/PRD mismatches:**
   - Pass the defect report back to `react-native-developer` to fix and re-run static/unit gates.
   - Pass the updated implementation back to `mobile-qa-engineer` to re-verify.
   - **Loop until QA verdict is `PASS` with zero open defects and 100% BRD/PRD match.**

### Step 6 — Security Audit (`security-auditor`)
1. Once QA returns `PASS`, invoke `security-auditor` to audit the changes and app security posture (OWASP MASVS, `AGENT.md` §§4 & 7, secrets/PII, Keychain, network/ATS/cleartext, deep links, permissions, `npm audit`).
2. **If blockers or actionable security findings are reported:**
   - Route fixes to `react-native-developer` (and `mobile-architect` if design-level).
   - Re-run `mobile-qa-engineer` regression checks (if runtime behavior changed) and re-run `security-auditor`.
   - **Loop until Security verdict is OK (`PASS`, zero unresolved blockers).**

### Step 7 — Documentation Phase (`documentation-agent`)
1. Once QA (`PASS`) and Security (`PASS`/OK) are both clear, invoke `documentation-agent` to update all matching `docs/01`–`docs/13`, component catalogue (`docs/04`), `docs/postman-collection.json`, walkthrough (`docs/walkthroughs/YYYY-MM-DD_<slug>.md` + `docs/walkthroughs/README.md`), `docs/README.md`, and mark `RFC.md` as `Implemented`.

### Step 8 — Final Git Update (`git-expert`)
1. Invoke `git-expert` to verify all pre-commit hygiene gates (no secrets/forbidden artifacts, lockfile parity, `docs/` updated, tests passing), create atomic Conventional Commits (`AGENT.md` §2), and summarize branch & PR readiness (pushing only if explicitly requested by the user).
