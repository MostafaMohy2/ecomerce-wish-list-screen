# Route E-Commerce — 11-Screen Visual & Layout Reference (`Ecommerce_Wishlist`)

> **Complete screen-by-screen UI blueprint** covering all 11 Route E-Commerce mockup screens.
> Consumed by `business-analyst` (PRD/HLD), `mobile-architect` (LLD/SWD), `react-native-developer` (implementation), and `mobile-qa-engineer` (RNTL + Appium visual & `testID` verification).
>
> **Cross-References:** All token names match [`./tokens.md`](./tokens.md) verbatim (`AppColors`, `AppTypography`, `AppSpacing`, `AppRadii`, `AppShadows`, `AppIconSizes`, `AppMotion`, `AppBorderWidths`, `AppTouchTargets`). All component contracts live in [`./components.md`](./components.md).

---

## Screen Inventory & Navigation Map

| # | Mockup Screen | Component / Route Name | Stack | Top Chrome | Bottom Chrome | Primary Data Source |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Splash Screen | `SplashScreen` | Boot Gate (pre-nav) | None (translucent light bar) | None | `useAuthSessionStore.hydrate()` |
| 2 | Sign In | `LoginScreen` | `AuthStack` | None (light StatusBar) | None | `useLogin()` → `useLoginMutation` |
| 3 | Sign Up | `RegistrationScreen` | `AuthStack` | None (light StatusBar) | None | `useRegister()` → `useRegisterMutation` |
| 4 | Home | `HomeTab` (`HomeScreen`) | `AppStack` → `HomeTabParamList` | `RouteSearchHeader` | `BottomTabBar` (Home active) | `useBannersQuery`, `useCategoriesQuery`, `useProductsQuery` (by section) |
| 5 | Categories — Men's Fashion | `CategoriesTab` (`HomeScreen`) | `AppStack` → `HomeTabParamList` | `RouteSearchHeader` | `BottomTabBar` (Categories active) | `useCategoriesQuery`, `useSubcategoriesQuery(catId)` |
| 6 | Categories — Women's Fashion | `CategoriesTab` (active variant) | `AppStack` → `HomeTabParamList` | `RouteSearchHeader` | `BottomTabBar` (Categories active) | `useCategoriesQuery`, `useSubcategoriesQuery(womenId)` |
| 7 | Product List | `ProductListScreen` | `AppStack` (or Categories nested stack) | `RouteSearchHeader` (or stack back + search) | `BottomTabBar` (when in Categories stack) | `useProductsInfiniteQuery(filters)` |
| 8 | Product Details | `ProductDetailsScreen` | `AppStack` | Stack App Bar (`←`, Title, Search, Cart) | `StickyCheckoutBar` (`Add to cart`) | `useProductDetailsQuery(productId)` |
| 9 | Cart | `CartScreen` | `AppStack` | Stack App Bar (`←`, Title, Search, Cart) | `StickyCheckoutBar` (`Check Out`) | `useCartQuery`, `useUpdateCartQtyMutation`, `useRemoveCartItemMutation` |
| 10 | Wishlist | `FavoriteTab` (`HomeScreen`) | `AppStack` → `HomeTabParamList` | `RouteSearchHeader` | `BottomTabBar` (Wishlist active) | `useWishlistQuery`, `useToggleWishlistMutation`, `useAddToCartMutation` |
| 11 | Account | `ProfileTab` (`HomeScreen`) | `AppStack` → `HomeTabParamList` | Brand `Route` logo only (no search/cart) | `BottomTabBar` (Profile active) | `useProfileQuery`, `useUpdateProfileMutation`, `useAuthSessionStore` |

### Global Screen Rules (Apply to All 11 Screens)

- **Safe Area:** Always wrap screens with `SafeAreaView` from `react-native-safe-area-context` (never deprecated `SafeAreaView` from `react-native`).
- **Layout Containers:** Import `View` and `ScrollView` directly from `react-native` (never `Animated.View` / `Animated.ScrollView` when static).
- **Navigation Props:** Strictly typed with `NativeStackScreenProps<RootStackParamList, '<Screen>'>` or `CompositeScreenProps` — primitive IDs only in route params (`AGENT.md` §§9.5, 19).
- **Virtualization:** Never render > 20 items via `.map()` in a `ScrollView`; use `FlatList` or `@shopify/flash-list` with stable `keyExtractor={item => item.id}` (`AGENT.md` §18).
- **Strings & Formatting:** Zero raw English/Arabic literals in JSX; use `useTranslation()` (`en.json` + `ar.json`) and `AppFormatters` (`formatCurrency`, `formatNumber`) everywhere (`AGENT.md` §§5, 6).
- **Touch Targets & `testID`:** Every interactive control meets `>= 48 × 48 dp` (`AppTouchTargets`) and carries deterministic `testID` + localized `accessibilityLabel` for RNTL and Appium QA.

---

## Screen 1 — Splash Screen (`SplashScreen`)

### 1.1 Route & Auth Stack
- **Stack:** Root Boot Gate (`App.tsx` / `RootNavigator.tsx`) rendered while `useAuthSessionStore.isHydrating === true` (`AGENT.md` §16). Never pushed onto a navigation back stack.
- **Native Sync:** Mirrors native iOS `LaunchScreen.storyboard` and Android `SplashScreen` theme to eliminate white flash on cold start.
- **StatusBar:** `barStyle="light-content"`, `translucent={true}`, `backgroundColor="transparent"`.
- **SafeArea:** Full-bleed background (`edges={[]}`); centered logo respects center viewport.

### 1.2 Layout Structure
```
View (flex: 1, AppColors.primary)
├── RadialGlowTop (react-native-svg RadialGradient at top-center, splashGlowInner -> splashGlowOuter)
├── RadialGlowBottom (react-native-svg RadialGradient at bottom-center, splashGlowInner -> splashGlowOuter)
└── View (centered vertically & horizontally)
    └── Image (AppAssets.routeLogoWhite, width ~62%, resizeMode="contain")
```
- No spinner or progress bar — `useAuthSessionStore.getState().hydrate()` reads Keychain token + initializes locale rapidly and transitions structurally to `AppStack` or `AuthStack`.

### 1.3 Token Usage
- Background: `AppColors.primary` (`#004182`)
- Ambient top/bottom glow blooms: `AppColors.splashGlowInner` (`rgba(255, 255, 255, 0.45)`) → `AppColors.splashGlowOuter` (`rgba(125, 162, 199, 0.00)`)
- Transition exit fade: `AppMotion.normal` (`250ms`) on UI thread (`useNativeDriver: true`)

### 1.4 Interactive Elements & `testID` Pattern
- Non-interactive boot gate (`accessibilityRole="image"` on logo with `accessibilityLabel={t('common.brandName')}`).
- `testID`: `splash.container`, `splash.logo`.

### 1.5 States
- **Loading (Hydration):** Renders static brand logo over radial-glow canvas while Keychain + `i18n` hydrate. No `ActivityIndicator`.
- **Populated / Resolved:** Structurally swaps to `AppStack` (`isAuthenticated === true`) or `AuthStack` (`isAuthenticated === false`).
- **Empty:** N/A.
- **Error:** If Keychain read fails, treat safely as unauthenticated (`signOut()`), log sanitized error via `AppLogger.w`, and mount `AuthStack`.

### 1.6 EN (LTR) & AR (RTL) Rules
- Symmetrical centered composition; `Route` wordmark never mirrors.
- `I18nManager.allowRTL(true)` + saved `StorageKeys.appLanguage` applied during boot hydration before mounting navigators.

---

## Screen 2 — Sign In (`LoginScreen`)

### 2.1 Route & Auth Stack
- **Stack:** `AuthStack` → route `'LoginScreen'` (params: `undefined`).
- **File:** `lib/features/auth/screens/LoginScreen.tsx` (logic in `lib/features/auth/hooks/useLogin.ts`).
- **StatusBar:** `barStyle="light-content"`, `backgroundColor={AppColors.primary}`.
- **SafeArea:** `SafeAreaView` (`react-native-safe-area-context`, `edges={['top', 'bottom']}`).

