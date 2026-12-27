import React, { useCallback } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { ProductGridShimmer } from '../../../core/components/shimmer/ProductGridShimmer';
import {
  AppColors,
  AppSpacing,
  AppTypography,
} from '../../../core/theme/AppTheme';
import type CartItem from '../../order/types/CartItem';
import type { Product } from '../models/PorductsResponse';
import { getProductCardPricing, getProductId } from '../utils/productCardUtils';
import { ProductCard } from './ProductCard';

export interface ProductCarouselSectionProps {
  title: string;
  products: readonly Product[];
  wishlistedIds?: Readonly<Record<string, boolean>>;
  cartItems?: Readonly<Record<string, CartItem>>;
  isLoading?: boolean;
  onPressProduct?: (productId: string) => void;
  onToggleWishlist?: (productId: string) => void;
  onAddToCart?: (productId: string) => void;
  testIDPrefix?: string;
}

const styles = StyleSheet.create({
  section: {
    gap: AppSpacing.sm,
  },
  title: {
    ...AppTypography.titleSmall,
    color: AppColors.textPrimary,
    paddingHorizontal: AppSpacing.screenGutter,
  },
  listContent: {
    paddingHorizontal: AppSpacing.screenGutter,
  },
  separator: {
    width: AppSpacing.gridGap,
  },
});

function ProductItemSeparator() {
  return <View style={styles.separator} />;
}

export function ProductCarouselSection({
  title,
  products,
  wishlistedIds,
  cartItems,
  isLoading = false,
  onPressProduct,
  onToggleWishlist,
  onAddToCart,
  testIDPrefix = 'home.product',
}: ProductCarouselSectionProps) {
  const keyExtractor = useCallback(
    (item: Product, index: number) => getProductId(item, index),
    [],
  );

  const renderProduct = useCallback(
    ({ item, index }: ListRenderItemInfo<Product>) => {
      const productId = getProductId(item, index);
      const { formattedPrice, formattedOriginalPrice } = getProductCardPricing(
        item.price,
        item.priceAfterDiscount,
      );
      const cartItem = cartItems?.[productId];

      return (
        <ProductCard
          id={productId}
          title={item.title ?? ''}
          imageUri={item.imageCover ?? item.images?.[0]}
          formattedPrice={formattedPrice}
          formattedOriginalPrice={formattedOriginalPrice}
          ratingAverage={item.ratingsAverage ?? 0}
          isWishlisted={Boolean(wishlistedIds?.[productId])}
          isAddingToCart={cartItem?.status === 'loading'}
          cartCount={cartItem?.count ?? 0}
          layout="horizontal"
          onPress={onPressProduct}
          onToggleWishlist={onToggleWishlist}
          onAddToCart={onAddToCart}
          testIDPrefix={testIDPrefix}
        />
      );
    },
    [
      cartItems,
      onAddToCart,
      onPressProduct,
      onToggleWishlist,
      testIDPrefix,
      wishlistedIds,
    ],
  );

  if (!isLoading && products.length === 0) {
    return null;
  }

  return (
    <View style={styles.section}>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      {isLoading && products.length === 0 ? (
        <ProductGridShimmer horizontal count={3} />
      ) : (
        <FlatList
          data={products}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={keyExtractor}
          renderItem={renderProduct}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={ProductItemSeparator}
        />
      )}
    </View>
  );
}
