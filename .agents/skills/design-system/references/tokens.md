# Route E-Commerce — Design Token Reference (`Ecommerce_Wishlist`)

> **Single source of truth** for visual tokens across `lib/core/theme/`, `lib/core/components/`, and `lib/features/*/screens/`.
> Grounded in the 11-screen Route E-Commerce UI specification and existing `lib/core/theme/AppColors.ts` (`#004182`, `#06004F`, `#FFFFFF`) + `AGENT.md` §§1, 5, 12, 18, 20.
>
> **Zero-Literal Rule:** Feature screens and shared components MUST import tokens from `lib/core/theme/`. Raw hex strings (`"#004182"`, `"red"`), hardcoded `fontSize` numbers, magic spacing numbers, and directional `Left`/`Right` layout styles are PR blockers.

---

## 1. Three-Layer Token Architecture

Tokens flow strictly downward from raw primitives to semantic roles to component bindings:

```
Layer 1: Primitives (private to lib/core/theme/)
  PrimitivePalette.blue700 = '#004182'
           │
           ▼
Layer 2: Semantic Tokens (public — imported by screens & components)
  AppColors.primary = PrimitivePalette.blue700
  AppTypography.titleLarge / AppSpacing.md / AppRadii.lg / AppShadows.card / AppIconSizes.md / AppMotion.fast
           │
           ▼
Layer 3: Component Tokens (public — consumed by shared primitives & commerce composites)
  AppComponentTokens.productCard.borderColor = AppColors.borderMuted
  AppComponentTokens.bottomTabBar.backgroundColor = AppColors.primary
```

### Canonical Exported Token Namespaces

All agents, specs, and code MUST use these exact exported symbol names from `lib/core/theme/`:

| Namespace | File | Purpose |
| --- | --- | --- |
| `AppColors` | `lib/core/theme/AppColors.ts` | Brand, surface, border, ink, semantic status, scrim, and swatch colors |
| `AppTypography` | `lib/core/theme/AppTypography.ts` | Font families (EN/AR), type scale, line heights, weights, dynamic scaling caps |
| `AppSpacing` | `lib/core/theme/AppSpacing.ts` | 4pt spacing scale, layout gutters, section gaps, and `AppTouchTargets` |
| `AppRadii` | `lib/core/theme/AppRadii.ts` | Corner radii (`xs` → `pill`) and `AppBorderWidths` |
| `AppShadows` | `lib/core/theme/AppShadows.ts` | iOS shadow + Android elevation presets and `AppOpacity` |
| `AppIconSizes` | `lib/core/theme/AppIconSizes.ts` | `Ionicons` size ramp (`xs` → `emptyState`) |
| `AppMotion` | `lib/core/theme/AppMotion.ts` | UI-thread animation durations, shimmer cycle, easing, reduced-motion guidance |
| `AppTheme` & `AppComponentTokens` | `lib/core/theme/AppTheme.tsx` | Prebuilt `StyleSheet` text/screen presets and Layer 3 component token bindings |

---

## 2. Layer 1 — Primitive Palette (Internal Only)

Primitives live unexported (or `@internal`) inside `lib/core/theme/AppColors.ts`. Never reference `PrimitivePalette` inside `lib/features/`.

| Primitive Key | Value | Origin |
| --- | --- | --- |
| `blue900` | `#002B57` | Deep brand accent |
| `blue800` | `#003366` | Pressed state of `#004182` |
| `blue700` | `#004182` | Route primary brand blue (`AppColors.main`) |
| `blue600` | `#195B9E` | Soft interactive brand tint |
| `blue300` | `#7DA2C7` | Splash screen ambient radial glow mid-stop |
| `navy900` | `#06004F` | Deep navy primary ink (`AppColors.text`) |
| `white` | `#FFFFFF` | Pure white canvas & inverse ink (`AppColors.white`) |
| `slate50` | `#EDF1F5` | Categories left sidebar surface tint |
| `slate100` | `#F5F7FA` | Subtle card/image placeholder backing |
| `slate200` | `#E6ECF2` | Cool shimmer skeleton base |
| `slate150` | `#F5F8FB` | Cool shimmer skeleton highlight |
| `gray200` | `#E5E7EB` | Disabled surface fill |
| `gray500` | `#6B7280` | Disabled ink |
| `gray600` | `#666666` | Neutral input placeholder ink |
| `amber400` | `#FDD835` | Rating star fill |
| `green700` | `#15803D` | WCAG AA success green |
| `green100` | `#DCFCE7` | Success tint surface |
| `red700` | `#D32F2F` | WCAG AA error/destructive red (light surfaces) |
| `red200` | `#FFD6D6` | WCAG AA error ink on `#004182` auth screens |
| `red300` | `#FFB4AB` | Error border on `#004182` auth screens |
| `red100` | `#FEE2E2` | Error tint surface |
| `amber800` | `#B45309` | WCAG AA warning amber |
| `amber100` | `#FEF3C7` | Warning tint surface |
| `sky700` | `#0369A1` | WCAG AA info blue |
| `sky100` | `#E0F2FE` | Info tint surface |
| `swatchBlack` | `#2F2929` | Mockup color swatch — charcoal/black |
| `swatchRed` | `#BC3018` | Mockup color swatch — crimson red |
| `swatchBlue` | `#0973DD` | Mockup color swatch — royal blue |
| `swatchGreen` | `#02B935` | Mockup color swatch — emerald green |
| `swatchCoral` | `#FF645A` | Mockup color swatch — coral pink |
| `swatchOrange` | `#F97316` | Mockup color swatch — orange (cart/wishlist meta) |

---

## 3. Layer 2 — Color Tokens (`AppColors`)

### 3.1 Semantic Color Table

