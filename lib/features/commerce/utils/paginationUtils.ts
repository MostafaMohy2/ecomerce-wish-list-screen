import axios from 'axios';
import type { Metadata, Product } from '../models/PorductsResponse';
import type { ProductsError, ProductsQueryParams } from '../types';

export const DEFAULT_PRODUCTS_LIMIT = 20;
const MAX_SERVER_MESSAGE_LENGTH = 120;

export function serializeProductsParams(params: ProductsQueryParams): string {
  const entries: Array<[string, string]> = [];
  const push = (key: string, value?: string | number) => {
    if (value === undefined || value === null) {
      return;
    }
    const str = String(value).trim();
    if (str.length > 0) {
      entries.push([key, str]);
    }
  };

  push('page', params.page);
  push('limit', params.limit);
  if (Array.isArray(params.categoryIn)) {
    params.categoryIn.forEach(id => push('category[in]', id));
  } else {
    push('category[in]', params.categoryIn);
  }
  push('subcategory[in]', params.subcategoryIn);
  push('keyword', params.keyword);
  push('sort', params.sort);
  push('fields', params.fields);
  push('brand', params.brand);
  if (typeof params.priceGte === 'number' && Number.isFinite(params.priceGte)) {
    push('price[gte]', params.priceGte);
  }
  if (typeof params.priceLte === 'number' && Number.isFinite(params.priceLte)) {
    push('price[lte]', params.priceLte);
  }

  return entries
    .map(
      ([key, value]) =>
        `${encodeURIComponent(key)}=${encodeURIComponent(value)}`,
    )
    .join('&');
}

export function computeHasNextPage(
  metadata: Metadata | undefined,
  receivedCount: number,
  limit: number = DEFAULT_PRODUCTS_LIMIT,
): boolean {
  if (receivedCount <= 0) {
    return false;
  }
  if (
    typeof metadata?.currentPage === 'number' &&
    typeof metadata?.numberOfPages === 'number'
  ) {
    return metadata.currentPage < metadata.numberOfPages;
  }
  return receivedCount >= limit;
}

function getCanonicalProductKey(product: Product): string | undefined {
  return product._id ?? product.id ?? product.slug;
}

export function mergeUniqueProducts(
  existing: readonly Product[],
  incoming: readonly Product[],
): Product[] {
  const seen = new Set<string>();
  const merged: Product[] = [];

  for (const item of existing) {
    const key = getCanonicalProductKey(item);
    if (key) {
      seen.add(key);
    }
    merged.push(item);
  }

  for (const item of incoming) {
    const key = getCanonicalProductKey(item);
    if (key && seen.has(key)) {
      continue;
    }
    if (key) {
      seen.add(key);
    }
    merged.push(item);
  }

  return merged;
}

export function normalizeProductsError(err: unknown): ProductsError {
  if (axios.isCancel(err)) {
    return { kind: 'cancelled', message: '' };
  }

  if (err && typeof err === 'object') {
    const record = err as {
      name?: string;
      code?: string;
      response?: { status?: number; data?: { message?: unknown } };
    };

    if (record.code === 'ERR_CANCELED' || record.name === 'AbortError') {
      return { kind: 'cancelled', message: '' };
    }

    if (record.code === 'ECONNABORTED') {
      return {
        kind: 'timeout',
        message: 'Request timed out. Please try again.',
      };
    }

    if (!record.response && ('code' in record || axios.isAxiosError(err))) {
      return {
        kind: 'network',
        message: 'Please check your connection and try again.',
      };
    }

    if (record.response) {
      const statusCode = record.response.status;
      const serverMessage = record.response.data?.message;
      const sanitizedMessage =
        typeof serverMessage === 'string' && serverMessage.trim().length > 0
          ? serverMessage.trim().slice(0, MAX_SERVER_MESSAGE_LENGTH)
          : 'Unable to load products. Please try again.';
      return {
        kind: 'server',
        statusCode,
        message: sanitizedMessage,
      };
    }
  }

  return {
    kind: 'unknown',
    message: 'Something went wrong. Please try again.',
  };
}
