# Route E-Commerce — Component Specifications (`Ecommerce_Wishlist`)

> **Implementation-ready React Native component catalogue** covering all shared core primitives (`lib/core/components/`, `lib/core/utils/`) and key commerce composite components (`lib/features/commerce/components/`) visible across the 11 Route E-Commerce mockup screens.
>
> **Cross-References:** Every token identifier below matches [`./tokens.md`](./tokens.md) verbatim (`AppColors`, `AppTypography`, `AppSpacing`, `AppRadii`, `AppBorderWidths`, `AppShadows`, `AppOpacity`, `AppIconSizes`, `AppMotion`, `AppTouchTargets`, `AppFontScaling`, `AppComponentTokens`). Screen compositions and `testID` inventories live in [`./screens.md`](./screens.md).
>
> **Component Golden Rules (`AGENT.md` §§1, 9, 10, 12, 18, 20):**
> - Every component is a typed functional component (`strict: true`, zero `any`, zero `// @ts-ignore`, JSX return ≤ 100 lines, file ≤ 400 lines).
> - Pure presentational components receive typed props & callbacks only — never import `ApiClient`/`axios`, `SecureStorage`, or navigation directly.
> - All styles live in module-scope `StyleSheet.create(...)` using logical properties (`marginStart`/`marginEnd`, `paddingStart`/`paddingEnd`, `start`/`end`, `borderTopStartRadius`/`borderTopEndRadius`) — never physical `Left`/`Right`.
> - Every shared component under `lib/core/components/` MUST be catalogued in `docs/04-theme-and-ui-components.md`.

---

## Part A — Shared Core Primitives & Feedback Hosts (`lib/core/`)

### 1. `AppButton`

Replaces starter `lib/features/auth/components/AuthButtonCompoenent.tsx` and powers every primary, inverse-auth, compact pill, and outline CTA across the app.

- **Target Path:** `lib/core/components/AppButton.tsx`
- **TypeScript Props Contract:**
  ```ts
  import type { StyleProp, ViewStyle } from 'react-native';

  export type AppButtonVariant = 'primary' | 'inverse' | 'compact' | 'outline';

  export interface AppButtonProps {
    title: string;
    onPress: () => void;
    variant?: AppButtonVariant;         // default: 'primary'
    isLoading?: boolean;                // default: false (sole sanctioned inline ActivityIndicator)
    disabled?: boolean;                 // default: false
    leadingIcon?: string;               // Ionicons glyph name (e.g., 'cart-outline')
    trailingIcon?: string;              // Ionicons glyph name (e.g., 'arrow-forward')
    mirrorTrailingIconInRtl?: boolean;  // default: false (true for directional arrows)
    fullWidth?: boolean;                // default: true for primary/inverse/outline, false for compact
    accessibilityLabel?: string;        // defaults to title
    accessibilityHint?: string;
    testID?: string;
    style?: StyleProp<ViewStyle>;
  }
  ```
- **Exact Token Mappings:**
  - `primary` (Sticky Checkout `"Add to cart"` / `"Check Out"`, Account `"Save Changes"`, `DefaultErrorView` retry):
    - Container: `backgroundColor: AppColors.primary`, `borderRadius: AppRadii.pill`, `minHeight: 52` (`>= AppTouchTargets.minSize`), `paddingHorizontal: AppSpacing.xl`, `gap: AppSpacing.xs`.
    - Label: `AppTypography.buttonLabel`, `color: AppColors.textInverse`.
    - Icons: `AppIconSizes.lg` (`24`), `color: AppColors.textInverse`.
  - `inverse` (Auth `"Login"`, `"Sign up"` on `#004182`):
    - Container: `backgroundColor: AppColors.surface`, `borderRadius: AppRadii.lg` (`16`), `minHeight: 56`, `paddingHorizontal: AppSpacing.xl`.
    - Label: `AppTypography.buttonLabel` (`18sp`/600) or `AppTypography.titleMedium` (`20sp`/600), `color: AppColors.primary`.
  - `compact` (Wishlist `"Add to Cart"` pill, Banner `"Shop Now"`):
    - Container: `backgroundColor: AppColors.primary`, `borderRadius: AppRadii.pill` (Wishlist) or `AppRadii.sm` (banner override), `minHeight: 36`, `paddingHorizontal: AppSpacing.md`, expanded with `AppTouchTargets.hitSlopStandard` to `>= 48dp` tap height.
    - Label: `AppTypography.buttonLabelCompact` (`14sp`/500), `color: AppColors.textInverse`, `maxFontSizeMultiplier={AppFontScaling.cappedCard}`.
  - `outline` (Secondary actions / Clear Filters):
    - Container: `backgroundColor: AppColors.surface`, `borderRadius: AppRadii.pill`, `borderWidth: AppBorderWidths.thin`, `borderColor: AppColors.borderStrong`, `minHeight: AppTouchTargets.minSize`.
    - Label: `AppTypography.buttonLabel`, `color: AppColors.primary`.
- **States:**
  - `default`: Standard surface & ink above.
  - `pressed`: `primary`/`compact` → `AppColors.primaryPressed`; `inverse`/`outline` → `AppColors.surfaceTint`; optional UI-thread scale `AppMotion.pressScale` (`0.97`, `AppMotion.instant`).
  - `disabled`: `Pressable` `disabled={true}`, `opacity: AppOpacity.disabled` (`0.45`) or `backgroundColor: AppColors.surfaceDisabled` + `color: AppColors.textDisabled`.
  - `loading`: Forces `disabled={true}` to prevent double-submit; replaces label/icons with `<ActivityIndicator size="small" color={variant === 'inverse' || variant === 'outline' ? AppColors.primary : AppColors.textInverse} />` while preserving button height.
- **Accessibility, 48dp Touch Target & `testID`:**
  - `accessibilityRole="button"`, `accessibilityLabel={accessibilityLabel ?? title}`, `accessibilityState={{ disabled: disabled || isLoading, busy: isLoading }}`.
  - `minHeight >= 48` on `primary`/`inverse`/`outline`; `compact` adds `hitSlop={AppTouchTargets.hitSlopStandard}` to guarantee `>= 48dp` touch height.
  - `testID` examples: `login.button.submit`, `register.button.submit`, `productDetails.button.addToCart`, `cart.button.checkout`, `wishlist.item.addToCart.<id>`, `account.button.save`.
- **RTL Mirroring:** `flexDirection: 'row'` flips leading/trailing icon slots automatically. Set `mirrorTrailingIconInRtl={true}` on directional arrows (`arrow-forward` on `"Check Out"`) to apply `transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }]`; never mirror `cart-outline`.

---

### 2. `AppTextField`

Replaces starter `lib/features/auth/components/TextFromFieldComponenet.tsx` (fixing `isVisiaible` typo, raw `"red"` WCAG contrast failure, absolute asset path, and missing focus/a11y hooks) and powers both Auth (`inverse`) and Account (`outlined`) inputs.

- **Target Path:** `lib/core/components/AppTextField.tsx`
- **TypeScript Props Contract:**
  ```ts
  import type { RefObject } from 'react';
  import type { KeyboardTypeOptions, ReturnKeyTypeOptions, TextInput, TextInputProps } from 'react-native';

  export type AppTextFieldVariant = 'inverse' | 'outlined';

  export interface AppTextFieldProps {
    label: string;
    value: string;
    onChangeText: (value: string) => void;
    variant?: AppTextFieldVariant;                      // default: 'outlined' ('inverse' on #004182 Auth)
    placeholder?: string;
    error?: string;
    isPassword?: boolean;                               // default: false; renders eye toggle button
    isPasswordVisible?: boolean;                        // controlled visibility (or internal fallback)
    onTogglePasswordVisibility?: () => void;
    editable?: boolean;                                 // default: true (false for locked Account fields)
    trailingActionIcon?: string;                        // e.g., 'create-outline' for Account edit pencil
    trailingActionLabel?: string;                       // localized a11y label for trailing icon button
    onTrailingActionPress?: () => void;
    inputRef?: RefObject<TextInput | null>;
    keyboardType?: KeyboardTypeOptions;
    autoCapitalize?: TextInputProps['autoCapitalize'];  // default: 'none' for email/password
    textContentType?: TextInputProps['textContentType'];
    autoComplete?: TextInputProps['autoComplete'];
    returnKeyType?: ReturnKeyTypeOptions;
    onSubmitEditing?: () => void;
    onBlur?: () => void;
    accessibilityHint?: string;
    testID?: string;                                    // applied to TextInput
    trailingActionTestID?: string;                      // e.g., login.button.togglePassword / account.edit.<field>
  }
  ```
