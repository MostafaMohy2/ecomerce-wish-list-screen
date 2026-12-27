# 09 — Network Layer

Axios HTTP client configuration, interceptors, normalized error parsing, and all wired Route E-Commerce API endpoints (`https://ecommerce.routemisr.com`).

---

## 1. `ApiClient` (`lib/core/network/ApiClient.ts`)

| Setting | Value |
| --- | --- |
| `API_BASE_URL` | `https://ecommerce.routemisr.com` |
| `API_TIMEOUT_MS` | `30000` (30 s) |
| Default Headers | `Content-Type: application/json`, `Accept: application/json` |
| Auth Header | Custom `token: <jwt>` header (NOT `Authorization: Bearer`) |
| Logging | `AppLogger` (active in `__DEV__` only; redacts `password`, `repassword`, `token`, `authorization`, `phone`, `email`) |

### 1.1 Public Path Whitelist

The request interceptor skips attaching the `token` header for these paths:
- `/api/v1/auth/signin`
- `/api/v1/auth/signup`
- `/api/v1/products`

All other paths read the stored JWT via `LocalStorage.getToken()` and attach `config.headers.token = token` when present.

### 1.2 Response Interceptors & Single-Shot `401` Logout

1. **Business-level failure check (`200 OK`):** If `response.data?.statusMsg === 'fail'` or `response.data?.status === 'fail'`, the response is converted to an `AppError` (`kind: 'justMessage'`) via `ErrorParser.parse(data)` and rejected.
2. **Error normalization:** Rejected responses are parsed into `AppError` via `ErrorParser.parse(error)` and logged with `AppLogger.e`.
3. **Single-shot `401` logout guard:** When `appError.kind === 'loginRequired'`, `notifyUnauthorized()` invokes the handler registered via `setUnauthorizedHandler()` (wired by `AuthProvider` to call `signOut(t('errors.unauthorized'))`). The module-level `isHandlingUnauthorized` flag prevents duplicate concurrent logout calls until the handler settles (or `resetUnauthorizedGuard()` is called on the next sign-in).

---

## 2. Error Normalization (`lib/core/types/AppError.ts` & `lib/core/network/ErrorParser.ts`)

### 2.1 `AppError` Discriminated Union

```ts
export type AppError =
  | { readonly kind: 'network'; readonly message: string }
  | { readonly kind: 'timeout'; readonly message: string }
  | { readonly kind: 'parse'; readonly message: string; readonly cause?: unknown }
  | { readonly kind: 'server'; readonly statusCode: number; readonly code?: string; readonly message: string }
  | { readonly kind: 'loginRequired'; readonly forceLogout: boolean; readonly message: string }
  | { readonly kind: 'justMessage'; readonly message: string }
  | { readonly kind: 'unknown'; readonly message: string; readonly cause?: unknown };
```

Helper: `isAppError(value: unknown): value is AppError`.

### 2.2 `ErrorParser.parse(error: unknown): AppError` Rules

| Condition | Resulting `kind` | Message Source |
| --- | --- | --- |
| Already an `AppError` | Unchanged | Existing `error.message` |
| `statusMsg === 'fail'` or `status === 'fail'` | `'justMessage'` | `errors.msg` → `message` → `t('errors.unknown')` |
| `code === 'ECONNABORTED'` | `'timeout'` | `t('errors.timeout')` |
| HTTP `401` | `'loginRequired'` (`forceLogout: true`) | `t('errors.unauthorized')` |
| HTTP `>= 500` | `'server'` | Payload message → `t('errors.server')` |
| Other HTTP status with payload message | `'justMessage'` | `errors.msg` → `message` |
| Other HTTP status without payload message | `'server'` | `t('errors.server')` |
| `isAxiosError && !response` | `'network'` | `t('errors.network')` |
| Fallback | `'unknown'` | `t('errors.unknown')` (preserves `cause`) |

---

## 3. Wired API Endpoints (12 Endpoints)

| # | Method | Path | Auth | API Module | Request Body | Response Type |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `POST` | `/api/v1/auth/signin` | Public | `AuthApiClient.loginUser` | `LoginRequest` (`{ email, password }`) | `AuthResponse` |
| 2 | `POST` | `/api/v1/auth/signup` | Public | `AuthApiClient.registerUser` | `RegisterRequest` (`{ name, email, password, rePassword, phone }`) | `AuthResponse` |
| 3 | `GET` | `/api/v1/products` | Public | `productsApi.fetchProducts` | — (supports `AbortSignal`) | `ProductsListResponse` |
| 4 | `GET` | `/api/v1/wishlist` | `token` | `wishlistApi.fetchWishlist` | — (supports `AbortSignal`) | `WishlistListResponse` |
| 5 | `POST` | `/api/v1/wishlist` | `token` | `wishlistApi.addToWishlist` | `{ productId: string }` | `WishlistMutationResponse` |
| 6 | `DELETE` | `/api/v1/wishlist/:productId` | `token` | `wishlistApi.removeFromWishlist` | Path param `encodeURIComponent(productId)` | `WishlistMutationResponse` |
| 7 | `GET` | `/api/v2/cart` | `token` | `cartApi.fetchCart` | — (supports `AbortSignal`) | `CartResponse` |
| 8 | `POST` | `/api/v2/cart` | `token` | `cartApi.addToCart` | `{ productId: string }` | `CartResponse` |
| 9 | `GET` | `/api/v1/auth/verifyToken` | `token` | `profileApi.verifyToken` | — | `VerifyTokenResponse` |
| 10 | `PUT` | `/api/v1/users/updateMe/` | `token` | `profileApi.updateMe` | `UpdateProfileRequest` (`{ name, email, phone }`) | `UpdateProfileResponse` |
| 11 | `PUT` | `/api/v1/users/changeMyPassword` | `token` | `profileApi.changeMyPassword` | `ChangePasswordRequest` (`{ currentPassword, password, rePassword }`) | `ChangePasswordResponse` *(persists returned `token` via `saveItem('token', ...)` if present)* |
| 12 | `GET` | `/api/v1/addresses` | `token` | `profileApi.getAddresses` | — | `AddressesResponse` |

### 3.1 API Module Locations

- `lib/features/auth/api/AuthApiClient.ts`
- `lib/features/commerce/api/productsApi.ts`
- `lib/features/commerce/api/wishlistApi.ts`
- `lib/features/commerce/api/cartApi.ts`
- `lib/features/commerce/api/profileApi.ts`

---

## 4. Storage & Security Notes

- Auth token is stored in `AsyncStorage` under key `StorageKeys.authToken` (`'token'`) isolated behind `lib/core/local/LocalStorage.ts`.
- **Follow-up (`DEC-001` / `RSK-002`):** Migrate token persistence from `AsyncStorage` to encrypted hardware-backed storage (`react-native-keychain`) in a future phase.
- `docs/postman-collection.json` is not yet bootstrapped in this repository.

---

## 5. Gaps / Planned

- Server-side state uses React Context (`WishlistCartContext`) and local hook state rather than TanStack Query.
- `CartScreen`, `CheckoutScreen`, `DELETE /api/v2/cart/:id`, and `PUT /api/v2/cart/:id` are out of scope for this phase.
- `docs/postman-collection.json` has not been copied/created yet (reference endpoints verified from `ECommerce-RN-c20`).
