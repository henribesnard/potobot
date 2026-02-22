import { View, StyleSheet } from 'react-native';
import { PotoText, useTheme } from '@potobot/ui';

export default function GalaxyMapScreen() {
  const { theme } = useTheme();

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      testID="screen-aventure"
    >
      <PotoText variant="h1">Galaxies</PotoText>
      <PotoText variant="body" color={theme.colors.textMuted}>
        Carte des galaxies a explorer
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
