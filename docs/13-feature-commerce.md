# 13 — Feature: Commerce (`HomeTab`, `FavoriteTab`, `CategoriesTab`, `ProfileTab`)

End-to-end product browsing, live wishlist management, and add-to-cart synchronization across tabs.

---

## 1. Screen Inventory

Navigator: `lib/features/commerce/screens/HomeScreen.tsx` (`createBottomTabNavigator<HomeTabParamList>`) wrapped in `<WishlistCartProvider>` using custom `BottomTabBar`.

| Tab Route | Screen File | Status | Notes |
| --- | --- | --- | --- |
| `Home` | `lib/features/commerce/screens/tabs/HomeTab.tsx` | Implemented | 2-column product grid (`GET /api/v1/products`), search filtering, wishlist heart toggle, `+` add-to-cart FAB, pull-to-refresh, shimmer/empty/error states. |
| `Categories` | `lib/features/commerce/screens/tabs/CategoriesTab.tsx` | Placeholder | Clean `#FFFFFF` surface rendering `EmptyStateView` (`categories.placeholder`). |
| `Favorite` | `lib/features/commerce/screens/tabs/FavoriteTab.tsx` | Implemented | Live wishlist feed (`GET /api/v1/wishlist`), optimistic remove, add-to-cart with live badge, silent refetch on focus (`useFocusEffect`), search filter, pull-to-refresh, shimmer/empty/error states. |
| `Profile` | `lib/features/commerce/screens/tabs/ProfileTab.tsx` | Implemented (`RFC-002`) | Screen 11 account screen with Route logo header, greeting, 5 outlined `AppTextField`s (read-only by default; pencil edit toggle for name/email/phone), masked password field opening `ChangePasswordModal`, read-only primary address, non-optimistic save (`PUT /api/v1/users/updateMe/`), and confirmed Sign Out (`SignOutConfirmModal`). |

### 1.1 `HomeScreen` Header Visibility Rule (`RFC-002`)
`lib/features/commerce/screens/HomeScreen.tsx` tracks `activeTab` via `Tab.Navigator` `screenListeners` (`state` event). `<RouteSearchHeader cartCount={cartCount} />` is rendered strictly when `activeTab !== 'Profile'`, so `Home`, `Categories`, and `Favorite` retain the search/cart header while `ProfileTab` displays only its blue Route logo inside `SafeAreaView` (`edges={['top']}`).

---

## 2. State & Context (`WishlistCartContext`)

File: `lib/features/commerce/context/WishlistCartContext.tsx`

```ts
export interface WishlistCartContextValue {
  readonly wishlistItems: readonly Product[];
  readonly wishlistIds: ReadonlySet<string>;
  readonly cartCount: number;
  readonly isWishlistLoading: boolean;
  readonly isWishlistRefetching: boolean;
  readonly wishlistError: AppError | null;
  readonly addingToCartIds: ReadonlySet<string>;
  readonly refreshWishlist: (silent?: boolean) => Promise<void>;
  readonly refreshCartCount: () => Promise<void>;
  readonly toggleWishlist: (product: Product) => Promise<void>;
  readonly removeFromWishlist: (productId: string) => Promise<void>;
  readonly addToCart: (productId: string) => Promise<void>;
}
```

### Behaviors
- **Initial mount:** Calls `refreshWishlist(false)` and `refreshCartCount()` once.
- **Optimistic wishlist add/remove:** Updates `wishlistItems` and `wishlistIds` immediately; rolls back to previous snapshot and shows `Toaster.showError` on failure; shows `Toaster.showSuccess` on success.
- **Double-tap guard on `addToCart`:** Uses `busyCartRef` (`Set<string>`) + `addingToCartIds` state to prevent duplicate concurrent `POST /api/v2/cart` calls for the same product.
- **Cart badge sync:** Updates `cartCount` from `response.numOfCartItems`; silent failure in `refreshCartCount()` preserves the previous badge count.

---

## 3. Feature Hooks

