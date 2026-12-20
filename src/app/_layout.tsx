import '../lib/background'; // registra il controllo in background (deve stare in cima)
import * as Notifications from 'expo-notifications';
import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { registerBackgroundCheck } from '../lib/background';
import { AppStateProvider } from '../lib/AppState';
import { C } from '../components/ui';

// mostra le notifiche anche ad app aperta
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

export default function RootLayout() {
  useEffect(() => {
    Notifications.requestPermissionsAsync().catch(() => {});
    registerBackgroundCheck();
  }, []);

  return (
    <AppStateProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerTintColor: C.ink, contentStyle: { backgroundColor: C.bg } }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="scan" options={{ title: 'Scansiona', presentation: 'modal' }} />
        <Stack.Screen name="prodotto" options={{ title: 'Prodotto', presentation: 'modal' }} />
      </Stack>
    </AppStateProvider>
  );
}
