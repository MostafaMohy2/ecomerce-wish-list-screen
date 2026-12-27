import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ErrorParser } from '../../../core/network/ErrorParser';
import {
  useAppDispatch,
  useAppSelector,
} from '../../../core/store/StoreConfig';
import type { AppError } from '../../../core/types/AppError';
import { AppFormatters } from '../../../core/utils/AppFormatters';
import { Toaster } from '../../../core/utils/Toaster';
import { getTranslations } from '../../../core/utils/translations';
import {
  addToCart as addToCartThunk,
  selectCartItemById,
  updateCartItem as updateCartItemThunk,
} from '../../order/slice/CartSlice';
import {
  addToWishlist,
  getProductById,
  getWishlist,
  removeFromWishlist,
} from '../api/CommerceApiClient';
import type { Product } from '../models/PorductsResponse';
import type {
  ProductDetailsStatus,
  UseProductDetailsResult,
} from '../types';
import {
  getEffectiveUnitPrice,
  getProductCardPricing,
} from '../utils/productCardUtils';

function isNotFoundError(error: AppError): boolean {
  return (
    error.kind === 'server' &&
    (error.statusCode === 404 || error.statusCode === 400)
  );
}

function isAbortError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }
  const candidate = error as { name?: string; code?: string };
  return candidate.name === 'AbortError' || candidate.name === 'CanceledError' || candidate.code === 'ERR_CANCELED';
}

