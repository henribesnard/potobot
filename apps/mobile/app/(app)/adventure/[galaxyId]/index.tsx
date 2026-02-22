import { View, StyleSheet } from 'react-native';
import { PotoText, useTheme } from '@potobot/ui';
import { useLocalSearchParams } from 'expo-router';

export default function PlanetsScreen() {
  const { theme } = useTheme();
  const { galaxyId } = useLocalSearchParams<{ galaxyId: string }>();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <PotoText variant="h1">Galaxie {galaxyId}</PotoText>
      <PotoText variant="body" color={theme.colors.textMuted}>
        Planetes a explorer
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
