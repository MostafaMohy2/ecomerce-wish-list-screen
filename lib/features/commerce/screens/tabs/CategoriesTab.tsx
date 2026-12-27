import React, { useCallback, useMemo, useRef } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import {
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { EmptyStateView } from '../../../../core/components/defaults/EmptyStateView';
import { BannerShimmer } from '../../../../core/components/shimmer/BannerShimmer';
import { RowShimmer } from '../../../../core/components/shimmer/RowShimmer';
import {
  AppBorderWidths,
  AppColors,
  AppComponentTokens,
  AppRadii,
  AppSpacing,
  AppTheme,
  AppTypography,
} from '../../../../core/theme/AppTheme';
import { CategoryHeroBanner } from '../../components/CategoryHeroBanner';
import {
  CategorySidebarRail,
  type CategoryRailItem,
} from '../../components/CategorySidebarRail';
import { SubcategoryGridShimmer } from '../../components/SubcategoryGridShimmer';
import { SubcategoryGridTile } from '../../components/SubcategoryGridTile';
import { useCategoriesTab } from '../../hooks/useCategoriesTab';
import type { SubcategoryItem } from '../../models/SubcategoriesResponse';
import type {
  HomeTabParamList,
  RootStackParamList,
} from '../../../../core/navigation/NavigationTypes';
import { padGridItems } from '../../utils/padGridItems';

const SUBCATEGORY_COLUMNS = 3;
const RAIL_TOKENS = AppComponentTokens.categoryRail;

const styles = StyleSheet.create({
  splitContainer: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: AppColors.surface,
    paddingStart: AppSpacing.screenGutter,
    paddingTop: AppSpacing.xs,
    paddingBottom: AppSpacing.sm,
  },
  railShimmerContainer: {
    width: '34%',
    minWidth: 118,
    maxWidth: 152,
    backgroundColor: RAIL_TOKENS.backgroundColor,
    borderTopStartRadius: AppRadii.md,
    borderBottomStartRadius: AppRadii.md,
    borderWidth: AppBorderWidths.thin,
    borderEndWidth: 0,
    borderColor: RAIL_TOKENS.borderColor,
    padding: AppSpacing.xs,
  },
  rightPane: {
    flex: 1,
    paddingStart: AppSpacing.sm,
    paddingEnd: AppSpacing.screenGutter,
  },
  rightPaneLoading: {
    flex: 1,
    paddingStart: AppSpacing.sm,
    paddingEnd: AppSpacing.screenGutter,
    gap: AppSpacing.md,
  },
  categoryTitle: {
    ...AppTypography.bodyLarge,
    fontWeight: '600',
    color: AppColors.textPrimary,
    marginBottom: AppSpacing.sm,
  },
  heroHeaderWrapper: {
    marginBottom: AppSpacing.md,
  },
  gridContent: {
    paddingBottom: AppSpacing.xl,
  },
  gridColumnWrapper: {
    gap: AppSpacing.subcategoryGridGap,
    marginBottom: AppSpacing.md,
  },
  emptySpacerTile: {
    flex: 1,
  },
});

type GridSlot = SubcategoryItem | null;

