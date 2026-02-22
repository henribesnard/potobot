import { View, StyleSheet } from 'react-native';
import { PotoText, useTheme } from '@potobot/ui';

export default function ProjectsScreen() {
  const { theme } = useTheme();

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      testID="screen-projets"
    >
      <PotoText variant="h1">Mes Projets</PotoText>
      <PotoText variant="body" color={theme.colors.textMuted}>
        Tes projets de code apparaitront ici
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