- **Exact Token Mappings:**
  - `inverse` (Auth screens on `AppColors.primary`):
    - Label: `AppTypography.bodyLarge`, `color: AppColors.textInverse`, `marginBottom: AppSpacing.xs`.
    - Input box: `backgroundColor: AppColors.surface`, `borderRadius: AppRadii.lg` (`16`), `minHeight: 56`, `paddingHorizontal: AppSpacing.md`, `borderWidth: AppBorderWidths.medium`, `borderColor: 'transparent'` (switches to `AppColors.borderErrorOnPrimary` on error).
    - Input text: `AppTypography.bodyMedium`, `color: AppColors.textPrimary`; placeholder `AppColors.textPlaceholder`.
    - Error text: `AppTypography.bodySmall`, `color: AppColors.errorOnPrimary` (`#FFD6D6` — 7.62:1 AA on `#004182`), `marginTop: AppSpacing.xxs`.
  - `outlined` (Account Screen 11 & light forms on `AppColors.surface`):
    - Label: `AppTypography.titleSmall` (or `bodyLarge` SemiBold), `color: AppColors.textPrimary`, `marginBottom: AppSpacing.xs`.
    - Input box: `backgroundColor: AppColors.surface`, `borderRadius: AppRadii.lg` (`16`), `minHeight: 54`, `paddingHorizontal: AppSpacing.md`, `borderWidth: AppBorderWidths.thin`, `borderColor: AppColors.borderMuted` (focused: `AppBorderWidths.medium` + `AppColors.borderStrong`; error: `AppBorderWidths.medium` + `AppColors.borderError`).
    - Input text: `AppTypography.bodyMedium`, `color: AppColors.textPrimary`; placeholder `AppColors.textPlaceholder`.
    - Error text: `AppTypography.bodySmall`, `color: AppColors.error` (`#D32F2F` — 4.98:1 AA on `#FFFFFF`), `marginTop: AppSpacing.xxs`.
  - Trailing icon (eye toggle `eye-outline`/`eye-off-outline` at `AppIconSizes.lg`, or account pencil `create-outline` at `AppIconSizes.sm`): `color: AppColors.textPrimary` (or `AppColors.primary` when actively editing).
- **States:**
  - `default` (unfocused): Standard border & surface.
  - `focused`: `outlined` upgrades border to `AppColors.borderStrong` (`AppBorderWidths.medium`).
  - `locked / readOnly` (Account default): `editable={false}`, crisp white box + trailing pencil button; tapping pencil unlocks `editable={true}` and calls `inputRef.current?.focus()`.
  - `disabled`: `backgroundColor: AppColors.surfaceDisabled`, `color: AppColors.textDisabled`.
  - `error`: Highlights error border (`borderError` or `borderErrorOnPrimary`) + renders localized error message below input.
- **Accessibility, 48dp Touch Target & `testID`:**
  - Input container `minHeight` is `54–56dp` (`>= 48dp`). Sets `accessibilityLabel={label}`, `accessibilityHint`, and links error text with `accessibilityLiveRegion="polite"` (`AGENT.md` §20).
  - Trailing eye/pencil `Pressable` uses `hitSlop={AppTouchTargets.hitSlopIcon24}` (guaranteeing `48 × 48 dp` target), `accessibilityRole="button"`, and localized `accessibilityLabel` (e.g., `"Show password"` / `"Hide password"` / `"Edit full name"`).
  - `testID` examples: `login.input.email`, `login.input.password`, `login.button.togglePassword`, `register.input.fullName`, `account.input.email`, `account.edit.email`.
- **RTL Mirroring:** Label and `TextInput` use `textAlign: 'auto'` and logical `paddingHorizontal`/`marginStart`. Trailing eye/pencil sits at logical end (`flexDirection: 'row'`). Neither `eye-outline` nor `create-outline` mirrors.

---

### 3. `AppImage`

Single sanctioned network image wrapper backed by `@d11/react-native-fast-image` (`AGENT.md` §§18, 22) with disk/memory caching, shimmer placeholder, and graceful fallback. Never render bare `<Image source={{ uri }} />` in features.

- **Target Path:** `lib/core/components/AppImage.tsx`
- **TypeScript Props Contract:**
  ```ts
  import type { ImageSourcePropType, StyleProp, ViewStyle } from 'react-native';

  export type AppImageResizeMode = 'cover' | 'contain' | 'stretch' | 'center';
  export type AppImagePriority = 'low' | 'normal' | 'high';

  export interface AppImageProps {
    uri?: string | null;
    localSource?: ImageSourcePropType;      // from AppAssets only when local raster
    resizeMode?: AppImageResizeMode;        // default: 'cover'
    priority?: AppImagePriority;            // default: 'normal' ('high' for hero banners/PDP)
    borderRadius?: number;                  // default: AppRadii.none
    showShimmerOnLoad?: boolean;            // default: true
    fallbackIcon?: string;                  // Ionicons fallback, default: 'image-outline'
    accessibilityLabel?: string;
    accessible?: boolean;                   // default: Boolean(accessibilityLabel)
    testID?: string;
    style?: StyleProp<ViewStyle>;
  }
  ```
- **Exact Token Mappings:**
  - Backing container: `backgroundColor: AppColors.surfaceSubtle` (`#F5F7FA`), `overflow: 'hidden'`, `borderRadius`.
  - Loading placeholder: `ShimmerBox` (`AppColors.shimmerBase` → `AppColors.shimmerHighlight`, `AppMotion.shimmerCycle`).
  - Image reveal fade: `AppMotion.fast` (`150ms`) on UI thread (`useNativeDriver: true`).
  - Fallback state: Centered `Ionicons` `fallbackIcon` (`AppIconSizes.xl` `28` or scaled to container) in `AppColors.textDisabled` over `AppColors.surfaceSubtle`.
- **States:** `loading` (shimmer overlay while remote fetch in progress) → `loaded` (cached FastImage faded in) | `error / empty uri` (static fallback icon, zero crash or empty broken box).
- **Accessibility, 48dp Touch Target & `testID`:** Non-interactive media (`accessibilityRole="image"` when `accessibilityLabel` is supplied; decorative thumbnails pass `accessible={false}` inside parent labeled cards). `testID` forwarded to wrapper (e.g., `productCard.image.<id>`).
- **RTL Mirroring:** Product photography and brand assets never mirror in RTL.

---

### 4. `RouteSearchHeader`

Persistent top commerce chrome shown on `HomeTab`, `CategoriesTab`, `ProductListScreen`, and `FavoriteTab` (hidden on `ProfileTab`, where only the blue `Route` logo appears per Screen 11). Migrates starter `lib/features/commerce/compoenents/RouteSearchHeader.tsx` into `lib/core/components/` and fixes the invisible white-on-white `TextInput` bug.

- **Target Path:** `lib/core/components/RouteSearchHeader.tsx`
- **TypeScript Props Contract:**
  ```ts
  export interface RouteSearchHeaderProps {
    searchQuery: string;
    onChangeSearchQuery: (query: string) => void;
    onSubmitSearch?: () => void;
    onPressSearchBar?: () => void;   // optional read-only trigger to navigate to search screen
    onPressCart: () => void;
    cartCount?: number;              // derived from useCartQuery({ select: c => c.numOfCartItems })
    placeholder?: string;            // localized default: t('common.searchPlaceholder')
    showLogo?: boolean;              // default: true
    testIDPrefix?: string;           // default: 'header'
  }
  ```
- **Exact Token Mappings:**
  - Safe container: `SafeAreaView` (`edges={['top']}` from `react-native-safe-area-context`), `backgroundColor: AppComponentTokens.searchHeader.backgroundColor` (`AppColors.surface`), `paddingHorizontal: AppSpacing.screenGutter` (`16`), `paddingTop: AppSpacing.xs` (`8`), `paddingBottom: AppSpacing.sm` (`12`), `gap: AppSpacing.sm` (`12`).
  - Brand wordmark: `AppAssets.routeLogoBlue`, `width: 68`, `height: 24`, `alignSelf: 'flex-start'`, `resizeMode: 'contain'`.
  - Input row: `flexDirection: 'row'`, `alignItems: 'center'`, `gap: AppSpacing.md` (`16`).
  - Search pill: `flex: 1`, `flexDirection: 'row'`, `alignItems: 'center'`, `minHeight: AppTouchTargets.minSize` (`48`), `borderRadius: AppComponentTokens.searchHeader.inputRadius` (`AppRadii.pill`), `borderWidth: AppComponentTokens.searchHeader.inputBorderWidth` (`AppBorderWidths.thin`), `borderColor: AppComponentTokens.searchHeader.inputBorderColor` (`AppColors.borderStrong`), `paddingHorizontal: AppSpacing.md`, `gap: AppSpacing.xs`.
  - Search icon: `Ionicons` `search-outline`, `size: AppIconSizes.lg` (`24`), `color: AppColors.primary`.
  - Search `TextInput`: `AppTypography.bodyMedium`, `color: AppColors.textPrimary` (NEVER `AppTheme.bodyLarge` white!), `placeholderTextColor: AppColors.textSecondary`, `maxFontSizeMultiplier={AppFontScaling.cappedCard}`.
  - Cart action: `Pressable` (`48 × 48 dp`) wrapping `Ionicons` `cart-outline` (`AppIconSizes.xl` `28`, `AppColors.primary`) + optional count badge (`minWidth: 18`, `height: 18`, `borderRadius: AppRadii.pill`, `backgroundColor: AppColors.primary`, `AppTypography.caption` in `AppColors.textInverse`, positioned `top: 4, end: 2`, capped `"99+"`).
