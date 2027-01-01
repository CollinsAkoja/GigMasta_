import React from 'react';
import { Platform, View } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Calendar, ClipboardList, MessageCircle, Plus, Search, User } from 'lucide-react-native';
import { COLORS } from '@/theme/tokens';
import { useAppStore } from '@/store/useAppStore';

export default function TabsLayout() {
  const role = useAppStore((s) => s.role);
  const unreadCount = useAppStore((s) => s.chats.reduce((acc, c) => acc + c.unread, 0));
  const isWeb = Platform.OS === 'web';
  const insets = useSafeAreaInsets();
  const tabBarPaddingBottom = isWeb ? 8 : insets.bottom + 8;
  const tabBarHeight = isWeb ? 76 : 74 + insets.bottom;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: '#FAF6F0' },
        tabBarStyle: {
          backgroundColor: '#0D0C12',
          borderTopWidth: 1,
          borderTopColor: COLORS.border,
          borderRadius: 0,
          height: tabBarHeight,
          paddingBottom: tabBarPaddingBottom,
          paddingTop: 8,
          margin: 0,
          width: '100%',
          left: 0,
          right: 0,
          position: 'absolute',
        },
        tabBarActiveTintColor: COLORS.white,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600', marginTop: 2 },
        tabBarItemStyle: { justifyContent: 'center', paddingVertical: 2 },
      }}
    >
      <Tabs.Screen
        name="discover"
        options={{
          title: 'Discover',
          tabBarIcon: ({ color }) => <Search color={color} size={20} />,
        }}
      />
      <Tabs.Screen
        name="bookings"
        options={{
          title: 'Bookings',
          tabBarIcon: ({ color }) => <ClipboardList color={color} size={20} />,
        }}
      />
      <Tabs.Screen
        name="center"
        options={{
          title: role === 'organiser' ? 'Post Gig' : 'Calendar',
          tabBarActiveTintColor: COLORS.orange,
          tabBarIcon: ({ focused }) => (
            <View
              style={{
                width: 34,
                height: 34,
                borderRadius: 12,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: focused ? COLORS.orange : COLORS.purple,
              }}
            >
              {role === 'organiser' ? (
                <Plus color={focused ? COLORS.black : COLORS.white} size={20} strokeWidth={2.5} />
              ) : (
                <Calendar color={focused ? COLORS.black : COLORS.white} size={18} />
              )}
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: 'Chat',
          tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
          tabBarBadgeStyle: { backgroundColor: COLORS.orange, color: COLORS.black, fontSize: 11, fontWeight: '700' },
          tabBarIcon: ({ color }) => <MessageCircle color={color} size={20} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <User color={color} size={20} />,
        }}
      />
    </Tabs>
  );
}
