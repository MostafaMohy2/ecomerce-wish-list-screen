# 04 — Theme & UI Components

Canonical design tokens, shared UI primitives, and assets for **Ecommerce_Wishlist**. Kept synchronized with `.agents/skills/design-system/SKILL.md` and `lib/core/theme/*`.

> **Rule:** Never introduce raw hex colors, raw numeric spacing/radii, or inline `fontSize` literals in screens or components. Import canonical tokens from `lib/core/theme/AppTheme.tsx`. Feature-local composites (`ProductCard`, `WishlistItemCard`) are documented in [13-feature-commerce.md](./13-feature-commerce.md), not here.

---

## 1. Canonical Design Tokens (`lib/core/theme/`)

Re-exported from `lib/core/theme/AppTheme.tsx` alongside `AppComponentTokens` and `AppTheme` (`StyleSheet`).

### 1.1 Colors (`AppColors.ts`)

| Token | Value | Purpose |
| --- | --- | --- |
| `primary` | `#004182` | Brand blue, CTAs, active tab bar, borders |
| `primaryPressed` | `#003366` | Pressed state for primary buttons |
| `primarySoft` | `#195B9E` | Secondary brand blue accent |
| `primaryTint` | `rgba(0, 65, 130, 0.10)` | Outline button pressed tint |
| `splashGlowInner` | `rgba(255, 255, 255, 0.45)` | Splash radial glow inner |
| `splashGlowOuter` | `rgba(125, 162, 199, 0.00)` | Splash radial glow outer |
| `surface` | `#FFFFFF` | Default commerce screen/card background |
| `surfaceTint` | `#EDF1F5` | Inverse button pressed, category rail bg |
| `surfaceSubtle` | `#F5F7FA` | `AppImage` placeholder/fallback surface |
| `surfaceDisabled` | `#E5E7EB` | Disabled surface |
| `shimmerBase` | `#E6ECF2` | Shimmer skeleton base fill |
| `shimmerHighlight` | `#F5F8FB` | Shimmer highlight |
| `scrimDark` | `rgba(6, 0, 79, 0.45)` | Dark modal scrim |
| `scrimLight` | `rgba(255, 255, 255, 0.80)` | Light overlay scrim |
| `borderStrong` | `#004182` | Search pill border, outline button border |
| `borderMuted` | `rgba(0, 65, 130, 0.30)` | Card & outlined input borders |
| `borderSubtle` | `rgba(0, 65, 130, 0.15)` | Dividers, shimmer cards, sticky bars |
| `borderError` | `#D32F2F` | Outlined input error border |
| `borderErrorOnPrimary` | `#FFB4AB` | Inverse input error border on `#004182` |
| `textPrimary` | `#06004F` | Primary dark navy ink |
| `textSecondary` | `rgba(6, 0, 79, 0.60)` | Secondary ink, placeholders in search header |
| `textPlaceholder` | `#666666` | Auth text field placeholders & eye icon |
| `textDisabled` | `#6B7280` | Disabled ink & fallback image icon |
| `textInverse` | `#FFFFFF` | Text/icons on primary blue surfaces |
| `textInverseMuted` | `rgba(255, 255, 255, 0.85)` | Subtitles on primary blue surfaces |
| `priceStrikethrough` | `rgba(0, 65, 130, 0.72)` | Original discounted price |
| `ratingStar` | `#FDD835` | Rating star icon |
| `success` / `successSurface` | `#15803D` / `#DCFCE7` | Success toast / semantic surface |
| `error` / `errorSurface` | `#D32F2F` / `#FEE2E2` | Error toast / error icon on white |
| `errorOnPrimary` | `#FFD6D6` | Accessible inline error text on `#004182` |
| `warning` / `warningSurface` | `#B45309` / `#FEF3C7` | Warning toast / semantic surface |
| `info` / `infoSurface` | `#0369A1` / `#E0F2FE` | Info semantic tokens |
| `swatchBlack` / `Red` / `Blue` / `Green` / `Coral` / `Orange` | `#2F2929` / `#BC3018` / `#0973DD` / `#02B935` / `#FF645A` / `#F97316` | Product color swatches |