### 2.2 Layout Structure
```
SafeAreaView (AppTheme.authScreen — AppColors.primary)
└── KeyboardAvoidingView (behavior: iOS 'padding' / Android 'height')
    └── ScrollView (keyboardShouldPersistTaps="handled", contentContainerStyle paddingHorizontal: AppSpacing.screenGutter)
        ├── Brand Logo (AppAssets.routeLogoWhite, width '50%', alignSelf 'center', marginTop: AppSpacing.xxl)
        ├── Welcome Block (marginTop: AppSpacing.xxl)
        │   ├── Text ("Welcome Back To Route", AppTypography.titleLarge, AppColors.textInverse)
        │   └── Text ("Please sign in with your mail", AppTypography.bodyLarge, AppColors.textInverseMuted, marginTop: AppSpacing.xs)
        ├── Form Fields (gap: AppSpacing.lg, marginTop: AppSpacing.xl)
        │   ├── AppTextField (variant="inverse", label=Email/User Name, autoCapitalize="none", keyboardType="email-address")
        │   └── AppTextField (variant="inverse", label=Password, isPassword, eye visibility toggle, returnKeyType="done")
        ├── Pressable ("Forgot password", alignSelf: 'flex-end', minHeight: 48, marginTop: AppSpacing.xs)
        ├── AppButton (variant="inverse", title="Login", marginTop: AppSpacing.xxl, isLoading={isSubmitting})
        └── Pressable ("Don't have an account? Create Account", alignSelf: 'center', minHeight: 48, marginTop: AppSpacing.lg)
```
> **Starter Code Discrepancies to Fix:** Existing `LoginScreen.tsx` has hardcoded demo credentials in `useState`, hardcoded absolute path `/Users/.../route_logo.png`, deprecated RN `SafeAreaView`, raw `"red"` error text (2.53:1 contrast FAIL on `#004182`), no `ForgotPasswordScreen` link, and no `KeyboardAvoidingView`/`ScrollView`. Also note: mockup shows `"User Name"` while backend `/api/v1/auth/signin` authenticates by `email` — localize field label as `auth.emailLabel` per approved PRD.

### 2.3 Token Usage
- Screen background: `AppColors.primary`
- Heading: `AppTypography.titleLarge` + `AppColors.textInverse`
- Subtitle & labels: `AppTypography.bodyLarge` + `AppColors.textInverseMuted` / `AppColors.textInverse`
- Inputs: `AppColors.surface` fill, `AppRadii.lg` (`16`), `AppColors.textPrimary` value, `AppColors.textPlaceholder` placeholder
- Validation error text: `AppTypography.bodySmall` + `AppColors.errorOnPrimary` (`#FFD6D6`, 7.62:1 AA) + `AppColors.borderErrorOnPrimary`
- CTA Button: `AppColors.surface` fill, `AppColors.primary` label (`AppTypography.buttonLabel`), `AppRadii.lg` (`16`), `minHeight: 56` (`>= AppTouchTargets.minSize`)
- Links: `AppTypography.bodyLarge` + `AppColors.textInverse`

### 2.4 Interactive Elements & `testID` Pattern
| Control | Action | Touch Target | `testID` |
| --- | --- | --- | --- |
| Email input | Updates email; `onSubmitEditing` focuses password | `minHeight: 56` | `login.input.email` |
| Password input | Updates password; `onSubmitEditing` submits | `minHeight: 56` | `login.input.password` |
| Password eye button | Toggles `secureTextEntry` (`eye-off-outline` / `eye-outline`) | `48 × 48` (`hitSlopIcon24`) | `login.button.togglePassword` |
| Forgot password link | `navigation.navigate('ForgotPasswordScreen')` | `minHeight: 48` | `login.link.forgotPassword` |
| Login CTA | Validates via `Validation.*`, invokes `useLoginMutation` | `minHeight: 56` | `login.button.submit` |
| Create account link | `navigation.navigate('RegistrationScreen')` | `minHeight: 48` | `login.link.createAccount` |

### 2.5 States
- **Loading:** No shimmer (static form). Submit button sets `isLoading={isSubmitting}` + `disabled={isSubmitting}` showing inline `ActivityIndicator` (`color={AppColors.primary}`) inside `AppButton` (`AGENT.md` §§12, 17). No optimistic auth navigation (`AGENT.md` §13).
- **Populated:** Interactive form with live or on-blur `Validation.validateEmail` / `Validation.validatePassword` feedback.
- **Empty:** Initial clean empty fields (`''`) — never prefilled demo credentials.
- **Error:** Inline field errors below each input (`AppColors.errorOnPrimary`, `accessibilityLiveRegion="polite"`). Server/network errors (401 invalid credentials, offline) display via `Toaster.showError(error.message)`.

### 2.6 EN (LTR) & AR (RTL) Rules
- Welcome headings, labels, and text inputs align to start (`textAlign: 'auto'`).
- `"Forgot password"` uses `alignSelf: 'flex-end'` (right in EN, left in AR).
- Email input keeps LTR typing ergonomics (`autoCapitalize="none"`, `textContentType="emailAddress"`), while labels and inline errors render in Arabic in AR mode.

---

## Screen 3 — Sign Up (`RegistrationScreen`)

### 3.1 Route & Auth Stack
- **Stack:** `AuthStack` → route `'RegistrationScreen'` (params: `undefined`).
- **File:** `lib/features/auth/screens/RegistrationScreen.tsx` (logic in `lib/features/auth/hooks/useRegister.ts` using `react-hook-form` + `zod` per `AGENT.md` §17 Pattern A).
- **StatusBar:** `barStyle="light-content"`, `backgroundColor={AppColors.primary}`.
- **SafeArea:** `SafeAreaView` (`edges={['top', 'bottom']}`).

### 3.2 Layout Structure
```
SafeAreaView (AppTheme.authScreen — AppColors.primary)
└── KeyboardAvoidingView (behavior: iOS 'padding' / Android 'height')
    └── ScrollView (keyboardShouldPersistTaps="handled", contentContainerStyle padding: AppSpacing.screenGutter)
        ├── Brand Logo (AppAssets.routeLogoWhite, width '50%', alignSelf 'center', marginTop: AppSpacing.lg)
        ├── Form Fields (gap: AppSpacing.md, marginTop: AppSpacing.xl)
        │   ├── AppTextField (Full Name — textContentType="name")
        │   ├── AppTextField (Mobile Number — keyboardType="phone-pad", Egyptian regex validation)
        │   ├── AppTextField (E-mail address — keyboardType="email-address", autoCapitalize="none")
        │   └── AppTextField (Password — isPassword, eye visibility toggle)
        ├── AppButton (variant="inverse", title="Sign up", marginTop: AppSpacing.xxl, isLoading={isSubmitting})
        └── Optional footer link ("Already have an account? Sign in", alignSelf: 'center', minHeight: 48)
```
> **Mockup vs Starter Nuance:** The mockup jumps directly from the centered `Route` logo to the 4 fields (`Full Name`, `Mobile Number`, `E-mail address`, `Password`) + `"Sign up"` CTA to keep all 4 fields visible without scrolling on standard viewports. Existing `RegistrationScreen.tsx` has an extra greeting block, a `height: 400` dummy `<View>`, hardcoded credentials, `Animated.ScrollView`, and absolute image path — remove those anti-patterns.

### 3.3 Token Usage
- Identical auth token family to Screen 2 (`AppColors.primary`, `AppColors.surface`, `AppColors.textInverse`, `AppColors.textPrimary`, `AppColors.textPlaceholder`, `AppColors.errorOnPrimary`, `AppRadii.lg`, `AppSpacing.md` between fields, `AppSpacing.xxl` before submit).

### 3.4 Interactive Elements & `testID` Pattern
| Control | Action | Touch Target | `testID` |
| --- | --- | --- | --- |
| Full Name input | Focus chains → Mobile Number | `minHeight: 56` | `register.input.fullName` |
| Mobile Number input | Focus chains → Email | `minHeight: 56` | `register.input.phone` |
| Email input | Focus chains → Password | `minHeight: 56` | `register.input.email` |
| Password input | Focus chains → Submit | `minHeight: 56` | `register.input.password` |
| Password eye button | Toggles visibility | `48 × 48` (`hitSlopIcon24`) | `register.button.togglePassword` |
| Sign up CTA | Validates all fields via `Validation.*`, calls `useRegisterMutation` | `minHeight: 56` | `register.button.submit` |
| Sign in link / Back | Navigates back to `LoginScreen` | `minHeight: 48` | `register.link.signIn` |

