import { View, StyleSheet } from 'react-native';
import { PotoText, PotoButton, useTheme } from '@potobot/ui';
import { useLocalSearchParams, useRouter } from 'expo-router';

export default function MissionScreen() {
  const { theme } = useTheme();
  const { missionId } = useLocalSearchParams<{ missionId: string }>();
  const router = useRouter();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <PotoText variant="h1">Mission {missionId}</PotoText>
      <PotoText variant="body" color={theme.colors.textMuted}>
        Ecran de mission en cours
      </PotoText>
      <PotoButton label="Retour" variant="ghost" onPress={() => router.back()} />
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
    justifyContent: 'center',
  },
});