| Group | Token (`AppColors.*`) | Value | Usage |
| --- | --- | --- | --- |
| **Brand** | `primary` | `#004182` | Auth screen backdrop, BottomTabBar, primary CTAs, active indicators, search border, quantity stepper, `+` add-to-cart FAB, wishlist heart ink |
| | `primaryPressed` | `#003366` | Pressed state on `#004182` buttons, FABs, and steppers |
| | `primarySoft` | `#195B9E` | Secondary interactive highlight / active link press |
| | `primaryTint` | `rgba(0, 65, 130, 0.10)` | Pressed ripple/highlight on white surfaces and icon buttons |
| | `splashGlowInner` | `rgba(255, 255, 255, 0.45)` | Splash Screen top/bottom radial glow inner stop |
| | `splashGlowOuter` | `rgba(125, 162, 199, 0.00)` | Splash Screen radial glow fade-out stop |
| **Surfaces** | `surface` | `#FFFFFF` | Main commerce background, auth inputs & inverse CTA, product/cart/wishlist cards, active category rail row, active tab circle |
| | `surfaceTint` | `#EDF1F5` | Categories split-pane left rail (`CategorySidebarRail`) |
| | `surfaceSubtle` | `#F5F7FA` | Product/category image placeholder fill, subtle grouped fills |
| | `surfaceDisabled` | `#E5E7EB` | Disabled button and read-only field fill |
| | `shimmerBase` | `#E6ECF2` | Skeleton placeholder base tone |
| | `shimmerHighlight` | `#F5F8FB` | Skeleton animated highlight sweep |
| **Scrims** | `scrimDark` | `rgba(6, 0, 79, 0.45)` | Bottom sheet backdrop, hero category banner text legibility overlay |
| | `scrimLight` | `rgba(255, 255, 255, 0.80)` | Subtle translucent white overlay |
| **Borders** | `borderStrong` | `#004182` | Search input pill outline, focused text input outline |
| | `borderMuted` | `rgba(0, 65, 130, 0.30)` | Product cards, cart/wishlist cards, product image carousel frame, sold badge, account fields, category rail edge |
| | `borderSubtle` | `rgba(0, 65, 130, 0.15)` | Section hairlines, sticky bottom bar top divider |
| | `borderError` | `#D32F2F` | Invalid input border on light (`#FFFFFF`) screens |
| | `borderErrorOnPrimary` | `#FFB4AB` | Invalid input border on `#004182` Auth screens |
| **Text Inks** | `textPrimary` | `#06004F` | Headings, product titles, current prices, category labels, active account values, rating numerals |
| | `textSecondary` | `rgba(6, 0, 79, 0.60)` | Product descriptions, cart/wishlist metadata (`Orange \| Size 40`), `"Total price"` caption, account email subtitle (blends to `#6A6695` on `#FFFFFF`) |
| | `textPlaceholder` | `#666666` | Auth & Account `TextInput` placeholder text |
| | `textDisabled` | `#6B7280` | Disabled button/field text |
| | `textInverse` | `#FFFFFF` | Text & icons on `#004182` (Auth headings/labels, CTA button labels, stepper count, inactive bottom tabs) |
| | `textInverseMuted` | `rgba(255, 255, 255, 0.85)` | Auth subtitle copy (`"Please sign in with your mail"`) |
| | `priceStrikethrough` | `rgba(0, 65, 130, 0.72)` | Crossed-out original price (blends to `#4776A5` on `#FFFFFF`; raised from mockup ~60% to 72% for WCAG AA 4.5:1 compliance on 12sp text) |
| **Semantic** | `ratingStar` | `#FDD835` | Review star icon fill (decorative — always accompanied by numeric rating in `textPrimary`) |
| | `success` | `#15803D` | Success toasts, order confirmed badges |
| | `successSurface` | `#DCFCE7` | Success banner/chip background |
| | `error` | `#D32F2F` | Error toasts, `DefaultErrorView` icon, light-surface field validation text, destructive actions |
| | `errorSurface` | `#FEE2E2` | Error banner/chip background |
| | `errorOnPrimary` | `#FFD6D6` | Field validation error text on `#004182` Auth screens (replaces raw `"red"` anti-pattern) |
| | `warning` | `#B45309` | Warning toasts, low-stock badges |
| | `warningSurface` | `#FEF3C7` | Warning banner/chip background |
| | `info` | `#0369A1` | Informational notices, active helper highlights |
| | `infoSurface` | `#E0F2FE` | Informational chip background |
| **Swatches** | `swatchBlack` | `#2F2929` | Product color swatch — Black/Charcoal |
| | `swatchRed` | `#BC3018` | Product color swatch — Red |
| | `swatchBlue` | `#0973DD` | Product color swatch — Blue |
| | `swatchGreen` | `#02B935` | Product color swatch — Green |
| | `swatchCoral` | `#FF645A` | Product color swatch — Coral/Pink |
| | `swatchOrange` | `#F97316` | Product color swatch — Orange |

### 3.2 Starter Legacy Aliases (Deprecation Bridge)

Existing files in `lib/core/theme/AppColors.ts` export `main`, `text`, `border`, `description`, and `white`. Keep them temporarily as `@deprecated` aliases inside `AppColors` until starter files are refactored, then remove:

| Legacy Key (`@deprecated`) | Canonical Replacement |
| --- | --- |
| `AppColors.main` | `AppColors.primary` (`#004182`) |
| `AppColors.text` | `AppColors.textPrimary` (`#06004F`) |
| `AppColors.border` | `AppColors.borderStrong` (`#004182`) |
| `AppColors.description` | `AppColors.textSecondary` (`rgba(6, 0, 79, 0.60)`) |
| `AppColors.white` | `AppColors.surface` (for backgrounds) or `AppColors.textInverse` (for ink) |

### 3.3 WCAG 2.1 AA Contrast Matrix (Mathematically Verified)

Minimum thresholds (`AGENT.md` §20): **4.5:1** for normal text (< 18pt / < 14pt bold), **3.0:1** for large text & UI icons/controls.