> **Deprecated starter aliases** (retained for backwards compatibility only — do not use in new code): `main`, `text`, `border`, `description`, `white`.

### 1.2 Typography (`AppTypography.ts`)

- **Font families (`AppFontFamilies`):** `Poppins-{Regular,Medium,SemiBold,Bold}` for `en`; `Cairo-{Regular,Medium,SemiBold,Bold}` for `ar` (iOS/Android), `System` fallback.
- **Scaling caps (`AppFontScaling`):** `cappedNav: 1.35`, `cappedCard: 1.5`.
- **RTL line-height boost:** `+2` px automatically added when `I18nManager.isRTL` is `true`.

| Style | `fontSize` | `lineHeight` (LTR) | `fontWeight` | Extra |
| --- | --- | --- | --- | --- |
| `display` | 32 | 40 | `700` | `letterSpacing: -0.5` |
| `titleLarge` | 24 | 32 | `700` | `letterSpacing: -0.2` |
| `titleMedium` | 20 | 28 | `600` | — |
| `titleSmall` | 18 | 24 | `600` | — |
| `bodyLarge` | 16 | 24 | `500` | — |
| `bodyMedium` | 14 | 20 | `400` | — |
| `bodySmall` | 12 | 16 | `400` | `letterSpacing: 0.1` |
| `caption` | 11 | 14 | `500` | `letterSpacing: 0.2` |
| `priceCurrent` | 16 | 22 | `600` | `fontVariant: ['tabular-nums']` |
| `priceCard` | 14 | 20 | `600` | `fontVariant: ['tabular-nums']` |
| `priceStrikethrough` | 12 | 16 | `400` | `line-through`, `tabular-nums` |
| `buttonLabel` | 18 | 24 | `600` | `letterSpacing: 0.2` |
| `buttonLabelCompact` | 14 | 20 | `500` | `letterSpacing: 0.1` |

### 1.3 Spacing & Touch Targets (`AppSpacing.ts`)

| Token | Value | Semantic Alias | Value |
| --- | --- | --- | --- |
| `none` | 0 | `screenGutter` | 16 |
| `xxs` | 4 | `sectionGap` | 24 |
| `xs` | 8 | `cardPadding` | 12 |
| `sm` | 12 | `cardPaddingCompact` | 8 |
| `md` | 16 | `gridGap` | 16 |
| `lg` | 20 | `subcategoryGridGap` | 12 |
| `xl` | 24 | | |
| `xxl` | 32 | | |
| `xxxl` | 40 | | |

**`AppTouchTargets`:** `minSize: 48`, `hitSlopCompact: { top: 9, bottom: 9, left: 9, right: 9 }`, `hitSlopStandard: { top: 8, bottom: 8, left: 8, right: 8 }`, `hitSlopIcon24: { top: 12, bottom: 12, left: 12, right: 12 }`.

### 1.4 Radii & Border Widths (`AppRadii.ts`)

- **`AppRadii`:** `none: 0`, `xs: 4`, `sm: 8`, `md: 12`, `lg: 16`, `xl: 24`, `pill: 999`.
- **`AppBorderWidths`:** `hairline: StyleSheet.hairlineWidth`, `thin: 1`, `medium: 1.5`, `indicator: 6`.

### 1.5 Shadows & Opacity (`AppShadows.ts`)

- **`AppShadows`:** `none`, `card` (`elevation: 2`), `floatingBadge` (`elevation: 4`), `stickyBar` (`elevation: 8`). iOS uses `AppColors.textPrimary` shadow color.
- **`AppOpacity`:** `disabled: 0.45`, `pressed: 0.85`, `muted: 0.6`, `scrim: 0.45`, `full: 1`.

