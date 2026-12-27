import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppImage } from '../../../core/components/AppImage';
import {
  AppColors,
  AppFontScaling,
  AppOpacity,
  AppRadii,
  AppSpacing,
  AppTouchTargets,
  AppTypography,
} from '../../../core/theme/AppTheme';

export interface CategoryHeroBannerProps {
  title: string;
  imageUri?: string | null;
  ctaLabel?: string;
  onPressShopNow?: () => void;
  testID?: string;
}

const BANNER_HEIGHT = 104;
const CTA_MIN_HEIGHT = 32;

const styles = StyleSheet.create({
  container: {
    height: BANNER_HEIGHT,
    borderRadius: AppRadii.md,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: AppColors.surfaceSubtle,
  },
  backgroundImage: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
  },
  scrim: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
    backgroundColor: AppColors.scrimDark,
  },
  content: {
    flex: 1,
    maxWidth: '72%',
    paddingHorizontal: AppSpacing.md,
    paddingVertical: AppSpacing.sm,
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  title: {
    ...AppTypography.titleSmall,
    color: AppColors.textInverse,
  },
  ctaButton: {
    minHeight: CTA_MIN_HEIGHT,
    paddingHorizontal: AppSpacing.md,
    borderRadius: AppRadii.sm,
    backgroundColor: AppColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaButtonPressed: {
    backgroundColor: AppColors.primaryPressed,
    opacity: AppOpacity.pressed,
  },
  ctaLabel: {
    ...AppTypography.buttonLabelCompact,
    color: AppColors.textInverse,
  },
});

function CategoryHeroBannerComponent({
  title,
  imageUri,
  ctaLabel = 'Shop Now',
  onPressShopNow,
  testID = 'categories.hero',
}: CategoryHeroBannerProps) {
  return (
    <View style={styles.container} testID={testID}>
      <AppImage
        uri={imageUri}
        resizeMode="cover"
        accessible={false}
        style={styles.backgroundImage}
      />
      <View style={styles.scrim} />
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2} ellipsizeMode="tail">
          {title}
        </Text>
        <Pressable
          testID={`${testID}.shopNow`}
          hitSlop={AppTouchTargets.hitSlopStandard}
          accessibilityRole="button"
          accessibilityLabel={`${ctaLabel} ${title}`}
          onPress={onPressShopNow}
          style={({ pressed }) => [
            styles.ctaButton,
            pressed && styles.ctaButtonPressed,
          ]}
        >
          <Text
            style={styles.ctaLabel}
            maxFontSizeMultiplier={AppFontScaling.cappedCard}
          >
            {ctaLabel}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

export const CategoryHeroBanner = memo(CategoryHeroBannerComponent);