### 3.5 States
- **Loading:** Inline `ActivityIndicator` inside `AppButton` (`isLoading={isSubmitting}`, `disabled={isSubmitting}`). No optimistic navigation.
- **Populated:** Real-time field validation on blur/submit (`validateFullName`, `validateEgyptianPhone`, `validateEmail`, `validatePassword`).
- **Empty:** Clean blank fields (`''`).
- **Error:** Per-field inline messages in `AppColors.errorOnPrimary` (`accessibilityLiveRegion="polite"`). Duplicate-email / server errors surfaced via `Toaster.showError`.

### 3.6 EN (LTR) & AR (RTL) Rules
- All labels and validation strings switch via `i18n` (`auth.*`).
- Full Name supports Unicode Arabic + Latin characters (`FULL_NAME_REGEX` `\p{L}`).
- Phone and email inputs remain cleanly formatted in RTL without reversing digits.

---

## Screen 4 — Home (`HomeTab` + `RouteSearchHeader` + `BottomTabBar`)

### 4.1 Route & Auth Stack
- **Stack:** `AppStack` → `HomeScreen` (`BottomTabNavigator`) → tab `'Home'` (`HomeTab`).
- **Files:** `lib/features/commerce/screens/HomeScreen.tsx`, `lib/features/commerce/screens/tabs/HomeTab.tsx`, `lib/core/components/RouteSearchHeader.tsx`.
- **StatusBar:** `barStyle="dark-content"`, `backgroundColor={AppColors.surface}`.
- **SafeArea:** Top inset owned by `RouteSearchHeader`; bottom inset owned by `BottomTabBar`.

### 4.2 Layout Structure
```
View (AppTheme.commerceScreen — AppColors.surface)
├── RouteSearchHeader (Brand blue Route wordmark + Pill search input + Cart icon w/ badge)
├── ScrollView / FlatList (vertical, RefreshControl on isRefetching, contentContainerStyle paddingBottom: AppSpacing.xl)
│   ├── PromoBannerCarousel (marginHorizontal: AppSpacing.screenGutter, height: ~200dp, AppRadii.lg, pagination dots)
│   ├── SectionHeader ("Categories" start + "view all" end -> switches to CategoriesTab)
│   ├── Horizontal 2-Row Category Grid (FlatList horizontal, CategoryCircleItem: 84dp circle + 2-line centered label)
│   ├── ProductSection ("Home Appliance" -> horizontal FlatList of ProductCard)
│   ├── MidPromoBanner (marginHorizontal: AppSpacing.screenGutter, height: ~110dp, AppRadii.lg)
│   ├── ProductSection ("New Arrival" -> horizontal FlatList of ProductCard)
│   └── ProductSection ("Smart Watch" -> horizontal FlatList of ProductCard)
└── BottomTabBar (AppColors.primary, borderTopStartRadius/EndRadius: AppRadii.xl, Home icon active in white circle)
```
> **Starter Code Discrepancies to Fix:** Existing `RouteSearchHeader.tsx` uses misspelled folder `compoenents/`, hardcoded absolute image path, and applies `AppTheme.bodyLarge` (which sets `color: AppColors.white`!) onto a white `TextInput`, making typed search text invisible. Fix `TextInput` color to `AppColors.textPrimary`. Also note `HomeScreen.tsx` currently renders `RouteSearchHeader` globally above all tabs — hide it on `ProfileTab` (Screen 11) so Account matches the mockup.

### 4.3 Token Usage
- Canvas: `AppColors.surface` (`#FFFFFF`)
- Search bar: `AppRadii.pill`, `AppBorderWidths.thin`, `AppColors.borderStrong`, `AppIconSizes.lg` search icon, `AppIconSizes.xl` cart icon
- Section headings: `AppTypography.titleSmall` + `AppColors.textPrimary`; `"view all"` link: `AppTypography.bodySmall` + `AppColors.textPrimary`
- Category circle avatars: `84 × 84 dp`, `AppRadii.pill`, `AppColors.surfaceSubtle` placeholder; label `AppTypography.bodySmall` + `AppColors.textPrimary`
- Product cards: `AppColors.borderMuted`, `AppRadii.lg`, `AppTypography.bodyMedium`, `AppTypography.priceCard`, `AppColors.ratingStar`, `AppColors.primary` `+` FAB, `AppShadows.floatingBadge` on wishlist circle
- Bottom Tab Bar: `AppColors.primary`, `AppRadii.xl` (`24`) top corners, `AppColors.surface` active `38dp` circle, `AppColors.primary` active icon, `AppColors.textInverse` inactive icon (`AppIconSizes.md`)

### 4.4 Interactive Elements & `testID` Pattern
| Control | Action | Touch Target | `testID` |
| --- | --- | --- | --- |
| Search input | Debounced search (`useDebounce`) or navigates to Search/ProductList | `minHeight: 48` | `header.input.search` |
| Cart header icon | `navigation.navigate('CartScreen')`; shows live `useCartQuery` count badge | `48 × 48` | `header.button.cart` |
| Promo banner CTA (`Shop Now`) | Navigates to `ProductListScreen` with promo/category filter ID | `minHeight: 36` (`hitSlop` → `48`) | `home.banner.cta.<index>` |
| `"view all"` categories link | Switches tab to `Categories` | `minHeight: 48` | `home.categories.viewAll` |
| Category circle item | Navigates to `ProductListScreen({ categoryId })` or `CategoriesTab` | `>= 84 × 110` | `home.category.<id>` |
| Product card | Navigates to `ProductDetailsScreen({ productId })` | Full card | `home.product.<id>` |
| Card wishlist heart | Optimistic `useToggleWishlistMutation` | `30dp` + `hitSlopCompact` → `48` | `home.product.wishlist.<id>` |
| Card `+` add-to-cart FAB | Optimistic `useAddToCartMutation` + success toast | `30dp` + `hitSlopCompact` → `48` | `home.product.addToCart.<id>` |
| Bottom tab buttons (×4) | Switches `Home` / `Categories` / `Favorite` / `Profile` | `>= 48 × 60` | `tab.home`, `tab.categories`, `tab.favorite`, `tab.profile` |

### 4.5 States
- **Loading (Shimmer):** Strictly on `query.isPending` per section: `BannerShimmer` (hero) + `CategoryListShimmer` (2-row circles) + `ProductGridShimmer` (horizontal product row). Pull-to-refresh uses native `RefreshControl` on `isRefetching` without hiding cached items.
- **Populated:** Smooth horizontal carousels (`React.memo` cards, `AppImage` caching). Wishlist heart & cart badge reflect live TanStack Query cache.
- **Empty:** Individual sections returning `[]` are hidden cleanly; if all catalog queries return empty, show `EmptyStateView` with refresh CTA.
- **Error:** If primary home queries fail with no cached data, show `DefaultErrorView({ error, onRetry })`. Mutation errors (wishlist/cart) roll back optimistically and trigger `Toaster.showError`.

### 4.6 EN (LTR) & AR (RTL) Rules
- `RouteSearchHeader` logo aligns start (left in EN, right in AR); search bar starts before cart icon in LTR and flips naturally in RTL via `flexDirection: 'row'`.
- Horizontal carousels scroll right-to-left naturally in AR (`FlatList` handles RTL natively).
- Section headers (`Categories` ↔ `view all`) flip start/end via `justifyContent: 'space-between'`.
- Category names & product titles pick localized fields when available; EGP prices format via `AppFormatters.formatCurrency`.

---

## Screen 5 — Categories — Men's Fashion (`CategoriesTab` Default View)