| Hook | File Path | Purpose |
| --- | --- | --- |
| `useHomeProducts` | `lib/features/commerce/hooks/useHomeProducts.ts` | Fetches `GET /api/v1/products`, manages loading/refresh/error states, and client-side search across `title`, `brand.name`, and `category.name`. |
| `useWishlistScreen` | `lib/features/commerce/hooks/useWishlistScreen.ts` | Client-side search filtering over `wishlistItems` exposing `filteredItems`, `isSearchActive`, `isSearchEmpty`, and `isTrulyEmpty`. |
| `useProfile` | `lib/features/commerce/hooks/useProfile.ts` | Hydrates `ProfileTab` via `Promise.allSettled([verifyToken(), getAddresses(), getItem('user_profile')])`; manages read-only edit lock (`editingField`), dirty detection (`isDirty`), validation (`validateProfileForm`), non-optimistic `updateMe` save (updates `user_profile` cache), and `signOut` (`removeItem('token')`, `removeItem('user_profile')`, `dispatch(clearCart())`, `resetToLogin()`). |
| `useChangePassword` | `lib/features/commerce/hooks/useChangePassword.ts` | Manages `ChangePasswordModal` form values, per-field visibility toggles, validation (`validateChangePasswordForm`), non-optimistic `changeMyPassword` submit, inline `submitError` retention on failure, and reset on close/success. |

---

## 4. API Modules & Types

- `lib/features/commerce/api/productsApi.ts` — `fetchProducts(signal?)` (`GET /api/v1/products`)
- `lib/features/commerce/api/wishlistApi.ts` — `fetchWishlist(signal?)`, `addToWishlist(productId)`, `removeFromWishlist(productId)`
- `lib/features/commerce/api/cartApi.ts` — `fetchCart(signal?)`, `addToCart(productId)`
- `lib/features/commerce/api/profileApi.ts` — `verifyToken()`, `updateMe(payload)`, `changeMyPassword(payload)` (persists returned `token` when present), `getAddresses()`
- `lib/features/commerce/utils/profileValidation.ts` — `validateFullName`, `validateEmail`, `validateEgyptianPhone`, `validatePassword`, `validateConfirmPassword`, `validateProfileForm`, `validateChangePasswordForm`
- `lib/features/commerce/types.ts` — `BrandRef`, `CategoryRef`, `Product`, `ProductsListResponse`, `WishlistListResponse`, `WishlistMutationResponse`, `CartProductEntry`, `CartResponse`
- `lib/features/commerce/types/profileTypes.ts` — `UserProfile`, `CachedUserMetadata`, `AddressItem`, `VerifyTokenResponse`, `UpdateProfileRequest`, `UpdateProfileResponse`, `ChangePasswordRequest`, `ChangePasswordResponse`, `AddressesResponse`, `EditableProfileField`, `ProfileFormValues`, `ProfileFormErrors`, `ChangePasswordFormValues`, `ChangePasswordFormErrors`

See [09-network-layer.md](./09-network-layer.md) for interceptor, error normalization, and endpoint contracts.

---

## 5. Feature Components

### 5.1 `ProductCard` (`lib/features/commerce/components/ProductCard.tsx`)

```ts
export interface ProductCardProps {
  readonly id: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly imageUri: string;
  readonly formattedPrice: string;
  readonly formattedOriginalPrice?: string;
  readonly ratingAverage: number;
  readonly isWishlisted: boolean;
  readonly isAddingToCart?: boolean; // default: false
  readonly onPress: () => void;
  readonly onToggleWishlist: () => void;
  readonly onAddToCart: () => void;
  readonly testIDPrefix?: string; // default: 'home.product'
}
```

### 5.2 `WishlistItemCard` (`lib/features/commerce/components/WishlistItemCard.tsx`)

```ts
export interface WishlistItemCardProps {
  readonly productId: string;
  readonly title: string;
  readonly imageUri: string;
  readonly colorHex?: string;
  readonly colorLabel?: string;
  readonly formattedPrice: string;
  readonly formattedOriginalPrice?: string;
  readonly isAddingToCart?: boolean; // default: false
  readonly onPress: () => void;
  readonly onRemoveWishlist: () => void;
  readonly onAddToCart: () => void;
}
```

### 5.3 `ChangePasswordModal` (`lib/features/commerce/components/ChangePasswordModal.tsx`)

```ts
export interface ChangePasswordModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
  testID?: string; // default: 'account.password.modal'
}
```

