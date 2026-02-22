import { View, StyleSheet } from 'react-native';
import { PotoText, XpBar, StreakIndicator, useTheme } from '@potobot/ui';
import { StatusBar } from 'expo-status-bar';

export default function DashboardScreen() {
  const { theme } = useTheme();

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      testID="screen-accueil"
    >
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
      <PotoText variant="h1">Bonjour !</PotoText>
      <XpBar level={1} currentXp={0} xpForNextLevel={200} />
      <StreakIndicator streakDays={0} isActive={false} />
      <PotoText variant="body" color={theme.colors.textMuted}>
        Commence une aventure pour gagner de l'XP !
      </PotoText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    paddingTop: 60,
    gap: 16,
  },
});