### 5.1 Route & Auth Stack
- **Stack:** `AppStack` → `HomeScreen` → tab `'Categories'` (`CategoriesTab`).
- **File:** `lib/features/commerce/screens/tabs/CategoriesTab.tsx`.
- **StatusBar:** `barStyle="dark-content"`, `backgroundColor={AppColors.surface}`.
- **SafeArea:** Top inset owned by `RouteSearchHeader`; bottom inset owned by `BottomTabBar`.

### 5.2 Layout Structure
```
View (AppTheme.commerceScreen — AppColors.surface)
├── RouteSearchHeader (persistent)
├── View (flex: 1, flexDirection: 'row', paddingTop: AppSpacing.xs)
│   ├── CategorySidebarRail (width: '34%' / ~136dp, backgroundColor: AppColors.surfaceTint, borderTopStartRadius: AppRadii.md, borderWidth: thin borderMuted)
│   │   └── FlatList (top-level categories: Men's Fashion [ACTIVE], Women's Fashion, Skincare, Beauty, Headphones, Cameras, Laptops & Electronics, Baby & Toys)
│   │       └── RailItem (minHeight: 68dp; active row bg: AppColors.surface + vertical 6dp AppColors.primary pill bar at start edge)
│   └── View (flex: 1, paddingHorizontal: AppSpacing.sm)
│       ├── Text ("Men's Fashion", AppTypography.bodyMedium / SemiBold, AppColors.textPrimary, marginBottom: AppSpacing.sm)
│       ├── CategoryHeroBanner (height: ~100dp, AppRadii.md, AppImage + scrimDark + title + compact "Shop Now" AppButton)
│       └── FlatList (numColumns={3}, columnWrapperStyle gap: AppSpacing.subcategoryGridGap, marginTop: AppSpacing.md)
│           └── SubcategoryGridTile (square 70dp AppImage AppRadii.sm + centered 2-line label: T-shirts, Shorts, Jeans, Pants, Footwear, Suits, Watches, Bags, Eyewear)
└── BottomTabBar (Categories icon active in white circle)
```
> **Starter Code Discrepancy:** Current `CategoriesTab.tsx` is a red placeholder (`backgroundColor: "#ff1919"`). Replace completely with the split-pane layout above.

### 5.3 Token Usage
- Left rail surface: `AppColors.surfaceTint` (`#EDF1F5`), active row: `AppColors.surface` (`#FFFFFF`)
- Active indicator bar: `AppColors.primary`, width `AppBorderWidths.indicator` (`6dp`), `AppRadii.pill`, `marginStart: AppSpacing.xxs`, vertical inset `AppSpacing.xs`
- Rail outer border: `AppBorderWidths.thin`, `AppColors.borderMuted`, `borderTopStartRadius: AppRadii.md`
- Rail & subcategory text: `AppTypography.bodyMedium` (`14sp` `#06004F`) in rail; `AppTypography.bodySmall` (`12sp` `#06004F`) under subcategory tiles
- Hero banner: `AppRadii.md` (`12`), `AppColors.scrimDark` overlay for guaranteed WCAG AA legibility of banner copy over lifestyle photography, `"Shop Now"` CTA in `AppColors.primary` + `AppRadii.sm`
- Subcategory thumbnails: `AppRadii.sm` (`8`), `AppColors.surfaceSubtle` image placeholder

### 5.4 Interactive Elements & `testID` Pattern
| Control | Action | Touch Target | `testID` |
| --- | --- | --- | --- |
| Category rail item | Updates `selectedCategoryId` state; fetches/reads cached `useSubcategoriesQuery(id)` | Full row (`minHeight: 64`) | `categories.rail.item.<id>` |
| Category hero `"Shop Now"` | Navigates to `ProductListScreen({ categoryId })` | `minHeight: 36` + `hitSlop` → `48` | `categories.hero.shopNow` |
| Subcategory grid tile | Navigates to `ProductListScreen({ categoryId, subcategoryId })` | `>= 72 × 96` | `categories.subcategory.<id>` |

### 5.5 States
- **Loading (Shimmer):**
  - Initial categories load (`categoriesQuery.isPending`): left rail `RowShimmer` list + right `BannerShimmer` + 3×3 square grid shimmer.
  - Subcategory switch load (`subcategoriesQuery.isPending` for uncached category): keep left rail interactive; shimmer only right hero + 3×3 grid.
- **Populated:** First category (`Men's Fashion`) selected by default; instant swap on cached categories (`staleTime: 5 * 60_000` per `AGENT.md` §21).
- **Empty:** If selected category has zero subcategories, show compact `EmptyStateView` in right pane with `"Shop All <Category>"` CTA navigating to `ProductListScreen({ categoryId })`.
- **Error:** `DefaultErrorView` in failed pane (`onRetry={refetch}`).

### 5.6 EN (LTR) & AR (RTL) Rules
- **Critical RTL Mirror:** Because the split-pane uses `flexDirection: 'row'` with logical styles (`borderTopStartRadius`, `marginStart`), in AR (RTL) the `#EDF1F5` rail automatically moves to the **right** side of the screen, its active `#004182` indicator bar anchors to the **right (start)** edge, and the subcategory pane sits on the **left**!
- Banner text and `"Shop Now"` CTA align to start edge over the dark gradient scrim.

---

## Screen 6 — Categories — Women's Fashion (`CategoriesTab` Active Selection Variant)

### 6.1 Route & Auth Stack
- **Stack:** Same route as Screen 5 (`HomeScreen` → `'Categories'` tab), illustrating active category switching when the user taps `Women's Fashion` in the rail (or deep-links with initial `categoryId`).

### 6.2 Layout Structure & State Transition Delta
- Identical split-pane tree to Screen 5, verifying reactive state swap without full-screen unmount:
  - **Start Rail (`#EDF1F5`):** `Men's Fashion` transitions back to transparent/inactive over `AppColors.surfaceTint`; `Women's Fashion` acquires `AppColors.surface` (`#FFFFFF`) background + vertical `6dp` `AppColors.primary` start-edge indicator bar (`accessibilityState={{ selected: true }}`).
  - **End Content Pane:** Header updates to `"Women's Fashion"`; Hero Banner swaps cleanly to Women's Fashion lifestyle photography (`AppImage` fade transition `AppMotion.fast`) + `"Shop Now"` CTA; 3-column subcategory grid swaps to Women's subcategories (`Dresses`, `Jeans`, `Skirts`, `Pijamas`, `Bags`, `T-shirts`, `Footwear`, `Eyewear`, `Watches`).

### 6.3 Token Usage
- Identical to Screen 5 (`AppColors.surfaceTint`, `AppColors.surface`, `AppColors.primary`, `AppColors.borderMuted`, `AppColors.textPrimary`, `AppColors.scrimDark`, `AppMotion.normal` content crossfade).

### 6.4 Interactive Elements & `testID` Pattern
- Same deterministic IDs as Screen 5: `categories.rail.item.<womenId>` (`accessibilityState={{ selected: true }}`), `categories.hero.shopNow`, `categories.subcategory.<subId>`.
- Pressing the already-selected category scrolls the right pane back to top (`scrollToOffset({ offset: 0 })`).

### 6.5 States
- **Loading (Shimmer):** Switching to an uncached category renders right-pane `BannerShimmer` + 3×3 tile shimmer strictly while `subcategoriesQuery.isPending` (left rail remains completely live and tappable). Revisiting Men's or Women's renders immediately from TanStack Query cache (`staleTime: 5 * 60_000`).
- **Populated / Empty / Error:** Same right-pane isolation rules as Screen 5 — an error in one category's subcategories never breaks navigation to other categories in the rail.

### 6.6 EN (LTR) & AR (RTL) Rules
- Same logical RTL mirroring as Screen 5; category/subcategory titles localize cleanly (`"أزياء نسائية"`, `"فساتين"`, `"جينز"`, etc.) with `numberOfLines={2}` and `ellipsizeMode="tail"` so longer Arabic/English category names never clip in the 34% rail.

---

## Screen 7 — Product List (`ProductListScreen`)