export default function CategoriesTab() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<HomeTabParamList, 'Categories'>>();
  const gridRef = useRef<FlatList<GridSlot>>(null);

  const {
    categories,
    selectedCategory,
    selectedCategoryId,
    subcategories,
    isLoadingCategories,
    isLoadingSubcategories,
    categoriesError,
    subcategoriesError,
    selectCategory,
    retryCategories,
    retrySubcategories,
  } = useCategoriesTab(route.params?.categoryId);

  const railItems = useMemo<CategoryRailItem[]>(
    () =>
      categories
        .filter((item): item is typeof item & { _id: string } =>
          Boolean(item._id),
        )
        .map(item => ({
          id: item._id,
          name: item.name ?? '',
        })),
    [categories],
  );

  const paddedSubcategories = useMemo<GridSlot[]>(
    () => padGridItems(subcategories, SUBCATEGORY_COLUMNS),
    [subcategories],
  );

  const handleSelectCategory = useCallback(
    (categoryId: string) => {
      if (categoryId === selectedCategoryId) {
        gridRef.current?.scrollToOffset({ offset: 0, animated: true });
        return;
      }
      selectCategory(categoryId);
      gridRef.current?.scrollToOffset({ offset: 0, animated: false });
    },
    [selectCategory, selectedCategoryId],
  );

  const keyExtractor = useCallback((item: GridSlot, index: number) => {
    if (!item) {
      return `spacer-${index}`;
    }
    return item._id ?? item.slug ?? `subcat-${index}`;
  }, []);

  const handlePressShopNow = useCallback(() => {
    if (!selectedCategory?._id) {
      return;
    }
    navigation.navigate('ProductListScreen', {
      categoryId: selectedCategory._id,
      title: selectedCategory.name,
      source: 'categories',
    });
  }, [navigation, selectedCategory]);

  const handlePressSubcategory = useCallback(
    (subcategoryId: string) => {
      const subcategory = subcategories.find(
        item => item._id === subcategoryId,
      );
      navigation.navigate('ProductListScreen', {
        categoryId: selectedCategory?._id,
        subcategoryId,
        title: subcategory?.name ?? selectedCategory?.name,
        source: 'categories',
      });
    },
    [navigation, selectedCategory, subcategories],
  );

  const renderTile = useCallback(
    ({ item, index }: ListRenderItemInfo<GridSlot>) => {
      if (!item) {
        return <View style={styles.emptySpacerTile} />;
      }
      const subId = item._id ?? `subcat-${index}`;
      return (
        <SubcategoryGridTile
          id={subId}
          name={item.name ?? ''}
          imageUri={item.image ?? selectedCategory?.image}
          onPress={handlePressSubcategory}
        />
      );
    },
    [handlePressSubcategory, selectedCategory?.image],
  );

  const heroHeader = useMemo(() => {
    if (!selectedCategory) {
      return undefined;
    }
    return (
      <View style={styles.heroHeaderWrapper}>
        <CategoryHeroBanner
          title={selectedCategory.name ?? ''}
          imageUri={selectedCategory.image}
          onPressShopNow={handlePressShopNow}
        />
      </View>
    );
  }, [handlePressShopNow, selectedCategory]);

  if (isLoadingCategories) {
    return (
      <View style={styles.splitContainer} testID="categories.loading">
        <View style={styles.railShimmerContainer}>
          <RowShimmer height={52} count={8} />
        </View>
        <View style={styles.rightPaneLoading}>
          <BannerShimmer height={104} />
          <SubcategoryGridShimmer rows={3} columns={SUBCATEGORY_COLUMNS} />
        </View>
      </View>
    );
  }

  if (categoriesError && categories.length === 0) {
    return (
      <View style={AppTheme.commerceScreen}>
        <EmptyStateView
          icon="cloud-offline-outline"
          title="Unable to load categories"
          subtitle="Please check your connection and try again."
          actionLabel="Retry"
          onAction={retryCategories}
          testID="categories.error"
        />
      </View>
    );
  }

  return (
    <View style={styles.splitContainer} testID="categories.screen">
      <CategorySidebarRail
        categories={railItems}
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={handleSelectCategory}
      />

      <View style={styles.rightPane}>
        {selectedCategory?.name ? (
          <Text
            style={styles.categoryTitle}
            accessibilityRole="header"
            numberOfLines={1}
            ellipsizeMode="tail"
            testID="categories.selectedTitle"
          >
            {selectedCategory.name}
          </Text>
        ) : null}

        {isLoadingSubcategories ? (
          <View>
            {heroHeader}
            <SubcategoryGridShimmer rows={3} columns={SUBCATEGORY_COLUMNS} />
          </View>
        ) : subcategoriesError ? (
          <View style={AppTheme.commerceScreen}>
            {heroHeader}
            <EmptyStateView
              compact
              icon="alert-circle-outline"
              title="Could not load subcategories"
              actionLabel="Retry"
              onAction={retrySubcategories}
              testID="categories.subcategoriesError"
            />
          </View>
        ) : (
          <FlatList
            ref={gridRef}
            testID="categories.subcategories.list"
            data={paddedSubcategories}
            numColumns={SUBCATEGORY_COLUMNS}
            keyExtractor={keyExtractor}
            renderItem={renderTile}
            ListHeaderComponent={heroHeader}
            ListEmptyComponent={
              <EmptyStateView
                compact
                icon="grid-outline"
                title="No subcategories yet"
                subtitle="Explore products directly from this category."
                testID="categories.subcategoriesEmpty"
              />
            }
            columnWrapperStyle={styles.gridColumnWrapper}
            contentContainerStyle={styles.gridContent}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </View>
  );
}
