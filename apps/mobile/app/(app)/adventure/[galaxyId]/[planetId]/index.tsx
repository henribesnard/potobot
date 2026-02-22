import { View, StyleSheet } from 'react-native';
import { PotoText, useTheme } from '@potobot/ui';
import { useLocalSearchParams } from 'expo-router';

export default function MissionsScreen() {
  const { theme } = useTheme();
  const { planetId } = useLocalSearchParams<{ planetId: string }>();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <PotoText variant="h1">Planete {planetId}</PotoText>
      <PotoText variant="body" color={theme.colors.textMuted}>
        Missions a completer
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
