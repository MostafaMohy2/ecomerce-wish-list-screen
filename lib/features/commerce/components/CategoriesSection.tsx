import React, { useCallback, useMemo } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { CategoryListShimmer } from '../../../core/components/shimmer/CategoryListShimmer';
import {
  AppColors,
  AppOpacity,
  AppSpacing,
  AppTouchTargets,
  AppTypography,
} from '../../../core/theme/AppTheme';
import type { Category } from '../models/CategoriesResponse';
import { splitIntoColumns } from '../utils/splitIntoColumns';
import { CategoryCircleItem } from './CategoryCircleItem';

export interface CategoriesSectionProps {
  categories: readonly Category[];
  title?: string;
  viewAllLabel?: string;
  rows?: 1 | 2;
  isLoading?: boolean;
  onPressViewAll?: () => void;
  onPressCategory?: (categoryId: string) => void;
}

const styles = StyleSheet.create({
  section: {
    gap: AppSpacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: AppSpacing.screenGutter,
  },
  title: {
    ...AppTypography.titleSmall,
    color: AppColors.textPrimary,
  },
  viewAllButton: {
    minHeight: AppSpacing.xxl,
    justifyContent: 'center',
    paddingStart: AppSpacing.xs,
  },
  viewAllButtonPressed: {
    opacity: AppOpacity.pressed,
  },
  viewAllLabel: {
    ...AppTypography.bodySmall,
    color: AppColors.textPrimary,
  },
  listContent: {
    paddingHorizontal: AppSpacing.screenGutter,
  },
  column: {
    gap: AppSpacing.md,
  },
  columnSeparator: {
    width: AppSpacing.md,
  },
});

function CategoryColumnSeparator() {
  return <View style={styles.columnSeparator} />;
}

export function CategoriesSection({
  categories,
  title = 'Categories',
  viewAllLabel = 'view all',
  rows = 2,
  isLoading = false,
  onPressViewAll,
  onPressCategory,
}: CategoriesSectionProps) {
  const columns = useMemo(
    () => splitIntoColumns(categories, rows),
    [categories, rows],
  );

  const keyExtractor = useCallback((column: Category[], index: number) => {
    const ids = column
      .map(item => item._id ?? item.slug ?? item.name ?? '')
      .filter(Boolean)
      .join('-');
    return ids || `category-column-${index}`;
  }, []);

  const renderColumn = useCallback(
    ({ item: column, index }: ListRenderItemInfo<Category[]>) => (
      <View style={styles.column}>
        {column.map((category, rowIndex) => {
          const itemId = category._id ?? `${index}-${rowIndex}`;
          return (
            <CategoryCircleItem
              key={itemId}
              id={itemId}
              name={category.name ?? ''}
              imageUri={category.image}
              onPress={onPressCategory}
            />
          );
        })}
      </View>
    ),
    [onPressCategory],
  );

  if (!isLoading && categories.length === 0) {
    return null;
  }

  return (
    <View style={styles.section} testID="home.categories.section">
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        {onPressViewAll ? (
          <Pressable
            testID="home.categories.viewAll"
            hitSlop={AppTouchTargets.hitSlopStandard}
            accessibilityRole="button"
            accessibilityLabel={viewAllLabel}
            onPress={onPressViewAll}
            style={({ pressed }) => [
              styles.viewAllButton,
              pressed && styles.viewAllButtonPressed,
            ]}
          >
            <Text style={styles.viewAllLabel}>{viewAllLabel}</Text>
          </Pressable>
        ) : null}
      </View>

      {isLoading && categories.length === 0 ? (
        <CategoryListShimmer rows={rows} />
      ) : (
        <FlatList
          testID="home.categories.list"
          data={columns}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={keyExtractor}
          renderItem={renderColumn}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={CategoryColumnSeparator}
        />
      )}
    </View>
  );
}