export function useProductDetails(productId: string): UseProductDetailsResult {
  const strings = getTranslations();
  const dispatch = useAppDispatch();
  const cartItem = useAppSelector(state =>
    selectCartItemById(state, productId),
  );
  const [status, setStatus] = useState<ProductDetailsStatus>('loading');
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState<AppError | null>(null);
  const [isRefetching, setIsRefetching] = useState(false);
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isTogglingWishlist, setIsTogglingWishlist] = useState(false);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const isAddingToCart = cartItem?.status === 'loading';

  const abortControllerRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);

  const loadData = useCallback(
    async (isPullToRefresh: boolean) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      if (isPullToRefresh) {
        setIsRefetching(true);
      } else {
        setStatus('loading');
        setError(null);
      }

      const wishlistPromise = getWishlist(controller.signal)
        .then(items =>
          items.some(item => (item._id ?? item.id) === productId),
        )
        .catch(() => false);

      try {
        const [fetchedProduct, wishlisted] = await Promise.all([
          getProductById(productId, controller.signal),
          wishlistPromise,
        ]);

        if (!mountedRef.current || controller.signal.aborted) {
          return;
        }

        if (!fetchedProduct) {
          setProduct(null);
          setStatus('notFound');
          return;
        }

        setProduct(fetchedProduct);
        setIsWishlisted(wishlisted);
        setError(null);
        setStatus('ready');
        setSelectedQuantity(prev => {
          const maxQty = Math.max(fetchedProduct.quantity ?? 0, 0);
          if (maxQty === 0) {
            return 1;
          }
          return Math.min(Math.max(prev, 1), maxQty);
        });
      } catch (err) {
        if (
          !mountedRef.current ||
          controller.signal.aborted ||
          isAbortError(err)
        ) {
          return;
        }
        const parsed = ErrorParser.parse(err);
        if (isNotFoundError(parsed)) {
          setProduct(null);
          setStatus('notFound');
          return;
        }
        setError(parsed);
        if (!isPullToRefresh) {
          setStatus('error');
        } else {
          Toaster.showError(parsed.message);
        }
      } finally {
        if (mountedRef.current && !controller.signal.aborted) {
          setIsRefetching(false);
        }
      }
    },
    [productId],
  );

  useEffect(() => {
    mountedRef.current = true;
    loadData(false);
    return () => {
      mountedRef.current = false;
      abortControllerRef.current?.abort();
    };
  }, [loadData]);

  const images = useMemo<readonly string[]>(() => {
    if (!product) {
      return [];
    }
    if (product.images && product.images.length > 0) {
      return product.images;
    }
    return product.imageCover ? [product.imageCover] : [];
  }, [product]);

  const effectiveUnitPrice = useMemo(
    () => getEffectiveUnitPrice(product?.price, product?.priceAfterDiscount),
    [product?.price, product?.priceAfterDiscount],
  );

  const pricing = useMemo(
    () => getProductCardPricing(product?.price, product?.priceAfterDiscount),
    [product?.price, product?.priceAfterDiscount],
  );

  const maxQuantity = Math.max(product?.quantity ?? 0, 0);
  const isOutOfStock = product !== null && maxQuantity === 0;
  const totalPrice = effectiveUnitPrice * selectedQuantity;
  const formattedTotalPrice = useMemo(
    () => AppFormatters.formatCurrency(totalPrice),
    [totalPrice],
  );

  const incrementQuantity = useCallback(() => {
    setSelectedQuantity(prev =>
      maxQuantity > 0 ? Math.min(prev + 1, maxQuantity) : prev,
    );
  }, [maxQuantity]);

  const decrementQuantity = useCallback(() => {
    setSelectedQuantity(prev => Math.max(prev - 1, 1));
  }, []);

  const toggleDescription = useCallback(() => {
    setIsDescriptionExpanded(prev => !prev);
  }, []);

  const toggleWishlist = useCallback(async () => {
    if (isTogglingWishlist || !product) {
      return;
    }
    const previousState = isWishlisted;
    const nextState = !previousState;
    setIsWishlisted(nextState);
    setIsTogglingWishlist(true);

    try {
      if (nextState) {
        await addToWishlist(productId);
        Toaster.showSuccess(strings.productDetails.addedToWishlist);
      } else {
        await removeFromWishlist(productId);
        Toaster.showSuccess(strings.productDetails.removedFromWishlist);
      }
    } catch (err) {
      if (mountedRef.current) {
        setIsWishlisted(previousState);
      }
      Toaster.showError(ErrorParser.parse(err).message);
    } finally {
      if (mountedRef.current) {
        setIsTogglingWishlist(false);
      }
    }
  }, [
    isTogglingWishlist,
    isWishlisted,
    product,
    productId,
    strings.productDetails.addedToWishlist,
    strings.productDetails.removedFromWishlist,
  ]);

  const addToCart = useCallback(async () => {
    if (isAddingToCart || isOutOfStock || !product) {
      return;
    }

    if (cartItem && cartItem.count > 0) {
      const updateResult = await dispatch(
        updateCartItemThunk({ productId, count: selectedQuantity }),
      );
      if (updateCartItemThunk.rejected.match(updateResult)) {
        Toaster.showError(
          updateResult.payload ?? strings.productDetails.partialCartUpdate,
        );
      } else {
        Toaster.showSuccess(strings.productDetails.addedToCart);
      }
      return;
    }

    const addResult = await dispatch(addToCartThunk(productId));
    if (addToCartThunk.rejected.match(addResult)) {
      Toaster.showError(
        addResult.payload ?? strings.productDetails.partialCartUpdate,
      );
      return;
    }

    if (selectedQuantity > 1) {
      const updateResult = await dispatch(
        updateCartItemThunk({ productId, count: selectedQuantity }),
      );
      if (updateCartItemThunk.rejected.match(updateResult)) {
        Toaster.showWarning(strings.productDetails.partialCartUpdate);
        return;
      }
    }

    Toaster.showSuccess(strings.productDetails.addedToCart);
  }, [
    cartItem,
    dispatch,
    isAddingToCart,
    isOutOfStock,
    product,
    productId,
    selectedQuantity,
    strings.productDetails.addedToCart,
    strings.productDetails.partialCartUpdate,
  ]);

  const refetch = useCallback(() => {
    loadData(status === 'ready');
  }, [loadData, status]);

  return {
    status,
    product,
    error,
    images,
    effectiveUnitPrice,
    formattedUnitPrice: pricing.formattedPrice,
    formattedOriginalPrice: pricing.formattedOriginalPrice,
    totalPrice,
    formattedTotalPrice,
    maxQuantity,
    isOutOfStock,
    selectedQuantity,
    isWishlisted,
    isTogglingWishlist,
    isAddingToCart,
    isRefetching,
    isDescriptionExpanded,
    incrementQuantity,
    decrementQuantity,
    toggleDescription,
    toggleWishlist,
    addToCart,
    refetch,
  };
}
