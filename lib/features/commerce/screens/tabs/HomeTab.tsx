import React, { useCallback, useEffect, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
  type ImageSourcePropType,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../../core/navigation/NavigationTypes';
import { Carousel } from 'react-native-reanimated-carousel';
import { AppAssets } from '../../../../core/constants/AppAssets';
import {
  useAppDispatch,
  useAppSelector,
} from '../../../../core/store/StoreConfig';
import { Toaster } from '../../../../core/utils/Toaster';
import { ProductGridShimmer } from '../../../../core/components/shimmer/ProductGridShimmer';
import { DefaultErrorView } from '../../../../core/components/defaults/DefaultErrorView';
import type { AppError } from '../../../../core/types/AppError';
import {
  addToCart,
  selectCartItems,
} from '../../../order/slice/CartSlice';
import {
  AppColors,
  AppRadii,
  AppSpacing,
  AppTheme,
} from '../../../../core/theme/AppTheme';
import {
  addToWishlist,
  getCategories,
  getProducts,
  getWishlist,
  removeFromWishlist,
} from '../../api/CommerceApiClient.ts';
import { CategoriesSection } from '../../components/CategoriesSection';
import { ProductCarouselSection } from '../../components/ProductCarouselSection';
import type { Category } from '../../models/CategoriesResponse.ts';
import type { Product } from '../../models/PorductsResponse.ts';
import type { HomeTabParamList } from '../../types';

const MAX_PRODUCT_SECTIONS = 3;
const BANNER_HEIGHT = 200;

const styles = StyleSheet.create({
  scrollContent: {
    paddingTop: AppSpacing.sm,
    paddingBottom: AppSpacing.xl,
    gap: AppSpacing.sectionGap,
    backgroundColor: AppColors.surface,
  },
  carouselContainer: {
    height: BANNER_HEIGHT,
    marginHorizontal: AppSpacing.screenGutter,
    borderRadius: AppRadii.lg,
    overflow: 'hidden',
  },
  carouselImage: {
    width: '100%',
    height: '100%',
  },
  shimmerSection: {
    gap: AppSpacing.sm,
  },
});

const BANNER_IMAGES: ImageSourcePropType[] = [...AppAssets.banners];

function shuffleCategories(list: readonly Category[]): Category[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function HomeTab() {
  const { width } = useWindowDimensions();
  const navigation =
    useNavigation<BottomTabNavigationProp<HomeTabParamList, 'Home'>>();
  const rootNavigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector(selectCartItems);

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[][]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [loadError, setLoadError] = useState<AppError | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [wishlistedIds, setWishlistedIds] = useState<Record<string, boolean>>(
    {},
  );

  useEffect(() => {
    let isMounted = true;

    async function loadCategoriesAndProducts() {
      setLoadError(null);
      setIsLoadingCategories(true);
      setIsLoadingProducts(true);
      try {
        const [response, wishlist] = await Promise.all([
          getCategories(),
          getWishlist().catch(() => [] as Product[]),
        ]);
        if (!isMounted) {
          return;
        }
        const initialWishlist: Record<string, boolean> = {};
        for (const item of wishlist) {
          const itemId = item.id ?? item._id;
          if (itemId) {
            initialWishlist[itemId] = true;
          }
        }
        setWishlistedIds(initialWishlist);
        setCategories(response);
        setIsLoadingCategories(false);

        if (response.length >= 1) {
          const candidates = shuffleCategories(response);
          let loadedSections = 0;

          for (const category of candidates) {
            if (!isMounted || loadedSections >= MAX_PRODUCT_SECTIONS) {
              break;
            }
            if (!category._id) {
              continue;
            }
            try {
              const productList = await getProducts(category._id);
              if (isMounted && productList.length > 0) {
                loadedSections += 1;
                setProducts(prev => [...prev, productList]);
              }
            } catch {
              // Skip failed category section and continue loading remaining ones
            }
          }
        }
      } catch (err) {
        if (isMounted) {
          const appErr = err as AppError;
          setLoadError(
            appErr?.message
              ? appErr
              : { kind: 'unknown', message: 'Unable to load products.' },
          );
          Toaster.showError(appErr?.message ?? 'Unable to load products.');
        }
      } finally {
        if (isMounted) {
          setIsLoadingCategories(false);
          setIsLoadingProducts(false);
        }
      }
    }

    loadCategoriesAndProducts();

    return () => {
      isMounted = false;
    };
  }, [reloadKey]);

  const handleViewAllCategories = useCallback(() => {
    navigation.navigate('Categories');
  }, [navigation]);

  const handlePressCategory = useCallback(
    (categoryId: string) => {
      const category = categories.find(item => item._id === categoryId);
      rootNavigation.navigate('ProductListScreen', {
        categoryId,
        title: category?.name,
        source: 'home',
      });
    },
    [categories, rootNavigation],
  );

  const handleToggleWishlist = useCallback(
    async (productId: string) => {
      const wasWishlisted = Boolean(wishlistedIds[productId]);
      setWishlistedIds(prev => ({
        ...prev,
        [productId]: !wasWishlisted,
      }));
      try {
        if (wasWishlisted) {
          await removeFromWishlist(productId);
          Toaster.showSuccess('Removed from wishlist');
        } else {
          await addToWishlist(productId);
          Toaster.showSuccess('Added to wishlist');
        }
      } catch (err) {
        setWishlistedIds(prev => ({
          ...prev,
          [productId]: wasWishlisted,
        }));
        Toaster.showError(
          (err as AppError)?.message ?? 'Failed to update wishlist',
        );
      }
    },
    [wishlistedIds],
  );

  const handlePressProduct = useCallback(
    (productId: string) => {
      rootNavigation.navigate('ProductDetailsScreen', { productId });
    },
    [rootNavigation],
  );

  const handleAddToCart = useCallback(
    async (productId: string) => {
      const result = await dispatch(addToCart(productId));
      if (addToCart.rejected.match(result)) {
        Toaster.showError(result.payload ?? 'Something went wrong');
      } else {
        Toaster.showSuccess('Added to cart');
      }
    },
    [dispatch],
  );

  const carouselWidth = Math.max(width - AppSpacing.screenGutter * 2, 0);

  return (
    <ScrollView
      style={AppTheme.commerceScreen}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <Carousel
        style={[styles.carouselContainer, { width: carouselWidth }]}
        data={BANNER_IMAGES}
        renderItem={({ item }) => (
          <Image
            source={item}
            style={styles.carouselImage}
            resizeMode="cover"
          />
        )}
      />

      {loadError && categories.length === 0 ? (
        <DefaultErrorView
          error={loadError}
          onRetry={() => setReloadKey(k => k + 1)}
        />
      ) : null}

      <CategoriesSection
        categories={categories}
        isLoading={isLoadingCategories}
        onPressViewAll={handleViewAllCategories}
        onPressCategory={handlePressCategory}
      />

      {isLoadingProducts && products.length === 0 ? (
        <View style={styles.shimmerSection}>
          <ProductGridShimmer horizontal count={3} />
        </View>
      ) : (
        products.map((productList, sectionIndex) => {
          const sectionCategory = productList[0]?.category;
          const sectionTitle = sectionCategory?.name ?? 'Featured Products';
          const sectionKey = `${
            sectionCategory?._id ?? 'section'
          }-${sectionIndex}`;

          return (
            <ProductCarouselSection
              key={sectionKey}
              title={sectionTitle}
              products={productList}
              wishlistedIds={wishlistedIds}
              cartItems={cartItems}
              onPressProduct={handlePressProduct}
              onToggleWishlist={handleToggleWishlist}
              onAddToCart={handleAddToCart}
              testIDPrefix="home.product"
            />
          );
        })
      )}
    </ScrollView>
  );
}