### 7.1 Route & Auth Stack
- **Stack:** `AppStack` (or nested inside Categories tab stack so `BottomTabBar` stays visible with Categories active, matching mockup) → route `'ProductListScreen'`, params: `{ categoryId?: string; subcategoryId?: string; brandId?: string; searchQuery?: string; title?: string }` (primitives only).
- **File:** `lib/features/commerce/screens/ProductListScreen.tsx`.
- **StatusBar:** `barStyle="dark-content"`, `backgroundColor={AppColors.surface}`.

### 7.2 Layout Structure
```
View (AppTheme.commerceScreen — AppColors.surface)
├── RouteSearchHeader (pre-populated if searchQuery present; supports live debounced search + cart badge)
├── FlatList / FlashList (
│     numColumns={2},
│     contentContainerStyle={{ paddingHorizontal: AppSpacing.screenGutter, paddingVertical: AppSpacing.md }},
│     columnWrapperStyle={{ gap: AppSpacing.gridGap }},
│     ItemSeparatorComponent height: AppSpacing.gridGap,
│     onEndReached -> fetchNextPage, onEndReachedThreshold={0.4},
│     RefreshControl on isRefetching
│   )
│   └── ProductCard (flex: 1, maxWidth: '50%', React.memo)
│       ├── Image Container (height: 128dp, AppImage, borderTopStart/EndRadius: AppRadii.lg)
│       │   └── Floating Wishlist Button (position: 'absolute', top: AppSpacing.xs, end: AppSpacing.xs, 30dp white circle, AppShadows.floatingBadge)
│       └── Content Block (padding: AppSpacing.cardPaddingCompact)
│           ├── Title + Subtitle (2 lines max, AppTypography.bodyMedium, AppColors.textPrimary)
│           ├── Price Row (flexDirection: 'row', alignItems: 'center', gap: AppSpacing.xs)
│           │   ├── Current Price ("EGP 1,200", AppTypography.priceCard, AppColors.textPrimary)
│           │   └── Optional Strikethrough ("2,000 EGP", AppTypography.priceStrikethrough, AppColors.priceStrikethrough)
│           └── Footer Row (flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center')
│               ├── Rating ("Review (4.8)" + star icon AppColors.ratingStar AppIconSizes.xs)
│               └── Add-to-Cart FAB (30dp circle, AppColors.primary, white 'add' icon, hitSlopCompact)
└── BottomTabBar (visible when navigated within Categories tab; Categories icon active)
```

### 7.3 Token Usage
- Card shell: `AppColors.surface`, `AppRadii.lg` (`16`), `AppBorderWidths.medium` (`1.5`), `AppColors.borderMuted` (`rgba(0, 65, 130, 0.30)`)
- Floating heart button: `AppColors.surface`, `AppRadii.pill`, `AppShadows.floatingBadge`, `AppColors.primary` icon (`heart-outline` / `heart`), `AppTouchTargets.hitSlopCompact`
- Grid spacing: `AppSpacing.screenGutter` (`16`), `AppSpacing.gridGap` (`16`), inner padding `AppSpacing.cardPaddingCompact` (`8`)
- Typography: `AppTypography.bodyMedium` (title), `AppTypography.priceCard` (price), `AppTypography.priceStrikethrough` + `AppColors.priceStrikethrough`, `AppTypography.bodySmall` (review), `maxFontSizeMultiplier={AppFontScaling.cappedCard}` on dense price/footer rows
- Add-to-cart FAB: `AppColors.primary` (`primaryPressed` on press), `AppRadii.pill`, `AppColors.textInverse` `+` icon (`AppIconSizes.sm`)

### 7.4 Interactive Elements & `testID` Pattern
| Control | Action | Touch Target | `testID` |
| --- | --- | --- | --- |
| Product card body | `navigation.navigate('ProductDetailsScreen', { productId })` | Full card | `productList.card.<id>` |
| Wishlist heart button | Optimistic toggle (`useToggleWishlistMutation`); stops card press propagation | `30dp` + `hitSlopCompact` → `48` | `productList.card.wishlist.<id>` |
| `+` add-to-cart FAB | Optimistic `useAddToCartMutation({ productId })` + `Toaster.showSuccess` | `30dp` + `hitSlopCompact` → `48` | `productList.card.addToCart.<id>` |
| Search header input | Debounced query (`300ms`) updating `productKeys.list({ search })` | `minHeight: 48` | `header.input.search` |

### 7.5 States
- **Loading (Shimmer):**
  - Initial load (`isPending`): `ProductGridShimmer({ count: 6 })` (2-col grid matching exact `ProductCard` geometry).
  - Pagination footer (`isFetchingNextPage`): compact 2-card `ProductGridShimmer({ count: 2 })` or inline `RowShimmer` at list footer.
  - Background refetch (`isRefetching`): native `RefreshControl` only.
- **Populated:** 2-column virtualized grid; odd final item aligns to start column without stretching full width.
- **Empty:** `EmptyStateView` (`products.emptyTitle`, `products.emptySubtitle`) with `"Clear Filters"` / `"Browse Categories"` CTA.
- **Error:** `DefaultErrorView({ error, onRetry: refetch })` when no data is cached; `Toaster.showError` on pagination or mutation failure.

### 7.6 EN (LTR) & AR (RTL) Rules
- Floating heart button uses `end: AppSpacing.xs` (top-right in EN, top-left in AR).
- Price row and rating/FAB row mirror automatically via `flexDirection: 'row'` (`+` FAB sits bottom-right in EN, bottom-left in AR).
- Currency formatted via `AppFormatters.formatCurrency(price, 'EGP')` — never hardcoded `"EGP " + price`.

---

## Screen 8 — Product Details (`ProductDetailsScreen`)

### 8.1 Route & Auth Stack
- **Stack:** `AppStack` → route `'ProductDetailsScreen'`, params: `{ productId: string }`.
- **File:** `lib/features/commerce/screens/ProductDetailsScreen.tsx`.
- **Top Chrome:** Stack App Bar (no `RouteSearchHeader`).
- **Bottom Chrome:** `StickyCheckoutBar` (no `BottomTabBar`).
- **StatusBar:** `barStyle="dark-content"`, `backgroundColor={AppColors.surface}`.
- **SafeArea:** `SafeAreaView` (`edges={['top']}`); `StickyCheckoutBar` consumes bottom safe-area inset (`useSafeAreaInsets().bottom`).

