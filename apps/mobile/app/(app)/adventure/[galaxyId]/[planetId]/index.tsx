import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { curriculum } from '@potobot/shared';
import { MissionCard, PotoButton, PotoText, useTheme } from '@potobot/ui';
import { useProgression } from '../../../../../src/hooks/useProgression';

export default function MissionsScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ galaxyId?: string; planetId?: string }>();
  const galaxyId = Number(params.galaxyId ?? '');
  const planetId = Number(params.planetId ?? '');

  const { getMissionState, getMissionStars } = useProgression();

  const galaxy = curriculum.find((item) => item.id === galaxyId);
  const planet = galaxy?.planets.find((item) => item.id === planetId);

  if (!galaxy || !planet) {
    return (
      <View style={[styles.notFound, { backgroundColor: theme.colors.background }]}>
        <PotoText variant="h2">Planete introuvable</PotoText>
        <PotoButton
          label="Retour planetes"
          variant="ghost"
          onPress={() => router.push(`/(app)/adventure/${galaxyId || 1}`)}
        />
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { backgroundColor: theme.colors.background }]}
      testID="screen-missions"
    >
      <PotoText variant="h1">{planet.title}</PotoText>
      <PotoText variant="body" color={theme.colors.textMuted}>
        Termine les missions dans l ordre pour debloquer le mega-projet.
      </PotoText>

      <View style={styles.list}>
        {planet.missions.map((mission) => {
          const missionState = getMissionState(galaxy.id, planet.id, mission.id);
          const stars = getMissionStars(galaxy.id, planet.id, mission.id);
          const canOpen = missionState !== 'locked';
          const cardState =
            missionState === 'completed'
              ? 'completed'
              : missionState === 'locked'
                ? 'locked'
                : 'unlocked';

          return (
            <Pressable
              key={mission.id}
              disabled={!canOpen}
              onPress={() =>
                router.push(`/(app)/adventure/${galaxy.id}/${planet.id}/${mission.id}`)
              }
              testID={`mission-row-${mission.id}`}
            >
              <View
                style={[
                  styles.cardWrap,
                  mission.type === 'project' && styles.projectWrap,
                  mission.type === 'project' && { borderColor: theme.colors.warning },
                ]}
                testID={mission.type === 'project' ? `mission-project-${mission.id}` : undefined}
              >
                <MissionCard
                  title={mission.title}
                  state={cardState}
                  stars={(stars > 3 ? 3 : stars) as 0 | 1 | 2 | 3}
                  testID={`mission-card-${mission.id}`}
                />
                <PotoText variant="caption" color={theme.colors.textMuted}>
                  Duree estimee: {mission.duration} min
                </PotoText>
                <PotoText variant="caption" testID={`mission-state-${mission.id}`}>
                  {missionState === 'completed'
                    ? 'Completee'
                    : missionState === 'in_progress'
                      ? 'En cours'
                      : missionState === 'unlocked'
                        ? 'Debloquee'
                        : 'Verrouillee'}
                </PotoText>
              </View>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 12,
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 20,
  },
  list: {
    gap: 10,
  },
  cardWrap: {
    gap: 6,
  },
  projectWrap: {
    borderWidth: 2,
    borderRadius: 14,
    padding: 8,
    backgroundColor: 'rgba(245,158,11,0.15)',
  },
});
