import type { ProductListRouteParams } from '../../features/commerce/types';

export type HomeTabParamList = {
  Home: undefined;
  Categories: { categoryId?: string } | undefined;
  Favorite: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  LoginScreen: undefined;
  RegistrationScreen: undefined;
  HomeScreen: undefined;
  ProductListScreen: ProductListRouteParams;
  ProductDetailsScreen: { productId: string };
};
