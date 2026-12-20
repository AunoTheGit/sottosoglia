import { Tabs } from 'expo-router/js-tabs';
import { Text } from 'react-native';
import { C } from '../../components/ui';
import { useApp } from '../../lib/AppState';

const icon = (emoji: string) => ({ focused }: { focused: boolean }) => <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.55 }}>{emoji}</Text>;

export default function TabsLayout() {
  const { matches } = useApp();
  const hits = matches.filter((m) => m.belowThreshold).length;
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: C.accent,
        tabBarInactiveTintColor: C.mute,
        headerStyle: { backgroundColor: C.bg },
        headerShadowVisible: false,
        sceneStyle: { backgroundColor: C.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Offerte', headerTitle: 'Offerte per te', tabBarIcon: icon('🏷️'), tabBarBadge: hits || undefined }} />
      <Tabs.Screen name="prodotti" options={{ title: 'Prodotti', headerTitle: 'I miei prodotti', tabBarIcon: icon('🧺') }} />
      <Tabs.Screen name="supermercati" options={{ title: 'Supermercati', tabBarIcon: icon('🏪') }} />
      <Tabs.Screen name="impostazioni" options={{ title: 'Impostazioni', tabBarIcon: icon('⚙️') }} />
    </Tabs>
  );
}