Transparent modal (`AppColors.scrimDark` backdrop, `AppRadii.xl` card) with 3 password-masked `AppTextField`s (`currentPassword`, `password`, `rePassword`), visibility toggles, inline `submitError` (`accessibilityLiveRegion="polite"`), `AppButton` submit, and Cancel button. Uses `useChangePassword(onSuccess)`.

### 5.4 `SignOutConfirmModal` (`lib/features/commerce/components/SignOutConfirmModal.tsx`)

```ts
export interface SignOutConfirmModalProps {
  visible: boolean;
  isSigningOut?: boolean; // default: false
  onConfirm: () => void;
  onCancel: () => void;
  testID?: string; // default: 'account.signOut.modal'
}
```

Brand-aligned confirmation modal (`AppColors.scrimDark` backdrop, `AppRadii.xl` card) replacing raw `Alert.alert`. Disables confirm/cancel while `isSigningOut` is `true`.

*(Cards are wrapped in `React.memo`, use canonical tokens from `AppTheme`, cap font scaling with `AppFontScaling.cappedCard`, and stop event propagation on nested action buttons.)*

---

## 6. Deterministic `testID` Map

| Element | `testID` |
| --- | --- |
| Search input (shared header) | `header.input.search` |
| Clear search button | `header.button.clearSearch` |
| Cart button & badge | `header.button.cart` · `header.cart.badge` |
| Bottom tabs | `tab.home` · `tab.categories` · `tab.favorite` · `tab.profile` |
| `HomeTab` product list | `home.productList` |
| `HomeTab` empty state | `home.emptyState` |
| `ProductCard` container | `home.product.${id}` |
| `ProductCard` heart button | `home.product.wishlist.${id}` |
| `ProductCard` add-to-cart FAB | `home.product.addToCart.${id}` |
| `FavoriteTab` list | `wishlist.list` |
| `FavoriteTab` empty states | `wishlist.emptyState` · `wishlist.emptySearchState` |
| `WishlistItemCard` container | `wishlist.item.${productId}` |
| `WishlistItemCard` remove heart | `wishlist.item.remove.${productId}` |
| `WishlistItemCard` Add to Cart | `wishlist.item.addToCart.${productId}` |
| `CategoriesTab` placeholder | `categories.placeholder` |
| Shimmer skeletons | `shimmer.productGrid` · `shimmer.row` |
| Error / Empty views | `defaultErrorView` · `defaultErrorView.message` · `defaultErrorView.retry` |
| `ProfileTab` screen & states | `account.screen` · `account.shimmer` · `account.error` |
| `ProfileTab` inputs | `account.input.fullName` · `account.input.email` · `account.input.password` · `account.input.phone` · `account.input.address` |
| `ProfileTab` pencil actions | `account.edit.fullName` · `account.edit.email` · `account.edit.password` · `account.edit.phone` |
| `ProfileTab` actions | `account.button.save` · `account.button.signOut` |
| `ChangePasswordModal` | `account.password.modal` · `account.password.current` · `account.password.new` · `account.password.confirm` · `account.password.submitError` · `account.password.submit` · `account.password.cancel` |
| `SignOutConfirmModal` | `account.signOut.modal` · `account.signOut.confirm` · `account.signOut.cancel` |

---

## 7. Cross-Feature Integration

| Feature | Integration |
| --- | --- |
| `auth` ([13-feature-auth.md](./13-feature-auth.md)) | `HomeScreen` is rendered only when `AuthContext.isAuthenticated === true`. Protected wishlist/cart calls automatically attach the stored JWT and trigger single-shot `401` logout via `AuthContext.signOut`. |

---

## 8. Localization & Known Gaps

- Uses `common.*`, `tabs.*`, `home.*`, `wishlist.*`, `cart.*`, `categories.*`, `profile.*`, and `errors.*` keys in `assets/translations/{en,ar}.json`. *(Note: `ProfileTab` uses the `profile.*` translation namespace in code rather than `account.*` drafted in `RFC-002` LLD §8.)*
- **Known Gaps:** Product card `onPress` and header cart `onPressCart` are no-ops (`ProductDetailsScreen` and `CartScreen` are out of scope for this phase). Language switcher (`English`/`العربية`) and address CRUD (`POST`/`DELETE /api/v1/addresses`) are deferred to future RFCs.
