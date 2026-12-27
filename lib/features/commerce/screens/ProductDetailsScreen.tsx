import React, { useCallback, useEffect, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type TextLayoutEvent,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { DefaultErrorView } from '../../../core/components/defaults/DefaultErrorView';
import { EmptyStateView } from '../../../core/components/defaults/EmptyStateView';
import { StackAppBar } from '../../../core/components/StackAppBar';
import type { RootStackParamList } from '../../../core/navigation/NavigationTypes';
import { useAppSelector } from '../../../core/store/StoreConfig';
import { selectCartItemCount } from '../../order/slice/CartSlice';
import {
  AppBorderWidths,
  AppColors,
  AppIconSizes,
  AppRadii,
  AppSpacing,
  AppTheme,
  AppTouchTargets,
  AppTypography,
} from '../../../core/theme/AppTheme';
import { AppFormatters } from '../../../core/utils/AppFormatters';
import { Toaster } from '../../../core/utils/Toaster';
import {
  formatTemplate,
  getTranslations,
} from '../../../core/utils/translations';
import { ProductDetailsShimmer } from '../components/ProductDetailsShimmer';
import { ProductImageCarousel } from '../components/ProductImageCarousel';
import { QuantityStepper } from '../components/QuantityStepper';
import { StickyCheckoutBar } from '../components/StickyCheckoutBar';
import { useProductDetails } from '../hooks/useProductDetails';

export type ProductDetailsScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'ProductDetailsScreen'
>;

const DESCRIPTION_COLLAPSED_LINES = 3;

const styles = StyleSheet.create({
  scrollContent: {
    paddingTop: AppSpacing.xs,
    paddingBottom: AppSpacing.xl,
    gap: AppSpacing.md,
  },
  metaSection: {
    paddingHorizontal: AppSpacing.screenGutter,
    gap: AppSpacing.sm,
  },
  titlePriceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: AppSpacing.md,
  },
  productTitle: {
    ...AppTypography.titleSmall,
    color: AppColors.textPrimary,
    flex: 1,
  },
  priceColumn: {
    alignItems: 'flex-end',
    gap: AppSpacing.xxs,
  },
  unitPrice: {
    ...AppTypography.priceCurrent,
    color: AppColors.textPrimary,
  },
  originalPrice: {
    ...AppTypography.priceStrikethrough,
    color: AppColors.priceStrikethrough,
    textDecorationLine: 'line-through',
  },
  statsStepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: AppSpacing.sm,
  },
  statsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: AppSpacing.sm,
    flexShrink: 1,
  },
  soldPill: {
    paddingHorizontal: AppSpacing.sm,
    paddingVertical: AppSpacing.xxs,
    borderRadius: AppRadii.pill,
    borderWidth: AppBorderWidths.thin,
    borderColor: AppColors.borderMuted,
    backgroundColor: AppColors.surface,
  },
  soldText: {
    ...AppTypography.bodySmall,
    color: AppColors.textPrimary,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: AppSpacing.xxs,
  },
  ratingText: {
    ...AppTypography.bodyMedium,
    color: AppColors.textPrimary,
  },
  outOfStockBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: AppSpacing.sm,
    paddingVertical: AppSpacing.xxs,
    borderRadius: AppRadii.pill,
    backgroundColor: AppColors.surfaceSubtle,
    borderWidth: AppBorderWidths.thin,
    borderColor: AppColors.error,
  },
  outOfStockText: {
    ...AppTypography.caption,
    color: AppColors.error,
  },
  descriptionSection: {
    paddingHorizontal: AppSpacing.screenGutter,
    gap: AppSpacing.xs,
  },
  sectionHeading: {
    ...AppTypography.titleSmall,
    color: AppColors.textPrimary,
  },
  descriptionText: {
    ...AppTypography.bodyMedium,
    color: AppColors.textSecondary,
  },
  readMoreButton: {
    minHeight: AppTouchTargets.minSize,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  readMoreText: {
    ...AppTypography.bodyMedium,
    color: AppColors.primary,
  },
});

