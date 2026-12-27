# Documentation Index (`Ecommerce_Wishlist`)

Master table of contents for project documentation maintained under `docs/`.

---

## Core Architecture & Reference Docs

| Document | Description | Status |
| --- | --- | --- |
| [04-theme-and-ui-components.md](./04-theme-and-ui-components.md) | Canonical design tokens (`AppColors`, `AppTypography`, `AppSpacing`, `AppRadii`, `AppShadows`, `AppIconSizes`, `AppMotion`), shared core UI primitives, `Toaster`, and assets. | Active |
| [09-network-layer.md](./09-network-layer.md) | `ApiClient` interceptors, single-shot `401` logout guard, `ErrorParser` / `AppError`, and all 8 wired Route API endpoints. | Active |

## Feature Documentation

| Document | Description | Status |
| --- | --- | --- |
| [13-feature-auth.md](./13-feature-auth.md) | `LoginScreen`, `RegistrationScreen`, `AuthContext`, validation, API, and `testID` map. | Active |
| [13-feature-commerce.md](./13-feature-commerce.md) | `HomeTab`, `FavoriteTab`, `CategoriesTab`, `ProfileTab` (`DEC-002` verbatim), `WishlistCartContext`, `ProductCard`, `WishlistItemCard`, and `testID` map. | Active |

## RFCs & Specifications

| Document | Description |
| --- | --- |
| [rfc/README.md](./rfc/README.md) | Master RFC index (`RFC-001` — `Implemented`). |
| [rfc/wishlist-standalone/RFC.md](./rfc/wishlist-standalone/RFC.md) | Wishlist feature RFC, traceability matrix, decisions log, and sign-off checklist. |

## Walkthroughs

| Document | Description |
| --- | --- |
| [walkthroughs/README.md](./walkthroughs/README.md) | Index of completed feature walkthroughs. |
| [walkthroughs/2026-12-26_wishlist-screen.md](./walkthroughs/2026-12-26_wishlist-screen.md) | Wishlist screen delivery walkthrough, test coverage (`81.45%`), QA/Security results, and follow-ups. |
