import { useCallback, useEffect, useRef, useState } from 'react';
import { getProductsPage } from '../api/CommerceApiClient';
import type { Product } from '../models/PorductsResponse';
import type {
  PaginationStatus,
  ProductsError,
  ProductsQueryParams,
  UsePaginatedProductsOptions,
  UsePaginatedProductsResult,
} from '../types';
import {
  computeHasNextPage,
  DEFAULT_PRODUCTS_LIMIT,
  mergeUniqueProducts,
  normalizeProductsError,
} from '../utils/paginationUtils';

const DEFAULT_DEBOUNCE_MS = 400;
const FALLBACK_STATUS_CODES = new Set([400, 404, 500]);

type FetchMode = 'initial' | 'refresh' | 'loadMore';

function buildQueryParams(
  options: UsePaginatedProductsOptions,
  page: number,
  keyword: string,
  useSubcategory: boolean,
): ProductsQueryParams {
  const trimmedKeyword = keyword.trim();
  return {
    page,
    limit: options.limit ?? DEFAULT_PRODUCTS_LIMIT,
    categoryIn: options.categoryId,
    subcategoryIn: useSubcategory ? options.subcategoryId : undefined,
    keyword: trimmedKeyword.length > 0 ? trimmedKeyword : undefined,
    sort: options.sort,
    fields: options.fields,
    brand: options.brandId,
    priceGte: options.priceGte,
    priceLte: options.priceLte,
  };
}

function shouldFallbackFromSubcategory(
  hasAttemptedFallback: boolean,
  useSubcategory: boolean,
  categoryId: string | undefined,
  keyword: string,
): boolean {
  return (
    !hasAttemptedFallback &&
    useSubcategory &&
    Boolean(categoryId) &&
    keyword.trim().length === 0
  );
}

