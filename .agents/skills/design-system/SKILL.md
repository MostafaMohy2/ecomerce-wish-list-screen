---
name: design-system
description: >-
  Route E-Commerce Design System, canonical token architecture, shared UI primitives, commerce composites, and 11-screen visual specification for Ecommerce_Wishlist (React Native). Activate whenever specifying, architecting, building, refactoring, QA-verifying, or documenting any UI screen, theme token, shared component, feature component, shimmer skeleton, accessibility contract, or EN/AR RTL layout in Ecommerce_Wishlist.
---

# Route E-Commerce Design System (`Ecommerce_Wishlist`)

> **Canonical UI & Token Hub** for `Ecommerce_Wishlist` (React Native `0.89.1`, New Architecture + Hermes, EN LTR & AR RTL).
> Grounded in the 11-screen Route E-Commerce mockup, `lib/core/theme/`, and `AGENT.md` §§1, 5, 6, 9, 10, 12, 17, 18, 20, 22, 24.

## 1. Visual Identity Summary

- **Auth Canvas (`Splash`, `Sign In`, `Sign Up`):** Full-bleed **Route Brand Blue (`#004182`)**, centered white thin-line `Route` wordmark, pure white `16dp`-rounded inputs, inverse white full-width CTA buttons (`#004182` label), and WCAG AA `#FFD6D6` inline validation errors.
- **Commerce Canvas (`Home`, `Categories`, `Product List`, `Product Details`, `Cart`, `Wishlist`, `Account`):** Pure white (`#FFFFFF`) background, **Deep Navy (`#06004F`)** ink, subtle `rgba(0, 65, 130, 0.30)` bordered `16dp` cards, pill search/steppers/CTAs, **Cool Light Blue-Gray (`#EDF1F5`)** split-pane category rail with a `6dp` `#004182` active start-edge bar, **Amber Yellow (`#FDD835`)** review stars, and a `#004182` **`BottomTabBar`** (`24dp` top corners) with a solid white circular active indicator.
- **Flat-First Depth:** Prefer muted blue borders (`AppColors.borderMuted`) over drop shadows; reserve shadows (`AppShadows.floatingBadge`, `AppShadows.stickyBar`) strictly for floating wishlist heart circles and sticky bottom bars.

---

## 2. Quick-Reference Design Tokens

Import **only** from `lib/core/theme/` (re-exported by `AppTheme.tsx`). Full 3-layer architecture, WCAG AA contrast matrix, and TypeScript modules live in [`./references/tokens.md`](./references/tokens.md).

| Namespace | Module | Core Tokens & Values |
| --- | --- | --- |
| **`AppColors`** | `lib/core/theme/AppColors.ts` | Brand: `primary` `#004182`, `primaryPressed` `#003366`, `primarySoft` `#195B9E`, `primaryTint` · Surfaces: `surface` `#FFFFFF`, `surfaceTint` `#EDF1F5`, `surfaceSubtle` `#F5F7FA`, `shimmerBase` `#E6ECF2`, `shimmerHighlight` `#F5F8FB` · Borders: `borderStrong` `#004182`, `borderMuted` `rgba(0,65,130,0.30)`, `borderSubtle`, `borderError` `#D32F2F`, `borderErrorOnPrimary` `#FFB4AB` · Text: `textPrimary` `#06004F`, `textSecondary` `rgba(6,0,79,0.60)`, `textPlaceholder` `#666666`, `textInverse` `#FFFFFF`, `priceStrikethrough` `rgba(0,65,130,0.72)` · Semantic: `ratingStar` `#FDD835`, `success` `#15803D`, `error` `#D32F2F`, `errorOnPrimary` `#FFD6D6`, `warning` `#B45309`, `info` `#0369A1` · Swatches: `swatchBlack`/`Red`/`Blue`/`Green`/`Coral`/`Orange` |
| **`AppTypography`** | `lib/core/theme/AppTypography.ts` | `display` 32/700 · `titleLarge` 24/700 · `titleMedium` 20/600 · `titleSmall` 18/600 · `bodyLarge` 16/500 · `bodyMedium` 14/400 · `bodySmall` 12/400 · `caption` 11/500 · `priceCurrent` 16/600 (tabular) · `priceCard` 14/600 · `priceStrikethrough` 12/400 · `buttonLabel` 18/600 · `buttonLabelCompact` 14/500 · Families (`AppFontFamilies`): `Poppins` (EN) / `Cairo` (AR) · Caps (`AppFontScaling`): `cappedNav: 1.35`, `cappedCard: 1.5` |
| **`AppSpacing`** | `lib/core/theme/AppSpacing.ts` | 4pt grid: `none: 0`, `xxs: 4`, `xs: 8`, `sm: 12`, `md: 16`, `lg: 20`, `xl: 24`, `xxl: 32`, `xxxl: 40` · Aliases: `screenGutter: 16`, `sectionGap: 24`, `cardPadding: 12`, `cardPaddingCompact: 8`, `gridGap: 16`, `subcategoryGridGap: 12` · `AppTouchTargets`: `minSize: 48`, `hitSlopCompact`/`Standard`/`Icon24` |
| **`AppRadii`** | `lib/core/theme/AppRadii.ts` | `none: 0`, `xs: 4`, `sm: 8`, `md: 12`, `lg: 16` (cards/inputs/banners), `xl: 24` (`BottomTabBar`/`BottomSheetHost` top corners), `pill: 999` (search, steppers, CTAs, circles) · `AppBorderWidths`: `hairline`, `thin: 1`, `medium: 1.5`, `indicator: 6` |
| **`AppShadows`** | `lib/core/theme/AppShadows.ts` | `none`, `card` (elev 2), `floatingBadge` (elev 4), `stickyBar` (elev 8) · `AppOpacity`: `disabled: 0.45`, `pressed: 0.85`, `muted: 0.60`, `scrim: 0.45`, `full: 1` |
| **`AppIconSizes`** | `lib/core/theme/AppIconSizes.ts` | `Ionicons` ramp: `xs: 14`, `sm: 18`, `md: 22`, `lg: 24`, `xl: 28`, `emptyState: 64` |
| **`AppMotion`** | `lib/core/theme/AppMotion.ts` | `instant: 100`, `fast: 150`, `normal: 250`, `slow: 350`, `shimmerCycle: 1200`, `pressScale: 0.97` |
| **`AppTheme`** | `lib/core/theme/AppTheme.tsx` | Prebuilt `StyleSheet` scaffolds (`authScreen`, `commerceScreen`), text presets, and Layer 3 `AppComponentTokens` (`bottomTabBar`, `searchHeader`, `productCard`, `categoryRail`, `quantityStepper`, `stickyCheckoutBar`) |

