import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { PotoText, useTheme } from '@potobot/ui';
import { AchievementToast, TrophyGrid } from '../../../src/components/gamification';
import { getMyAchievements } from '../../../src/services/api';

export default function TrophiesScreen() {
  const { theme } = useTheme();
  const [unlockedCodes, setUnlockedCodes] = useState<string[]>([]);
  const [lastTitle, setLastTitle] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const records = await getMyAchievements();
        if (!mounted) return;
        setUnlockedCodes(records.map((entry) => entry.achievement.code));
        if (records[0]?.achievement.title) {
          setLastTitle(records[0].achievement.title);
          setShowToast(true);
        }
      } catch (loadError) {
        if (!mounted) return;
        setError(loadError instanceof Error ? loadError.message : 'Chargement impossible');
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const unlockedCount = useMemo(() => unlockedCodes.length, [unlockedCodes]);

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <PotoText variant="h1">Mes Trophees</PotoText>
      <PotoText variant="body" color={theme.colors.textMuted}>
        {unlockedCount} trophees debloques
      </PotoText>
      <AchievementToast
        visible={showToast}
        title={lastTitle}
        onDismiss={() => setShowToast(false)}
      />
      <TrophyGrid unlockedCodes={unlockedCodes} />
      {error ? (
        <PotoText variant="caption" color={theme.colors.alert}>
          {error}
        </PotoText>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 10,
  },
});
