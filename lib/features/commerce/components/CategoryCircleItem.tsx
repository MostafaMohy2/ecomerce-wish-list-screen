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
  AppColors,
  AppComponentTokens,
  AppMotion,
  AppOpacity,
  AppRadii,
  AppSpacing,
  AppTypography,
} from '../../../core/theme/AppTheme';

export interface CategoryCircleItemProps {
  id: string;
  name: string;
  imageUri?: string | null;
  onPress?: (categoryId: string) => void;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}

const AVATAR_SIZE = AppComponentTokens.categoryCircle.avatarSize;
const LABEL_MIN_HEIGHT = AppTypography.bodySmall.lineHeight * 2;

const styles = StyleSheet.create({
  container: {
    width: AppComponentTokens.categoryCircle.itemWidth,
    alignItems: 'center',
    gap: AppSpacing.xs,
  },
  pressed: {
    opacity: AppOpacity.pressed,
    transform: [{ scale: AppMotion.pressScale }],
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AppRadii.pill,
  },
  label: {
    ...AppTypography.bodySmall,
    color: AppColors.textPrimary,
    textAlign: 'center',
    minHeight: LABEL_MIN_HEIGHT,
  },
});

function CategoryCircleItemComponent({
  id,
  name,
  imageUri,
  onPress,
  testID,
  style,
}: CategoryCircleItemProps) {
  return (
    <Pressable
      testID={testID ?? `home.category.${id}`}
      accessibilityRole="button"
      accessibilityLabel={name}
      onPress={onPress ? () => onPress(id) : undefined}
      style={({ pressed }) => [
        styles.container,
        pressed && styles.pressed,
        style,
      ]}
    >
      <AppImage
        uri={imageUri}
        borderRadius={AppRadii.pill}
        resizeMode="cover"
        accessible={false}
        style={styles.avatar}
      />
      <Text style={styles.label} numberOfLines={2} ellipsizeMode="tail">
        {name}
      </Text>
    </Pressable>
  );
}

export const CategoryCircleItem = memo(CategoryCircleItemComponent);
