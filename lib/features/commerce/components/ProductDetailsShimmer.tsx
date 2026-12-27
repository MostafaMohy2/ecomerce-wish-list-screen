import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BannerShimmer } from '../../../core/components/shimmer/BannerShimmer';
import { ShimmerBox } from '../../../core/components/shimmer/ShimmerBox';
import { AppRadii, AppSpacing } from '../../../core/theme/AppTheme';

const HERO_HEIGHT = 300;
const TITLE_HEIGHT = 24;
const ROW_HEIGHT = 36;
const TEXT_LINE_HEIGHT = 14;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: AppSpacing.screenGutter,
    paddingTop: AppSpacing.xs,
    gap: AppSpacing.md,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: AppSpacing.md,
  },
  textGroup: {
    gap: AppSpacing.xs,
    marginTop: AppSpacing.xs,
  },
});

export function ProductDetailsShimmer() {
  return (
    <View
      testID="productDetails.shimmer"
      accessible
      accessibilityRole="progressbar"
      accessibilityState={{ busy: true }}
      accessibilityLabel="Loading product details"
      style={styles.container}
    >
      <BannerShimmer
        height={HERO_HEIGHT}
        borderRadius={AppRadii.lg}
        testID="productDetails.shimmer.hero"
      />

      <View style={styles.rowBetween}>
        <ShimmerBox
          width="62%"
          height={TITLE_HEIGHT}
          borderRadius={AppRadii.xs}
        />
        <ShimmerBox
          width="28%"
          height={TITLE_HEIGHT}
          borderRadius={AppRadii.xs}
        />
      </View>

      <View style={styles.rowBetween}>
        <ShimmerBox width="45%" height={ROW_HEIGHT} borderRadius={AppRadii.pill} />
        <ShimmerBox width="32%" height={ROW_HEIGHT} borderRadius={AppRadii.pill} />
      </View>

      <View style={styles.textGroup}>
        <ShimmerBox
          width="36%"
          height={TITLE_HEIGHT}
          borderRadius={AppRadii.xs}
        />
        <ShimmerBox
          width="100%"
          height={TEXT_LINE_HEIGHT}
          borderRadius={AppRadii.xs}
        />
        <ShimmerBox
          width="94%"
          height={TEXT_LINE_HEIGHT}
          borderRadius={AppRadii.xs}
        />
        <ShimmerBox
          width="72%"
          height={TEXT_LINE_HEIGHT}
          borderRadius={AppRadii.xs}
        />
      </View>
    </View>
  );
}