### 1.6 Icon Sizes (`AppIconSizes.ts`) & Motion (`AppMotion.ts`)

- **`AppIconSizes`:** `xs: 14`, `sm: 18`, `md: 22`, `lg: 24`, `xl: 28`, `emptyState: 64`.
- **`AppMotion`:** `instant: 100`, `fast: 150`, `normal: 250`, `slow: 350`, `shimmerCycle: 1200`, `pressScale: 0.97`.

### 1.7 Component Token Presets (`AppComponentTokens` in `AppTheme.tsx`)

Pre-bound token bundles for: `bottomTabBar`, `searchHeader`, `productCard`, `categoryRail`, `quantityStepper`, and `stickyCheckoutBar`.

---

## 2. Shared Core UI Components (`lib/core/components/`)

| Component | File Path | Purpose |
| --- | --- | --- |
| `AppButton` | `lib/core/components/AppButton.tsx` | Accessible button with `primary`, `inverse`, `compact`, and `outline` variants, loading spinner, and optional RTL-mirrored icons. |
| `AppImage` | `lib/core/components/AppImage.tsx` | Safe image wrapper supporting remote `uri` or `localSource`, loading shimmer background, and icon fallback on error/empty URI. |
| `AppTextField` | `lib/core/components/AppTextField.tsx` | Labeled text input with `inverse` (auth) and `outlined` (profile/modal) variants, inline validation error (`polite` live region), password visibility toggle, and optional trailing action button. |
| `BottomTabBar` | `lib/core/components/BottomTabBar.tsx` | Rounded brand-blue bottom tab bar (`Home`, `Categories`, `Favorite`, `Profile`) with safe-area bottom inset and active white circular indicator. |
| `RouteSearchHeader` | `lib/core/components/RouteSearchHeader.tsx` | Shared commerce header with Route logo, pill search input, clear button, and cart icon button with tabular numeric badge (`99+` cap). |
| `DefaultErrorView` | `lib/core/components/defaults/DefaultErrorView.tsx` | Centered error state displaying `AppError.message` and a Retry `AppButton`. |
| `EmptyStateView` | `lib/core/components/defaults/EmptyStateView.tsx` | Centered empty/placeholder view with Ionicons glyph, title, optional subtitle, and optional CTA button. |
| `ShimmerBox` | `lib/core/components/shimmer/ShimmerBox.tsx` | Looping opacity skeleton block that respects OS Reduce Motion (`AccessibilityInfo.isReduceMotionEnabled`). |
| `RowShimmer` | `lib/core/components/shimmer/RowShimmer.tsx` | Stacked horizontal row skeletons used by `FavoriteTab` during initial load. |
| `ProductGridShimmer` | `lib/core/components/shimmer/ProductGridShimmer.tsx` | Two-column card skeleton grid used by `HomeTab` during initial load. |
| `Toaster` | `lib/core/utils/Toaster.ts` | Semantic toast utility wrapping `react-native-snackbar` (`showSuccess`, `showError`, `showInfo`, `showWarning`). |

### 2.1 `AppButton` (`lib/core/components/AppButton.tsx`)

```ts
export type AppButtonVariant = 'primary' | 'inverse' | 'compact' | 'outline';

export interface AppButtonProps {
  readonly title: string;
  readonly onPress: () => void;
  readonly variant?: AppButtonVariant; // default: 'primary'
  readonly isLoading?: boolean; // default: false
  readonly disabled?: boolean; // default: false
  readonly leadingIcon?: string;
  readonly trailingIcon?: string;
  readonly mirrorTrailingIconInRtl?: boolean; // default: false
  readonly fullWidth?: boolean; // default: true
  readonly accessibilityLabel?: string; // default: title
  readonly accessibilityHint?: string;
  readonly testID?: string;
  readonly style?: StyleProp<ViewStyle>;
}
```

