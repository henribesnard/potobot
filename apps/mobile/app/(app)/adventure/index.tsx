import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { curriculum } from '@potobot/shared';
import { PotoProgressBar, PotoText, useTheme } from '@potobot/ui';
import { useProgression } from '../../../src/hooks/useProgression';

const STAR_FIELD = [
  { top: 8, left: 24, size: 3 },
  { top: 30, left: 180, size: 4 },
  { top: 70, left: 300, size: 2 },
  { top: 96, left: 60, size: 3 },
  { top: 140, left: 240, size: 3 },
  { top: 220, left: 120, size: 2 },
];

export default function GalaxyMapScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const { isGalaxyUnlocked, getGalaxyProgress } = useProgression();
  const [lockedMessage, setLockedMessage] = useState('');

  const galaxies = useMemo(
    () =>
      curriculum.map((galaxy) => ({
        ...galaxy,
        unlocked: isGalaxyUnlocked(galaxy.id),
        progress: getGalaxyProgress(galaxy.id),
      })),
    [getGalaxyProgress, isGalaxyUnlocked],
  );

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { backgroundColor: theme.colors.background }]}
      testID="screen-aventure"
    >
      <View style={styles.starfield}>
        {STAR_FIELD.map((star, index) => (
          <View
            key={`${star.top}-${star.left}`}
            style={[
              styles.star,
              {
                width: star.size,
                height: star.size,
                top: star.top + index * 2,
                left: star.left,
                backgroundColor: '#F8FAFC',
              },
            ]}
          />
        ))}
      </View>

      <PotoText variant="h1">Carte des Galaxies</PotoText>
      <PotoText variant="body" color={theme.colors.textMuted}>
        Choisis ta prochaine destination spatiale.
      </PotoText>

      <View style={styles.cards}>
        {galaxies.map((galaxy) => (
          <Pressable
            key={galaxy.id}
            style={[
              styles.card,
              {
                backgroundColor: `${galaxy.color}22`,
                borderColor: galaxy.color,
                opacity: galaxy.unlocked ? 1 : 0.55,
              },
            ]}
            onPress={() => {
              if (!galaxy.unlocked) {
                setLockedMessage(
                  'Cette galaxie est verrouillee. Termine la galaxie precedente pour la debloquer.',
                );
                return;
              }

              setLockedMessage('');
              router.push(`/(app)/adventure/${galaxy.id}`);
            }}
            testID={`galaxy-card-${galaxy.id}`}
          >
            <PotoText variant="h2">{galaxy.title}</PotoText>
            <PotoText variant="body" color={theme.colors.textMuted}>
              {galaxy.subtitle}
            </PotoText>

            <View style={styles.progressBlock}>
              <PotoProgressBar progress={galaxy.progress / 100} color={galaxy.color} />
              <PotoText variant="caption" testID={`galaxy-progress-${galaxy.id}`}>
                {galaxy.progress}%
              </PotoText>
            </View>

            <PotoText
              variant="caption"
              color={galaxy.unlocked ? theme.colors.success : theme.colors.warning}
              testID={`galaxy-status-${galaxy.id}`}
            >
              {galaxy.unlocked ? 'Debloquee' : 'Verrouillee'}
            </PotoText>
          </Pressable>
        ))}
      </View>

      {lockedMessage ? (
        <PotoText variant="caption" color={theme.colors.warning} testID="galaxy-locked-message">
          {lockedMessage}
        </PotoText>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 12,
  },
  starfield: {
    height: 160,
    borderRadius: 18,
    backgroundColor: '#0F172A',
    marginBottom: 8,
    overflow: 'hidden',
  },
  star: {
    position: 'absolute',
    borderRadius: 4,
    opacity: 0.9,
  },
  cards: {
    gap: 12,
  },
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    gap: 8,
  },
  progressBlock: {
    gap: 6,
  },
});
