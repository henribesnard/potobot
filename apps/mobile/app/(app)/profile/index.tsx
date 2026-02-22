import { View, StyleSheet } from 'react-native';
import { PotoText, PotoBotDisplay, useTheme } from '@potobot/ui';

export default function ProfileScreen() {
  const { theme } = useTheme();

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      testID="screen-profil"
    >
      <PotoText variant="h1">Mon Profil</PotoText>
      <PotoBotDisplay color={theme.colors.primary} accessories={{}} />
      <PotoText variant="body" color={theme.colors.textMuted}>
        Personnalise ton PotoBot ici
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
    alignItems: 'center',
  },
});
