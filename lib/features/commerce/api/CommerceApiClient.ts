import apiClient from '../../../core/network/ApiClient.ts';
import CategoriesResponse, { Category } from '../models/CategoriesResponse.ts';
import ProductsResponse, { Product } from '../models/PorductsResponse.ts';
import SubcategoriesResponse, {
  SubcategoryItem,
} from '../models/SubcategoriesResponse.ts';
import type {
  CartMutationResponse,
  PaginatedProductsResult,
  ProductDetailsResponse,
  ProductsQueryParams,
  RequestOptions,
  WishlistMutationResponse,
  WishlistResponse,
} from '../types.ts';
import { serializeProductsParams } from '../utils/paginationUtils.ts';

export async function getCategories(): Promise<Category[]> {
  const response = await apiClient.get<CategoriesResponse>(
    '/api/v1/categories',
  );
  return response.data.data ?? [];
}

export async function getSubcategories(
  categoryId: string,
): Promise<SubcategoryItem[]> {
  const response = await apiClient.get<SubcategoriesResponse>(
    `/api/v1/categories/${encodeURIComponent(categoryId)}/subcategories`,
  );
  return response.data.data ?? [];
}

export async function getProductsPage(
  params: ProductsQueryParams = {},
  options: RequestOptions = {},
): Promise<PaginatedProductsResult> {
  const response = await apiClient.get<ProductsResponse>('/api/v1/products', {
    params,
    paramsSerializer: {
      serialize: () => serializeProductsParams(params),
    },
    signal: options.signal,
  });

  const data = response.data.data ?? [];
  const metadata = response.data.metadata ?? {};
  const results = response.data.results ?? data.length;
  return { results, metadata, data };
}

export async function getProducts(
  categoryId: string,
  options?: RequestOptions,
): Promise<Product[]> {
  const page = await getProductsPage({ categoryIn: categoryId }, options);
  return page.data;
}

export async function getProductById(
  productId: string,
  signal?: AbortSignal,
): Promise<Product | null> {
  const response = await apiClient.get<ProductDetailsResponse>(
    `/api/v1/products/${encodeURIComponent(productId)}`,
    { signal },
  );
  return response.data.data ?? null;
}

export async function addToCart(
  productId: string,
): Promise<CartMutationResponse> {
  const response = await apiClient.post<CartMutationResponse>('/api/v1/cart', {
    productId,
  });
  return response.data;
}

export async function updateCartItemQuantity(
  productId: string,
  count: number,
): Promise<CartMutationResponse> {
  const response = await apiClient.put<CartMutationResponse>(
    `/api/v1/cart/${encodeURIComponent(productId)}`,
    { count },
  );
  return response.data;
}

export async function getWishlist(signal?: AbortSignal): Promise<Product[]> {
  const response = await apiClient.get<WishlistResponse>('/api/v1/wishlist', {
    signal,
  });
  return [...(response.data.data ?? [])];
}

export async function addToWishlist(
  productId: string,
): Promise<WishlistMutationResponse> {
  const response = await apiClient.post<WishlistMutationResponse>(
    '/api/v1/wishlist',
    { productId },
  );
  return response.data;
}

export async function removeFromWishlist(
  productId: string,
): Promise<WishlistMutationResponse> {
  const response = await apiClient.delete<WishlistMutationResponse>(
    `/api/v1/wishlist/${encodeURIComponent(productId)}`,
  );
  return response.data;
}
