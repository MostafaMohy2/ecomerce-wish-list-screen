import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AppBorderWidths,
  AppColors,
  AppComponentTokens,
  AppRadii,
  AppSpacing,
} from '../../theme/AppTheme';
import { ShimmerBox } from './ShimmerBox';

export interface ProductGridShimmerProps {
  count?: number;
  horizontal?: boolean;
  testID?: string;
}

const styles = StyleSheet.create({
  horizontalContainer: {
    flexDirection: 'row',
    paddingHorizontal: AppSpacing.screenGutter,
    gap: AppSpacing.gridGap,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: AppSpacing.screenGutter,
    gap: AppSpacing.gridGap,
  },
  cardHorizontal: {
    width: AppComponentTokens.productCard.horizontalWidth,
    backgroundColor: AppColors.surface,
    borderRadius: AppRadii.lg,
    borderWidth: AppBorderWidths.medium,
    borderColor: AppColors.borderSubtle,
    overflow: 'hidden',
  },
  cardGrid: {
    width: '47%',
    backgroundColor: AppColors.surface,
    borderRadius: AppRadii.lg,
    borderWidth: AppBorderWidths.medium,
    borderColor: AppColors.borderSubtle,
    overflow: 'hidden',
  },
  body: {
    padding: AppSpacing.cardPaddingCompact,
    gap: AppSpacing.xs,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: AppSpacing.xxs,
  },
});

export function ProductGridShimmer({
  count = 3,
  horizontal = false,
  testID = 'shimmer.productGrid',
}: ProductGridShimmerProps) {
  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="progressbar"
      accessibilityState={{ busy: true }}
      accessibilityLabel="Loading products"
      style={horizontal ? styles.horizontalContainer : styles.gridContainer}
    >
      {Array.from({ length: count }, (_, index) => (
        <View
          key={`product-shimmer-${index}`}
          style={horizontal ? styles.cardHorizontal : styles.cardGrid}
        >
          <ShimmerBox
            height={AppComponentTokens.productCard.imageHeight}
            borderRadius={AppRadii.none}
          />
          <View style={styles.body}>
            <ShimmerBox width="85%" height={14} borderRadius={AppRadii.xs} />
            <ShimmerBox width="60%" height={12} borderRadius={AppRadii.xs} />
            <View style={styles.footerRow}>
              <ShimmerBox width="48%" height={14} borderRadius={AppRadii.xs} />
              <ShimmerBox
                width={AppComponentTokens.productCard.addFabSize}
                height={AppComponentTokens.productCard.addFabSize}
                borderRadius={AppRadii.pill}
              />
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}
