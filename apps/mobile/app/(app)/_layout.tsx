import { Tabs } from 'expo-router';
import { useTheme } from '@potobot/ui';

export default function AppLayout() {
  const { theme } = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: theme.mode === 'dark' ? '#2A2A4A' : '#FFFFFF',
          borderTopColor: theme.mode === 'dark' ? '#3A3A5A' : '#E2E8F0',
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Accueil',
          tabBarTestID: 'tab-accueil',
        }}
      />
      <Tabs.Screen
        name="adventure"
        options={{
          title: 'Aventure',
          tabBarTestID: 'tab-aventure',
        }}
      />
      <Tabs.Screen
        name="projects"
        options={{
          title: 'Mes Projets',
          tabBarTestID: 'tab-projets',
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
          tabBarTestID: 'tab-profil',
        }}
      />
    </Tabs>
  );
}