- **States:** `default` (empty placeholder), `focused` (border thickens to `AppBorderWidths.medium`), `typing` (shows trailing `close-circle` clear button with `hitSlopIcon24`), `cartPressed` (`backgroundColor: AppColors.primaryTint`, `borderRadius: AppRadii.pill`).
- **Accessibility, 48dp Touch Target & `testID`:**
  - Search input: `minHeight: 48`, `accessibilityLabel={t('common.searchLabel')}`, `testID={`${testIDPrefix}.input.search`}` (`header.input.search`).
  - Clear button (when non-empty): `hitSlop={AppTouchTargets.hitSlopIcon24}`, `testID={`${testIDPrefix}.button.clearSearch`}`.
  - Cart button: `48 × 48 dp`, `accessibilityRole="button"`, `accessibilityLabel={t('common.cartWithCount', { count: cartCount ?? 0 })}`, `testID={`${testIDPrefix}.button.cart`}`, badge `testID={`${testIDPrefix}.cart.badge`}`.
- **RTL Mirroring:** `alignSelf: 'flex-start'` places the `Route` logo on top-right in AR; `flexDirection: 'row'` places cart icon at logical end (left in AR); badge uses `end: 2`. Neither `Route` logo, `search-outline`, nor `cart-outline` mirrors.

---

### 5. `BottomTabBar`

Custom React Navigation v7 bottom tab bar matching the Route E-Commerce signature `#004182` rounded bar (`24dp` top corners) with active solid-white circular icon indicator. Replaces inline styling in starter `HomeScreen.tsx`.

- **Target Path:** `lib/core/components/BottomTabBar.tsx`
- **TypeScript Props Contract:**
  ```ts
  import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';

  export type HomeTabRouteName = 'Home' | 'Categories' | 'Favorite' | 'Profile';

  export type AppBottomTabBarProps = BottomTabBarProps;
  ```
- **Exact Token Mappings (`AppComponentTokens.bottomTabBar`):**
  - Container: `backgroundColor: AppColors.primary` (`#004182`), `borderTopStartRadius: AppRadii.xl` (`24`), `borderTopEndRadius: AppRadii.xl` (`24`), `...AppShadows.stickyBar`, `height: 60 + insets.bottom`, `paddingBottom: insets.bottom`, `flexDirection: 'row'`, `alignItems: 'center'`, `justifyContent: 'space-around'`.
  - Tab icons (`Ionicons`, `AppIconSizes.md` `22`): `Home` → `home-outline`, `Categories` → `grid-outline`, `Favorite` → `heart-outline`, `Profile` → `person-outline`.
  - Active indicator circle: `width: 38`, `height: 38`, `borderRadius: AppRadii.pill`, `backgroundColor: AppColors.surface` (`#FFFFFF`), centered icon in `AppColors.primary` (`#004182`).
  - Inactive tab: Transparent circle, icon in `AppColors.textInverse` (`#FFFFFF`).
- **States:**
  - `active / selected`: White circular fill + navy icon + subtle scale transition (`AppMotion.instant`).
  - `inactive`: Transparent fill + white outline icon.
  - `pressed`: `opacity: AppOpacity.pressed` (`0.85`).
- **Accessibility, 48dp Touch Target & `testID`:**
  - Each tab `Pressable` spans `flex: 1`, `minHeight: 60` (`>= 48 × 48 dp`), `accessibilityRole="tab"`, `accessibilityState={{ selected: isFocused }}`, localized `accessibilityLabel` (`t('tabs.home')`, `t('tabs.categories')`, `t('tabs.wishlist')`, `t('tabs.account')`).
  - Deterministic `testID` per route: `tab.home`, `tab.categories`, `tab.favorite`, `tab.profile`.
- **RTL Mirroring:** Uses logical `borderTopStartRadius` / `borderTopEndRadius` (replaces starter physical `borderTopLeftRadius`/`borderTopRightRadius`!). `flexDirection: 'row'` naturally reverses tab order right-to-left in AR. None of the 4 tab icons mirror.

---

### 6. `StackAppBar`

Shared stack top bar used by `ProductDetailsScreen` (Screen 8), `CartScreen` (Screen 9), and secondary stack screens (`CheckoutScreen`, `OrdersScreen`, `AddressesScreen`).

- **Target Path:** `lib/core/components/StackAppBar.tsx`
- **TypeScript Props Contract:**
  ```ts
  export interface StackAppBarProps {
    title: string;
    onPressBack: () => void;
    onPressSearch?: () => void;
    onPressCart?: () => void;
    cartCount?: number;
    testIDPrefix: string;   // e.g., 'productDetails.header' | 'cart.header'
  }
  ```
- **Exact Token Mappings:**
  - Container: `height: 56`, `backgroundColor: AppColors.surface`, `paddingHorizontal: AppSpacing.screenGutter` (`16`), `flexDirection: 'row'`, `alignItems: 'center'`, `justifyContent: 'space-between'`.
  - Back button: `48 × 48 dp` `Pressable`, `Ionicons` `arrow-back`, `AppIconSizes.md` (`22`), `AppColors.primary`.
  - Title: Centered `Text`, `AppTypography.titleMedium` (`20sp`/600), `AppColors.textPrimary`, `numberOfLines={1}`, `maxFontSizeMultiplier={AppFontScaling.cappedNav}`.
  - Trailing actions: `flexDirection: 'row'`, `gap: AppSpacing.xxs`, each `48 × 48 dp` `Pressable` with `search-outline` / `cart-outline` (`AppIconSizes.md`, `AppColors.primary`) + optional cart count badge.
- **States:** `default`, `pressed` (`AppColors.primaryTint` circular highlight).
- **Accessibility, 48dp Touch Target & `testID`:**
  - All 3 icon buttons are `48 × 48 dp` with `accessibilityRole="button"` and localized labels (`common.back`, `common.search`, `common.cart`). Title uses `accessibilityRole="header"`.
  - `testID`s: `${testIDPrefix}.back`, `${testIDPrefix}.title`, `${testIDPrefix}.search`, `${testIDPrefix}.cart`.
- **RTL Mirroring:** `arrow-back` MUST mirror (`transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }]`); `search-outline` and `cart-outline` never mirror.

---

### 7. `DefaultErrorView`

Canonical query error recovery surface rendered whenever `query.isError` with no cached data (`AGENT.md` §12).

- **Target Path:** `lib/core/components/defaults/DefaultErrorView.tsx`
- **TypeScript Props Contract:**
  ```ts
  import type { AppError } from '../../types/AppError';

  export interface DefaultErrorViewProps {
    error: AppError;
    onRetry: () => void;
    title?: string;            // localized default derived from error.kind
    retryLabel?: string;       // localized default: t('common.retry')
    compact?: boolean;         // default: false (true inside Categories right pane)
    testID?: string;           // default: 'defaultErrorView'
  }
  ```
- **Exact Token Mappings:**
  - Container: `flex: 1`, `alignItems: 'center'`, `justifyContent: 'center'`, `paddingHorizontal: AppSpacing.xl` (`24`), `paddingVertical: compact ? AppSpacing.lg : AppSpacing.xxxl`, `gap: AppSpacing.md`, `backgroundColor: AppColors.surface`.
  - Icon: `Ionicons` (`cloud-offline-outline` for `network`/`timeout`, `alert-circle-outline` otherwise), `size: compact ? AppIconSizes.xl : AppIconSizes.emptyState` (`64`), `color: AppColors.error`.
  - Title: `AppTypography.titleSmall`, `color: AppColors.textPrimary`, `textAlign: 'center'`.
  - Message (`error.message`): `AppTypography.bodyMedium`, `color: AppColors.textSecondary`, `textAlign: 'center'`.
  - Retry CTA: `AppButton` (`variant="primary"`, `fullWidth={false}`, `minWidth: 160`).
- **States:** `network` / `timeout` / `server` / `unknown` variants mapped via `error.kind`.
- **Accessibility, 48dp Touch Target & `testID`:** Container sets `accessibilityLiveRegion="polite"`; Retry `AppButton` enforces `minHeight: 52` (`>= 48dp`); `testID`s: `${testID}`, `${testID}.message`, `${testID}.retry`.
- **RTL Mirroring:** Centered vertical stack; text wraps cleanly in EN and AR.

---

### 8. `EmptyStateView`

Canonical empty-list / not-found surface rendered when a query succeeds with `[]` or a resource is absent (`AGENT.md` §12).

- **Target Path:** `lib/core/components/defaults/EmptyStateView.tsx`
- **TypeScript Props Contract:**
  ```ts
  export interface EmptyStateViewProps {
    icon: string;              // Ionicons name (e.g., 'cart-outline', 'heart-outline', 'search-outline')
    title: string;
    subtitle?: string;
    actionLabel?: string;
    onAction?: () => void;
    compact?: boolean;         // default: false
    testID?: string;           // default: 'emptyStateView'
  }
  ```
- **Exact Token Mappings:**
  - Container: `flex: 1`, `alignItems: 'center'`, `justifyContent: 'center'`, `paddingHorizontal: AppSpacing.xl`, `paddingVertical: compact ? AppSpacing.lg : AppSpacing.xxxl`, `gap: AppSpacing.sm`, `backgroundColor: AppColors.surface`.
  - Icon badge: Soft `88 × 88 dp` circle (`backgroundColor: AppColors.surfaceTint`, `borderRadius: AppRadii.pill`) hosting `Ionicons` `icon` (`AppIconSizes.emptyState` `64` or `40` inside circle, `color: AppColors.primary`).
  - Title: `AppTypography.titleSmall`, `color: AppColors.textPrimary`, `textAlign: 'center'`.
  - Subtitle: `AppTypography.bodyMedium`, `color: AppColors.textSecondary`, `textAlign: 'center'`.
  - Optional CTA: `AppButton` (`variant="primary"`, `fullWidth={false}`).