> **Legacy Bridge (`@deprecated`):** Migrate starter keys `AppColors.main` → `primary`, `text` → `textPrimary`, `border` → `borderStrong`, `description` → `textSecondary`, `white` → `surface`/`textInverse` whenever touching a file.

---

## 3. Component Placement Rules (`AGENT.md` §§1, 9.8, 10)

- **Shared Core Primitives (`lib/core/components/` & `lib/core/utils/`):** Cross-feature UI (`AppButton`, `AppTextField`, `AppImage`, `RouteSearchHeader`, `BottomTabBar`, `StackAppBar`, `defaults/{DefaultErrorView,EmptyStateView}`, `shimmer/{ProductGrid,CategoryList,Row,Banner}Shimmer`, `Toaster`, `BottomSheetHost`). Use `App*` **only** when wrapping/replacing bare RN primitives. Every new/modified shared component **MUST** update `docs/04-theme-and-ui-components.md`.
- **Feature Composites (`lib/features/<f>/components/`):** Domain UI (`PromoBannerCarousel`, `CategoryCircleItem`, `CategorySidebarRail`, `SubcategoryGridTile`, `ProductCard`, `QuantityStepper`, `CartItemCard`, `WishlistItemCard`, `SizeSelector`, `ColorSwatchSelector`, `StickyCheckoutBar`, `<Screen>Shimmer.tsx`). Pure presentational — typed props & callbacks only; never call APIs, storage, or navigation directly.
- **Module Boundaries:** `lib/core/` never imports `lib/features/`; `lib/features/<X>/` never imports `lib/features/<Y>/` internals.

---

## 4. Mandatory UI Guardrails (PR Blockers)

