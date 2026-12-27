import React, { memo, useCallback } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import {
  AppBorderWidths,
  AppColors,
  AppComponentTokens,
  AppRadii,
  AppSpacing,
  AppTypography,
} from '../../../core/theme/AppTheme';

export interface CategoryRailItem {
  id: string;
  name: string;
}

export interface CategorySidebarRailProps {
  categories: readonly CategoryRailItem[];
  selectedCategoryId: string | null;
  onSelectCategory: (categoryId: string) => void;
  testIDPrefix?: string;
}

const RAIL_TOKENS = AppComponentTokens.categoryRail;
const ROW_MIN_HEIGHT = 64;

const styles = StyleSheet.create({
  rail: {
    width: '34%',
    minWidth: 118,
    maxWidth: 152,
    backgroundColor: RAIL_TOKENS.backgroundColor,
    borderTopStartRadius: AppRadii.md,
    borderBottomStartRadius: AppRadii.md,
    borderWidth: AppBorderWidths.thin,
    borderEndWidth: 0,
    borderColor: RAIL_TOKENS.borderColor,
    overflow: 'hidden',
  },
  listContent: {
    paddingBottom: AppSpacing.md,
  },
  row: {
    minHeight: ROW_MIN_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: AppSpacing.md,
    paddingStart: AppSpacing.md,
    paddingEnd: AppSpacing.xs,
    position: 'relative',
  },
  rowSelected: {
    backgroundColor: RAIL_TOKENS.activeBackgroundColor,
  },
  rowPressed: {
    backgroundColor: AppColors.primaryTint,
  },
  indicator: {
    position: 'absolute',
    start: AppSpacing.xxs,
    top: AppSpacing.xs,
    bottom: AppSpacing.xs,
    width: RAIL_TOKENS.indicatorWidth,
    borderRadius: AppRadii.pill,
    backgroundColor: RAIL_TOKENS.indicatorColor,
  },
  label: {
    ...AppTypography.bodyMedium,
    color: AppColors.textPrimary,
    flex: 1,
  },
  labelSelected: {
    fontWeight: '600',
  },
});

interface RailRowProps {
  item: CategoryRailItem;
  selected: boolean;
  onSelect: (categoryId: string) => void;
  rowTestID: string;
}

const CategoryRailRow = memo(function CategoryRailRowComponent({
  item,
  selected,
  onSelect,
  rowTestID,
}: RailRowProps) {
  return (
    <Pressable
      testID={rowTestID}
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      accessibilityLabel={item.name}
      onPress={() => onSelect(item.id)}
      style={({ pressed }) => [
        styles.row,
        selected && styles.rowSelected,
        pressed && !selected && styles.rowPressed,
      ]}
    >
      {selected ? <View style={styles.indicator} /> : null}
      <Text
        style={[styles.label, selected && styles.labelSelected]}
        numberOfLines={2}
        ellipsizeMode="tail"
      >
        {item.name}
      </Text>
    </Pressable>
  );
});

export function CategorySidebarRail({
  categories,
  selectedCategoryId,
  onSelectCategory,
  testIDPrefix = 'categories.rail',
}: CategorySidebarRailProps) {
  const keyExtractor = useCallback((item: CategoryRailItem) => item.id, []);

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<CategoryRailItem>) => (
      <CategoryRailRow
        item={item}
        selected={item.id === selectedCategoryId}
        onSelect={onSelectCategory}
        rowTestID={`${testIDPrefix}.item.${item.id}`}
      />
    ),
    [onSelectCategory, selectedCategoryId, testIDPrefix],
  );

  return (
    <View style={styles.rail}>
      <FlatList
        testID={`${testIDPrefix}.list`}
        data={categories}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        extraData={selectedCategoryId}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}