| Foreground | Background | Blended Hex | Ratio | WCAG AA Verdict |
| --- | --- | --- | --- | --- |
| `textPrimary` (`#06004F`) | `surface` (`#FFFFFF`) | `#06004F` / `#FFFFFF` | **18.74:1** | PASS (AAA) |
| `textPrimary` (`#06004F`) | `surfaceTint` (`#EDF1F5`) | `#06004F` / `#EDF1F5` | **16.51:1** | PASS (AAA) |
| `primary` (`#004182`) | `surface` (`#FFFFFF`) | `#004182` / `#FFFFFF` | **10.10:1** | PASS (AAA) |
| `textInverse` (`#FFFFFF`) | `primary` (`#004182`) | `#FFFFFF` / `#004182` | **10.10:1** | PASS (AAA) |
| `textInverse` (`#FFFFFF`) | `primaryPressed` (`#003366`) | `#FFFFFF` / `#003366` | **12.61:1** | PASS (AAA) |
| `primary` (`#004182`) | `surfaceTint` (`#EDF1F5`) | `#004182` / `#EDF1F5` | **8.90:1** | PASS (AAA) |
| `textInverseMuted` (`#FFF@85%`) | `primary` (`#004182`) | `#D9E2EC` / `#004182` | **7.72:1** | PASS (AAA) |
| `errorOnPrimary` (`#FFD6D6`) | `primary` (`#004182`) | `#FFD6D6` / `#004182` | **7.62:1** | PASS (AAA) |
| `info` (`#0369A1`) | `surface` (`#FFFFFF`) | `#0369A1` / `#FFFFFF` | **5.93:1** | PASS (AA) |
| `textPlaceholder` (`#666666`) | `surface` (`#FFFFFF`) | `#666666` / `#FFFFFF` | **5.74:1** | PASS (AA) |
| `textSecondary` (`#06004F@60%`) | `surface` (`#FFFFFF`) | `#6A6695` / `#FFFFFF` | **5.32:1** | PASS (AA) |
| `success` (`#15803D`) | `surface` (`#FFFFFF`) | `#15803D` / `#FFFFFF` | **5.02:1** | PASS (AA) |
| `warning` (`#B45309`) | `surface` (`#FFFFFF`) | `#B45309` / `#FFFFFF` | **5.02:1** | PASS (AA) |
| `error` (`#D32F2F`) | `surface` (`#FFFFFF`) | `#D32F2F` / `#FFFFFF` | **4.98:1** | PASS (AA) |
| `textInverse` (`#FFFFFF`) | `error` (`#D32F2F`) (Toast) | `#FFFFFF` / `#D32F2F` | **4.98:1** | PASS (AA) |
| `priceStrikethrough` (`#004182@72%`) | `surface` (`#FFFFFF`) | `#4776A5` / `#FFFFFF` | **4.77:1** | PASS (AA) |
| `ratingStar` (`#FDD835`) | `surface` (`#FFFFFF`) | `#FDD835` / `#FFFFFF` | **1.40:1** | **Decorative only** — MUST pair with numeric rating in `textPrimary` |
| ~~Raw `"red"` (`#FF0000`)~~ | `primary` (`#004182`) | `#FF0000` / `#004182` | **2.53:1** | **FAIL — FORBIDDEN** (replaces starter `TextFromFieldComponenet.tsx` line 64) |

> **Swatch Checkmark Contrast Rule:** When rendering the active checkmark inside `ColorSwatchSelector`, use `AppColors.textInverse` (`#FFFFFF`) on dark/medium swatches (`swatchBlack` 14.29:1, `swatchRed` 5.88:1, `swatchBlue` 4.66:1) and `AppColors.textPrimary` (`#06004F`) on light/bright swatches (`swatchCoral` 6.44:1, yellow/white/pastel dynamic swatches) or compute luminance dynamically.

---

## 4. Layer 2 — Typography Tokens (`AppTypography`)

### 4.1 Font Family Strategy (EN LTR & AR RTL)

| Locale | Primary Font Family | Platform Fallback (before font bundling) | Notes |
| --- | --- | --- | --- |
| **English (`en`, LTR)** | `Poppins` (`Light`, `Regular`, `Medium`, `SemiBold`, `Bold`) | iOS: `System` (San Francisco) / Android: `Roboto` | Clean geometric humanist sans matching the Route mockup |
| **Arabic (`ar`, RTL)** | `Cairo` (or `Almarai`) (`Regular`, `Medium`, `SemiBold`, `Bold`) | iOS: `System` (SF Arabic) / Android: `sans-serif` | Add `+2dp` to `+4dp` lineHeight headroom in AR to avoid diacritic clipping |

> **Native Font Sync (`AGENT.md` §25):** When bundling `.ttf`/`.otf` fonts under `assets/fonts/`, register them in `ios/Ecommerce_Wishlist/Info.plist` (`UIAppFonts`) and Android `assets/fonts/` via `npx react-native-asset` and commit both binaries and native config. Never set `fontWeight` together with custom Android font family names unless using weight-mapped font files.

### 4.2 Type Scale (`AppTypography`)

| Token (`AppTypography.*`) | Size (sp) | Line Height | Weight | Letter Spacing | Primary Usage |
| --- | --- | --- | --- | --- | --- |
| `display` | `32` | `40` | `700` (Bold) | `-0.5` | Hero promo discount headline (`"UP TO 25% OFF"`) |
| `titleLarge` | `24` | `32` | `700` (Bold) | `-0.2` | Auth welcome title (`"Welcome Back To Route"`), matches `AppTheme.titleLarge` |
| `titleMedium` | `20` | `28` | `600` (SemiBold) | `0` | Stack header titles (`"Product Details"`, `"Cart"`), auth primary CTA label |
| `titleSmall` | `18` | `24` | `600` (SemiBold) | `0` | Home section headings (`"Categories"`, `"Home Appliance"`), Product Details title & section headings (`"Description"`, `"Size"`, `"Color"`), Account greeting (`"Welcome, Mohamed"`), Cart/Wishlist card titles |
| `bodyLarge` | `16` | `24` | `500` (Medium) | `0` | Auth subtitles & field labels, auth footer links, `"Total price"` label, matches `AppTheme.bodyLarge` |
| `bodyMedium` | `14` | `20` | `400` (Regular) | `0` | Product card titles, search input text, category rail labels, descriptions, sold badge, rating detail, cart/wishlist color & size meta, account field values |
| `bodySmall` | `12` | `16` | `400` (Regular) | `0.1` | Product card `"Review (4.8)"`, subcategory tile labels, `"view all"`, inline validation error messages (Note: starter `AppTheme.bodySmall` used `300`; use `400` for legibility on Android MDPI/HDPI) |
| `caption` | `11` | `14` | `500` (Medium) | `0.2` | Cart badge count, micro tags, helper captions |
| `priceCurrent` | `16` | `22` | `600` (SemiBold) | `0` | Primary price on Product Details, Cart, Wishlist (`EGP 3,500`) — includes `fontVariant: ['tabular-nums']` |
| `priceCard` | `14` | `20` | `600` (SemiBold) | `0` | Compact current price on 2-col `ProductCard` (`EGP 1,200`) — `tabular-nums` |
| `priceStrikethrough` | `12` | `16` | `400` (Regular) | `0` | Original pre-discount price (`2,000 EGP`) with `textDecorationLine: 'line-through'` + `tabular-nums` |
| `buttonLabel` | `18` | `24` | `600` (SemiBold) | `0.2` | Full-width CTA buttons (`"Login"`, `"Sign up"`, `"Add to cart"`, `"Check Out"`) |
| `buttonLabelCompact` | `14` | `20` | `500` (Medium) | `0.1` | Compact pill CTAs (`"Add to Cart"` on Wishlist, `"Shop Now"` on banners) |