### 2.2 `AppImage` (`lib/core/components/AppImage.tsx`)

```ts
export interface AppImageProps {
  readonly uri?: string | null;
  readonly localSource?: ImageSourcePropType;
  readonly resizeMode?: ImageResizeMode; // default: 'cover'
  readonly borderRadius?: number; // default: 0
  readonly showShimmerOnLoad?: boolean; // default: true
  readonly fallbackIcon?: string; // default: 'image-outline'
  readonly accessibilityLabel?: string;
  readonly accessible?: boolean; // default: Boolean(accessibilityLabel)
  readonly testID?: string;
  readonly style?: StyleProp<ViewStyle>;
}
```

### 2.3 `AppTextField` (`lib/core/components/AppTextField.tsx`)

```ts
export type AppTextFieldVariant = 'inverse' | 'outlined';

export interface AppTextFieldProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  variant?: AppTextFieldVariant; // default: 'outlined'
  placeholder?: string;
  error?: string;
  isPassword?: boolean; // default: false
  isPasswordVisible?: boolean; // default: false
  onTogglePasswordVisibility?: () => void;
  passwordToggleLabel?: string;
  editable?: boolean; // default: true
  trailingActionIcon?: string;
  trailingActionLabel?: string;
  onTrailingActionPress?: () => void;
  inputRef?: RefObject<ComponentRef<typeof TextInput> | null>;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: TextInputProps['autoCapitalize'];
  textContentType?: TextInputProps['textContentType'];
  autoComplete?: TextInputProps['autoComplete'];
  returnKeyType?: ReturnKeyTypeOptions;
  onSubmitEditing?: () => void;
  onBlur?: () => void;
  accessibilityHint?: string;
  testID?: string;
  trailingActionTestID?: string;
}
```

**Canonical token bindings:**
- Surfaces & borders: `AppColors.surface`, `AppColors.borderMuted` (`outlined` default), `AppColors.borderStrong` (focused), `AppColors.borderError` (`outlined` error), `AppColors.borderErrorOnPrimary` (`inverse` error); `AppBorderWidths.thin` / `AppBorderWidths.medium`; `AppRadii.lg`.
- Typography & ink: `AppTypography.bodyLarge` (`label`), `AppTypography.bodyMedium` (`input`), `AppTypography.bodySmall` (`errorText`), `AppColors.textPrimary`, `AppColors.textSecondary` (read-only), `AppColors.textInverse` (`inverse` label), `AppColors.textPlaceholder`, `AppColors.error` / `AppColors.errorOnPrimary`.
- Spacing & touch targets: `AppSpacing.xs` / `AppSpacing.sm` / `AppSpacing.md`; `AppTouchTargets.minSize` (48 dp) and `AppTouchTargets.hitSlopIcon24` for password toggle and trailing action buttons; `AppIconSizes.lg` (eye toggle) / `AppIconSizes.sm` (trailing action).
- Minimum heights: `54` (`outlined`), `56` (`inverse`). Renders deterministic error `testID` `${testID}.error`, password toggle fallback `${testID}.togglePassword`, and trailing action fallback `${testID}.trailingAction`.

### 2.4 `BottomTabBar` (`lib/core/components/BottomTabBar.tsx`)

Accepts standard `BottomTabBarProps` from `@react-navigation/bottom-tabs`. Renders deterministic `testID`s: `tab.home`, `tab.categories`, `tab.favorite`, `tab.profile`.

### 2.5 `RouteSearchHeader` (`lib/core/components/RouteSearchHeader.tsx`)

```ts
export interface RouteSearchHeaderProps {
  readonly searchQuery: string;
  readonly onChangeSearchQuery: (query: string) => void;
  readonly onSubmitSearch?: () => void;
  readonly onPressCart?: () => void;
  readonly cartCount?: number; // default: 0
  readonly placeholder?: string; // default: t('common.searchPlaceholder')
  readonly showLogo?: boolean; // default: true
  readonly testIDPrefix?: string; // default: 'header'
}
```

