import React, { memo } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { AppImage } from '../../../core/components/AppImage';
import {
  AppBorderWidths,
  AppColors,
  AppMotion,
  AppOpacity,
  AppRadii,
  AppSpacing,
  AppTypography,
} from '../../../core/theme/AppTheme';

export interface SubcategoryGridTileProps {
  id: string;
  name: string;
  imageUri?: string | null;
  onPress?: (subcategoryId: string) => void;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    alignItems: 'center',
    gap: AppSpacing.xxs,
  },
  tilePressed: {
    opacity: AppOpacity.pressed,
    transform: [{ scale: AppMotion.pressScale }],
  },
  thumbnail: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: AppRadii.sm,
    borderWidth: AppBorderWidths.hairline,
    borderColor: AppColors.borderSubtle,
  },
  label: {
    ...AppTypography.bodySmall,
    color: AppColors.textPrimary,
    textAlign: 'center',
  },
});

function SubcategoryGridTileComponent({
  id,
  name,
  imageUri,
  onPress,
  testID,
  style,
}: SubcategoryGridTileProps) {
  return (
    <Pressable
      testID={testID ?? `categories.subcategory.${id}`}
      accessibilityRole="button"
      accessibilityLabel={name}
      onPress={onPress ? () => onPress(id) : undefined}
      style={({ pressed }) => [
        styles.tile,
        pressed && styles.tilePressed,
        style,
      ]}
    >
      <AppImage
        uri={imageUri}
        borderRadius={AppRadii.sm}
        resizeMode="cover"
        accessible={false}
        style={styles.thumbnail}
      />
      <Text style={styles.label} numberOfLines={2} ellipsizeMode="tail">
        {name}
      </Text>
    </Pressable>
  );
}

export const SubcategoryGridTile = memo(SubcategoryGridTileComponent);
