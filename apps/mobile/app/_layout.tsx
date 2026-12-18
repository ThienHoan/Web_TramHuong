import { useFonts } from 'expo-font';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import 'react-native-reanimated';

import Colors from '@/constants/Colors';
import { CartProvider } from '@/lib/cart';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  anchor: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

const AtelierTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: Colors.brand.primary,
    background: Colors.brand.paper,
    card: Colors.brand.card,
    text: Colors.brand.ink,
    border: Colors.brand.border,
  },
};

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <CartProvider>
      <ThemeProvider value={AtelierTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="product/[slug]"
            options={{
              title: 'Chi tiết sản phẩm',
              headerBackTitle: 'Cửa hàng',
              headerTintColor: Colors.brand.primary,
              headerStyle: { backgroundColor: Colors.brand.paper },
              headerShadowVisible: false,
            }}
          />
          <Stack.Screen
            name="blog/[slug]"
            options={{
              title: 'Chuyện hương trầm',
              headerBackTitle: 'Thư viện',
              headerTintColor: Colors.brand.primary,
              headerStyle: { backgroundColor: Colors.brand.paper },
              headerShadowVisible: false,
            }}
          />
          <Stack.Screen
            name="checkout"
            options={{
              title: 'Đặt hàng & Thanh toán',
              headerBackTitle: 'Giỏ hàng',
              headerTintColor: Colors.brand.primary,
              headerStyle: { backgroundColor: Colors.brand.paper },
              headerShadowVisible: false,
            }}
          />
          <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
        </Stack>
      </ThemeProvider>
    </CartProvider>
  );
}