### 8.2 Layout Structure
```
SafeAreaView (AppTheme.commerceScreen — AppColors.surface, edges=['top'])
├── StackAppBar (height: 56dp, paddingHorizontal: AppSpacing.screenGutter)
│   ├── Back Button (Ionicons 'arrow-back', AppColors.primary, 48x48, mirrored in RTL)
│   ├── Title ("Product Details", AppTypography.titleMedium, AppColors.textPrimary, centered)
│   └── Trailing Actions (flexDirection: 'row', gap: AppSpacing.xs)
│       ├── Search Button (Ionicons 'search-outline', AppColors.primary, 48x48)
│       └── Cart Button (Ionicons 'cart-outline' + badge, AppColors.primary, 48x48)
├── ScrollView (contentContainerStyle paddingHorizontal: AppSpacing.screenGutter, paddingBottom: AppSpacing.xl)
│   ├── Hero Image Carousel Container (height: 300dp, AppRadii.lg, AppBorderWidths.thin, AppColors.borderMuted, overflow: 'hidden')
│   │   ├── Horizontal Paging FlatList (product.images via AppImage)
│   │   ├── Floating Wishlist Heart Badge (top: AppSpacing.md, end: AppSpacing.md, 32dp white circle, AppShadows.floatingBadge)
│   │   └── Pagination Dots (bottom: AppSpacing.sm, active wide pill AppColors.primary, inactive circle AppColors.surface w/ primary border)
│   ├── Title & Unit Price Row (marginTop: AppSpacing.xl, justifyContent: 'space-between')
│   │   ├── Title ("Nike Air Jordan", AppTypography.titleSmall, AppColors.textPrimary, flex: 1)
│   │   └── Unit Price ("EGP 3,500", AppTypography.priceCurrent, AppColors.textPrimary)
│   ├── Stats & Quantity Row (marginTop: AppSpacing.md, alignItems: 'center', justifyContent: 'space-between')
│   │   ├── Meta Group (flexDirection: 'row', alignItems: 'center', gap: AppSpacing.md)
│   │   │   ├── Sold Pill ("3,230 Sold", AppRadii.pill, AppBorderWidths.thin, AppColors.borderMuted, paddingHorizontal: AppSpacing.md, paddingVertical: AppSpacing.xs)
│   │   │   └── Rating (star AppColors.ratingStar + "4.8 (7,500)", AppTypography.bodyMedium, AppColors.textPrimary)
│   │   └── QuantityStepper (AppColors.primary pill, '-', quantity, '+')
│   ├── Description Block (marginTop: AppSpacing.lg)
│   │   ├── Heading ("Description", AppTypography.titleSmall, AppColors.textPrimary)
│   │   └── Expandable Body (3 lines collapsed, AppTypography.bodyMedium, AppColors.textSecondary + inline "Read More" / "Read Less" in AppColors.textPrimary)
│   ├── Size Selector Block (marginTop: AppSpacing.lg — rendered when sizes exist)
│   │   ├── Heading ("Size", AppTypography.titleSmall, AppColors.textPrimary)
│   │   └── SizeSelector (horizontal row of 36dp circular chips: 38, 39, 40 [active], 41, 42; active fill AppColors.primary)
│   └── Color Selector Block (marginTop: AppSpacing.lg — rendered when colors exist)
│       ├── Heading ("Color", AppTypography.titleSmall, AppColors.textPrimary)
│       └── ColorSwatchSelector (horizontal row of 35dp circles: swatchBlack, swatchRed [checked], swatchBlue, swatchGreen, swatchCoral)
└── StickyCheckoutBar (AppColors.surface, AppShadows.stickyBar, borderTop hairline, paddingBottom: max(insets.bottom, AppSpacing.md))
    ├── Total Price Column ("Total price" AppTypography.bodyLarge AppColors.textSecondary + "EGP 3,500" AppTypography.titleSmall AppColors.textPrimary)
    └── Primary CTA AppButton (flex: 1, AppColors.primary, AppRadii.pill, leading cart-outline icon + "Add to cart", minHeight: 52)
```

### 8.3 Token Usage
- Image frame: `AppRadii.lg`, `AppBorderWidths.thin`, `AppColors.borderMuted`, `AppColors.surfaceSubtle` placeholder
- Sold badge: `AppRadii.pill`, `AppBorderWidths.thin`, `AppColors.borderMuted`, `AppTypography.bodyMedium`
- Stepper: `AppColors.primary`, `AppRadii.pill`, `AppColors.textInverse`, `AppIconSizes.sm`
- Description text: `AppTypography.bodyMedium` + `AppColors.textSecondary` (5.32:1 AA)
- Size chips: `AppRadii.pill`, selected `AppColors.primary` + `AppColors.textInverse`, unselected `transparent` + `AppColors.textPrimary`
- Color swatches: `AppColors.swatchBlack`, `AppColors.swatchRed`, `AppColors.swatchBlue`, `AppColors.swatchGreen`, `AppColors.swatchCoral`, checkmark `AppIconSizes.xs` (adaptive light/dark contrast)
- Sticky bar: `AppColors.surface`, `AppShadows.stickyBar`, `AppColors.borderSubtle` top hairline, `AppColors.primary` pill CTA (`AppTypography.buttonLabel`)

### 8.4 Interactive Elements & `testID` Pattern
| Control | Action | Touch Target | `testID` |
| --- | --- | --- | --- |
| Back button | `navigation.goBack()` | `48 × 48` | `productDetails.header.back` |
| Header Search / Cart | Navigate to search / `CartScreen` | `48 × 48` each | `productDetails.header.search`, `productDetails.header.cart` |
| Image carousel | Horizontal swipe between gallery photos | `300dp` tall | `productDetails.carousel` |
| Floating heart badge | Optimistic `useToggleWishlistMutation` | `32dp` + `hitSlopStandard` → `48` | `productDetails.button.wishlist` |
| Stepper `-` / `+` | Decrement (min `1`) / increment (max `product.quantity`) local selection; updates Total Price live | `48dp` via `hitSlop` | `productDetails.stepper.decrement`, `productDetails.stepper.increment` |
| `"Read More"` toggle | Expands/collapses full description (`AppMotion.normal`) | `minHeight: 48` | `productDetails.button.readMore` |
| Size chip | Selects active size (`accessibilityState={{ selected }}`) | `36dp` + `hitSlop` → `48` | `productDetails.size.<value>` |
| Color swatch | Selects active color (`accessibilityState={{ selected }}`) | `35dp` + `hitSlop` → `48` | `productDetails.color.<value>` |
| `"Add to cart"` CTA | Calls `useAddToCartMutation` with `{ productId, count, size, color }` + `Toaster.showSuccess` | `minHeight: 52` | `productDetails.button.addToCart` |

### 8.5 States
- **Loading (Shimmer):** Custom `ProductDetailsShimmer` strictly on `query.isPending`: `300dp` `BannerShimmer` + title/price `RowShimmer` + stats/stepper bar + 3-line description shimmer + swatch circles. Sticky footer displays skeleton price & disabled button.
- **Populated:** Total price dynamically computes `unitPrice * selectedQuantity` formatted via `AppFormatters.formatCurrency`. Optionally seeds initial data from product list cache (`AGENT.md` §21).
- **Empty (Not Found):** If product ID returns 404/null, render `EmptyStateView` (`products.notFound`) with `"Go Back"` button.
- **Error:** `DefaultErrorView({ error, onRetry: refetch })` on load failure; `Toaster.showError` on add-to-cart or wishlist failure.

### 8.6 EN (LTR) & AR (RTL) Rules
- Top back arrow mirrors (`scaleX: -1` in RTL).
- Image carousel swipes natively in RTL; floating heart sits at logical `end` (top-left in AR).
- Total price column sits at start and `"Add to cart"` button sits at end (`flexDirection: 'row'`).
- `"Sold"` count and rating count localize via `AppFormatters.formatNumber` and `i18next` interpolation (`{{count}}`).

---

## Screen 9 — Cart (`CartScreen`)

### 9.1 Route & Auth Stack
- **Stack:** `AppStack` → route `'CartScreen'` (params: `undefined`).
- **File:** `lib/features/commerce/screens/CartScreen.tsx` (or `lib/features/cart/screens/CartScreen.tsx` as module splits per `AGENT.md` §9).
- **Top Chrome:** Stack App Bar (`←`, `"Cart"`, Search, Cart icon).
- **Bottom Chrome:** `StickyCheckoutBar` (`Total price` + `"Check Out →"`). No `BottomTabBar`.
- **StatusBar:** `barStyle="dark-content"`, `backgroundColor={AppColors.surface}`.

### 9.2 Layout Structure
```
SafeAreaView (AppTheme.commerceScreen — AppColors.surface, edges=['top'])
├── StackAppBar (height: 56dp, Back arrow + "Cart" centered + Search & Cart icons)
├── FlatList (
│     contentContainerStyle={{ paddingHorizontal: AppSpacing.screenGutter, paddingVertical: AppSpacing.md, gap: AppSpacing.md }},
│     RefreshControl on isRefetching
│   )
│   └── CartItemCard (flexDirection: 'row', height: 114dp, AppRadii.lg, AppBorderWidths.thin, AppColors.borderMuted)
│       ├── Thumbnail (width: 120dp, height: '100%', AppImage, AppRadii.lg, borderEndWidth: thin, AppColors.borderMuted)
│       └── Content Column (flex: 1, padding: AppSpacing.cardPadding, justifyContent: 'space-between')
│           ├── Top Row (Title AppTypography.titleSmall AppColors.textPrimary flex: 1 + Delete Pressable Ionicons 'trash-outline')
│           ├── Meta Row (14dp color swatch circle + "Orange | Size 40" AppTypography.bodyMedium AppColors.textSecondary)
│           └── Bottom Row (Price "EGP 3,500" AppTypography.priceCurrent + QuantityStepper AppColors.primary pill)
└── StickyCheckoutBar (AppColors.surface, AppShadows.stickyBar, borderTop hairline, paddingBottom: max(insets.bottom, AppSpacing.md))
    ├── Total Price Column ("Total price" AppColors.textSecondary + cart.totalCartPrice formatted)
    └── Primary CTA AppButton (flex: 1, AppColors.primary, AppRadii.pill, "Check Out" + trailing 'arrow-forward' icon)
```

