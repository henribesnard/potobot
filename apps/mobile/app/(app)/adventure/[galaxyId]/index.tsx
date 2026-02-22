import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { curriculum } from '@potobot/shared';
import { PlanetNode, PotoButton, PotoProgressBar, PotoText, useTheme } from '@potobot/ui';
import { useProgression } from '../../../../src/hooks/useProgression';

export default function PlanetsScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ galaxyId?: string }>();
  const galaxyId = Number(params.galaxyId ?? '');

  const { getPlanetState, getPlanetCompletion, getPlanetProgressCount } = useProgression();

  const galaxy = curriculum.find((item) => item.id === galaxyId);

  if (!galaxy) {
    return (
      <View style={[styles.notFound, { backgroundColor: theme.colors.background }]}>
        <PotoText variant="h2">Galaxie introuvable</PotoText>
        <PotoButton
          label="Retour carte"
          variant="ghost"
          onPress={() => router.push('/(app)/adventure')}
        />
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { backgroundColor: theme.colors.background }]}
      testID="screen-planetes"
    >
      <PotoText variant="h1">{galaxy.title}</PotoText>
      <PotoText variant="body" color={theme.colors.textMuted}>
        Explore les planetes et debloque-les en sequence.
      </PotoText>

      <View style={styles.list}>
        {galaxy.planets.map((planet) => {
          const state = getPlanetState(galaxy.id, planet.id);
          const completion = getPlanetCompletion(galaxy.id, planet.id);
          const counts = getPlanetProgressCount(galaxy.id, planet.id);
          const isUnlocked = state !== 'locked';

          return (
            <Pressable
              key={planet.id}
              style={[
                styles.planetCard,
                {
                  borderColor: galaxy.color,
                  backgroundColor: `${galaxy.color}18`,
                  opacity: isUnlocked ? 1 : 0.55,
                },
              ]}
              disabled={!isUnlocked}
              onPress={() => router.push(`/(app)/adventure/${galaxy.id}/${planet.id}`)}
              testID={`planet-card-${planet.id}`}
            >
              <View style={styles.planetHeader}>
                <PlanetNode
                  name={planet.title}
                  state={state}
                  color={galaxy.color}
                  testID={`planet-node-${planet.id}`}
                />
                <View style={styles.planetInfo}>
                  <PotoText variant="h3">{planet.title}</PotoText>
                  <PotoText variant="caption" color={theme.colors.textMuted}>
                    {planet.subtitle}
                  </PotoText>
                  <PotoText variant="caption" testID={`planet-status-${planet.id}`}>
                    {state === 'completed'
                      ? 'Complete'
                      : state === 'current'
                        ? 'En cours'
                        : 'Verrouillee'}
                  </PotoText>
                </View>
              </View>

              <PotoText variant="caption" color={theme.colors.textMuted}>
                Missions: {counts.completedCount}/{counts.totalCount}
              </PotoText>
              <PotoProgressBar progress={completion / 100} color={galaxy.color} />
              <PotoText variant="caption" testID={`planet-progress-${planet.id}`}>
                {completion}%
              </PotoText>

              {state === 'current' && completion === 0 ? (
                <PotoText variant="caption" color={theme.colors.success}>
                  Nouvelle planete debloquee !
                </PotoText>
              ) : null}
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
    gap: 12,
  },
  planetCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    gap: 8,
  },
  planetHeader: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  planetInfo: {
    flex: 1,
    gap: 2,
  },
});
