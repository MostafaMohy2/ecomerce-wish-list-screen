---
trigger: always_on
description: Enforces the mandatory multi-agent delivery workflow (.agents/WORKFLOW.md) and AGENT.md rules for every feature, bug fix, or change in Ecommerce_Wishlist.
---

# Mandatory Workflow Rule (`Ecommerce_Wishlist`)

For **every** new feature, bug fix, or code/product change in this repository, you **MUST** follow `.agents/WORKFLOW.md` and `AGENT.md` strictly in order. Never skip a stage, never bypass a user approval gate, and never jump directly to editing application code before approvals are obtained.

## Design System Requirement (UI, Theme, Tokens, Screens & Components)

For all UI, theme, token, screen, and component work across **Stages 1, 3, 4, 5, and 7**, you **MUST** load and follow the **`design-system`** skill (`.agents/skills/design-system/SKILL.md`, `.agents/skills/design-system/references/tokens.md`, `.agents/skills/design-system/references/components.md`, and `.agents/skills/design-system/references/screens.md`), using canonical tokens (`AppColors`, `AppTypography`, `AppSpacing`, `AppRadii`, `AppShadows`, `AppIconSizes`, `AppMotion`) with zero raw hex, spacing, or `fontSize` literals.

## Required Sequence & Hard Gates

1. **Business Analysis (`business-analyst`):** First invoke `business-analyst` to review the idea/fix/change, discuss requirements interactively with the user, and author/update `docs/rfc/<slug>/BRD.md`, `PRD.md`, and `HLD.md` (aligning screen flows, component terminology, and states with `.agents/skills/design-system/SKILL.md`, `.agents/skills/design-system/references/screens.md`, and `.agents/skills/design-system/references/components.md`).
   - **HARD GATE 1:** Discuss with the user and wait for explicit **user approval** of BRD, PRD, and HLD.
2. **RFC Alignment (`business-analyst`):** Consolidate and cross-check `docs/rfc/<slug>/RFC.md` to confirm BRD, PRD, HLD, and plans match cleanly.
   - **HARD GATE 2:** Wait for explicit **user approval** of the RFC package before calling `mobile-architect`.
3. **Architecture & LLD (`mobile-architect`):** Invoke `mobile-architect` to design `docs/rfc/<slug>/LLD.md` and `SWD.md` strictly aligned with the approved RFC, `AGENT.md`, and `.agents/skills/design-system/SKILL.md` (UI hierarchy, shared primitives, canonical tokens, shimmers, screen layouts, and `testID`/a11y contracts).
   - **HARD GATE 3:** Wait for explicit **user approval** of LLD/SWD. **Do NOT start development without user approval.**
4. **Development (`react-native-developer`):** Invoke `react-native-developer` to implement the approved LLD/SWD following every rule in `AGENT.md` and `.agents/skills/design-system/SKILL.md` (canonical tokens, zero raw hex/spacing/fontSize literals, `tsc`, `lint`, `prettier`, and Jest ≥ 70% coverage passing).
5. **QA Loop (`mobile-qa-engineer` ⇄ `react-native-developer`):** Pass the build to `mobile-qa-engineer` to verify against BRD, PRD, and `.agents/skills/design-system/SKILL.md` (brand tokens, contrast, ≥ 48 dp touch targets, shimmer/empty/error states, EN/AR RTL layout, and `testID` contracts) via Jest/RNTL + Appium on the available running device/emulator/simulator. If QA finds ANY bug or mismatch, hand defects back to `react-native-developer` and repeat the Dev ⇄ QA loop until QA verdict is **`PASS`** with 100% match.
6. **Security Audit (`security-auditor`):** Once QA passes, invoke `security-auditor` to verify app security (`AGENT.md` §§4 & 7, OWASP MASVS, `npm audit`). If blockers are found, remediate via `react-native-developer`, re-verify regressions if behavior changed, and re-audit until Security verdict is **OK / `PASS`**.
7. **Documentation (`documentation-agent`):** Once QA and Security are both OK, invoke `documentation-agent` to update all `AGENT.md` §§1, 3, 24 docs, component catalogue (`docs/04-theme-and-ui-components.md` synchronized with `.agents/skills/design-system/SKILL.md`), Postman collection, walkthrough, and RFC status.
8. **Final Git Update (`git-expert`):** Invoke `git-expert` to run pre-commit hygiene gates and create clean atomic Conventional Commits (never pushing without explicit user instruction).

Full specification: @.agents/WORKFLOW.md, @AGENT.md, and the `design-system` skill (`.agents/skills/design-system/SKILL.md`).
