import { useMemo, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { curriculum } from '@potobot/shared';
import { PotoText, useTheme } from '@potobot/ui';
import { ProjectGallery } from '../../../src/components/gamification';
import { useProgression } from '../../../src/hooks/useProgression';

export default function ProjectsScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const { getMissionState, getMissionStars } = useProgression();
  const [lastSharedLink, setLastSharedLink] = useState<string | null>(null);

  const projects = useMemo(() => {
    const items: Array<{
      id: string;
      title: string;
      description: string;
      galaxyId: number;
      planetId: number;
      score: number;
      stars: number;
      completedAt: string;
      screenshotUrl: string;
    }> = [];

    for (const galaxy of curriculum) {
      for (const planet of galaxy.planets) {
        for (const mission of planet.missions) {
          if (mission.type !== 'project') continue;
          const missionState = getMissionState(galaxy.id, planet.id, mission.id);
          if (missionState !== 'completed') continue;

          const stars = getMissionStars(galaxy.id, planet.id, mission.id);
          items.push({
            id: `${galaxy.id}-${planet.id}-${mission.id}`,
            title: mission.title,
            description: mission.description,
            galaxyId: galaxy.id,
            planetId: planet.id,
            score: stars * 33,
            stars,
            completedAt: new Date().toISOString(),
            screenshotUrl: `/gallery/${galaxy.id}-${planet.id}-${mission.id}.png`,
          });
        }
      }
    }

    return items;
  }, [getMissionStars, getMissionState]);

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      testID="screen-projets"
    >
      <PotoText variant="h1">Mes Projets</PotoText>
      <PotoText variant="body" color={theme.colors.textMuted}>
        Galerie des projets completes
      </PotoText>
      <ProjectGallery
        projects={projects}
        onReplay={(projectId) => {
          const [galaxyId, planetId, missionId] = projectId
            .split('-')
            .map((value) => Number(value));
          router.push(`/(app)/adventure/${galaxyId}/${planetId}/${missionId}`);
        }}
        onShare={(projectId) => {
          setLastSharedLink(`https://potobot.app/share/${projectId}`);
        }}
      />
      {lastSharedLink ? (
        <PotoText variant="caption" testID="projects-share-link">
          Lien partageable: {lastSharedLink}
        </PotoText>
      ) : null}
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