- **States:** `default` (informational only) | `actionable` (with primary pill CTA, e.g., `"Start Shopping"` on empty Cart, `"Explore Products"` on empty Wishlist).
- **Accessibility, 48dp Touch Target & `testID`:** Icon container `accessible={false}`; CTA meets `>= 48dp`; `testID`s: `${testID}`, `${testID}.action`.
- **RTL Mirroring:** Centered vertical layout; zero directional assumptions.

---

### 9. Shimmer Primitives (`ProductGridShimmer`, `CategoryListShimmer`, `RowShimmer`, `BannerShimmer`)

Mandatory skeleton loading system shown **strictly on `query.isPending`** (`AGENT.md` §12). Built on an internal `ShimmerBox` using UI-thread animation (`react-native-reanimated` or `Animated` with `useNativeDriver: true`).

- **Target Paths:**
  - `lib/core/components/shimmer/ShimmerBox.tsx` *(internal primitive)*
  - `lib/core/components/shimmer/ProductGridShimmer.tsx`
  - `lib/core/components/shimmer/CategoryListShimmer.tsx`
  - `lib/core/components/shimmer/RowShimmer.tsx`
  - `lib/core/components/shimmer/BannerShimmer.tsx`
- **TypeScript Props Contracts:**
  ```ts
  export interface ProductGridShimmerProps {
    count?: number;            // default: 6
    horizontal?: boolean;      // default: false (true for Home horizontal product strips)
    testID?: string;           // default: 'shimmer.productGrid'
  }

  export interface CategoryListShimmerProps {
    count?: number;            // default: 6
    rows?: 1 | 2;              // default: 2 (matches Home 2-row circular category grid)
    testID?: string;           // default: 'shimmer.categoryList'
  }

  export interface RowShimmerProps {
    height?: number;           // default: 114 (Cart/Wishlist); pass 54 for Account, 64 for Category rail
    count?: number;            // default: 4
    borderRadius?: number;     // default: AppRadii.lg
    testID?: string;           // default: 'shimmer.row'
  }

  export interface BannerShimmerProps {
    height?: number;           // default: 200 (Home hero); pass 100 for Category hero, 300 for PDP gallery
    borderRadius?: number;     // default: AppRadii.lg
    testID?: string;           // default: 'shimmer.banner'
  }
  ```
- **Exact Token Mappings:**
  - Skeleton fill: `AppColors.shimmerBase` (`#E6ECF2`) pulsing/sweeping to `AppColors.shimmerHighlight` (`#F5F8FB`) over `AppMotion.shimmerCycle` (`1200ms`).
  - `ProductGridShimmer`: Mirrors `ProductCard` geometry (`AppRadii.lg`, `AppBorderWidths.medium`, `AppColors.borderSubtle`, `128dp` image block + 3 text/price bars + `AppSpacing.gridGap` `16`).
  - `CategoryListShimmer`: Mirrors `CategoryCircleItem` (`84 × 84 dp` `AppRadii.pill` circle + `56 × 10 dp` `AppRadii.xs` label bar).
  - `RowShimmer`: Mirrors horizontal card/field rows (`gap: AppSpacing.md`, `borderRadius: AppRadii.lg`).
  - `BannerShimmer`: Full width minus `AppSpacing.screenGutter` (`16`), `borderRadius: AppRadii.lg`.
- **States:** `animating` (standard) | `reducedMotion` (when `AccessibilityInfo.isReduceMotionEnabled()` is true, renders static `AppColors.shimmerBase` with zero animation).
- **Accessibility, 48dp Touch Target & `testID`:** Non-interactive; root sets `accessible={true}`, `accessibilityRole="progressbar"`, `accessibilityState={{ busy: true }}`, `accessibilityLabel={t('common.loading')}`, and deterministic `testID` so RNTL/Appium can assert loading state.
- **RTL Mirroring:** Uses logical layout (`flexDirection: 'row'`, `paddingHorizontal`); shimmer highlight sweep direction flips naturally or pulses symmetrically.

---

### 10. `Toaster`

Single imperative toast/snackbar facade wrapping `react-native-snackbar` (`AGENT.md` §15). Replaces starter `lib/core/util/SnackBarMessage.tsx`. Feature code MUST never import `react-native-snackbar` directly.

- **Target Path:** `lib/core/utils/Toaster.ts`
- **TypeScript API Contract:**
  ```ts
  export interface ToastAction {
    label: string;
    onPress: () => void;
  }

  export interface ToastOptions {
    duration?: 'short' | 'long';   // default: 'short' ('long' for errors & undoable actions)
    action?: ToastAction;
  }

  export const Toaster: {
    showSuccess: (message: string, options?: ToastOptions) => void;
    showError: (message: string, options?: ToastOptions) => void;
    showWarning: (message: string, options?: ToastOptions) => void;
    showInfo: (message: string, options?: ToastOptions) => void;
    dismiss: () => void;
  };
  ```
- **Exact Token Mappings:**
  - `showSuccess`: `backgroundColor: AppColors.success` (`#15803D`), `textColor: AppColors.textInverse` (`#FFFFFF`).
  - `showError`: `backgroundColor: AppColors.error` (`#D32F2F`), `textColor: AppColors.textInverse` (`#FFFFFF`, 4.98:1 AA).
  - `showWarning`: `backgroundColor: AppColors.warning` (`#B45309`), `textColor: AppColors.textInverse` (`#FFFFFF`, 5.02:1 AA).
  - `showInfo`: `backgroundColor: AppColors.primary` (`#004182`), `textColor: AppColors.textInverse` (`#FFFFFF`, 10.10:1 AAA).
  - Action button ink: `AppColors.textInverse` (underlined/bold via `AppTypography.buttonLabelCompact`).
- **States:** `short` (`Snackbar.LENGTH_SHORT`) | `long` (`Snackbar.LENGTH_LONG`) | `actionable` (e.g., `"Undo"` after optimistic cart item delete).
- **Accessibility, 48dp Touch Target & `testID`:** Native snackbar announces via OS accessibility live region (`AccessibilityInfo.announceForAccessibility(message)` mirrored on iOS). Action button inherits native `>= 48dp` height.
- **RTL Mirroring:** Native `Snackbar` respects `I18nManager.isRTL` text alignment and action placement automatically.

---

### 11. `BottomSheetHost`

Single modal sheet host wrapping `@gorhom/bottom-sheet` (`AGENT.md` §§15, 22) for confirmations (Sign Out, Change Password), pickers, and non-dismissable prompts. Never use bare `Alert.alert` from feature screens.

- **Target Paths:** `lib/core/utils/BottomSheetHost.ts` (imperative controller) + `lib/core/components/BottomSheetHostView.tsx` (mounted once in `App.tsx`)
- **TypeScript Props / Payload Contract:**
  ```ts
  import type { ReactNode } from 'react';

  export interface BottomSheetConfig {
    title: string;
    message?: string;
    content?: ReactNode;
    primaryAction?: { label: string; onPress: () => void | Promise<void>; destructive?: boolean };
    secondaryAction?: { label: string; onPress: () => void };
    dismissable?: boolean;       // default: true; false disables backdrop tap & swipe-down
    snapPoints?: Array<string | number>;
    testID?: string;             // default: 'bottomSheet'
  }

  export const BottomSheetHost: {
    show: (config: BottomSheetConfig) => void;
    dismiss: () => void;
  };
  ```
- **Exact Token Mappings:**
  - Backdrop: `AppColors.scrimDark` (`rgba(6, 0, 79, 0.45)`).
  - Sheet surface: `backgroundColor: AppColors.surface`, `borderTopStartRadius: AppRadii.xl` (`24`), `borderTopEndRadius: AppRadii.xl` (`24`), `paddingHorizontal: AppSpacing.screenGutter`, `paddingBottom: max(insets.bottom, AppSpacing.xl)`.
  - Handle bar: `width: 40`, `height: 4`, `borderRadius: AppRadii.pill`, `backgroundColor: AppColors.borderMuted`.
  - Title: `AppTypography.titleSmall`, `AppColors.textPrimary`; message: `AppTypography.bodyMedium`, `AppColors.textSecondary`.
  - Destructive primary action (e.g. Sign Out): `AppButton` overridden with `backgroundColor: AppColors.error` + `AppColors.textInverse`; standard uses `AppButton` `variant="primary"`; secondary uses `AppButton` `variant="outline"`.
  - Snap timing: `AppMotion.slow` (`350ms`) on UI thread.
- **States:** `closed` | `open` | `nonDismissable` (`enablePanDownToClose={false}`, backdrop press disabled) | `submitting` (`isLoading` on primary `AppButton`).
- **Accessibility, 48dp Touch Target & `testID`:** Sets `accessibilityViewIsModal={true}` so TalkBack/VoiceOver traps focus inside the open sheet; all action buttons `>= 48dp`; `testID`s: `${testID}.container`, `${testID}.primaryAction`, `${testID}.secondaryAction`.
- **RTL Mirroring:** Logical top corners (`borderTopStartRadius`/`borderTopEndRadius`) and start-aligned headings mirror cleanly in AR.

