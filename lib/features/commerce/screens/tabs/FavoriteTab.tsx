import React, { useCallback, useRef, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { DefaultErrorView } from '../../../../core/components/defaults/DefaultErrorView';
import { EmptyStateView } from '../../../../core/components/defaults/EmptyStateView';
import { RowShimmer } from '../../../../core/components/shimmer/RowShimmer';
import type {
  HomeTabParamList,
  RootStackParamList,
} from '../../../../core/navigation/NavigationTypes';
import { useAppDispatch } from '../../../../core/store/StoreConfig';
import { AppColors, AppSpacing } from '../../../../core/theme/AppTheme';
import type { AppError } from '../../../../core/types/AppError';
import { AppFormatters } from '../../../../core/utils/AppFormatters';
import { Toaster } from '../../../../core/utils/Toaster';
import { addToCart } from '../../../order/slice/CartSlice';
import { wishlistApi } from '../../api/wishlistApi';
import { WishlistItemCard } from '../../components/WishlistItemCard';
import type { Product } from '../../models/PorductsResponse';

type FavoriteTabProps = BottomTabScreenProps<HomeTabParamList, 'Favorite'>;

function resolvePrices(product: Product) {
  const price = product.price ?? 0;
  const discounted = product.priceAfterDiscount;
  const hasDiscount =
    typeof discounted === 'number' && discounted > 0 && discounted < price;
  return {
    formattedPrice: AppFormatters.formatCurrency(
      hasDiscount ? discounted : price,
      'EGP',
    ),
    formattedOriginalPrice: hasDiscount
      ? AppFormatters.formatCurrency(price, 'EGP')
      : undefined,
  };
}

function getProductId(product: Product): string {
  return product.id ?? product._id ?? '';
}

export default function FavoriteTab({ navigation }: FavoriteTabProps) {
  const dispatch = useAppDispatch();
  const rootNav =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [items, setItems] = useState<readonly Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefetching, setIsRefetching] = useState(false);
  const [error, setError] = useState<AppError | null>(null);
  const [addingIds, setAddingIds] = useState<ReadonlySet<string>>(new Set());
  const abortRef = useRef<AbortController | null>(null);

  const loadWishlist = useCallback(async (isRefresh = false) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    if (isRefresh) {
      setIsRefetching(true);
    } else {
      setIsLoading(true);
    }
    setError(null);
    try {
      const response = await wishlistApi.fetchWishlist(controller.signal);
      setItems(response.data ?? []);
    } catch (err) {
      if (!controller.signal.aborted) {
        setError(err as AppError);
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
        setIsRefetching(false);
      }
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadWishlist(items.length > 0);
      return () => {
        abortRef.current?.abort();
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []),
  );

  const handleRemove = useCallback(
    async (productId: string) => {
      const previous = items;
      setItems(curr => curr.filter(p => getProductId(p) !== productId));
      try {
        await wishlistApi.removeFromWishlist(productId);
        Toaster.showSuccess('Removed from wishlist');
      } catch (err) {
        setItems(previous);
        Toaster.showError(
          (err as AppError)?.message || 'Failed to remove item from wishlist',
        );
      }
    },
    [items],
  );

  const handleAddToCart = useCallback(
    async (productId: string) => {
      if (addingIds.has(productId)) {
        return;
      }
      setAddingIds(curr => {
        const next = new Set(curr);
        next.add(productId);
        return next;
      });
      try {
        await dispatch(addToCart(productId)).unwrap();
        Toaster.showSuccess('Added to cart');
      } catch (err) {
        Toaster.showError(
          typeof err === 'string' ? err : 'Failed to add item to cart',
        );
      } finally {
        setAddingIds(curr => {
          const next = new Set(curr);
          next.delete(productId);
          return next;
        });
      }
    },
    [addingIds, dispatch],
  );

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<Product>) => {
      const id = getProductId(item);
      const { formattedPrice, formattedOriginalPrice } = resolvePrices(item);
      return (
        <View style={styles.itemWrapper}>
          <WishlistItemCard
            productId={id}
            title={item.title ?? ''}
            imageUri={item.imageCover ?? ''}
            formattedPrice={formattedPrice}
            formattedOriginalPrice={formattedOriginalPrice}
            isAddingToCart={addingIds.has(id)}
            onPress={() =>
              rootNav.navigate('ProductDetailsScreen', { productId: id })
            }
            onRemoveWishlist={() => handleRemove(id)}
            onAddToCart={() => handleAddToCart(id)}
          />
        </View>
      );
    },
    [addingIds, handleAddToCart, handleRemove, rootNav],
  );

  return (
    <View style={styles.container}>
      {isLoading ? (
        <RowShimmer />
      ) : error && items.length === 0 ? (
        <DefaultErrorView error={error} onRetry={() => loadWishlist(false)} />
      ) : items.length === 0 ? (
        <EmptyStateView
          icon="heart-outline"
          title="Your wishlist is empty"
          subtitle="Save items you love to find them here anytime."
          actionLabel="Explore Products"
          onAction={() => navigation.navigate('Home')}
          testID="wishlist.emptyState"
        />
      ) : (
        <FlatList
          testID="wishlist.list"
          data={items}
          renderItem={renderItem}
          keyExtractor={getProductId}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => loadWishlist(true)}
              tintColor={AppColors.primary}
              colors={[AppColors.primary]}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.surface,
  },
  listContent: {
    paddingHorizontal: AppSpacing.screenGutter,
    paddingTop: AppSpacing.xs,
    paddingBottom: AppSpacing.xl,
  },
  itemWrapper: {
    marginBottom: AppSpacing.md,
  },
});
