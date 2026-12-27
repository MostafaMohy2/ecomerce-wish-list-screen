# Ecommerce Wishlist (React Native)

Route E-Commerce mobile application built with **React Native `0.89.1`** (New Architecture + Hermes, TypeScript `6.0`), focused on **Android**.

## Video Demo 🎥

https://github.com/user-attachments/assets/db70e0e1-b610-43df-870f-22a927c6c78a

---

## Features

- **Authentication:** `LoginScreen` and `RegistrationScreen` with token persistence via `AsyncStorage` and automatic `401` redirect to login.
- **Home (`HomeTab`):** Promo banner carousel, 2-row circular categories section, horizontal product carousels, `DefaultErrorView` retry, and live **Wishlist** heart sync (`GET` / `POST` / `DELETE /api/v1/wishlist`).
- **Categories (`CategoriesTab`):** Split-pane category rail with hero banner and 3-column subcategory grid.
- **Catalog:** `ProductListScreen` (paginated 2-column grid with search) and `ProductDetailsScreen` (image carousel, quantity stepper, sticky add-to-cart bar).
- **Wishlist (`FavoriteTab`):** Horizontal `WishlistItemCard` list (`120 × 114` thumbnail), optimistic heart removal with rollback, per-item **Add to Cart** wired to Redux `CartSlice`, live header cart badge, pull-to-refresh, shimmer loading, empty state, and error recovery.
- **Profile / Account (`ProfileTab`):** Blue `Route` logo header, user greeting, editable outlined fields (Full Name, Email, Mobile Number), masked Password with **Change Password** modal, read-only primary address, and **Sign Out** confirmation modal that clears session & cart state.
- **Order / Cart State:** Redux Toolkit `CartSlice` (`fetchCart`, `addToCart`, `updateCartItem`, `removeFromCart`, `clearCart`) with optimistic updates and race-condition-safe rollback.

---

## Tech Stack

- **Framework:** React Native `0.89.1`, React `19.3.0`, TypeScript `6.0.3`
- **Navigation:** React Navigation v7 (Native Stack + Bottom Tabs)
- **State:** Redux Toolkit + React Redux
- **Networking:** Axios (`https://ecommerce.routemisr.com`, custom `token` header interceptor)
- **UI & Media:** `react-native-vector-icons` (`Ionicons`), `react-native-reanimated`, `react-native-reanimated-carousel`, `react-native-gesture-handler`, `react-native-snackbar`
- **Testing:** Jest

---

## Project Structure

```text
lib/
├── core/
│   ├── components/      # AppButton, AppImage, AppTextField, RouteSearchHeader, StackAppBar, shimmers, defaults
│   ├── constants/       # AppAssets
│   ├── local/           # LocalStorage (AsyncStorage wrapper)
│   ├── navigation/      # NavigationTypes, navigationRef
│   ├── network/         # ApiClient, ErrorParser
│   ├── store/           # StoreConfig (Redux Toolkit)
│   ├── theme/           # AppColors, AppTypography, AppSpacing, AppRadii, AppShadows, AppIconSizes, AppMotion
│   ├── types/           # AppError
│   └── utils/           # AppFormatters, Toaster, translations
└── features/
    ├── auth/            # LoginScreen, RegistrationScreen, AuthApiClient, models, components
    ├── commerce/        # HomeTab, CategoriesTab, FavoriteTab, ProfileTab, ProductListScreen, ProductDetailsScreen
    └── order/           # CartSlice, CartItem, CartResponse
docs/                    # Architecture docs, RFCs (RFC-001, RFC-002), and walkthroughs
__tests__/               # Unit & component tests
```

---

## Getting Started (Android)

### Prerequisites
- Node.js `>= 22.11.0`
- Android Studio, Android SDK, and a running emulator or device

### Run Locally

```sh
# 1. Install dependencies
npm install --legacy-peer-deps

# 2. Start Metro bundler
npm start

# 3. Build and run on Android (in a second terminal)
npm run android
```

> `android/gradle.properties` targets `arm64-v8a,x86_64` to avoid the Windows 260-character path limit on `armeabi-v7a`.

### Checks

```sh
npx tsc --noEmit
npm test
```

---

## Documentation

- [docs/README.md](./docs/README.md) — Documentation index
- [docs/rfc/wishlist-standalone/RFC.md](./docs/rfc/wishlist-standalone/RFC.md) — `RFC-001` Wishlist
- [docs/rfc/profile-tab/RFC.md](./docs/rfc/profile-tab/RFC.md) — `RFC-002` Profile Tab