export function usePaginatedProducts(
  options: UsePaginatedProductsOptions = {},
): UsePaginatedProductsResult {
  const {
    categoryId,
    subcategoryId,
    brandId,
    initialSearchQuery = '',
    limit = DEFAULT_PRODUCTS_LIMIT,
    debounceMs = DEFAULT_DEBOUNCE_MS,
    sort,
    fields,
    priceGte,
    priceLte,
    enableSubcategoryFilter = true,
  } = options;

  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<PaginationStatus>('idle');
  const [currentPage, setCurrentPage] = useState(0);
  const [numberOfPages, setNumberOfPages] = useState(0);
  const [totalResults, setTotalResults] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [searchQuery, setSearchQueryState] = useState(initialSearchQuery);
  const [debouncedKeyword, setDebouncedKeyword] = useState(
    initialSearchQuery.trim(),
  );
  const [error, setError] = useState<ProductsError | null>(null);
  const [failedPage, setFailedPage] = useState<number | null>(null);
  const [isSubcategoryFallbackActive, setIsSubcategoryFallbackActive] =
    useState(false);

  const requestSeqRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fallbackAttemptedRef = useRef<string | null>(null);
  const hasNextPageRef = useRef(false);
  const statusRef = useRef<PaginationStatus>('idle');
  const currentPageRef = useRef(0);

  hasNextPageRef.current = hasNextPage;
  statusRef.current = status;
  currentPageRef.current = currentPage;

  const cancelDebounce = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
  }, []);

  const abortActiveRequest = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
  }, []);

  const executeFetch = useCallback(
    async (
      targetPage: number,
      mode: FetchMode,
      keyword: string,
      forceNoSubcategory = false,
    ) => {
      abortActiveRequest();
      const controller = new AbortController();
      abortControllerRef.current = controller;
      const seq = ++requestSeqRef.current;

      const useSubcategory =
        Boolean(subcategoryId) &&
        enableSubcategoryFilter &&
        !forceNoSubcategory &&
        fallbackAttemptedRef.current !== subcategoryId;

      if (mode === 'initial') {
        setStatus('initialLoading');
        setError(null);
        setFailedPage(null);
      } else if (mode === 'refresh') {
        setStatus('refreshing');
        setError(null);
        setFailedPage(null);
      } else {
        setStatus('loadingMore');
        setError(null);
      }

      const params = buildQueryParams(
        {
          categoryId,
          subcategoryId,
          brandId,
          limit,
          sort,
          fields,
          priceGte,
          priceLte,
        },
        targetPage,
        keyword,
        useSubcategory,
      );

      try {
        const result = await getProductsPage(params, {
          signal: controller.signal,
        });

        if (seq !== requestSeqRef.current) {
          return;
        }

        const received = result.data ?? [];
        const canFallback =
          targetPage === 1 &&
          received.length === 0 &&
          result.results === 0 &&
          shouldFallbackFromSubcategory(
            fallbackAttemptedRef.current === subcategoryId,
            useSubcategory,
            categoryId,
            keyword,
          );

        if (canFallback && subcategoryId) {
          fallbackAttemptedRef.current = subcategoryId;
          setIsSubcategoryFallbackActive(true);
          await executeFetch(1, mode, keyword, true);
          return;
        }

        const nextHasMore = computeHasNextPage(
          result.metadata,
          received.length,
          limit,
        );
        const pageNum = result.metadata.currentPage ?? targetPage;
        const totalPages = result.metadata.numberOfPages ?? pageNum;

        setCurrentPage(pageNum);
        setNumberOfPages(totalPages);
        setTotalResults(result.results);
        setHasNextPage(nextHasMore);
        setFailedPage(null);
        setError(null);

        if (mode === 'loadMore') {
          setProducts(prev => mergeUniqueProducts(prev, received));
          setStatus(nextHasMore ? 'success' : 'endReached');
        } else {
          setProducts(received);
          if (received.length === 0) {
            setStatus('empty');
          } else {
            setStatus(nextHasMore ? 'success' : 'endReached');
          }
        }
      } catch (err) {
        if (seq !== requestSeqRef.current) {
          return;
        }

        const normalized = normalizeProductsError(err);
        if (normalized.kind === 'cancelled') {
          return;
        }

        const canFallbackOnError =
          targetPage === 1 &&
          normalized.kind === 'server' &&
          normalized.statusCode !== undefined &&
          FALLBACK_STATUS_CODES.has(normalized.statusCode) &&
          shouldFallbackFromSubcategory(
            fallbackAttemptedRef.current === subcategoryId,
            useSubcategory,
            categoryId,
            keyword,
          );

        if (canFallbackOnError && subcategoryId) {
          fallbackAttemptedRef.current = subcategoryId;
          setIsSubcategoryFallbackActive(true);
          await executeFetch(1, mode, keyword, true);
          return;
        }

        setError(normalized);

        if (mode === 'loadMore') {
          setFailedPage(targetPage);
          setStatus('loadMoreError');
        } else if (mode === 'refresh') {
          setStatus(hasNextPageRef.current ? 'success' : 'endReached');
        } else {
          setProducts([]);
          setFailedPage(targetPage);
          setStatus('error');
        }
      }
    },
    [
      abortActiveRequest,
      brandId,
      categoryId,
      enableSubcategoryFilter,
      fields,
      limit,
      priceGte,
      priceLte,
      sort,
      subcategoryId,
    ],
  );

  // Reset subcategory fallback state when subcategoryId changes
  useEffect(() => {
    fallbackAttemptedRef.current = null;
    setIsSubcategoryFallbackActive(false);
  }, [subcategoryId]);

  // Initial load and reload whenever filters or debouncedKeyword change
  useEffect(() => {
    executeFetch(1, 'initial', debouncedKeyword);
  }, [debouncedKeyword, executeFetch]);

  // Cleanup timer and in-flight requests on unmount
  useEffect(() => {
    return () => {
      cancelDebounce();
      abortActiveRequest();
    };
  }, [abortActiveRequest, cancelDebounce]);

  const setSearchQuery = useCallback(
    (query: string) => {
      setSearchQueryState(query);
      cancelDebounce();
      debounceTimerRef.current = setTimeout(() => {
        setDebouncedKeyword(query.trim());
      }, debounceMs);
    },
    [cancelDebounce, debounceMs],
  );

  const submitSearch = useCallback(() => {
    cancelDebounce();
    setDebouncedKeyword(searchQuery.trim());
  }, [cancelDebounce, searchQuery]);

  const clearSearch = useCallback(() => {
    cancelDebounce();
    setSearchQueryState('');
    setDebouncedKeyword('');
  }, [cancelDebounce]);

  const loadNextPage = useCallback(() => {
    const activeStatus = statusRef.current;
    if (
      !hasNextPageRef.current ||
      activeStatus === 'initialLoading' ||
      activeStatus === 'refreshing' ||
      activeStatus === 'loadingMore' ||
      activeStatus === 'loadMoreError' ||
      activeStatus === 'empty' ||
      activeStatus === 'error'
    ) {
      return;
    }
    executeFetch(currentPageRef.current + 1, 'loadMore', debouncedKeyword);
  }, [debouncedKeyword, executeFetch]);

  const refresh = useCallback(() => {
    executeFetch(1, 'refresh', debouncedKeyword);
  }, [debouncedKeyword, executeFetch]);

  const retry = useCallback(() => {
    if (statusRef.current === 'loadMoreError' && failedPage && failedPage > 1) {
      executeFetch(failedPage, 'loadMore', debouncedKeyword);
      return;
    }
    executeFetch(1, 'initial', debouncedKeyword);
  }, [debouncedKeyword, executeFetch, failedPage]);

  return {
    products,
    status,
    currentPage,
    numberOfPages,
    totalResults,
    hasNextPage,
    searchQuery,
    debouncedKeyword,
    error,
    failedPage,
    isSubcategoryFallbackActive,
    setSearchQuery,
    submitSearch,
    clearSearch,
    loadNextPage,
    refresh,
    retry,
  };
}