Renders `testID`s: `${testIDPrefix}.input.search`, `${testIDPrefix}.button.clearSearch`, `${testIDPrefix}.button.cart`, `${testIDPrefix}.cart.badge`.

### 2.6 `DefaultErrorView` (`lib/core/components/defaults/DefaultErrorView.tsx`)

```ts
interface DefaultErrorViewProps {
  readonly error: AppError;
  readonly onRetry: () => void;
  readonly title?: string;
  readonly retryLabel?: string; // default: t('common.retry')
  readonly compact?: boolean; // default: false
  readonly testID?: string; // default: 'defaultErrorView'
}
```

Renders `testID`s: `${testID}`, `${testID}.message`, `${testID}.retry`.

### 2.7 `EmptyStateView` (`lib/core/components/defaults/EmptyStateView.tsx`)

```ts
interface EmptyStateViewProps {
  readonly icon: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly actionLabel?: string;
  readonly onAction?: () => void;
  readonly compact?: boolean; // default: false
  readonly testID?: string; // default: 'emptyStateView'
}
```

Renders `testID`s: `${testID}`, `${testID}.action` (when `actionLabel` and `onAction` are provided).

### 2.8 Shimmer Components (`lib/core/components/shimmer/`)

```ts
// ShimmerBox.tsx
interface ShimmerBoxProps {
  readonly width?: number | `${number}%`; // default: '100%'
  readonly height: number;
  readonly borderRadius?: number; // default: AppRadii.xs
  readonly style?: StyleProp<ViewStyle>;
  readonly testID?: string;
}

// RowShimmer.tsx
interface RowShimmerProps {
  readonly height?: number; // default: 114
  readonly count?: number; // default: 4
  readonly borderRadius?: number; // default: AppRadii.lg
  readonly testID?: string; // default: 'shimmer.row'
}

// ProductGridShimmer.tsx
interface ProductGridShimmerProps {
  readonly count?: number; // default: 6
  readonly testID?: string; // default: 'shimmer.productGrid'
}
```

### 2.9 `Toaster` (`lib/core/utils/Toaster.ts`)

```ts
export const Toaster = {
  showSuccess(message: string): void, // bg: AppColors.success, text: AppColors.textInverse
  showError(message: string): void,   // bg: AppColors.error, text: AppColors.textInverse
  showInfo(message: string): void,    // bg: AppColors.primary, text: AppColors.textInverse
  showWarning(message: string): void, // bg: AppColors.warning, text: AppColors.textInverse
};
```

All calls use `Snackbar.LENGTH_SHORT`.

---

## 3. Assets & Icons (`lib/core/constants/AppAssets.ts`)

| Key | Asset Path | Usage |
| --- | --- | --- |
| `routeLogoBlue` | `assets/images/route_logo.png` | `RouteSearchHeader` logo |
| `routeLogoWhite` | `assets/images/seaarch_logo.png` | `LoginScreen` & `RegistrationScreen` logo |
| `eyeOpen` | `assets/images/eye.png` | Bundled reference asset |
| `eyeClosed` | `assets/images/eye_slash.png` | Bundled reference asset |
| `placeholderImage` | `assets/images/images.jpeg` | Bundled reference asset |

- **Icon library:** `react-native-vector-icons/Ionicons` (`^10.3.0`). Android bundles `Ionicons.ttf` via `android/app/build.gradle` (`fonts.gradle`). iOS `pod install` is deferred to macOS.

---

## 4. Gaps / Planned

- `AppFontFamilies` (`Poppins`, `Cairo`) `.ttf` files are not yet bundled in `assets/fonts/`; the app currently falls back to system fonts until font linking is configured.
- `AppColors` legacy aliases (`main`, `text`, `border`, `description`, `white`) remain for migration compatibility.
