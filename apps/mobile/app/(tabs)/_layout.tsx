import { SymbolView } from 'expo-symbols';
import { Tabs } from 'expo-router';

import Colors from '@/constants/Colors';
import { useCart } from '@/lib/cart';
import { useClientOnlyValue } from '@/components/useClientOnlyValue';

export default function TabLayout() {
  const { count } = useCart();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.brand.primary,
        tabBarInactiveTintColor: Colors.brand.muted,
        tabBarStyle: {
          backgroundColor: Colors.brand.card,
          borderTopColor: Colors.brand.border,
        },
        headerStyle: {
          backgroundColor: Colors.brand.paper,
        },
        headerTintColor: Colors.brand.ink,
        headerShadowVisible: false,
        headerShown: useClientOnlyValue(false, true),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Cửa hàng',
          headerTitle: 'Trầm Hương Thiên Phúc',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{
                ios: 'leaf.fill',
                android: 'storefront',
                web: 'storefront',
              }}
              tintColor={color}
              size={22}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="journal"
        options={{
          title: 'Thư viện',
          headerTitle: 'Chuyện hương trầm',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{
                ios: 'book.fill',
                android: 'menu_book',
                web: 'menu_book',
              }}
              tintColor={color}
              size={22}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="two"
        options={{
          title: 'Giỏ hàng',
          headerTitle: 'Giỏ hàng của bạn',
          tabBarBadge: count > 0 ? count : undefined,
          tabBarBadgeStyle: {
            backgroundColor: Colors.brand.primary,
            color: '#fffdf8',
          },
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{
                ios: 'bag.fill',
                android: 'shopping_bag',
                web: 'shopping_bag',
              }}
              tintColor={color}
              size={22}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="support"
        options={{
          title: 'Đơn & Hỗ trợ',
          headerTitle: 'Tra cứu & Hỗ trợ',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{
                ios: 'doc.text.magnifyingglass',
                android: 'receipt_long',
                web: 'receipt_long',
              }}
              tintColor={color}
              size={22}
            />
          ),
        }}
      />
    </Tabs>
  );
}