---

## Part B — Commerce Composite Components (`lib/features/commerce/components/`)

> All components below are pure presentational UI accepting typed props and callbacks. They never call API hooks, mutations, storage, or navigation directly (`AGENT.md` §10).

### 12. `PromoBannerCarousel`

Hero promotional discount carousel on `HomeTab` (Screen 4: `"UP TO 25% OFF"`, `"UP TO 30% OFF"` banners) with inline `"Shop Now"` CTA and pagination dots.

- **Target Path:** `lib/features/commerce/components/PromoBannerCarousel.tsx`
- **TypeScript Props Contract:**
  ```ts
  export interface PromoBannerItem {
    id: string;
    imageUri: string;
    headline: string;          // e.g., "UP TO 25% OFF"
    subtitle?: string;         // e.g., "For all Headphones & AirPods"
    ctaLabel: string;          // localized "Shop Now"
    accentTone?: 'light' | 'dark';  // determines text scrim for WCAG AA contrast
  }

  export interface PromoBannerCarouselProps {
    banners: readonly PromoBannerItem[];
    onPressBanner: (banner: PromoBannerItem, index: number) => void;
    height?: number;           // default: 200
    autoPlayIntervalMs?: number; // default: 5000 (paused on user drag or Reduce Motion)
    testIDPrefix?: string;     // default: 'home.banner'
  }
  ```
- **Exact Token Mappings:**
  - Slide container: `height: 200`, `borderRadius: AppRadii.lg` (`16`), `overflow: 'hidden'`, `marginHorizontal: AppSpacing.screenGutter` (`16`).
  - Image: `AppImage` (`resizeMode="cover"`, `priority="high"`).
  - Copy overlay: `padding: AppSpacing.md` (`16`), optional subtle `AppColors.scrimDark` / `AppColors.scrimLight` backing to guarantee `>= 4.5:1` contrast on artwork; headline `AppTypography.display` (`32sp`/700) or `AppTypography.titleLarge`, subtitle `AppTypography.bodySmall`.
  - `"Shop Now"` CTA: `AppButton` (`variant="compact"`, `borderRadius: AppRadii.sm` `8`, `AppColors.primary`, `AppColors.textInverse`).
  - Pagination dots: Centered `position: 'absolute'`, `bottom: AppSpacing.sm`, `gap: AppSpacing.xs`; active dot `width: 10`, `height: 10`, `borderRadius: AppRadii.pill`, `backgroundColor: AppColors.primary`; inactive dot `width: 8`, `height: 8`, `borderRadius: AppRadii.pill`, `backgroundColor: AppColors.surface`.
- **States:** `idle` (active slide dot highlighted) | `dragging` (auto-play paused) | `singleBanner` (dots hidden when `banners.length <= 1`) | `loading` (caller renders `BannerShimmer`).
- **Accessibility, 48dp Touch Target & `testID`:**
  - Entire banner `Pressable` and `"Shop Now"` CTA (`hitSlopStandard` → `>= 48dp`) have localized `accessibilityLabel`.
  - `testID`s: `${testIDPrefix}.carousel`, `${testIDPrefix}.slide.<index>`, `${testIDPrefix}.cta.<index>` (matches `home.banner.cta.<index>` in `screens.md`), `${testIDPrefix}.dot.<index>`.
- **RTL Mirroring:** `FlatList` horizontal paging mirrors swipe direction natively in AR; overlay copy aligns to logical start (`alignItems: 'flex-start'`).

---

### 13. `CategoryCircleItem`

Circular category avatar + centered 2-line label rendered in the 2-row horizontal `Categories` grid on `HomeTab` (Screen 4).

- **Target Path:** `lib/features/commerce/components/CategoryCircleItem.tsx`
- **TypeScript Props Contract:**
  ```ts
  export interface CategoryCircleItemProps {
    id: string;
    name: string;
    imageUri: string;
    onPress: (categoryId: string) => void;
    testID?: string;           // e.g., home.category.<id>
  }
  ```
- **Exact Token Mappings:**
  - Container: `width: 88`, `alignItems: 'center'`, `gap: AppSpacing.xs` (`8`).
  - Avatar: `AppImage` (`width: 84`, `height: 84`, `borderRadius: AppRadii.pill`, `backgroundColor: AppColors.surfaceSubtle`).
  - Label: `AppTypography.bodySmall` (`12sp`/400), `color: AppColors.textPrimary`, `textAlign: 'center'`, `numberOfLines={2}`, `ellipsizeMode="tail"`.
- **States:** `default` | `pressed` (`opacity: AppOpacity.pressed`, scale `AppMotion.pressScale` `0.97`).
- **Accessibility, 48dp Touch Target & `testID`:** Wrapped in `React.memo` + `Pressable` (`>= 88 × 112 dp`, exceeds 48dp), `accessibilityRole="button"`, `accessibilityLabel={name}`, `testID={`home.category.${id}`}`.
- **RTL Mirroring:** Symmetrical centered layout; localized `name` wraps naturally in EN and AR.

---

### 14. `CategorySidebarRail`

Split-pane start navigation rail (`#EDF1F5`) on `CategoriesTab` (Screens 5 & 6) displaying top-level categories with a `#004182` vertical pill indicator on the active selection.

- **Target Path:** `lib/features/commerce/components/CategorySidebarRail.tsx`
- **TypeScript Props Contract:**
  ```ts
  export interface CategoryRailItem {
    id: string;
    name: string;
  }

  export interface CategorySidebarRailProps {
    categories: readonly CategoryRailItem[];
    selectedCategoryId: string | null;
    onSelectCategory: (categoryId: string) => void;
    testIDPrefix?: string;     // default: 'categories.rail'
  }
  ```
- **Exact Token Mappings (`AppComponentTokens.categoryRail`):**
  - Rail container: `width: '34%'` (`minWidth: 118`, `maxWidth: 152`), `backgroundColor: AppColors.surfaceTint` (`#EDF1F5`), `borderTopStartRadius: AppRadii.md` (`12`), `borderWidth: AppBorderWidths.thin` (`1`), `borderColor: AppColors.borderMuted`, `overflow: 'hidden'`.
  - Row item: `minHeight: 64` (`>= AppTouchTargets.minSize`), `flexDirection: 'row'`, `alignItems: 'center'`, `paddingVertical: AppSpacing.md`, `paddingEnd: AppSpacing.xs`, `paddingStart: AppSpacing.sm`.
  - Active row: `backgroundColor: AppColors.surface` (`#FFFFFF`) seamlessly merging with the right subcategory pane + start-edge indicator bar (`position: 'absolute'`, `start: AppSpacing.xxs`, `top: AppSpacing.xs`, `bottom: AppSpacing.xs`, `width: AppBorderWidths.indicator` `6`, `borderRadius: AppRadii.pill`, `backgroundColor: AppColors.primary`).
  - Label: `AppTypography.bodyMedium` (`14sp`), `color: AppColors.textPrimary` (`fontWeight: '600'` when selected, `'400'` when inactive), `numberOfLines={2}`, `ellipsizeMode="tail"`.
- **States:** `inactive` (`surfaceTint` bg) | `selected` (`surface` bg + `6dp` `primary` indicator bar) | `pressed` (`primaryTint` ripple).
- **Accessibility, 48dp Touch Target & `testID`:**
  - Each row is `>= 118 × 64 dp` (`accessibilityRole="tab"`, `accessibilityState={{ selected }}`, `accessibilityLabel={item.name}`).
  - `testID`s: `${testIDPrefix}.list`, `${testIDPrefix}.item.<id>` (matches `categories.rail.item.<id>` in `screens.md`).
- **RTL Mirroring:** Uses `borderTopStartRadius`, `paddingStart`/`paddingEnd`, and `start: AppSpacing.xxs` for the active indicator bar. In AR (RTL), the entire rail flips to the right side of the screen and the `#004182` indicator anchors to the right (start) edge automatically!

---

### 15. `SubcategoryGridTile`

3-column subcategory tile rendered in the end pane of `CategoriesTab` (Screens 5 & 6: T-shirts, Shorts, Dresses, Footwear, etc.) below the category hero banner.

- **Target Path:** `lib/features/commerce/components/SubcategoryGridTile.tsx`
- **TypeScript Props Contract:**
  ```ts
  export interface SubcategoryGridTileProps {
    id: string;
    name: string;
    imageUri: string;
    onPress: (subcategoryId: string) => void;
    testID?: string;           // e.g., categories.subcategory.<id>
  }
  ```
- **Exact Token Mappings:**
  - Tile container: `flex: 1`, `maxWidth: '33.33%'`, `alignItems: 'center'`, `gap: AppSpacing.xxs` (`4`).
  - Thumbnail: `AppImage` (`width: '100%'`, `aspectRatio: 1`, `borderRadius: AppRadii.sm` `8`, `backgroundColor: AppColors.surfaceSubtle`).
  - Label: `AppTypography.bodySmall` (`12sp`/400), `color: AppColors.textPrimary`, `textAlign: 'center'`, `numberOfLines={2}`, `ellipsizeMode="tail"`.