### 9.3 Token Usage
- Card shell: `AppColors.surface`, `AppRadii.lg` (`16`), `AppBorderWidths.thin`, `AppColors.borderMuted`
- Delete icon: `Ionicons` `trash-outline`, `AppIconSizes.md`, `AppColors.textPrimary` (turns `AppColors.error` on press/confirm), `AppTouchTargets.hitSlopIcon24`
- Color dot: `14 × 14 dp`, `AppRadii.pill`
- Meta text: `AppTypography.bodyMedium` + `AppColors.textSecondary`
- Quantity stepper: `AppColors.primary`, `AppRadii.pill`, `AppColors.textInverse`
- Sticky footer CTA: `AppColors.primary`, `AppRadii.pill`, `AppTypography.buttonLabel`, `AppColors.textInverse`, trailing `arrow-forward` (`AppIconSizes.lg`)

### 9.4 Interactive Elements & `testID` Pattern
| Control | Action | Touch Target | `testID` |
| --- | --- | --- | --- |
| Back button | `navigation.goBack()` | `48 × 48` | `cart.header.back` |
| Cart item card | Navigates to `ProductDetailsScreen({ productId })` | Card body | `cart.item.<productId>` |
| Trash delete button | Optimistic `useRemoveCartItemMutation` (with undo toast or rollback on error) | `24dp` + `hitSlopIcon24` → `48` | `cart.item.delete.<productId>` |
| Stepper `-` / `+` | Optimistic `useUpdateCartQtyMutation` (`count - 1` removes or prompts at 1; `count + 1` increments) | `48dp` via `hitSlop` | `cart.item.stepper.decrement.<productId>`, `cart.item.stepper.increment.<productId>` |
| `"Check Out"` CTA | Navigates to `CheckoutScreen` (never optimistic — validates live cart state) | `minHeight: 52` | `cart.button.checkout` |

### 9.5 States
- **Loading (Shimmer):** `RowShimmer({ height: 114, count: 4 })` strictly on `useCartQuery().isPending`. Hide or skeletonize `StickyCheckoutBar` while initial cart is pending.
- **Populated:** Quantity edits and item removals update item counts and `totalCartPrice` optimistically (`AGENT.md` §13) and reconcile on `onSettled`.
- **Empty:** When `cart.products.length === 0`, hide `StickyCheckoutBar` and render `EmptyStateView` (`cart.emptyTitle`, `cart.emptySubtitle`, `cart-outline` `AppIconSizes.emptyState`) with `"Start Shopping"` CTA navigating to `Home`.
- **Error:** `DefaultErrorView({ error, onRetry: refetch })` if initial load fails; rollback + `Toaster.showError` on failed quantity/delete mutation.

### 9.6 EN (LTR) & AR (RTL) Rules
- Top `arrow-back` and `"Check Out"` trailing `arrow-forward` both mirror via `scaleX: -1` in AR.
- Horizontal `CartItemCard` places thumbnail at start (right in AR) and content column at end (left in AR) automatically.
- Separator inside `"Orange | Size 40"` comes from localized i18n template (`cart.variantMeta`: `"{{color}} | Size {{size}}"` / `"{{color}} | المقاس {{size}}"`).

---

## Screen 10 — Wishlist (`FavoriteTab`)

### 10.1 Route & Auth Stack
- **Stack:** `AppStack` → `HomeScreen` → tab `'Favorite'` (`FavoriteTab`).
- **File:** `lib/features/commerce/screens/tabs/FavoriteTab.tsx`.
- **Top Chrome:** `RouteSearchHeader`.
- **Bottom Chrome:** `BottomTabBar` (Favorite `heart-outline` icon active in white circle).
- **StatusBar:** `barStyle="dark-content"`, `backgroundColor={AppColors.surface}`.

### 10.2 Layout Structure
```
View (AppTheme.commerceScreen — AppColors.surface)
├── RouteSearchHeader (persistent)
├── FlatList (
│     contentContainerStyle={{ paddingHorizontal: AppSpacing.screenGutter, paddingVertical: AppSpacing.md, gap: AppSpacing.md }},
│     RefreshControl on isRefetching
│   )
│   └── WishlistItemCard (flexDirection: 'row', minHeight: 114dp, AppRadii.lg, AppBorderWidths.thin, AppColors.borderMuted)
│       ├── Thumbnail (width: 120dp, height: 114dp, AppImage, AppRadii.lg, borderEndWidth: thin, AppColors.borderMuted)
│       └── Content Column (flex: 1, padding: AppSpacing.cardPadding, justifyContent: 'space-between')
│           ├── Top Row (Title AppTypography.titleSmall AppColors.textPrimary flex: 1 + Floating Circular Heart Badge filled 'heart' AppColors.primary)
│           ├── Meta Row (14dp color swatch circle + color name AppTypography.bodyMedium AppColors.textSecondary)
│           └── Bottom Row (alignItems: 'center', justifyContent: 'space-between')
│               ├── Price Group (Current "EGP 1,200" AppTypography.priceCurrent + optional Strikethrough "EGP 1,500" AppTypography.priceStrikethrough)
│               └── Compact Pill CTA ("Add to Cart", AppColors.primary, AppRadii.pill, AppTypography.buttonLabelCompact)
└── BottomTabBar (Favorite icon active in white circle)
```
> **Starter Code Discrepancy:** Current `FavoriteTab.tsx` is a neon green placeholder (`backgroundColor: "#4bff19"`). Replace with the list layout above.

### 10.3 Token Usage
- Card shell: `AppColors.surface`, `AppRadii.lg`, `AppBorderWidths.thin`, `AppColors.borderMuted`
- Filled heart badge: `30dp` white circle (`AppColors.surface`, `AppRadii.pill`, `AppShadows.floatingBadge`, filled `heart` icon in `AppColors.primary`, `AppIconSizes.sm`)
- Color swatch dot: `14 × 14 dp`, `AppRadii.pill` (`AppColors.swatchBlack`, `swatchOrange`, `swatchRed`, etc.)
- Price: `AppTypography.priceCurrent` (`AppColors.textPrimary`) + `AppTypography.priceStrikethrough` (`AppColors.priceStrikethrough`, 4.77:1 AA)
- `"Add to Cart"` pill button: `AppColors.primary`, `AppRadii.pill`, `paddingHorizontal: AppSpacing.md`, `minHeight: 36` visual with `hitSlop` expanding to `48dp` tap height, `AppTypography.buttonLabelCompact` in `AppColors.textInverse`

### 10.4 Interactive Elements & `testID` Pattern
| Control | Action | Touch Target | `testID` |
| --- | --- | --- | --- |
| Wishlist card body | `navigation.navigate('ProductDetailsScreen', { productId })` | Full card | `wishlist.item.<id>` |
| Filled heart button | Optimistic removal via `useToggleWishlistMutation`; restores on failure | `30dp` + `hitSlopCompact` → `48` | `wishlist.item.remove.<id>` |
| `"Add to Cart"` CTA | Calls `useAddToCartMutation({ productId })` (per-item pending indicator via `variables.productId === id`) + `Toaster.showSuccess` | `36dp` + `hitSlop` → `48` | `wishlist.item.addToCart.<id>` |

### 10.5 States
- **Loading (Shimmer):** `RowShimmer({ height: 114, count: 5 })` strictly on `useWishlistQuery().isPending`.
- **Populated:** Instant optimistic heart removal (`AGENT.md` §13); per-item loading state inside `"Add to Cart"` when moving an item to cart so other cards remain responsive.
- **Empty:** `EmptyStateView` (`wishlist.emptyTitle`, `wishlist.emptySubtitle`, `heart-outline` `AppIconSizes.emptyState`) with `"Explore Products"` CTA switching to `Home`.
- **Error:** `DefaultErrorView({ error, onRetry: refetch })` on load failure; rollback + `Toaster.showError` on failed removal/add-to-cart.

