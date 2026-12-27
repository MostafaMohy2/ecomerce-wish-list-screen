import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { RouteSearchHeader } from '../../../core/components/RouteSearchHeader';
import {
  useAppDispatch,
  useAppSelector,
} from '../../../core/store/StoreConfig';
import {
  fetchCart,
  selectCartItemCount,
} from '../../order/slice/CartSlice';
import {
  AppColors,
  AppComponentTokens,
  AppIconSizes,
  AppRadii,
  AppSpacing,
} from '../../../core/theme/AppTheme';
import type { HomeTabParamList } from '../../../core/navigation/NavigationTypes';
import CategoriesTab from './tabs/CategoriesTab.tsx';
import FavoriteTab from './tabs/FavoriteTab.tsx';
import HomeTab from './tabs/HomeTab.tsx';
import ProfileTab from './tabs/ProfileTab.tsx';

const Tab = createBottomTabNavigator<HomeTabParamList>();
const TAB_TOKENS = AppComponentTokens.bottomTabBar;

const styles = StyleSheet.create({
  scaffold: {
    flex: 1,
    backgroundColor: AppColors.surface,
  },
  tabBar: {
    backgroundColor: TAB_TOKENS.backgroundColor,
    borderTopWidth: 0,
    height: 76,
    paddingBottom: 0,
    paddingTop: AppSpacing.sm,
    borderTopStartRadius: AppRadii.xl,
    borderTopEndRadius: AppRadii.xl,
  },
  tabIconBase: {
    width: TAB_TOKENS.activeCircleSize,
    height: TAB_TOKENS.activeCircleSize,
    borderRadius: TAB_TOKENS.activeCircleSize / 2,
    overflow: 'hidden',
    textAlign: 'center',
    textAlignVertical: 'center',
    lineHeight: TAB_TOKENS.activeCircleSize,
    backgroundColor: 'transparent',
  },
  tabIconFocused: {
    backgroundColor: TAB_TOKENS.activeCircleBg,
  },
});

const TAB_ICONS: Record<keyof HomeTabParamList, string> = {
  Home: 'home-outline',
  Categories: 'grid-outline',
  Favorite: 'heart-outline',
  Profile: 'person-outline',
};

function renderTabBarIcon(routeName: keyof HomeTabParamList, focused: boolean) {
  return (
    <Ionicons
      name={TAB_ICONS[routeName] ?? 'help-circle-outline'}
      size={AppIconSizes.md}
      color={
        focused ? TAB_TOKENS.activeIconColor : TAB_TOKENS.inactiveIconColor
      }
      style={[styles.tabIconBase, focused && styles.tabIconFocused]}
    />
  );
}

export default function HomeScreen() {
  const dispatch = useAppDispatch();
  const cartCount = useAppSelector(selectCartItemCount);
  const [activeTab, setActiveTab] = useState<keyof HomeTabParamList>('Home');
  const showSearchHeader = activeTab !== 'Profile';

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  return (
    <View style={styles.scaffold}>
      {showSearchHeader ? <RouteSearchHeader cartCount={cartCount} /> : null}
      <Tab.Navigator
        screenListeners={{
          state: e => {
            const navState = e.data.state;
            const route = navState.routes[navState.index];
            if (route?.name) {
              setActiveTab(route.name as keyof HomeTabParamList);
            }
          },
        }}
        screenOptions={({ route }) => ({
          tabBarActiveTintColor: TAB_TOKENS.inactiveIconColor,
          tabBarInactiveTintColor: TAB_TOKENS.inactiveIconColor,
          headerShown: false,
          tabBarShowLabel: false,
          tabBarStyle: styles.tabBar,
          tabBarIcon: ({ focused }) => renderTabBarIcon(route.name, focused),
        })}
      >
        <Tab.Screen name="Home" component={HomeTab} />
        <Tab.Screen name="Categories" component={CategoriesTab} />
        <Tab.Screen name="Favorite" component={FavoriteTab} />
        <Tab.Screen name="Profile" component={ProfileTab} />
      </Tab.Navigator>
    </View>
  );
}
