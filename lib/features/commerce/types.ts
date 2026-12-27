import type { NavigatorScreenParams } from '@react-navigation/native';
import type { AppError } from '../../core/types/AppError';
import type { Metadata, Product } from './models/PorductsResponse';

export interface ProductListRouteParams {
  categoryId?: string;
  subcategoryId?: string;
  brandId?: string;
  searchQuery?: string;
  title?: string;
  /** Optional analytics/debugging hint: 'home' | 'categories' | 'search' */
  source?: 'home' | 'categories' | 'search';
}

export type CategoriesStackParamList = {
  CategoriesMain: { categoryId?: string } | undefined;
  ProductListScreen: ProductListRouteParams;
};

export type HomeTabParamList = {
  Home: undefined;
  Categories: NavigatorScreenParams<CategoriesStackParamList> | undefined;
  Favorite: undefined;
  Profile: undefined;
};

/**
 * Matches verified query parameters in docs/postman-collection.json
 * for GET /api/v1/products.
 */
export interface ProductsQueryParams {
  page?: number;
  limit?: number;
  categoryIn?: string | string[];
  /**
   * Optional subcategory filter (not explicitly listed in Postman).
   * Applied only when enabled and safely falls back to categoryIn (DEC-006).
   */
  subcategoryIn?: string;
  keyword?: string;
  sort?: string;
  fields?: string;
  brand?: string;
  priceGte?: number;
  priceLte?: number;
}

export interface RequestOptions {
  signal?: AbortSignal;
}

export interface PaginatedProductsResult {
  results: number;
  metadata: Metadata;
  data: Product[];
}

export type PaginationStatus =
  | 'idle'
  | 'initialLoading'
  | 'refreshing'
  | 'loadingMore'
  | 'success'
  | 'empty'
  | 'error'
  | 'loadMoreError'
  | 'endReached';

export type ProductsErrorKind =
  | 'network'
  | 'timeout'
  | 'server'
  | 'cancelled'
  | 'unknown';

export interface ProductsError {
  kind: ProductsErrorKind;
  message: string;
  statusCode?: number;
}

export interface UsePaginatedProductsOptions {
  categoryId?: string;
  subcategoryId?: string;
  brandId?: string;
  initialSearchQuery?: string;
  limit?: number;
  debounceMs?: number;
  sort?: string;
  fields?: string;
  priceGte?: number;
  priceLte?: number;
  /**
   * Enables sending subcategory filter when subcategoryId is provided.
   * Defaults to true; on API rejection/empty fallback, retries once with parent categoryId (DEC-006).
   */
  enableSubcategoryFilter?: boolean;
}

export interface UsePaginatedProductsResult {
  products: Product[];
  status: PaginationStatus;
  currentPage: number;
  numberOfPages: number;
  totalResults: number;
  hasNextPage: boolean;
  searchQuery: string;
  debouncedKeyword: string;
  error: ProductsError | null;
  failedPage: number | null;
  isSubcategoryFallbackActive: boolean;
  setSearchQuery: (query: string) => void;
  submitSearch: () => void;
  clearSearch: () => void;
  loadNextPage: () => void;
  refresh: () => void;
  retry: () => void;
}

export interface ProductDetailsResponse {
  readonly data?: Product;
}

export interface AddToCartRequest {
  readonly productId: string;
}

export interface UpdateCartItemQuantityRequest {
  readonly count: number;
}

export interface CartMutationProduct {
  readonly count: number;
  readonly _id: string;
  readonly product: string;
  readonly price: number;
}

export interface CartMutationData {
  readonly _id: string;
  readonly cartOwner: string;
  readonly products: readonly CartMutationProduct[];
  readonly totalCartPrice: number;
}

export interface CartMutationResponse {
  readonly status: string;
  readonly message?: string;
  readonly numOfCartItems?: number;
  readonly cartId?: string;
  readonly data?: CartMutationData;
}

export interface WishlistRequest {
  readonly productId: string;
}

export interface WishlistMutationResponse {
  readonly status: string;
  readonly message?: string;
  readonly data?: readonly string[];
}

export interface WishlistResponse {
  readonly status: string;
  readonly count?: number;
  readonly data?: readonly Product[];
}

export type ProductDetailsStatus = 'loading' | 'ready' | 'notFound' | 'error';

export interface UseProductDetailsResult {
  readonly status: ProductDetailsStatus;
  readonly product: Product | null;
  readonly error: AppError | null;
  readonly images: readonly string[];
  readonly effectiveUnitPrice: number;
  readonly formattedUnitPrice: string;
  readonly formattedOriginalPrice?: string;
  readonly totalPrice: number;
  readonly formattedTotalPrice: string;
  readonly maxQuantity: number;
  readonly isOutOfStock: boolean;
  readonly selectedQuantity: number;
  readonly isWishlisted: boolean;
  readonly isTogglingWishlist: boolean;
  readonly isAddingToCart: boolean;
  readonly isRefetching: boolean;
  readonly isDescriptionExpanded: boolean;
  readonly incrementQuantity: () => void;
  readonly decrementQuantity: () => void;
  readonly toggleDescription: () => void;
  readonly toggleWishlist: () => Promise<void>;
  readonly addToCart: () => Promise<void>;
  readonly refetch: () => void;
}