- **States:** `default` | `pressed` (`opacity: AppOpacity.pressed`, scale `AppMotion.pressScale`).
- **Accessibility, 48dp Touch Target & `testID`:** Wrapped in `React.memo` + `Pressable` (`>= 72 × 96 dp`), `accessibilityRole="button"`, `accessibilityLabel={name}`, `testID={`categories.subcategory.${id}`}`.
- **RTL Mirroring:** 3-column `FlatList` populates right-to-left natively in AR; centered thumbnail + text require zero directional overrides.
- **Paired Right-Pane Header (`CategoryHeroBanner`):** Rendered directly above the 3-column `SubcategoryGridTile` grid inside `CategoriesTab` (`height: 100`, `borderRadius: AppRadii.md`, `AppImage` + `AppColors.scrimDark` legibility scrim + category title `AppTypography.titleSmall` in `AppColors.textInverse` + compact `AppButton` `variant="compact"` `"Shop Now"` with `borderRadius: AppRadii.sm` and `testID="categories.hero.shopNow"`, start-aligned in LTR/RTL).

---

### 16. `ProductCard`

Core merchandising tile rendered in Home horizontal carousels (Screen 4) and 2-column `ProductListScreen` grids (Screen 7). Wrapped in `React.memo` for 60fps scrolling (`AGENT.md` §18).

- **Target Path:** `lib/features/commerce/components/ProductCard.tsx`
- **TypeScript Props Contract:**
  ```ts
  export interface ProductCardProps {
    id: string;
    title: string;
    subtitle?: string;
    imageUri: string;
    formattedPrice: string;            // from AppFormatters.formatCurrency (e.g., "EGP 1,200")
    formattedOriginalPrice?: string;   // optional strikethrough pre-discount price
    ratingAverage: number;             // e.g., 4.8
    isWishlisted: boolean;
    isAddingToCart?: boolean;          // optional per-item busy guard
    layout?: 'grid' | 'horizontal';    // default: 'grid' ('horizontal' fixes width to 168dp)
    onPress: (productId: string) => void;
    onToggleWishlist: (productId: string) => void;
    onAddToCart: (productId: string) => void;
    testIDPrefix?: string;             // e.g., 'home.product' | 'productList.card'
  }
  ```
- **Exact Token Mappings (`AppComponentTokens.productCard`):**
  - Shell: `backgroundColor: AppColors.surface`, `borderRadius: AppRadii.lg` (`16`), `borderWidth: AppBorderWidths.medium` (`1.5`), `borderColor: AppColors.borderMuted` (`rgba(0, 65, 130, 0.30)`), `overflow: 'hidden'`, `width: layout === 'horizontal' ? 168 : undefined`, `flex: layout === 'grid' ? 1 : undefined`.
  - Image slot: `height: 128`, `width: '100%'`, `AppImage` (`resizeMode="cover"`).
  - Floating Wishlist Heart button: `position: 'absolute'`, `top: AppSpacing.xs` (`8`), `end: AppSpacing.xs` (`8`), `width: 30`, `height: 30`, `borderRadius: AppRadii.pill`, `backgroundColor: AppColors.surface`, `...AppShadows.floatingBadge`, centered `Ionicons` (`isWishlisted ? 'heart' : 'heart-outline'`, `AppIconSizes.sm` `18`, `color: AppColors.primary`).
  - Content area: `padding: AppSpacing.cardPaddingCompact` (`8`), `gap: AppSpacing.xxs` (`4`).
  - Title & optional subtitle: `AppTypography.bodyMedium`, `color: AppColors.textPrimary`, `numberOfLines={subtitle ? 1 : 2}`; subtitle `AppTypography.bodySmall`, `color: AppColors.textPrimary`, `numberOfLines={1}`.
  - Price row: `flexDirection: 'row'`, `alignItems: 'baseline'`, `flexWrap: 'wrap'`, `gap: AppSpacing.xs`; current price `AppTypography.priceCard` (`AppColors.textPrimary`), strikethrough price `AppTypography.priceStrikethrough` (`AppColors.priceStrikethrough`, 4.77:1 AA), `maxFontSizeMultiplier={AppFontScaling.cappedCard}`.
  - Footer row: `flexDirection: 'row'`, `alignItems: 'center'`, `justifyContent: 'space-between'`, `marginTop: AppSpacing.xxs`.
    - Rating group: `flexDirection: 'row'`, `alignItems: 'center'`, `gap: AppSpacing.xxs`, localized `t('products.review', { rating })` (`AppTypography.bodySmall`, `AppColors.textPrimary`, `maxFontSizeMultiplier={AppFontScaling.cappedCard}`) + `Ionicons` `star` (`AppIconSizes.xs` `14`, `AppColors.ratingStar` `#FDD835`).
    - Circular `+` Add-to-Cart FAB: `width: 30`, `height: 30`, `borderRadius: AppRadii.pill`, `backgroundColor: AppColors.primary`, centered `Ionicons` `add` (`AppIconSizes.sm` `18`, `AppColors.textInverse`).
- **States:**
  - `default`: Unfilled `heart-outline`, `#004182` `+` FAB.
  - `wishlisted`: Filled `heart` (`AppColors.primary`), spring pop (`AppMotion.fast`).
  - `cardPressed`: `opacity: AppOpacity.pressed`.
  - `addFabPressed / loading`: `AppColors.primaryPressed`; while `isAddingToCart`, disables FAB and shows small `AppColors.textInverse` `ActivityIndicator`.
- **Accessibility, 48dp Touch Target & `testID`:**
  - Floating heart button and `+` FAB BOTH apply `hitSlop={AppTouchTargets.hitSlopCompact}` (`{ top: 9, bottom: 9, left: 9, right: 9 }` expanding `30dp` → `48 × 48 dp`!) and stop event propagation (`e.stopPropagation()`).
  - Heart button: `accessibilityRole="button"`, `accessibilityState={{ selected: isWishlisted }}`, localized label (`"Add to wishlist"` / `"Remove from wishlist"`).
  - `+` FAB: `accessibilityRole="button"`, `accessibilityState={{ busy: isAddingToCart }}`, localized label (`"Add {{title}} to cart"`).
  - `testID`s: `${testIDPrefix}.${id}`, `${testIDPrefix}.wishlist.${id}`, `${testIDPrefix}.addToCart.${id}` (maps cleanly to `home.product.*` and `productList.card.*` in `screens.md`).
- **RTL Mirroring:** Floating heart uses logical `end: AppSpacing.xs` (top-right in EN, top-left in AR). Price row and footer row mirror automatically via `flexDirection: 'row'` (`+` FAB anchors bottom-left in AR). Neither `heart`, `star`, nor `add` mirrors.

---

### 17. `QuantityStepper`

Compact navy pill stepper (`- count +`) shared by `ProductDetailsScreen` (Screen 8) and `CartItemCard` (Screen 9).

- **Target Path:** `lib/features/commerce/components/QuantityStepper.tsx`
- **TypeScript Props Contract:**
  ```ts
  export interface QuantityStepperProps {
    quantity: number;
    min?: number;              // default: 1
    max?: number;              // optional stock cap
    disabled?: boolean;        // default: false
    isUpdating?: boolean;      // default: false
    onIncrement: () => void;
    onDecrement: () => void;
    testIDPrefix: string;      // e.g., 'productDetails.stepper' | 'cart.item.stepper'
    itemIdSuffix?: string;     // optional '.<productId>' for list disambiguation
  }
  ```
- **Exact Token Mappings (`AppComponentTokens.quantityStepper`):**
  - Pill shell: `flexDirection: 'row'`, `alignItems: 'center'`, `justifyContent: 'space-between'`, `height: 40`, `minWidth: 112`, `paddingHorizontal: AppSpacing.sm` (`12`), `borderRadius: AppRadii.pill`, `backgroundColor: AppColors.primary` (`#004182`), `gap: AppSpacing.md`.
  - Decrement / Increment icons: `Ionicons` `remove-circle-outline` & `add-circle-outline`, `AppIconSizes.sm` (`18`) or `AppIconSizes.md` (`22`), `color: AppColors.textInverse`.
  - Count text: `AppTypography.bodyLarge` (`16sp`/500), `color: AppColors.textInverse`, `fontVariant: ['tabular-nums']`, `maxFontSizeMultiplier={AppFontScaling.cappedNav}`.
- **States:**
  - `default`: Both `-` and `+` enabled.
  - `atMin` (`quantity <= min`): Decrement button dims to `AppOpacity.disabled` (`0.45`) and sets `disabled={true}` (unless cart allows decrement-to-delete, in which case pass `min={0}`).
  - `atMax` (`max !== undefined && quantity >= max`): Increment button dims to `AppOpacity.disabled` and disables.
  - `pressed`: Active icon background shifts to `AppColors.primaryPressed` (`AppMotion.fast`).
  - `disabled / isUpdating`: Whole pill dims to `AppOpacity.muted` while pending non-optimistic lock.
- **Accessibility, 48dp Touch Target & `testID`:**
  - `-` and `+` `Pressable`s expand vertically/horizontally via `hitSlop={AppTouchTargets.hitSlopIcon24}` so each control achieves `>= 48 × 48 dp` tap area despite the `40dp` capsule height.
  - Count label sets `accessibilityLiveRegion="polite"` so screen readers announce updated quantity.
  - `testID`s (with optional `suffix = itemIdSuffix ? `.${itemIdSuffix}` : ''`): `${testIDPrefix}.decrement${suffix}`, `${testIDPrefix}.increment${suffix}`, `${testIDPrefix}.count${suffix}`.
