import { ScrollView, StyleSheet, View } from 'react-native';
import { achievements } from '@potobot/shared';
import { PotoText, useTheme } from '@potobot/ui';

interface TrophyGridProps {
  unlockedCodes: string[];
}

export function TrophyGrid({ unlockedCodes }: TrophyGridProps) {
  const { theme } = useTheme();
  const unlockedSet = new Set(unlockedCodes);

  return (
    <ScrollView testID="trophy-grid">
      <View style={styles.grid}>
        {achievements.map((achievement) => {
          const unlocked = unlockedSet.has(achievement.code);
          return (
            <View
              key={achievement.code}
              style={[
                styles.card,
                {
                  opacity: unlocked ? 1 : 0.45,
                  borderColor: unlocked ? theme.colors.primary : '#4B5563',
                },
              ]}
              testID={`trophy-${achievement.code}`}
            >
              <PotoText variant="body">{achievement.title}</PotoText>
              <PotoText variant="caption" color={theme.colors.textMuted}>
                {achievement.description}
              </PotoText>
              <PotoText variant="caption">{unlocked ? 'Debloque' : 'Verrouille'}</PotoText>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  card: {
    width: '48%',
    borderWidth: 1,
    borderRadius: 12,
    padding: 8,
    gap: 4,
  },
});
