import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import {
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { EmptyStateView } from '../../../core/components/defaults/EmptyStateView';
import { RouteSearchHeader } from '../../../core/components/RouteSearchHeader';
import { ProductGridShimmer } from '../../../core/components/shimmer/ProductGridShimmer';
import type { RootStackParamList } from '../../../core/navigation/NavigationTypes';
import {
  useAppDispatch,
  useAppSelector,
} from '../../../core/store/StoreConfig';
import { AppColors, AppSpacing, AppTheme } from '../../../core/theme/AppTheme';
import { Toaster } from '../../../core/utils/Toaster';
import {
  addToCart,
  selectCartItemCount,
  selectCartItems,
} from '../../order/slice/CartSlice';
import { ProductCard } from '../components/ProductCard';
import { ProductListFooter } from '../components/ProductListFooter';
import { usePaginatedProducts } from '../hooks/usePaginatedProducts';
import type { Product } from '../models/PorductsResponse';
import { padGridItems } from '../utils/padGridItems';
import { getProductCardPricing, getProductId } from '../utils/productCardUtils';

const GRID_COLUMNS = 2;
const END_REACHED_THRESHOLD = 0.4;

const PRODUCT_LIST_COPY = {
  searchPlaceholder: 'what do you search for?',
  errorTitle: 'Unable to load products',
  errorFallback: 'Please check your connection and try again.',
  retry: 'Retry',
  emptySearchTitle: 'No products found',
  emptySearchSubtitle: 'Try a different keyword or clear your search.',
  emptyCategoryTitle: 'No products in this category',
  emptyCategorySubtitle: 'Check back later or explore another category.',
  clearSearch: 'Clear Search',
  goBack: 'Go Back',
  addedToWishlist: 'Added to wishlist',
  removedFromWishlist: 'Removed from wishlist',
  addedToCart: 'Added to cart',
  cartComingSoon: 'Cart coming soon',
} as const;

type GridSlot = Product | null;

const styles = StyleSheet.create({
  shimmerWrapper: {
    flex: 1,
    paddingTop: AppSpacing.sm,
    backgroundColor: AppColors.surface,
  },
  listContent: {
    paddingHorizontal: AppSpacing.screenGutter,
    paddingTop: AppSpacing.xs,
    paddingBottom: AppSpacing.md,
  },
  columnWrapper: {
    gap: AppSpacing.gridGap,
    marginBottom: AppSpacing.md,
  },
  spacerTile: {
    flex: 1,
  },
});

export default function ProductListScreen() {
  const navigation =
    useNavigation<
      NativeStackNavigationProp<RootStackParamList, 'ProductListScreen'>
    >();
  const rootNavigation = navigation;
  const route = useRoute<RouteProp<RootStackParamList, 'ProductListScreen'>>();
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector(selectCartItems);
  const cartCount = useAppSelector(selectCartItemCount);

  const {
    categoryId,
    subcategoryId,
    brandId,
    searchQuery: initialQuery,
  } = route.params ?? {};

  const {
    products,
    status,
    error,
    searchQuery,
    debouncedKeyword,
    setSearchQuery,
    submitSearch,
    clearSearch,
    loadNextPage,
    refresh,
    retry,
  } = usePaginatedProducts({
    categoryId,
    subcategoryId,
    brandId,
    initialSearchQuery: initialQuery,
  });

  const [wishlistedIds, setWishlistedIds] = useState<Record<string, boolean>>(
    {},
  );
  const wishlistedIdsRef = useRef<Record<string, boolean>>(wishlistedIds);
  wishlistedIdsRef.current = wishlistedIds;

  // Surface non-destructive error toast when pull-to-refresh fails over cached items
  useEffect(() => {
    if (error && products.length > 0 && status !== 'loadMoreError') {
      Toaster.showError(error.message);
    }
  }, [error, products.length, status]);

  const paddedProducts = useMemo<GridSlot[]>(
    () => padGridItems(products, GRID_COLUMNS),
    [products],
  );

  const handlePressBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handlePressCart = useCallback(() => {
    Toaster.showInfo(PRODUCT_LIST_COPY.cartComingSoon);
  }, []);

  const handlePressProduct = useCallback(
    (productId: string) => {
      rootNavigation.navigate('ProductDetailsScreen', { productId });
    },
    [rootNavigation],
  );

  const handleToggleWishlist = useCallback((productId: string) => {
    const next = !wishlistedIdsRef.current[productId];
    wishlistedIdsRef.current = {
      ...wishlistedIdsRef.current,
      [productId]: next,
    };
    setWishlistedIds(prev => ({ ...prev, [productId]: next }));
    Toaster.showInfo(
      next
        ? PRODUCT_LIST_COPY.addedToWishlist
        : PRODUCT_LIST_COPY.removedFromWishlist,
    );
  }, []);

  const handleAddToCart = useCallback(
    async (productId: string) => {
      const result = await dispatch(addToCart(productId));
      if (addToCart.rejected.match(result)) {
        Toaster.showError(result.payload ?? PRODUCT_LIST_COPY.errorFallback);
      } else {
        Toaster.showSuccess(PRODUCT_LIST_COPY.addedToCart);
      }
    },
    [dispatch],
  );

  const keyExtractor = useCallback((item: GridSlot, index: number) => {
    if (!item) {
      return `spacer-${index}`;
    }
    return getProductId(item, index);
  }, []);

  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<GridSlot>) => {
      if (!item) {
        return <View style={styles.spacerTile} />;
      }

      const id = getProductId(item, index);
      const { formattedPrice, formattedOriginalPrice } = getProductCardPricing(
        item.price,
        item.priceAfterDiscount,
      );
      const imageUri = item.imageCover ?? item.images?.[0] ?? null;
      const cartItem = cartItems[id];

      return (
        <ProductCard
          id={id}
          title={item.title ?? ''}
          imageUri={imageUri}
          formattedPrice={formattedPrice}
          formattedOriginalPrice={formattedOriginalPrice}
          ratingAverage={item.ratingsAverage ?? 0}
          isWishlisted={Boolean(wishlistedIds[id])}
          isAddingToCart={cartItem?.status === 'loading'}
          cartCount={cartItem?.count ?? 0}
          layout="grid"
          testIDPrefix="productList.card"
          onPress={handlePressProduct}
          onToggleWishlist={handleToggleWishlist}
          onAddToCart={handleAddToCart}
        />
      );
    },
    [
      cartItems,
      handleAddToCart,
      handlePressProduct,
      handleToggleWishlist,
      wishlistedIds,
    ],
  );

  const renderFooter = useCallback(
    () => (
      <ProductListFooter
        status={status}
        errorMessage={error?.message}
        onRetry={retry}
      />
    ),
    [error?.message, retry, status],
  );

  const hasKeyword = debouncedKeyword.trim().length > 0;

  return (
    <View style={AppTheme.commerceScreen} testID="productList.screen">
      <RouteSearchHeader
        searchQuery={searchQuery}
        onChangeSearchQuery={setSearchQuery}
        onSubmitSearch={submitSearch}
        onClearSearch={clearSearch}
        onPressCart={handlePressCart}
        cartCount={cartCount}
        onPressBack={handlePressBack}
        backTestID="productList.header.back"
        placeholder={PRODUCT_LIST_COPY.searchPlaceholder}
      />

      {status === 'initialLoading' || status === 'idle' ? (
        <View style={styles.shimmerWrapper}>
          <ProductGridShimmer
            count={6}
            horizontal={false}
            testID="shimmer.productGrid"
          />
        </View>
      ) : status === 'error' && products.length === 0 ? (
        <EmptyStateView
          icon="cloud-offline-outline"
          title={PRODUCT_LIST_COPY.errorTitle}
          subtitle={error?.message ?? PRODUCT_LIST_COPY.errorFallback}
          actionLabel={PRODUCT_LIST_COPY.retry}
          onAction={retry}
          testID="productList.error"
        />
      ) : status === 'empty' && products.length === 0 ? (
        <EmptyStateView
          icon={hasKeyword ? 'search-outline' : 'bag-outline'}
          title={
            hasKeyword
              ? PRODUCT_LIST_COPY.emptySearchTitle
              : PRODUCT_LIST_COPY.emptyCategoryTitle
          }
          subtitle={
            hasKeyword
              ? PRODUCT_LIST_COPY.emptySearchSubtitle
              : PRODUCT_LIST_COPY.emptyCategorySubtitle
          }
          actionLabel={
            hasKeyword
              ? PRODUCT_LIST_COPY.clearSearch
              : PRODUCT_LIST_COPY.goBack
          }
          onAction={hasKeyword ? clearSearch : handlePressBack}
          testID="productList.empty"
        />
      ) : (
        <FlatList
          testID="productList.list"
          data={paddedProducts}
          numColumns={GRID_COLUMNS}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={styles.listContent}
          onEndReached={loadNextPage}
          onEndReachedThreshold={END_REACHED_THRESHOLD}
          ListFooterComponent={renderFooter}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          initialNumToRender={8}
          maxToRenderPerBatch={8}
          windowSize={7}
          removeClippedSubviews={Platform.OS === 'android'}
          refreshControl={
            <RefreshControl
              refreshing={status === 'refreshing'}
              onRefresh={refresh}
              colors={[AppColors.primary]}
              tintColor={AppColors.primary}
            />
          }
        />
      )}
    </View>
  );
}