- **RTL Mirroring:** `flexDirection: 'row'` flips `-` and `+` cleanly in AR; `-` and `+` glyphs never mirror. Format numeral via `AppFormatters.formatNumber(quantity)`.

---

### 18. `CartItemCard`

Horizontal line-item card on `CartScreen` (Screen 9) displaying rounded thumbnail, title, color/size meta, trash delete button, formatted price, and inline `QuantityStepper`.

- **Target Path:** `lib/features/commerce/components/CartItemCard.tsx`
- **TypeScript Props Contract:**
  ```ts
  export interface CartItemCardProps {
    productId: string;
    title: string;
    imageUri: string;
    colorHex?: string;           // swatch hex token (e.g., AppColors.swatchOrange)
    colorLabel?: string;         // localized color name
    sizeLabel?: string;          // e.g., "40"
    formattedPrice: string;      // via AppFormatters.formatCurrency
    quantity: number;
    maxQuantity?: number;
    isMutating?: boolean;
    onPress: (productId: string) => void;
    onDelete: (productId: string) => void;
    onIncrement: (productId: string) => void;
    onDecrement: (productId: string) => void;
  }
  ```
- **Exact Token Mappings:**
  - Card shell: `flexDirection: 'row'`, `height: 114`, `backgroundColor: AppColors.surface`, `borderRadius: AppRadii.lg` (`16`), `borderWidth: AppBorderWidths.thin` (`1`), `borderColor: AppColors.borderMuted`, `overflow: 'hidden'`.
  - Thumbnail: `width: 120`, `height: '100%'`, `AppImage` (`resizeMode="cover"`), `borderRadius: AppRadii.lg`, `borderEndWidth: AppBorderWidths.thin`, `borderColor: AppColors.borderMuted`.
  - Content column: `flex: 1`, `padding: AppSpacing.cardPadding` (`12`), `justifyContent: 'space-between'`.
  - Top row: Title (`AppTypography.titleSmall`, `AppColors.textPrimary`, `flex: 1`, `numberOfLines={1}`) + Delete `Pressable` (`Ionicons` `trash-outline`, `AppIconSizes.md` `22`, `AppColors.textPrimary`, turns `AppColors.error` when pressed).
  - Meta row: Optional `14 × 14 dp` color dot (`borderRadius: AppRadii.pill`, `backgroundColor: colorHex`, `borderWidth: AppBorderWidths.hairline`, `borderColor: AppColors.borderSubtle`) + localized `t('cart.variantMeta', { color, size })` (`AppTypography.bodyMedium`, `AppColors.textSecondary`, `numberOfLines={1}`).
  - Bottom row: `formattedPrice` (`AppTypography.priceCurrent`, `AppColors.textPrimary`) + `QuantityStepper` (`testIDPrefix="cart.item.stepper"`, `itemIdSuffix={productId}`).
- **States:** `default` | `pressed` (`opacity: AppOpacity.pressed`) | `mutating` (subtle opacity feedback on delete rollback; optimistic updates keep stepper responsive per `AGENT.md` §13).
- **Accessibility, 48dp Touch Target & `testID`:**
  - Trash button uses `hitSlop={AppTouchTargets.hitSlopIcon24}` (`>= 48 × 48 dp`), `accessibilityRole="button"`, `accessibilityLabel={t('cart.removeItem', { title })}`.
  - `testID`s: `cart.item.<productId>`, `cart.item.delete.<productId>`, `cart.item.stepper.decrement.<productId>`, `cart.item.stepper.increment.<productId>`.
- **RTL Mirroring:** Logical `borderEndWidth` and `flexDirection: 'row'` automatically place the thumbnail on the right and content column on the left in AR. `trash-outline` never mirrors.

---

### 19. `WishlistItemCard`

Horizontal saved-item card on `FavoriteTab` (Screen 10) with floating filled heart remove button, color meta, current + strikethrough price, and compact `"Add to Cart"` pill CTA.

- **Target Path:** `lib/features/commerce/components/WishlistItemCard.tsx`
- **TypeScript Props Contract:**
  ```ts
  export interface WishlistItemCardProps {
    productId: string;
    title: string;
    imageUri: string;
    colorHex?: string;
    colorLabel?: string;
    formattedPrice: string;
    formattedOriginalPrice?: string;
    isAddingToCart?: boolean;     // per-item pending state (AGENT.md §13)
    onPress: (productId: string) => void;
    onRemoveWishlist: (productId: string) => void;
    onAddToCart: (productId: string) => void;
  }
  ```
- **Exact Token Mappings:**
  - Card shell: `flexDirection: 'row'`, `minHeight: 114`, `backgroundColor: AppColors.surface`, `borderRadius: AppRadii.lg` (`16`), `borderWidth: AppBorderWidths.thin` (`1`), `borderColor: AppColors.borderMuted`, `overflow: 'hidden'`.
  - Thumbnail: `width: 120`, `minHeight: 114`, `AppImage` (`resizeMode="cover"`), `borderRadius: AppRadii.lg`, `borderEndWidth: AppBorderWidths.thin`, `borderColor: AppColors.borderMuted`.
  - Content column: `flex: 1`, `padding: AppSpacing.cardPadding` (`12`), `justifyContent: 'space-between'`.
  - Top row: Title (`AppTypography.titleSmall`, `AppColors.textPrimary`, `flex: 1`, `numberOfLines={1}`) + floating circular filled heart button (`width: 30`, `height: 30`, `borderRadius: AppRadii.pill`, `backgroundColor: AppColors.surface`, `...AppShadows.floatingBadge`, `Ionicons` `heart`, `AppIconSizes.sm` `18`, `color: AppColors.primary`).
  - Meta row: `14 × 14 dp` color swatch dot (`AppRadii.pill`) + color label (`AppTypography.bodyMedium`, `AppColors.textSecondary`, `gap: AppSpacing.xxs`).
  - Bottom row: `flexDirection: 'row'`, `alignItems: 'center'`, `justifyContent: 'space-between'`, `gap: AppSpacing.xs`.
    - Price group (`flexShrink: 1`, `flexWrap: 'wrap'`, `flexDirection: 'row'`, `alignItems: 'baseline'`, `gap: AppSpacing.xs`): `formattedPrice` (`AppTypography.priceCurrent`, `AppColors.textPrimary`) + optional `formattedOriginalPrice` (`AppTypography.priceStrikethrough`, `AppColors.priceStrikethrough`).
    - CTA: `AppButton` (`variant="compact"`, `title={t('wishlist.addToCart')}`, `isLoading={isAddingToCart}`).
- **States:** `default` | `addingToCart` (per-item spinner inside compact `AppButton` while other cards stay interactive) | `pressed` (`opacity: AppOpacity.pressed`).
- **Accessibility, 48dp Touch Target & `testID`:**
  - Heart button applies `hitSlop={AppTouchTargets.hitSlopCompact}` (`>= 48 × 48 dp`), `accessibilityRole="button"`, `accessibilityLabel={t('wishlist.removeItem', { title })}`.
  - Compact `"Add to Cart"` button expands tap height to `>= 48dp` via `hitSlopStandard`.
  - `testID`s: `wishlist.item.<productId>`, `wishlist.item.remove.<productId>`, `wishlist.item.addToCart.<productId>`.
- **RTL Mirroring:** Mirrors naturally via logical flex and `borderEndWidth`; `flexShrink: 1` on price group prevents collision with `"أضف إلى السلة"` on narrow 360dp Arabic screens.

---

### 20. `SizeSelector`

Horizontal row of circular size chips (`38`, `39`, `40`, `41`, `42` or apparel sizes) on `ProductDetailsScreen` (Screen 8).

- **Target Path:** `lib/features/commerce/components/SizeSelector.tsx`
- **TypeScript Props Contract:**
  ```ts
  export interface SizeOption {
    value: string;
    available?: boolean;        // default: true
  }

  export interface SizeSelectorProps {
    sizes: readonly SizeOption[];
    selectedSize: string | null;
    onSelectSize: (size: string) => void;
    testIDPrefix?: string;      // default: 'productDetails.size'
  }
  ```
- **Exact Token Mappings:**
  - Row container: `flexDirection: 'row'`, `flexWrap: 'wrap'`, `gap: AppSpacing.xs` (`8`).
  - Chip circle: `minWidth: 36`, `height: 36`, `paddingHorizontal: AppSpacing.xs`, `borderRadius: AppRadii.pill`, `alignItems: 'center'`, `justifyContent: 'center'`.
  - Selected chip: `backgroundColor: AppColors.primary`, label `AppTypography.bodyMedium` (`fontWeight: '600'`), `color: AppColors.textInverse`.
  - Unselected chip: `backgroundColor: 'transparent'`, label `AppTypography.bodyMedium`, `color: AppColors.textPrimary`, `maxFontSizeMultiplier={AppFontScaling.cappedNav}`.
