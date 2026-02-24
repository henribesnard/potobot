import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { PotoButton, PotoText, useTheme } from '@potobot/ui';

export interface GalleryProject {
  id: string;
  title: string;
  description: string;
  galaxyId: number;
  planetId: number;
  score: number;
  stars: number;
  completedAt: string;
  screenshotUrl: string;
}

interface ProjectGalleryProps {
  projects: GalleryProject[];
  onReplay: (projectId: string) => void;
  onShare: (projectId: string) => void;
}

export function ProjectGallery({ projects, onReplay, onShare }: ProjectGalleryProps) {
  const { theme } = useTheme();
  const [galaxyFilter, setGalaxyFilter] = useState<number | 'all'>('all');
  const [sortBy, setSortBy] = useState<'date' | 'score'>('date');

  const filteredProjects = useMemo(() => {
    let list = projects;
    if (galaxyFilter !== 'all') {
      list = list.filter((project) => project.galaxyId === galaxyFilter);
    }

    return [...list].sort((a, b) => {
      if (sortBy === 'score') {
        return b.score - a.score;
      }
      return new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime();
    });
  }, [galaxyFilter, projects, sortBy]);

  return (
    <View style={styles.container} testID="project-gallery">
      <View style={styles.controls}>
        <Pressable
          onPress={() => setGalaxyFilter('all')}
          testID="gallery-filter-all"
          style={styles.controlChip}
        >
          <PotoText variant="caption">Toutes</PotoText>
        </Pressable>
        <Pressable
          onPress={() => setGalaxyFilter(1)}
          testID="gallery-filter-g1"
          style={styles.controlChip}
        >
          <PotoText variant="caption">G1</PotoText>
        </Pressable>
        <Pressable
          onPress={() => setGalaxyFilter(2)}
          testID="gallery-filter-g2"
          style={styles.controlChip}
        >
          <PotoText variant="caption">G2</PotoText>
        </Pressable>
        <Pressable
          onPress={() => setGalaxyFilter(3)}
          testID="gallery-filter-g3"
          style={styles.controlChip}
        >
          <PotoText variant="caption">G3</PotoText>
        </Pressable>
        <Pressable
          onPress={() => setSortBy('date')}
          testID="gallery-sort-date"
          style={styles.controlChip}
        >
          <PotoText variant="caption">Date</PotoText>
        </Pressable>
        <Pressable
          onPress={() => setSortBy('score')}
          testID="gallery-sort-score"
          style={styles.controlChip}
        >
          <PotoText variant="caption">Score</PotoText>
        </Pressable>
      </View>

      <View style={styles.list}>
        {filteredProjects.map((project) => (
          <View
            key={project.id}
            style={[styles.card, { borderColor: theme.colors.primary }]}
            testID={`gallery-project-${project.id}`}
          >
            <PotoText variant="body">{project.title}</PotoText>
            <PotoText variant="caption" color={theme.colors.textMuted}>
              {project.description}
            </PotoText>
            <PotoText variant="caption" testID={`gallery-project-score-${project.id}`}>
              Score: {project.score} | Etoiles: {project.stars}
            </PotoText>
            <PotoText variant="caption" testID={`gallery-project-screenshot-${project.id}`}>
              Capture: {project.screenshotUrl}
            </PotoText>
            <View style={styles.row}>
              <PotoButton
                label="Rejouer"
                variant="secondary"
                onPress={() => onReplay(project.id)}
                testID={`gallery-replay-${project.id}`}
              />
              <PotoButton
                label="Partager"
                variant="ghost"
                onPress={() => onShare(project.id)}
                testID={`gallery-share-${project.id}`}
              />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  controls: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  controlChip: {
    borderWidth: 1,
    borderColor: '#475569',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  list: {
    gap: 10,
  },
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
});
