import { Tabs } from 'expo-router';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false, // ❌ matiin header "(tabs)"
      }}
    >
      {/* tetap daftarin screen biar routing jalan */}
      <Tabs.Screen
        name="index"
        options={{ title: 'Home' }}
      />
    </Tabs>
  );
}