- **States:** `unselected` | `selected` (`#004182` circle fill, `AppMotion.fast`) | `pressed` (`AppColors.primaryTint`) | `unavailable` (`disabled={true}`, `opacity: AppOpacity.disabled`, subtle strikethrough).
- **Accessibility, 48dp Touch Target & `testID`:**
  - Each `36dp` chip applies `hitSlop={AppTouchTargets.hitSlopStandard}` (`52 × 52 dp >= 48dp`), `accessibilityRole="radio"`, `accessibilityState={{ selected, disabled: !available }}`, `accessibilityLabel={t('products.sizeOption', { size: item.value })}`.
  - `testID`: `${testIDPrefix}.${item.value}` (matches `productDetails.size.<value>` in `screens.md`).
- **RTL Mirroring:** `flexDirection: 'row'` starts options from right in AR; size numerals remain legible without mirroring.

---

### 21. `ColorSwatchSelector`

Horizontal row of circular color swatches with adaptive-contrast checkmark on `ProductDetailsScreen` (Screen 8).

- **Target Path:** `lib/features/commerce/components/ColorSwatchSelector.tsx`
- **TypeScript Props Contract:**
  ```ts
  export interface ColorSwatchOption {
    value: string;              // stable ID/slug (e.g., 'red', 'black')
    label: string;              // localized color name for a11y
    hex: string;                // canonical swatch token (e.g., AppColors.swatchRed)
    isLightSwatch?: boolean;    // true for bright/white/coral swatches requiring dark checkmark
    available?: boolean;        // default: true
  }

  export interface ColorSwatchSelectorProps {
    colors: readonly ColorSwatchOption[];
    selectedColor: string | null;
    onSelectColor: (value: string) => void;
    testIDPrefix?: string;      // default: 'productDetails.color'
  }
  ```
- **Exact Token Mappings:**
  - Row container: `flexDirection: 'row'`, `flexWrap: 'wrap'`, `gap: AppSpacing.xs` (`8`).
  - Swatch circle: `width: 35`, `height: 35`, `borderRadius: AppRadii.pill`, `backgroundColor: option.hex`, `borderWidth: AppBorderWidths.thin`, `borderColor: AppColors.borderSubtle`, `alignItems: 'center'`, `justifyContent: 'center'`.
  - Active checkmark: `Ionicons` `checkmark`, `AppIconSizes.xs` (`14`), `color: option.isLightSwatch ? AppColors.textPrimary : AppColors.textInverse` (strictly enforces WCAG AA contrast per `tokens.md` §3.3 Swatch Checkmark Rule).
- **States:** `unselected` | `selected` (checkmark visible, `AppMotion.fast`) | `pressed` (scale `AppMotion.pressScale`) | `unavailable` (`disabled={true}`, `opacity: AppOpacity.disabled`).
- **Accessibility, 48dp Touch Target & `testID`:**
  - Each `35dp` swatch adds `hitSlop={AppTouchTargets.hitSlopStandard}` (`51 × 51 dp >= 48dp`), `accessibilityRole="radio"`, `accessibilityState={{ selected, disabled: !available }}`, `accessibilityLabel={option.label}`.
  - `testID`: `${testIDPrefix}.${option.value}` (matches `productDetails.color.<value>` in `screens.md`).
- **RTL Mirroring:** Swatch list flows right-to-left naturally via `flexDirection: 'row'`. `checkmark` icon never mirrors.

---

### 22. `StickyCheckoutBar`

Pinned safe-area bottom action bar on `ProductDetailsScreen` (Screen 8: `"Total price"` + `"Add to cart"`) and `CartScreen` (Screen 9: `"Total price"` + `"Check Out"`).

- **Target Path:** `lib/features/commerce/components/StickyCheckoutBar.tsx`
- **TypeScript Props Contract:**
  ```ts
  export interface StickyCheckoutBarProps {
    totalLabel: string;                 // localized t('common.totalPrice')
    formattedTotalPrice: string;        // via AppFormatters.formatCurrency
    ctaLabel: string;                   // "Add to cart" | "Check Out"
    onPressCta: () => void;
    leadingIcon?: string;               // e.g., 'cart-outline' on Product Details
    trailingIcon?: string;              // e.g., 'arrow-forward' on Cart
    mirrorTrailingIconInRtl?: boolean;  // true for 'arrow-forward'
    isLoading?: boolean;
    disabled?: boolean;
    ctaTestID: string;                  // 'productDetails.button.addToCart' | 'cart.button.checkout'
    totalTestID?: string;               // optional total price assertion hook
  }
  ```
- **Exact Token Mappings (`AppComponentTokens.stickyCheckoutBar`):**
  - Container: `backgroundColor: AppColors.surface`, `borderTopWidth: AppBorderWidths.hairline`, `borderTopColor: AppColors.borderSubtle`, `...AppShadows.stickyBar`, `paddingHorizontal: AppSpacing.screenGutter` (`16`), `paddingTop: AppSpacing.md` (`16`), `paddingBottom: Math.max(insets.bottom, AppSpacing.md)`, `flexDirection: 'row'`, `alignItems: 'center'`, `gap: AppSpacing.xl` (`24`).
  - Total column: `gap: AppSpacing.xxs` (`4`), `minWidth: 100`.
    - `totalLabel`: `AppTypography.bodyLarge`, `color: AppColors.textSecondary`.
    - `formattedTotalPrice`: `AppTypography.titleSmall` (`fontVariant: ['tabular-nums']`), `color: AppColors.textPrimary`.
  - Primary CTA: `AppButton` (`flex: 1`, `variant="primary"`, `borderRadius: AppRadii.pill`, `minHeight: 52`, `leadingIcon` / `trailingIcon`, `mirrorTrailingIconInRtl`).
- **States:** `default` | `loading` (spinner inside CTA `AppButton`, disabled) | `disabled` (e.g., out-of-stock or unvalidated cart) | `hidden` (caller omits on empty Cart).
- **Accessibility, 48dp Touch Target & `testID`:**
  - Total price text uses `accessibilityLiveRegion="polite"` so quantity stepper updates announce the new total automatically.
  - CTA button enforces `minHeight: 52` (`>= 48dp`) and carries explicit `ctaTestID` (`productDetails.button.addToCart` / `cart.button.checkout`).
- **RTL Mirroring:** Total column anchors at start (right in AR) and pill CTA anchors at end (left in AR) via `flexDirection: 'row'`. Trailing `arrow-forward` mirrors in AR (`mirrorTrailingIconInRtl={true}`); leading `cart-outline` never mirrors.

---

## Quick Verification Index

| Component | Target Location | Catalogue (`docs/04`)? | Primary Screens |
| --- | --- | --- | --- |
| `AppButton` | `lib/core/components/AppButton.tsx` | Yes | 2, 3, 4, 5, 6, 8, 9, 10, 11 |
| `AppTextField` | `lib/core/components/AppTextField.tsx` | Yes | 2, 3, 11 |
| `AppImage` | `lib/core/components/AppImage.tsx` | Yes | 4, 5, 6, 7, 8, 9, 10 |
| `RouteSearchHeader` | `lib/core/components/RouteSearchHeader.tsx` | Yes | 4, 5, 6, 7, 10 |
| `BottomTabBar` | `lib/core/components/BottomTabBar.tsx` | Yes | 4, 5, 6, 7, 10, 11 |
| `StackAppBar` | `lib/core/components/StackAppBar.tsx` | Yes | 8, 9 |
| `DefaultErrorView` | `lib/core/components/defaults/DefaultErrorView.tsx` | Yes | 4–11 |
| `EmptyStateView` | `lib/core/components/defaults/EmptyStateView.tsx` | Yes | 4–11 |
| `ProductGridShimmer` / `CategoryListShimmer` / `RowShimmer` / `BannerShimmer` | `lib/core/components/shimmer/*.tsx` | Yes | 4–11 |
| `Toaster` | `lib/core/utils/Toaster.ts` | Yes | 2–11 |
| `BottomSheetHost` | `lib/core/utils/BottomSheetHost.ts` | Yes | 9, 11 |
| `PromoBannerCarousel` | `lib/features/commerce/components/PromoBannerCarousel.tsx` | Feature-only | 4 |
| `CategoryCircleItem` | `lib/features/commerce/components/CategoryCircleItem.tsx` | Feature-only | 4 |
| `CategorySidebarRail` | `lib/features/commerce/components/CategorySidebarRail.tsx` | Feature-only | 5, 6 |
| `SubcategoryGridTile` | `lib/features/commerce/components/SubcategoryGridTile.tsx` | Feature-only | 5, 6 |
| `ProductCard` | `lib/features/commerce/components/ProductCard.tsx` | Feature-only | 4, 7 |
| `QuantityStepper` | `lib/features/commerce/components/QuantityStepper.tsx` | Feature-only | 8, 9 |
| `CartItemCard` | `lib/features/commerce/components/CartItemCard.tsx` | Feature-only | 9 |
| `WishlistItemCard` | `lib/features/commerce/components/WishlistItemCard.tsx` | Feature-only | 10 |
| `SizeSelector` | `lib/features/commerce/components/SizeSelector.tsx` | Feature-only | 8 |
| `ColorSwatchSelector` | `lib/features/commerce/components/ColorSwatchSelector.tsx` | Feature-only | 8 |
| `StickyCheckoutBar` | `lib/features/commerce/components/StickyCheckoutBar.tsx` | Feature-only | 8, 9 |
