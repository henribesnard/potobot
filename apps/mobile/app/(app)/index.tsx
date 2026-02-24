import { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { curriculum } from '@potobot/shared';
import { skillTree } from '@potobot/shared';
import {
  PotoBotDisplay,
  PotoButton,
  PotoProgressBar,
  PotoText,
  StreakIndicator,
  XpBar,
  useTheme,
} from '@potobot/ui';
import { StatusBar } from 'expo-status-bar';
import { useProgression } from '../../src/hooks/useProgression';
import { useUser } from '../../src/hooks/useUser';
import { SkillTree } from '../../src/components/gamification';

const REACTIONS = ['Bip bip !', 'Haha !', 'Encore !', 'Mission en vue !'];

export default function DashboardScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const scale = useRef(new Animated.Value(1)).current;
  const [reactionIndex, setReactionIndex] = useState(0);

  const { user, isLoading: isUserLoading, levelProgress } = useUser();
  const {
    isLoading: isProgressionLoading,
    error: progressionError,
    nextMission,
    stats,
    getGalaxyProgress,
    getPlanetState,
  } = useProgression();

  const userName = user?.displayName ?? 'Explorateur';
  const botColor = user?.profile?.potobotColorHex ?? theme.colors.primary;
  const accessories = useMemo(
    () => ({
      hat: Boolean(user?.profile?.potobotHatId),
      glasses: Boolean(user?.profile?.potobotGlassesId),
      antenna: Boolean(user?.profile?.potobotAntennaId),
    }),
    [user?.profile?.potobotAntennaId, user?.profile?.potobotGlassesId, user?.profile?.potobotHatId],
  );

  const notifications = useMemo(() => {
    const items: string[] = [];

    if (nextMission) {
      items.push('Continue ta mission !');
    } else {
      items.push('Nouvelle mission prete a decoller !');
    }

    items.push('Nouveau defi disponible !');

    if (stats.totalStars >= 3) {
      items.push('Tu as gagne un chapeau !');
    } else {
      items.push('Gagne 3 etoiles pour debloquer un accessoire.');
    }

    return items;
  }, [nextMission, stats.totalStars]);

  const masteredNodeIds = useMemo(
    () =>
      skillTree
        .filter((node) => getPlanetState(node.galaxyId, node.planetId) === 'completed')
        .map((node) => node.id),
    [getPlanetState],
  );

  const inProgressNodeIds = useMemo(
    () =>
      skillTree
        .filter((node) => getPlanetState(node.galaxyId, node.planetId) === 'current')
        .map((node) => node.id),
    [getPlanetState],
  );

  const handleTapBot = () => {
    setReactionIndex((previous) => (previous + 1) % REACTIONS.length);

    Animated.sequence([
      Animated.timing(scale, {
        toValue: 1.08,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 1,
        duration: 140,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleContinue = () => {
    if (nextMission) {
      router.push(
        `/(app)/adventure/${nextMission.galaxyId}/${nextMission.planetId}/${nextMission.missionId}`,
      );
      return;
    }

    router.push('/(app)/adventure');
  };

  const isLoading = isUserLoading || isProgressionLoading;

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { backgroundColor: theme.colors.background }]}
      testID="screen-accueil"
    >
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
      <PotoText variant="h1">Bonjour {userName} !</PotoText>

      <XpBar
        level={user?.level ?? 1}
        currentXp={levelProgress.currentLevelXp}
        xpForNextLevel={levelProgress.xpForNextLevel}
        testID="dashboard-xp"
      />
      <StreakIndicator
        streakDays={user?.streakDays ?? 0}
        isActive={(user?.streakDays ?? 0) > 0}
        testID="dashboard-streak"
      />

      <View style={styles.botSection}>
        <Pressable onPress={handleTapBot} testID="dashboard-bot-touch">
          <Animated.View style={{ transform: [{ scale }] }}>
            <PotoBotDisplay
              color={botColor}
              accessories={accessories}
              size={220}
              testID="dashboard-bot"
            />
          </Animated.View>
        </Pressable>
        <PotoText variant="body" color={theme.colors.textMuted} testID="dashboard-reaction">
          {REACTIONS[reactionIndex]}
        </PotoText>
      </View>

      <View style={styles.notificationBlock}>
        <PotoText variant="h3">Suggestions</PotoText>
        {notifications.map((item) => (
          <View key={item} style={styles.notificationRow}>
            <View style={[styles.dot, { backgroundColor: theme.colors.warning }]} />
            <PotoText variant="body">{item}</PotoText>
          </View>
        ))}
      </View>

      <View style={styles.quickMissionBlock}>
        <PotoText variant="h3" testID="dashboard-next-mission">
          {nextMission ? nextMission.title : 'Exploration libre'}
        </PotoText>
        <PotoButton
          label={nextMission ? 'Continuer' : 'Explorer la carte'}
          onPress={handleContinue}
          testID="dashboard-continue-button"
        />
      </View>

      <View style={styles.skillsBlock}>
        <PotoText variant="h3">Mini arbre de competences</PotoText>
        {curriculum.map((galaxy) => (
          <View key={galaxy.id} style={styles.skillRow} testID={`dashboard-skill-${galaxy.id}`}>
            <PotoText variant="caption">{galaxy.subtitle}</PotoText>
            <PotoProgressBar progress={getGalaxyProgress(galaxy.id) / 100} color={galaxy.color} />
            <PotoText variant="caption" color={theme.colors.textMuted}>
              {getGalaxyProgress(galaxy.id)}%
            </PotoText>
          </View>
        ))}
        <SkillTree
          masteredNodeIds={masteredNodeIds}
          inProgressNodeIds={inProgressNodeIds}
          testID="dashboard-skill-tree"
        />
      </View>

      {isLoading ? (
        <ActivityIndicator color={theme.colors.primary} testID="dashboard-loading" />
      ) : null}
      {progressionError ? (
        <PotoText variant="caption" color={theme.colors.alert}>
          {progressionError}
        </PotoText>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 14,
  },
  botSection: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  notificationBlock: {
    borderRadius: 16,
    padding: 12,
    gap: 8,
    backgroundColor: 'rgba(20,184,166,0.12)',
  },
  notificationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  quickMissionBlock: {
    borderRadius: 16,
    padding: 12,
    gap: 10,
    backgroundColor: 'rgba(91,124,255,0.14)',
  },
  skillsBlock: {
    borderRadius: 16,
    padding: 12,
    gap: 10,
    backgroundColor: 'rgba(245,158,11,0.12)',
  },
  skillRow: {
    gap: 4,
  },
});
