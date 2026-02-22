import { StyleSheet, View } from 'react-native';
import { PotoText, useTheme } from '@potobot/ui';

interface RewardGraphProps {
  rewards: number[];
  testID?: string;
}

export function RewardGraph({ rewards, testID }: RewardGraphProps) {
  const { theme } = useTheme();
  const maxAbs = rewards.reduce((acc, value) => Math.max(acc, Math.abs(value)), 1);

  return (
    <View style={styles.container} testID={testID ?? 'reward-graph'}>
      <PotoText variant="h3">Courbe de recompenses</PotoText>
      <View style={styles.row}>
        {rewards.map((reward, index) => {
          const height = Math.max(6, Math.round((Math.abs(reward) / maxAbs) * 38));
          return (
            <View
              key={`reward-${index}`}
              style={styles.barWrap}
              testID={`reward-graph-point-${index}`}
            >
              <View
                style={[
                  styles.bar,
                  {
                    height,
                    backgroundColor: reward >= 0 ? theme.colors.success : theme.colors.alert,
                  },
                ]}
              />
              <PotoText variant="caption">{Math.round(reward)}</PotoText>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
    flexWrap: 'wrap',
  },
  barWrap: {
    alignItems: 'center',
    gap: 2,
    width: 24,
  },
  bar: {
    width: 16,
    borderRadius: 6,
  },
});
