import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ShimmerBox } from '../../../core/components/shimmer/ShimmerBox';
import { AppRadii, AppSpacing } from '../../../core/theme/AppTheme';

export interface SubcategoryGridShimmerProps {
  rows?: number;
  columns?: number;
  testID?: string;
}

const styles = StyleSheet.create({
  grid: {
    gap: AppSpacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: AppSpacing.subcategoryGridGap,
  },
  tile: {
    flex: 1,
    alignItems: 'center',
    gap: AppSpacing.xs,
  },
  thumbnail: {
    width: '100%',
    aspectRatio: 1,
  },
});

export function SubcategoryGridShimmer({
  rows = 3,
  columns = 3,
  testID = 'shimmer.subcategoryGrid',
}: SubcategoryGridShimmerProps) {
  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="progressbar"
      accessibilityState={{ busy: true }}
      accessibilityLabel="Loading subcategories"
      style={styles.grid}
    >
      {Array.from({ length: rows }, (_, rowIndex) => (
        <View key={`subcat-shimmer-row-${rowIndex}`} style={styles.row}>
          {Array.from({ length: columns }, (__, colIndex) => (
            <View
              key={`subcat-shimmer-${rowIndex}-${colIndex}`}
              style={styles.tile}
            >
              <ShimmerBox
                width="100%"
                height={70}
                borderRadius={AppRadii.sm}
                style={styles.thumbnail}
              />
              <ShimmerBox width="70%" height={10} borderRadius={AppRadii.xs} />
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}