interface ProductMetaSectionProps {
  title: string;
  formattedUnitPrice: string;
  formattedOriginalPrice?: string;
  soldCount: number;
  ratingsAverage: number;
  ratingsQuantity: number;
  isOutOfStock: boolean;
  selectedQuantity: number;
  maxQuantity: number;
  onIncrement: () => void;
  onDecrement: () => void;
}

function ProductMetaSection({
  title,
  formattedUnitPrice,
  formattedOriginalPrice,
  soldCount,
  ratingsAverage,
  ratingsQuantity,
  isOutOfStock,
  selectedQuantity,
  maxQuantity,
  onIncrement,
  onDecrement,
}: ProductMetaSectionProps) {
  const strings = getTranslations();
  const soldLabel = formatTemplate(strings.productDetails.soldCount, {
    count: AppFormatters.formatNumber(soldCount),
  });
  const ratingLabel = `${AppFormatters.formatRating(
    ratingsAverage,
  )} (${AppFormatters.formatNumber(ratingsQuantity)})`;

  return (
    <View style={styles.metaSection}>
      <View style={styles.titlePriceRow}>
        <Text allowFontScaling style={styles.productTitle}>
          {title}
        </Text>
        <View style={styles.priceColumn}>
          <Text allowFontScaling style={styles.unitPrice}>
            {formattedUnitPrice}
          </Text>
          {formattedOriginalPrice ? (
            <Text allowFontScaling style={styles.originalPrice}>
              {formattedOriginalPrice}
            </Text>
          ) : null}
        </View>
      </View>

      <View style={styles.statsStepperRow}>
        <View style={styles.statsGroup}>
          <View style={styles.soldPill}>
            <Text allowFontScaling style={styles.soldText}>
              {soldLabel}
            </Text>
          </View>
          <View style={styles.ratingRow}>
            <Ionicons
              name="star"
              size={AppIconSizes.xs}
              color={AppColors.ratingStar}
            />
            <Text allowFontScaling style={styles.ratingText}>
              {ratingLabel}
            </Text>
          </View>
        </View>

        <QuantityStepper
          value={selectedQuantity}
          max={maxQuantity}
          disabled={isOutOfStock}
          decrementLabel={strings.productDetails.decreaseQty}
          incrementLabel={strings.productDetails.increaseQty}
          onIncrement={onIncrement}
          onDecrement={onDecrement}
        />
      </View>

      {isOutOfStock ? (
        <View
          testID="productDetails.badge.outOfStock"
          style={styles.outOfStockBadge}
        >
          <Text
            accessibilityRole="text"
            allowFontScaling
            style={styles.outOfStockText}
          >
            {strings.productDetails.outOfStock}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

interface ProductDescriptionSectionProps {
  description: string;
  isExpanded: boolean;
  onToggle: () => void;
}

function ProductDescriptionSection({
  description,
  isExpanded,
  onToggle,
}: ProductDescriptionSectionProps) {
  const strings = getTranslations();
  const [isTruncated, setIsTruncated] = useState(false);

  useEffect(() => {
    setIsTruncated(false);
  }, [description]);

  const handleTextLayout = useCallback(
    (event: TextLayoutEvent) => {
      if (
        !isExpanded &&
        event.nativeEvent.lines.length > DESCRIPTION_COLLAPSED_LINES
      ) {
        setIsTruncated(true);
      }
    },
    [isExpanded],
  );

  if (!description.trim()) {
    return null;
  }

  return (
    <View style={styles.descriptionSection}>
      <Text allowFontScaling style={styles.sectionHeading}>
        {strings.productDetails.description}
      </Text>
      <Text
        testID="productDetails.text.description"
        allowFontScaling
        numberOfLines={isExpanded ? undefined : DESCRIPTION_COLLAPSED_LINES}
        onTextLayout={handleTextLayout}
        style={styles.descriptionText}
      >
        {description}
      </Text>
      {isTruncated || isExpanded ? (
        <Pressable
          testID="productDetails.button.readMore"
          accessibilityRole="button"
          accessibilityState={{ expanded: isExpanded }}
          accessibilityLabel={
            isExpanded
              ? strings.productDetails.readLess
              : strings.productDetails.readMore
          }
          onPress={onToggle}
          style={styles.readMoreButton}
        >
          <Text allowFontScaling style={styles.readMoreText}>
            {isExpanded
              ? strings.productDetails.readLess
              : strings.productDetails.readMore}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export default function ProductDetailsScreen({
  route,
  navigation,
}: ProductDetailsScreenProps) {
  const { productId } = route.params;
  const strings = getTranslations();
  const details = useProductDetails(productId);
  const cartCount = useAppSelector(selectCartItemCount);

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleComingSoon = useCallback(() => {
    Toaster.showInfo(strings.common.comingSoon);
  }, [strings.common.comingSoon]);

  return (
    <SafeAreaView style={AppTheme.commerceScreen} edges={['top']}>
      <StackAppBar
        title={strings.productDetails.title}
        onPressBack={handleBack}
        onPressSearch={handleComingSoon}
        onPressCart={handleComingSoon}
        cartCount={cartCount}
        backLabel={strings.common.back}
        searchLabel={strings.common.search}
        cartLabel={strings.common.cart}
        testIDPrefix="productDetails.header"
      />

      {details.status === 'loading' ? <ProductDetailsShimmer /> : null}

      {details.status === 'notFound' ? (
        <EmptyStateView
          icon="cube-outline"
          title={strings.productDetails.notFound}
          subtitle={strings.productDetails.notFoundSubtitle}
          actionLabel={strings.common.goBack}
          onAction={handleBack}
        />
      ) : null}

      {details.status === 'error' && details.error ? (
        <DefaultErrorView
          error={details.error}
          onRetry={details.refetch}
          retryLabel={strings.common.retry}
        />
      ) : null}

      {details.status === 'ready' && details.product ? (
        <>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={details.isRefetching}
                onRefresh={details.refetch}
                colors={[AppColors.primary]}
                tintColor={AppColors.primary}
              />
            }
          >
            <ProductImageCarousel
              images={details.images}
              productTitle={details.product.title ?? ''}
              isWishlisted={details.isWishlisted}
              isTogglingWishlist={details.isTogglingWishlist}
              wishlistLabel={
                details.isWishlisted
                  ? strings.productDetails.removeFromWishlistLabel
                  : strings.productDetails.addToWishlistLabel
              }
              onToggleWishlist={details.toggleWishlist}
            />

            <ProductMetaSection
              title={details.product.title ?? ''}
              formattedUnitPrice={details.formattedUnitPrice}
              formattedOriginalPrice={details.formattedOriginalPrice}
              soldCount={details.product.sold ?? 0}
              ratingsAverage={details.product.ratingsAverage ?? 0}
              ratingsQuantity={details.product.ratingsQuantity ?? 0}
              isOutOfStock={details.isOutOfStock}
              selectedQuantity={details.selectedQuantity}
              maxQuantity={details.maxQuantity}
              onIncrement={details.incrementQuantity}
              onDecrement={details.decrementQuantity}
            />

            <ProductDescriptionSection
              description={details.product.description ?? ''}
              isExpanded={details.isDescriptionExpanded}
              onToggle={details.toggleDescription}
            />
          </ScrollView>

          <StickyCheckoutBar
            totalLabel={strings.productDetails.totalPrice}
            formattedTotalPrice={details.formattedTotalPrice}
            ctaLabel={strings.productDetails.addToCart}
            disabled={details.isOutOfStock}
            isLoading={details.isAddingToCart}
            onPressCta={details.addToCart}
          />
        </>
      ) : null}
    </SafeAreaView>
  );
}