### 4.3 Dynamic Font Scaling Rules (`AGENT.md` §20)

- **Default:** Keep `allowFontScaling={true}` everywhere. Never disable dynamic type globally.
- **Selective Cap (`AppFontScaling`):**
  - `unconstrained` (omit `maxFontSizeMultiplier`): screen headings, descriptions, form labels/inputs, error messages, empty states.
  - `cappedNav: 1.35`: BottomTabBar labels (if ever shown), cart badge pill, size selector circles (`38`–`42`), `QuantityStepper` count.
  - `cappedCard: 1.5`: 2-col `ProductCard` price/rating rows, compact `"Add to Cart"` / `"Shop Now"` buttons, `RouteSearchHeader` input.

---

## 5. Layer 2 — Spacing (`AppSpacing`) & Touch Targets (`AppTouchTargets`)

Strict **4pt grid** for visual rhythm and layout consistency:

| Token (`AppSpacing.*`) | Value (dp) | Semantic Role / Example |
| --- | --- | --- |
| `none` | `0` | Flush edges |
| `xxs` | `4` | Tight icon-to-label gap (star ↔ rating, color dot ↔ text) |
| `xs` | `8` | Compact card inner padding (`ProductCard`), search icon ↔ input gap, title ↔ subtitle gap |
| `sm` | `12` | Search bar vertical padding, grid subcategory gap, cart/wishlist card inner padding |
| `md` | `16` | **Canonical screen horizontal gutter**, card-to-card gap, form field spacing |
| `lg` | `20` | Compact section gap, Product Details block separation |
| `xl` | `24` | Major section separation on Home, Account greeting bottom margin, auth CTA spacing |
| `xxl` | `32` | Auth logo-to-heading gap, modal header breathing room |
| `xxxl` | `40` | Auth bottom spacer, Empty/Error view vertical padding |

### Layout Aliases (Exported inside `AppSpacing`)

| Alias | Value (dp) | Usage |
| --- | --- | --- |
| `screenGutter` | `16` | Standard start/end margin on every screen |
| `sectionGap` | `24` | Vertical gap between major Home & Product Details sections |
| `cardPadding` | `12` | Horizontal cards (`CartItemCard`, `WishlistItemCard`) |
| `cardPaddingCompact` | `8` | 2-column `ProductCard` content container |
| `gridGap` | `16` | Gap between 2-column `ProductCard` tiles |
| `subcategoryGridGap` | `12` | Gap between 3-column `SubcategoryGridTile` cells |

### Touch Targets (`AppTouchTargets`) — `AGENT.md` §20

- Every interactive element MUST provide at least **`48 × 48 dp`** hit area.
- Visual controls smaller than `48dp` (e.g., `30dp` floating wishlist heart button, `30dp` circular `+` add-to-cart FAB, `24dp` trash/pencil/eye icons, `35dp` size/color circles) MUST keep visual proportions crisp while adding `hitSlop` or wrapping in a `48 × 48 dp` `Pressable`:
  - `AppTouchTargets.minSize = 48`
  - `AppTouchTargets.hitSlopCompact = { top: 9, bottom: 9, left: 9, right: 9 }` (expands `30dp` visual circle → `48dp`)
  - `AppTouchTargets.hitSlopStandard = { top: 8, bottom: 8, left: 8, right: 8 }` (expands `32dp` visual button → `48dp`)
  - `AppTouchTargets.hitSlopIcon24 = { top: 12, bottom: 12, left: 12, right: 12 }` (expands `24dp` icon → `48dp`)

---

## 6. Layer 2 — Border Radii (`AppRadii`) & Border Widths (`AppBorderWidths`)

