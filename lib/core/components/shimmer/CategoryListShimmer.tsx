import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppComponentTokens, AppRadii, AppSpacing } from '../../theme/AppTheme';
import { ShimmerBox } from './ShimmerBox';

export interface CategoryListShimmerProps {
  count?: number;
  rows?: 1 | 2;
  testID?: string;
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: AppSpacing.screenGutter,
    gap: AppSpacing.md,
  },
  column: {
    gap: AppSpacing.md,
  },
  item: {
    width: AppComponentTokens.categoryCircle.itemWidth,
    alignItems: 'center',
    gap: AppSpacing.xs,
  },
});

export function CategoryListShimmer({
  count = 8,
  rows = 2,
  testID = 'shimmer.categoryList',
}: CategoryListShimmerProps) {
  const columnCount = Math.ceil(count / rows);
  const avatarSize = AppComponentTokens.categoryCircle.avatarSize;

  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="progressbar"
      accessibilityState={{ busy: true }}
      accessibilityLabel="Loading categories"
      style={styles.container}
    >
      {Array.from({ length: columnCount }, (_, colIndex) => (
        <View key={`cat-shimmer-col-${colIndex}`} style={styles.column}>
          {Array.from({ length: rows }, (__, rowIndex) => (
            <View
              key={`cat-shimmer-${colIndex}-${rowIndex}`}
              style={styles.item}
            >
              <ShimmerBox
                width={avatarSize}
                height={avatarSize}
                borderRadius={AppRadii.pill}
              />
              <ShimmerBox width={56} height={10} borderRadius={AppRadii.xs} />
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}
