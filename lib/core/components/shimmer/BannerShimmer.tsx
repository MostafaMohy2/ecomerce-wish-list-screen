import React from 'react';
import { View } from 'react-native';
import { AppRadii } from '../../theme/AppTheme';
import { ShimmerBox } from './ShimmerBox';

export interface BannerShimmerProps {
  height?: number;
  borderRadius?: number;
  testID?: string;
}

export function BannerShimmer({
  height = 104,
  borderRadius = AppRadii.md,
  testID = 'shimmer.banner',
}: BannerShimmerProps) {
  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="progressbar"
      accessibilityState={{ busy: true }}
      accessibilityLabel="Loading banner"
    >
      <ShimmerBox width="100%" height={height} borderRadius={borderRadius} />
    </View>
  );
}
