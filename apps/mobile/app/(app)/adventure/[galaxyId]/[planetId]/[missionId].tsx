import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { curriculum } from '@potobot/shared';
import { PotoButton, PotoText, useTheme } from '@potobot/ui';

export default function MissionScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{
    galaxyId?: string;
    planetId?: string;
    missionId?: string;
  }>();

  const galaxyId = Number(params.galaxyId ?? '');
  const planetId = Number(params.planetId ?? '');
  const missionId = Number(params.missionId ?? '');

  const galaxy = curriculum.find((item) => item.id === galaxyId);
  const planet = galaxy?.planets.find((item) => item.id === planetId);
  const mission = planet?.missions.find((item) => item.id === missionId);

  if (!mission) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <PotoText variant="h2">Mission introuvable</PotoText>
        <PotoButton label="Retour" variant="ghost" onPress={() => router.back()} />
      </View>
    );
  }

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      testID="screen-mission"
    >
      <PotoText variant="h1">{mission.title}</PotoText>
      <PotoText variant="body" color={theme.colors.textMuted}>
        {mission.description}
      </PotoText>
      <PotoText variant="caption">Duree estimee: {mission.duration} min</PotoText>
      <PotoText variant="caption" color={theme.colors.warning}>
        Mode {mission.type === 'project' ? 'Mega-Projet' : 'Mission'} (placeholder gameplay)
      </PotoText>

      <PotoButton label="Retour aux missions" variant="ghost" onPress={() => router.back()} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    gap: 12,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
});
