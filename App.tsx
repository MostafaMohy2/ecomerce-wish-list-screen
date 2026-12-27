/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import type { RootStackParamList } from './lib/core/navigation/NavigationTypes';
import { navigationRef } from './lib/core/navigation/navigationRef';
import { store } from './lib/core/store/StoreConfig.ts';
import LoginScreen from './lib/features/auth/screens/LoginScreen.tsx';
import RegistrationScreen from './lib/features/auth/screens/RegistrationScreen.tsx';
import HomeScreen from './lib/features/commerce/screens/HomeScreen.tsx';
import ProductDetailsScreen from './lib/features/commerce/screens/ProductDetailsScreen';
import ProductListScreen from './lib/features/commerce/screens/ProductListScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

function App() {
  const [initialRouteName, setInitialRouteName] =
    useState<keyof RootStackParamList>('LoginScreen');
  const [hasLoaded, setHasLoaded] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const hasToken = await AsyncStorage.getItem('token');
        const initialRoute: keyof RootStackParamList =
          hasToken !== null ? 'HomeScreen' : 'LoginScreen';
        setInitialRouteName(initialRoute);
      } catch {
        setInitialRouteName('LoginScreen');
      } finally {
        setHasLoaded(true);
      }
    }

    fetchData();
  }, []);

  if (!hasLoaded) {
    return <View />;
  }

  return (
    <Provider store={store}>
      <GestureHandlerRootView style={styles.root}>
        <SafeAreaProvider>
          <NavigationContainer ref={navigationRef}>
            <Stack.Navigator
              initialRouteName={initialRouteName}
              screenOptions={{ headerShown: false }}
            >
              <Stack.Screen name="LoginScreen" component={LoginScreen} />
              <Stack.Screen name="HomeScreen" component={HomeScreen} />
              <Stack.Screen
                name="RegistrationScreen"
                component={RegistrationScreen}
              />
              <Stack.Screen
                name="ProductListScreen"
                component={ProductListScreen}
              />
              <Stack.Screen
                name="ProductDetailsScreen"
                component={ProductDetailsScreen}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </Provider>
  );
}

export default App;
