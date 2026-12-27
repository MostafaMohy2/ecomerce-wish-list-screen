import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppRadii, AppSpacing } from '../../theme/AppTheme';
import { ShimmerBox } from './ShimmerBox';

export interface RowShimmerProps {
  height?: number;
  count?: number;
  borderRadius?: number;
  testID?: string;
}

const styles = StyleSheet.create({
  container: {
    gap: AppSpacing.sm,
  },
});

export function RowShimmer({
  height = 56,
  count = 6,
  borderRadius = AppRadii.md,
  testID = 'shimmer.row',
}: RowShimmerProps) {
  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="progressbar"
      accessibilityState={{ busy: true }}
      accessibilityLabel="Loading list"
      style={styles.container}
    >
      {Array.from({ length: count }, (_, index) => (
        <ShimmerBox
          key={`row-shimmer-${index}`}
          width="100%"
          height={height}
          borderRadius={borderRadius}
        />
      ))}
    </View>
  );
}