| Token (`AppRadii.*`) | Value (dp) | Usage |
| --- | --- | --- |
| `none` | `0` | Sharp full-bleed sections |
| `xs` | `4` | Micro badges, shimmer text bars |
| `sm` | `8` | Subcategory square thumbnails (`SubcategoryGridTile`), compact `"Shop Now"` CTA, toast snackbars |
| `md` | `12` | Category hero banner, inline banners, category rail top-start corner |
| `lg` | `16` | Auth inputs & buttons, Account inputs, `ProductCard`, `CartItemCard`, `WishlistItemCard`, Hero Promo Banner, Product Details image carousel (canonicalizes mockup's `15–16dp` onto the 4pt grid) |
| `xl` | `24` | `BottomTabBar` top corners (`borderTopStartRadius` / `borderTopEndRadius`), `BottomSheetHost` sheet top corners |
| `pill` | `999` | Search bar container, `QuantityStepper`, sold badge, `"Add to cart"` / `"Check Out"` / `"Add to Cart"` pill CTAs, circular avatars (`CategoryCircleItem`), floating wishlist heart button, circular `+` FAB, size/color circles, active bottom tab white circle |

| Token (`AppBorderWidths.*`) | Value (dp) | Usage |
| --- | --- | --- |
| `hairline` | `StyleSheet.hairlineWidth` | Sticky footer top divider, subtle list separators |
| `thin` | `1` | Search bar pill, Account inputs, `CartItemCard`, `WishlistItemCard`, sold badge, Product Details image frame, Category rail border |
| `medium` | `1.5` | `ProductCard` outer border, focused input ring, error input border |
| `indicator` | `6` | Active category vertical bar along start edge of `CategorySidebarRail` |

---

## 7. Layer 2 — Shadows (`AppShadows`), Opacity (`AppOpacity`), Icons (`AppIconSizes`), Motion (`AppMotion`)

### 7.1 Elevation & Shadows (`AppShadows`)

Route's design aesthetic is crisp and predominantly flat with subtle blue-tinted borders (`AppColors.borderMuted`). Reserve shadows strictly for floating overlays and sticky surfaces:

| Preset (`AppShadows.*`) | iOS Shadow | Android `elevation` | Usage |
| --- | --- | --- | --- |
| `none` | `shadowOpacity: 0` | `0` | Default bordered cards (`ProductCard`, `CartItemCard`, `WishlistItemCard`) |
| `card` | `#06004F`, `offset(0, 2)`, `opacity: 0.08`, `radius: 6` | `2` | Optional elevated promo cards or modals |
| `floatingBadge` | `#06004F`, `offset(0, 3)`, `opacity: 0.14`, `radius: 8` | `4` | Circular white floating wishlist heart button on ProductCard, WishlistItemCard, ProductDetails |
| `stickyBar` | `#06004F`, `offset(0, -4)`, `opacity: 0.10`, `radius: 12` | `8` | `StickyCheckoutBar` (Product Details & Cart) and `BottomTabBar` |

### 7.2 Opacity (`AppOpacity`)

| Token (`AppOpacity.*`) | Value | Usage |
| --- | --- | --- |
| `disabled` | `0.45` | Disabled `AppButton` or unavailable swatch/size |
| `pressed` | `0.85` | Pressable opacity feedback where tint change isn't used |
| `muted` | `0.60` | Secondary decorative elements |
| `scrim` | `0.45` | Modal/banner dark overlay |
| `full` | `1` | Active / default state |

### 7.3 Icon Sizes (`AppIconSizes`) — `Ionicons`

| Token (`AppIconSizes.*`) | Size (dp) | Usage (`react-native-vector-icons/Ionicons`) |
| --- | --- | --- |
| `xs` | `14` | Rating star (`star`), active swatch checkmark (`checkmark`) |
| `sm` | `18` | Wishlist heart inside `30dp` badge (`heart`/`heart-outline`), `+` FAB icon (`add`), stepper `remove-circle-outline`/`add-circle-outline`, account pencil (`create-outline`) |
| `md` | `22` | BottomTabBar icons (`home-outline`, `grid-outline`, `heart-outline`, `person-outline`), Cart delete (`trash-outline`), Stack top bar back/search/cart icons |
| `lg` | `24` | Search bar `search-outline`, password `eye-outline`/`eye-off-outline`, CTA leading/trailing icons (`cart-outline`, `arrow-forward`) |
| `xl` | `28` | `RouteSearchHeader` trailing cart button (`cart-outline`) |
| `emptyState` | `64` | `EmptyStateView` / `DefaultErrorView` hero icon |

### 7.4 Motion & Shimmer Timings (`AppMotion`)

All animations MUST execute on the native UI thread via `react-native-reanimated` or `Animated` with `useNativeDriver: true` (`AGENT.md` §18).

| Token (`AppMotion.*`) | Value | Usage |
| --- | --- | --- |
| `instant` | `100` ms | Press scale-down (`0.97`), active tab highlight |
| `fast` | `150` ms | Wishlist heart pop, size/swatch selection, stepper press |
| `normal` | `250` ms | Description Read More expand, toast fade/slide, category pane crossfade |
| `slow` | `350` ms | `BottomSheetHost` snap, carousel deceleration |
| `shimmerCycle` | `1200` ms | Skeleton pulse/shimmer sweep loop (`ProductGridShimmer`, `CategoryListShimmer`, `RowShimmer`, `BannerShimmer`) |
| `pressScale` | `0.97` | Subtle tactile scale for cards and pill buttons |

> **Reduced Motion:** Check `AccessibilityInfo.isReduceMotionEnabled()` (or Reanimated `useReducedMotion()`). When enabled, replace sliding shimmer sweeps with a static `AppColors.shimmerBase` block and disable spring overshoot.

---

## 8. RTL Logical Property Rules (`AGENT.md` §§5 & 20)

Every layout token MUST be applied with React Native logical properties so EN (LTR) and AR (RTL) mirror automatically without conditional branching:

| Forbidden (Physical) | Required (Logical) | Notes |
| --- | --- | --- |
| `marginLeft` / `marginRight` | `marginStart` / `marginEnd` | Symmetric `marginHorizontal` is allowed |
| `paddingLeft` / `paddingRight` | `paddingStart` / `paddingEnd` | Symmetric `paddingHorizontal` is allowed |
| `left` / `right` (absolute) | `start` / `end` | E.g. floating wishlist badge uses `end: AppSpacing.xs` |
| `borderLeftWidth` / `borderRightWidth` | `borderStartWidth` / `borderEndWidth` | Category sidebar edge & active indicator |
| `borderTopLeftRadius` / `borderTopRightRadius` | `borderTopStartRadius` / `borderTopEndRadius` | Asymmetric corners (e.g. Category rail top-start) |
| `borderBottomLeftRadius` / `borderBottomRightRadius` | `borderBottomStartRadius` / `borderBottomEndRadius` | Horizontal card thumbnails on start edge |

### Directional Icon Mirroring

- **Mirror in RTL** (`transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }]`): `arrow-back`, `arrow-forward`, `chevron-forward`, `chevron-back`, `log-out-outline`.
- **Never Mirror**: `search-outline`, `cart-outline`, `heart`, `heart-outline`, `star`, `add`, `remove`, `trash-outline`, `create-outline`, `eye-outline`, `checkmark`, brand `Route` wordmark.
- **Formatting**: Format all prices (`EGP 1,200` / `١٬٢٠٠ ج.م.`), counts, and ratings exclusively via `AppFormatters` (`AGENT.md` §6).

---

## 9. Layer 3 — Component Token Map (`AppComponentTokens`)

Quick reference of how Layer 2 semantic tokens bind to Route's concrete UI surfaces (consumed by `references/components.md`):

| Component | Token Binding |
| --- | --- |
| **Auth Screen Canvas** | `bg: AppColors.primary`, `statusBar: 'light-content'` |
| **Auth Input (`AppTextField` inverse)** | `bg: AppColors.surface`, `radius: AppRadii.lg`, `minHeight: 56`, `text: AppColors.textPrimary`, `placeholder: AppColors.textPlaceholder`, `label: AppColors.textInverse`, `errorText: AppColors.errorOnPrimary`, `errorBorder: AppColors.borderErrorOnPrimary` |
| **Account Input (`AppTextField` outlined)** | `bg: AppColors.surface`, `radius: AppRadii.lg`, `minHeight: 54`, `borderWidth: AppBorderWidths.thin`, `borderColor: AppColors.borderMuted`, `focusBorder: AppColors.borderStrong`, `label: AppColors.textPrimary`, `errorText: AppColors.error` |
| **Primary CTA (`AppButton` primary)** | `bg: AppColors.primary`, `pressedBg: AppColors.primaryPressed`, `text: AppColors.textInverse`, `radius: AppRadii.pill`, `minHeight: AppTouchTargets.minSize` (52dp preferred) |
| **Inverse Auth CTA (`AppButton` inverse)** | `bg: AppColors.surface`, `pressedBg: AppColors.surfaceTint`, `text: AppColors.primary`, `radius: AppRadii.lg`, `minHeight: 56` |
| **`RouteSearchHeader`** | `bg: AppColors.surface`, `inputRadius: AppRadii.pill`, `inputBorder: AppColors.borderStrong`, `inputBorderWidth: AppBorderWidths.thin`, `iconColor: AppColors.primary`, `textColor: AppColors.textPrimary`, `placeholderColor: AppColors.textSecondary` |
| **`BottomTabBar`** | `bg: AppColors.primary`, `topRadius: AppRadii.xl` (`24`), `height: 60 + bottomInset`, `activeCircleBg: AppColors.surface`, `activeCircleSize: 38`, `activeIcon: AppColors.primary`, `inactiveIcon: AppColors.textInverse` |
| **`CategorySidebarRail`** | `railBg: AppColors.surfaceTint`, `activeRowBg: AppColors.surface`, `indicatorColor: AppColors.primary`, `indicatorWidth: AppBorderWidths.indicator` (`6`), `borderColor: AppColors.borderMuted`, `labelColor: AppColors.textPrimary` |
| **`ProductCard`** | `bg: AppColors.surface`, `radius: AppRadii.lg`, `borderWidth: AppBorderWidths.medium`, `borderColor: AppColors.borderMuted`, `heartBg: AppColors.surface`, `heartShadow: AppShadows.floatingBadge`, `heartIcon: AppColors.primary`, `starColor: AppColors.ratingStar`, `addFabBg: AppColors.primary`, `addFabIcon: AppColors.textInverse` |
| **`QuantityStepper`** | `bg: AppColors.primary`, `radius: AppRadii.pill`, `height: 40`, `ink: AppColors.textInverse`, `minTouchHeight: AppTouchTargets.minSize` (via `hitSlop`) |
| **`SizeSelector` Chip** | `size: 36` (`hitSlop` to `48`), `radius: AppRadii.pill`, `selectedBg: AppColors.primary`, `selectedInk: AppColors.textInverse`, `unselectedInk: AppColors.textPrimary` |
| **`ColorSwatchSelector` Dot** | `size: 35` (`hitSlop` to `48`), `radius: AppRadii.pill`, `borderColor: AppColors.borderSubtle`, `checkmarkSize: AppIconSizes.xs` |
| **`StickyCheckoutBar`** | `bg: AppColors.surface`, `borderTopColor: AppColors.borderSubtle`, `shadow: AppShadows.stickyBar`, `totalLabelColor: AppColors.textSecondary`, `totalValueColor: AppColors.textPrimary`, `ctaBg: AppColors.primary` |

---

## 10. Copy-Pasteable TypeScript Implementation (`lib/core/theme/`)

Ready-to-drop strict TypeScript modules matching `AGENT.md` §9.9 (`strict: true`, single quotes, trailing commas, zero `any`):

### `lib/core/theme/AppColors.ts`

```ts
const PrimitivePalette = {
  blue900: '#002B57',
  blue800: '#003366',
  blue700: '#004182',
  blue600: '#195B9E',
  blue300: '#7DA2C7',
  navy900: '#06004F',
  white: '#FFFFFF',
  slate50: '#EDF1F5',
  slate100: '#F5F7FA',
  slate150: '#F5F8FB',
  slate200: '#E6ECF2',
  gray200: '#E5E7EB',
  gray500: '#6B7280',
  gray600: '#666666',
  amber400: '#FDD835',
  green700: '#15803D',
  green100: '#DCFCE7',
  red700: '#D32F2F',
  red300: '#FFB4AB',
  red200: '#FFD6D6',
  red100: '#FEE2E2',
  amber800: '#B45309',
  amber100: '#FEF3C7',
  sky700: '#0369A1',
  sky100: '#E0F2FE',
  swatchBlack: '#2F2929',
  swatchRed: '#BC3018',
  swatchBlue: '#0973DD',
  swatchGreen: '#02B935',
  swatchCoral: '#FF645A',
  swatchOrange: '#F97316',
} as const;

export const AppColors = {
  // Brand
  primary: PrimitivePalette.blue700,
  primaryPressed: PrimitivePalette.blue800,
  primarySoft: PrimitivePalette.blue600,
  primaryTint: 'rgba(0, 65, 130, 0.10)',
  splashGlowInner: 'rgba(255, 255, 255, 0.45)',
  splashGlowOuter: 'rgba(125, 162, 199, 0.00)',

  // Surfaces & Shimmer
  surface: PrimitivePalette.white,
  surfaceTint: PrimitivePalette.slate50,
  surfaceSubtle: PrimitivePalette.slate100,
  surfaceDisabled: PrimitivePalette.gray200,
  shimmerBase: PrimitivePalette.slate200,
  shimmerHighlight: PrimitivePalette.slate150,

  // Scrims
  scrimDark: 'rgba(6, 0, 79, 0.45)',
  scrimLight: 'rgba(255, 255, 255, 0.80)',

  // Borders
  borderStrong: PrimitivePalette.blue700,
  borderMuted: 'rgba(0, 65, 130, 0.30)',
  borderSubtle: 'rgba(0, 65, 130, 0.15)',
  borderError: PrimitivePalette.red700,
  borderErrorOnPrimary: PrimitivePalette.red300,

  // Text Inks
  textPrimary: PrimitivePalette.navy900,
  textSecondary: 'rgba(6, 0, 79, 0.60)',
  textPlaceholder: PrimitivePalette.gray600,
  textDisabled: PrimitivePalette.gray500,
  textInverse: PrimitivePalette.white,
  textInverseMuted: 'rgba(255, 255, 255, 0.85)',
  priceStrikethrough: 'rgba(0, 65, 130, 0.72)',

  // Semantic States
  ratingStar: PrimitivePalette.amber400,
  success: PrimitivePalette.green700,
  successSurface: PrimitivePalette.green100,
  error: PrimitivePalette.red700,
  errorSurface: PrimitivePalette.red100,
  errorOnPrimary: PrimitivePalette.red200,
  warning: PrimitivePalette.amber800,
  warningSurface: PrimitivePalette.amber100,
  info: PrimitivePalette.sky700,
  infoSurface: PrimitivePalette.sky100,

  // Product Swatches
  swatchBlack: PrimitivePalette.swatchBlack,
  swatchRed: PrimitivePalette.swatchRed,
  swatchBlue: PrimitivePalette.swatchBlue,
  swatchGreen: PrimitivePalette.swatchGreen,
  swatchCoral: PrimitivePalette.swatchCoral,
  swatchOrange: PrimitivePalette.swatchOrange,

  // Legacy starter aliases — migrate callers to semantic tokens above
  /** @deprecated Use AppColors.primary */
  main: PrimitivePalette.blue700,
  /** @deprecated Use AppColors.textPrimary */
  text: PrimitivePalette.navy900,
  /** @deprecated Use AppColors.borderStrong */
  border: PrimitivePalette.blue700,
  /** @deprecated Use AppColors.textSecondary */
  description: PrimitivePalette.navy900,
  /** @deprecated Use AppColors.surface or AppColors.textInverse */
  white: PrimitivePalette.white,
} as const;

export type AppColorKey = keyof typeof AppColors;
```

### `lib/core/theme/AppTypography.ts`

```ts
import { I18nManager, Platform, type TextStyle } from 'react-native';

export const AppFontFamilies = {
  en: {
    regular: Platform.select({ ios: 'Poppins-Regular', android: 'Poppins-Regular', default: 'System' }),
    medium: Platform.select({ ios: 'Poppins-Medium', android: 'Poppins-Medium', default: 'System' }),
    semiBold: Platform.select({ ios: 'Poppins-SemiBold', android: 'Poppins-SemiBold', default: 'System' }),
    bold: Platform.select({ ios: 'Poppins-Bold', android: 'Poppins-Bold', default: 'System' }),
  },
  ar: {
    regular: Platform.select({ ios: 'Cairo-Regular', android: 'Cairo-Regular', default: 'System' }),
    medium: Platform.select({ ios: 'Cairo-Medium', android: 'Cairo-Medium', default: 'System' }),
    semiBold: Platform.select({ ios: 'Cairo-SemiBold', android: 'Cairo-SemiBold', default: 'System' }),
    bold: Platform.select({ ios: 'Cairo-Bold', android: 'Cairo-Bold', default: 'System' }),
  },
} as const;

export const AppFontScaling = {
  cappedNav: 1.35,
  cappedCard: 1.5,
} as const;

const arLineHeightBoost = I18nManager.isRTL ? 2 : 0;

export const AppTypography = {
  display: {
    fontSize: 32,
    lineHeight: 40 + arLineHeightBoost,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  titleLarge: {
    fontSize: 24,
    lineHeight: 32 + arLineHeightBoost,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  titleMedium: {
    fontSize: 20,
    lineHeight: 28 + arLineHeightBoost,
    fontWeight: '600',
    letterSpacing: 0,
  },
  titleSmall: {
    fontSize: 18,
    lineHeight: 24 + arLineHeightBoost,
    fontWeight: '600',
    letterSpacing: 0,
  },
  bodyLarge: {
    fontSize: 16,
    lineHeight: 24 + arLineHeightBoost,
    fontWeight: '500',
    letterSpacing: 0,
  },
  bodyMedium: {
    fontSize: 14,
    lineHeight: 20 + arLineHeightBoost,
    fontWeight: '400',
    letterSpacing: 0,
  },
  bodySmall: {
    fontSize: 12,
    lineHeight: 16 + arLineHeightBoost,
    fontWeight: '400',
    letterSpacing: 0.1,
  },
  caption: {
    fontSize: 11,
    lineHeight: 14 + arLineHeightBoost,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  priceCurrent: {
    fontSize: 16,
    lineHeight: 22 + arLineHeightBoost,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  priceCard: {
    fontSize: 14,
    lineHeight: 20 + arLineHeightBoost,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  priceStrikethrough: {
    fontSize: 12,
    lineHeight: 16 + arLineHeightBoost,
    fontWeight: '400',
    textDecorationLine: 'line-through',
    fontVariant: ['tabular-nums'],
  },
  buttonLabel: {
    fontSize: 18,
    lineHeight: 24 + arLineHeightBoost,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  buttonLabelCompact: {
    fontSize: 14,
    lineHeight: 20 + arLineHeightBoost,
    fontWeight: '500',
    letterSpacing: 0.1,
  },
} as const satisfies Record<string, TextStyle>;

export type AppTypographyKey = keyof typeof AppTypography;
```

### `lib/core/theme/AppSpacing.ts`

```ts
import type { Insets } from 'react-native';

export const AppSpacing = {
  none: 0,
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,

  // Semantic layout aliases
  screenGutter: 16,
  sectionGap: 24,
  cardPadding: 12,
  cardPaddingCompact: 8,
  gridGap: 16,
  subcategoryGridGap: 12,
} as const;

export const AppTouchTargets = {
  minSize: 48,
  hitSlopCompact: { top: 9, bottom: 9, left: 9, right: 9 } satisfies Insets,
  hitSlopStandard: { top: 8, bottom: 8, left: 8, right: 8 } satisfies Insets,
  hitSlopIcon24: { top: 12, bottom: 12, left: 12, right: 12 } satisfies Insets,
} as const;
```

### `lib/core/theme/AppRadii.ts`

```ts
import { StyleSheet } from 'react-native';

export const AppRadii = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

export const AppBorderWidths = {
  hairline: StyleSheet.hairlineWidth,
  thin: 1,
  medium: 1.5,
  indicator: 6,
} as const;
```

### `lib/core/theme/AppShadows.ts`

```ts
import { Platform, type ViewStyle } from 'react-native';
import { AppColors } from './AppColors';

export const AppShadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  card: Platform.select<ViewStyle>({
    ios: {
      shadowColor: AppColors.textPrimary,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 6,
    },
    default: { elevation: 2 },
  }),
  floatingBadge: Platform.select<ViewStyle>({
    ios: {
      shadowColor: AppColors.textPrimary,
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.14,
      shadowRadius: 8,
    },
    default: { elevation: 4 },
  }),
  stickyBar: Platform.select<ViewStyle>({
    ios: {
      shadowColor: AppColors.textPrimary,
      shadowOffset: { width: 0, height: -4 },
      shadowOpacity: 0.1,
      shadowRadius: 12,
    },
    default: { elevation: 8 },
  }),
} as const satisfies Record<string, ViewStyle>;

export const AppOpacity = {
  disabled: 0.45,
  pressed: 0.85,
  muted: 0.6,
  scrim: 0.45,
  full: 1,
} as const;
```

### `lib/core/theme/AppIconSizes.ts`

```ts
export const AppIconSizes = {
  xs: 14,
  sm: 18,
  md: 22,
  lg: 24,
  xl: 28,
  emptyState: 64,
} as const;
```

### `lib/core/theme/AppMotion.ts`

```ts
export const AppMotion = {
  instant: 100,
  fast: 150,
  normal: 250,
  slow: 350,
  shimmerCycle: 1200,
  pressScale: 0.97,
} as const;
```

### `lib/core/theme/AppTheme.tsx`

```ts
import { StyleSheet } from 'react-native';
import { AppColors } from './AppColors';
import { AppIconSizes } from './AppIconSizes';
import { AppMotion } from './AppMotion';
import { AppBorderWidths, AppRadii } from './AppRadii';
import { AppOpacity, AppShadows } from './AppShadows';
import { AppSpacing, AppTouchTargets } from './AppSpacing';
import { AppFontFamilies, AppFontScaling, AppTypography } from './AppTypography';

export {
  AppBorderWidths,
  AppColors,
  AppFontFamilies,
  AppFontScaling,
  AppIconSizes,
  AppMotion,
  AppOpacity,
  AppRadii,
  AppShadows,
  AppSpacing,
  AppTouchTargets,
  AppTypography,
};

export const AppComponentTokens = {
  bottomTabBar: {
    backgroundColor: AppColors.primary,
    borderTopRadius: AppRadii.xl,
    barHeight: 60,
    activeCircleSize: 38,
    activeCircleBg: AppColors.surface,
    activeIconColor: AppColors.primary,
    inactiveIconColor: AppColors.textInverse,
  },
  searchHeader: {
    backgroundColor: AppColors.surface,
    inputRadius: AppRadii.pill,
    inputBorderColor: AppColors.borderStrong,
    inputBorderWidth: AppBorderWidths.thin,
    iconColor: AppColors.primary,
    placeholderColor: AppColors.textSecondary,
    textColor: AppColors.textPrimary,
  },
  productCard: {
    backgroundColor: AppColors.surface,
    borderRadius: AppRadii.lg,
    borderColor: AppColors.borderMuted,
    borderWidth: AppBorderWidths.medium,
    floatingHeartSize: 30,
    addFabSize: 30,
  },
  categoryRail: {
    backgroundColor: AppColors.surfaceTint,
    activeBackgroundColor: AppColors.surface,
    indicatorColor: AppColors.primary,
    indicatorWidth: AppBorderWidths.indicator,
    borderColor: AppColors.borderMuted,
  },
  quantityStepper: {
    backgroundColor: AppColors.primary,
    borderRadius: AppRadii.pill,
    height: 40,
    contentColor: AppColors.textInverse,
  },
  stickyCheckoutBar: {
    backgroundColor: AppColors.surface,
    borderTopColor: AppColors.borderSubtle,
    borderTopWidth: AppBorderWidths.hairline,
    ctaRadius: AppRadii.pill,
  },
} as const;

export const AppTheme = StyleSheet.create({
  // Screen scaffolds
  authScreen: {
    flex: 1,
    backgroundColor: AppColors.primary,
  },
  commerceScreen: {
    flex: 1,
    backgroundColor: AppColors.surface,
  },

  // Text presets (dark-ink defaults for commerce screens; inverse for auth)
  titleLarge: {
    ...AppTypography.titleLarge,
    color: AppColors.textInverse,
  },
  titleMedium: {
    ...AppTypography.titleMedium,
    color: AppColors.textPrimary,
  },
  titleSmall: {
    ...AppTypography.titleSmall,
    color: AppColors.textPrimary,
  },
  bodyLarge: {
    ...AppTypography.bodyLarge,
    color: AppColors.textInverse,
  },
  bodyMedium: {
    ...AppTypography.bodyMedium,
    color: AppColors.textPrimary,
  },
  bodySmall: {
    ...AppTypography.bodySmall,
    color: AppColors.textInverse,
  },
});
```
