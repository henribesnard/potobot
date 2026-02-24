import { StyleSheet, View } from 'react-native';
import { PotoText } from '@potobot/ui';

interface StreakWidgetProps {
  streakDays: number;
  testID?: string;
}

function flameSize(streakDays: number): number {
  if (streakDays >= 30) return 40;
  if (streakDays >= 14) return 34;
  if (streakDays >= 7) return 30;
  if (streakDays >= 3) return 26;
  return 22;
}

function flameColor(streakDays: number): string {
  if (streakDays >= 30) return '#F97316';
  if (streakDays >= 7) return '#F59E0B';
  return '#EF4444';
}

export function StreakWidget({ streakDays, testID }: StreakWidgetProps) {
  const size = flameSize(streakDays);
  const color = flameColor(streakDays);

  return (
    <View style={styles.container} testID={testID ?? 'streak-widget'}>
      <View
        style={[styles.flame, { width: size, height: size, borderColor: color }]}
        testID="streak-widget-flame"
      />
      <PotoText variant="body" testID="streak-widget-days">
        {streakDays} jours
      </PotoText>
      {streakDays >= 7 ? (
        <PotoText variant="caption" color={streakDays >= 30 ? '#EC4899' : '#F59E0B'}>
          {streakDays >= 30 ? 'Flamme arc-en-ciel' : 'Flamme doree'}
        </PotoText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  flame: {
    borderWidth: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(245,158,11,0.18)',
  },
});