### 10.6 EN (LTR) & AR (RTL) Rules
- Horizontal card mirrors naturally via logical flex/borders (`thumbnail` on right in AR, content on left).
- Price + strikethrough wrap gracefully via `flexShrink: 1` so Arabic `"أضف إلى السلة"` button never collides with `"١٬٢٠٠ ج.م."` on narrow 360dp phones.

---

## Screen 11 — Account (`ProfileTab`)

### 11.1 Route & Auth Stack
- **Stack:** `AppStack` → `HomeScreen` → tab `'Profile'` (`ProfileTab`).
- **File:** `lib/features/commerce/screens/tabs/ProfileTab.tsx` (or `lib/features/profile/screens/ProfileTab.tsx`).
- **Top Chrome:** Brand blue `Route` wordmark ONLY (NO search input and NO cart icon — matching the uploaded mockup).
- **Bottom Chrome:** `BottomTabBar` (Profile `person-outline` icon active in white circle).
- **StatusBar:** `barStyle="dark-content"`, `backgroundColor={AppColors.surface}`.
- **SafeArea:** `SafeAreaView` (`edges={['top']}`); bottom inset handled by `BottomTabBar`.

### 11.2 Layout Structure
```
SafeAreaView (AppTheme.commerceScreen — AppColors.surface, edges=['top'])
├── Brand Logo Header (paddingHorizontal: AppSpacing.screenGutter, paddingTop: AppSpacing.xs)
│   └── Image (AppAssets.routeLogoBlue, width: 66–80dp, height: 24dp, alignSelf: 'flex-start', resizeMode: 'contain')
├── KeyboardAvoidingView (flex: 1)
│   └── ScrollView (keyboardShouldPersistTaps="handled", contentContainerStyle padding: AppSpacing.screenGutter, paddingBottom: AppSpacing.xl)
│       ├── Greeting Header (marginTop: AppSpacing.md, marginBottom: AppSpacing.xl)
│       │   ├── Text ("Welcome, Mohamed", AppTypography.titleSmall, AppColors.textPrimary)
│       │   └── Text ("mohamed.N@gmail.com", AppTypography.bodyMedium, AppColors.textSecondary, marginTop: AppSpacing.xxs)
│       ├── Editable Profile Form (gap: AppSpacing.lg)
│       │   ├── AppTextField (variant="outlined", label="Your full name", trailing pencil edit toggle)
│       │   ├── AppTextField (variant="outlined", label="Your E-mail", keyboardType="email-address", trailing pencil edit toggle)
│       │   ├── AppTextField (variant="outlined", label="Your password", masked bullets "••••••••••••", trailing pencil -> ChangePassword sheet/screen)
│       │   ├── AppTextField (variant="outlined", label="Your mobile number", keyboardType="phone-pad", trailing pencil edit toggle)
│       │   └── AppTextField (variant="outlined", label="Your Address", trailing pencil -> AddressesScreen or inline edit)
│       ├── Conditional Save Button (visible when any editable field is dirty, AppButton primary, isLoading={isUpdating})
│       └── Account Utilities Footer (marginTop: AppSpacing.xl, gap: AppSpacing.sm — per AGENT.md §§5, 16)
│           ├── Language Switcher Row ("English" / "العربية" — sole literal-string exception in AGENT.md §5)
│           ├── My Orders Row (navigates to OrdersScreen)
│           └── Sign Out Action (calls signOut() + queryClient.clear() after confirmation sheet)
└── BottomTabBar (Profile icon active in white circle)
```
> **Starter Code Discrepancies to Fix:** Current `ProfileTab.tsx` is a lime placeholder (`backgroundColor: "#cdff60"`), and `HomeScreen.tsx` mounts `<RouteSearchHeader/>` above all tabs unconditionally. Move `RouteSearchHeader` into `HomeTab`, `CategoriesTab`, and `FavoriteTab` (or conditionally hide on `Profile`) so `ProfileTab` shows only the blue `Route` logo matching the mockup.

### 11.3 Token Usage
- Screen background: `AppColors.surface` (`#FFFFFF`)
- Greeting heading: `AppTypography.titleSmall` + `AppColors.textPrimary`; email subtitle: `AppTypography.bodyMedium` + `AppColors.textSecondary`
- Field labels: `AppTypography.titleSmall` (`16–18sp` Medium/SemiBold) + `AppColors.textPrimary`
- Field boxes: `AppColors.surface`, `minHeight: 54`, `AppRadii.lg` (`16`), `AppBorderWidths.thin`, `AppColors.borderMuted` (turns `AppColors.borderStrong` + `AppBorderWidths.medium` when actively editing; `AppColors.borderError` when invalid)
- Field values: `AppTypography.bodyMedium` (`500` Medium) + `AppColors.textPrimary`
- Trailing pencil action: `Ionicons` `create-outline`, `AppIconSizes.sm`, `AppColors.textPrimary` / `AppColors.primary`, `AppTouchTargets.hitSlopIcon24`
- Inline validation errors: `AppTypography.bodySmall` + `AppColors.error` (`#D32F2F`, 4.98:1 AA)
- Sign Out action: `AppColors.error` ink + `log-out-outline` icon

### 11.4 Interactive Elements & `testID` Pattern
| Control | Action | Touch Target | `testID` |
| --- | --- | --- | --- |
| Full Name field + edit pencil | Unlocks input & focuses for inline edit | `minHeight: 54` / `48 × 48` pencil | `account.input.fullName`, `account.edit.fullName` |
| Email field + edit pencil | Unlocks email edit with `Validation.validateEmail` | `minHeight: 54` / `48 × 48` pencil | `account.input.email`, `account.edit.email` |
| Password field + edit pencil | Opens Change Password sheet/screen (never reveals raw password) | `minHeight: 54` / `48 × 48` pencil | `account.input.password`, `account.edit.password` |
| Mobile Number field + edit pencil | Unlocks phone edit with `Validation.validateEgyptianPhone` | `minHeight: 54` / `48 × 48` pencil | `account.input.phone`, `account.edit.phone` |
| Address field + edit pencil | Opens `AddressesScreen` or unlocks primary address edit | `minHeight: 54` / `48 × 48` pencil | `account.input.address`, `account.edit.address` |
| Save Changes CTA | Submits `useUpdateProfileMutation` (non-optimistic — waits on `isPending`) | `minHeight: 52` | `account.button.save` |
| Language toggle (`English` / `العربية`) | Persists `StorageKeys.appLanguage` & triggers RTL reload | `minHeight: 48` | `account.button.languageEn`, `account.button.languageAr` |
| Sign Out button | Opens `BottomSheetHost` confirm → wipes Keychain + `queryClient.clear()` + swaps to `AuthStack` | `minHeight: 48` | `account.button.signOut` |

### 11.5 States
- **Loading (Shimmer):** Greeting bar + 5× `RowShimmer({ height: 54 })` strictly on `useProfileQuery().isPending`.
- **Populated:** Read-only locked fields by default until user taps a field's edit pencil; displays `"Save Changes"` CTA when edits are dirty; `ActivityIndicator` inside Save button during `useUpdateProfileMutation().isPending`.
- **Empty:** Optional address shows localized placeholder (`account.addressPlaceholder`, `AppColors.textPlaceholder`) instead of blank space.
- **Error:** `DefaultErrorView` if initial profile query fails; inline `AppColors.error` messages under invalid fields; `Toaster.showError` on update failure (never optimistic for profile/password mutations per `AGENT.md` §13).

### 11.6 EN (LTR) & AR (RTL) Rules
- Brand `Route` logo aligns to start (`alignSelf: 'flex-start'`: left in EN, right in AR) and never mirrors.
- Greeting interpolates name safely: `t('account.welcome', { name })` (`"Welcome, {{name}}"` / `"أهلاً، {{name}}"`).
- Trailing pencil icons align at logical end (`paddingEnd` / `flexDirection: 'row'`); `log-out-outline` icon mirrors in RTL.
- Email and phone number stay cleanly readable in RTL (`writingDirection` preserved for numeric/email inputs).