1. **Zero Raw Literals:** No raw hex colors (`"#004182"`, `"red"`), raw `fontSize`, or magic spacing literals in features/components. Define styles via module-scope `StyleSheet.create(...)` (no `styled-components`/`emotion`, no inline style objects in list items).
2. **RTL-First Logical Properties (`AGENT.md` §§5, 20):** Use `marginStart`/`marginEnd`, `paddingStart`/`paddingEnd`, `start`/`end`, `borderStartWidth`/`borderEndWidth`, `borderTopStartRadius`/`borderTopEndRadius` ONLY — never physical `Left`/`Right`. Mirror directional icons (`arrow-back`, `arrow-forward`, `chevron-*`, `log-out-outline`) via `I18nManager.isRTL`; never mirror logos, stars, hearts, cart, search, trash, or checkmarks.
3. **WCAG AA, 48dp Targets & Dynamic Type (`AGENT.md` §20):** Maintain `>= 4.5:1` normal / `>= 3.0:1` large contrast (`AppColors.ratingStar` is decorative and MUST pair with numeric text in `AppColors.textPrimary`). Enforce `>= 48 × 48 dp` hit targets (`AppTouchTargets.minSize` or `hitSlop*`). Keep `allowFontScaling={true}` (cap selectively via `AppFontScaling`). Set `accessibilityRole`, localized `accessibilityLabel`, `accessibilityState`, and `accessibilityLiveRegion="polite"` on inline errors.
4. **Safe Area & Static Containers (`AGENT.md` §9.5):** Import `SafeAreaView` only from `react-native-safe-area-context`. Import static `View`/`ScrollView` directly from `react-native` (never `Animated.View`/`Animated.ScrollView` unless animating).
5. **Shimmer-First Loading (`AGENT.md` §12):** Render shimmers strictly on `query.isPending` (never full-screen spinners; never overwrite cached data on `isFetching` — use `RefreshControl` on `isRefetching`). `ActivityIndicator` is permitted **only** inside `AppButton` (`isLoading`) or a single-action blocking dialog. Use `DefaultErrorView` on `isError` (no data), `EmptyStateView` on empty results, and `Toaster`/`BottomSheetHost` for feedback.
6. **Media, L10n & Formatting (`AGENT.md` §§5, 6, 18):** Network images go strictly through `AppImage`; local assets go through relative `require(...)` in `lib/core/constants/AppAssets.ts`. Zero raw EN/AR literals in JSX (`useTranslation()`); format prices (`EGP`), counts, and dates via `AppFormatters`.
7. **Deterministic `testID`s & Performance (`AGENT.md` §§8, 18):** Every interactive control carries a deterministic `testID` matching `./references/components.md` & `./references/screens.md` for RNTL/Appium QA. Run animations on the UI thread (`react-native-reanimated` / `useNativeDriver: true`, honoring Reduce Motion) and virtualize lists > 20 items (`FlatList`/`@shopify/flash-list` + `React.memo`).

### Starter Anti-Patterns to Eliminate on Sight

| Starter Anti-Pattern in Repo | Canonical Replacement |
| --- | --- |
| Hardcoded `/Users/.../assets/images/*` paths | Relative `require(...)` in `lib/core/constants/AppAssets.ts` |
| `color: "red"` on `#004182` (`2.53:1` FAIL) & neon tab stubs (`#ff1919`, `#4bff19`, `#cdff60`) | `AppColors.errorOnPrimary` (`#FFD6D6`, `7.62:1` AA) and `AppColors.surface` |
| `RouteSearchHeader` using white `AppTheme.bodyLarge` inside white `TextInput` | `AppTypography.bodyMedium` + `AppColors.textPrimary` (`#06004F`) |
| `RouteSearchHeader` shown unconditionally over `ProfileTab` | Mount on `Home`/`Categories`/`Favorite`; show only blue `Route` logo on `ProfileTab` |
| `borderTopLeftRadius`/`borderTopRightRadius` (`HomeScreen.tsx`) & RN `SafeAreaView` | Logical `borderTopStartRadius`/`borderTopEndRadius` (`AppRadii.xl`) + `react-native-safe-area-context` |
| `import View = Animated.View`, `ScrollView = Animated.ScrollView`, `height: 400` hack | Static `View`/`ScrollView` + `KeyboardAvoidingView` (`keyboardShouldPersistTaps="handled"`) |
| Misspelled `compoenents/`, `AuthButtonCompoenent`, `TextFromFieldComponenet`, `isVisiaible`, `SnackBarMessage.tsx` | `lib/core/components/{AppButton,AppTextField,RouteSearchHeader}.tsx`, `lib/core/utils/Toaster.ts` |
| Hardcoded demo credentials & inline regexes in `LoginScreen`/`RegistrationScreen` | Feature hooks (`useLogin`/`useRegister`) + centralized `Validation.*` |

---

## 5. Reference Library (Progressive Disclosure)

- **[`./references/tokens.md`](./references/tokens.md)** — Full 3-layer token system (`AppColors`, `AppTypography`, `AppSpacing`, `AppRadii`, `AppShadows`, `AppIconSizes`, `AppMotion`, `AppComponentTokens`), verified WCAG AA contrast matrix, RTL rules, and copy-pasteable `lib/core/theme/` TypeScript modules.
- **[`./references/components.md`](./references/components.md)** — Shared core primitives (`lib/core/components/`, `lib/core/utils/`) and commerce composites (`lib/features/commerce/components/`): target paths, TypeScript Props contracts, exact token mappings, states, 48dp/a11y/`testID`, and RTL mirroring.
- **[`./references/screens.md`](./references/screens.md)** — Visual, token, state, `testID`, and EN/AR RTL blueprints for all 11 Route E-Commerce screens (Splash, Sign In, Sign Up, Home, Categories Men's & Women's, Product List, Product Details, Cart, Wishlist, Account).

**Workflow Stage Usage:** Stage 1 (`business-analyst`: `screens.md` + `components.md`) · Stage 3 (`mobile-architect`: all 3) · Stage 4 (`react-native-developer`: all 3) · Stage 5 (`mobile-qa-engineer`: `tokens.md` + `components.md` + `screens.md`) · Stage 7 (`documentation-agent`: sync `docs/04-theme-and-ui-components.md`).
