import { StyleSheet, View } from 'react-native';
import type { DatasetSample } from '@potobot/ml-engine';
import { PotoText, useTheme } from '@potobot/ui';

interface DatasetViewerProps {
  samples: DatasetSample[];
  testID?: string;
}

function qualityFromSamples(samples: DatasetSample[]): { ratio: number; label: string } {
  if (samples.length === 0) {
    return { ratio: 0, label: 'Aucune donnee' };
  }

  const cleanCount = samples.filter((sample) => sample.quality === 'clean').length;
  const ratio = cleanCount / samples.length;
  if (ratio >= 0.8) return { ratio, label: 'Qualite excellente' };
  if (ratio >= 0.6) return { ratio, label: 'Qualite correcte' };
  return { ratio, label: 'Qualite faible' };
}

export function DatasetViewer({ samples, testID }: DatasetViewerProps) {
  const { theme } = useTheme();
  const counts = samples.reduce<Record<string, number>>((accumulator, sample) => {
    accumulator[sample.label] = (accumulator[sample.label] ?? 0) + 1;
    return accumulator;
  }, {});
  const quality = qualityFromSamples(samples);

  return (
    <View style={styles.container} testID={testID ?? 'dataset-viewer'}>
      <PotoText variant="h3">Dataset</PotoText>
      <PotoText variant="caption" color={theme.colors.textMuted}>
        {samples.length} images chargees
      </PotoText>
      <PotoText variant="caption" testID="dataset-quality">
        {quality.label} ({Math.round(quality.ratio * 100)}%)
      </PotoText>

      <View style={styles.counts}>
        {Object.entries(counts).map(([label, count]) => (
          <View key={label} style={[styles.countChip, { borderColor: theme.colors.secondary }]}>
            <PotoText variant="caption">{label}</PotoText>
            <PotoText variant="caption" testID={`dataset-count-${label}`}>
              {count}
            </PotoText>
          </View>
        ))}
      </View>

      <View style={styles.grid}>
        {samples.map((sample) => (
          <View
            key={sample.id}
            style={[
              styles.card,
              {
                borderColor:
                  sample.quality === 'clean'
                    ? theme.colors.success
                    : sample.quality === 'noisy'
                      ? theme.colors.warning
                      : theme.colors.alert,
              },
            ]}
            testID={`dataset-sample-${sample.id}`}
          >
            <PotoText variant="caption">{sample.id}</PotoText>
            <PotoText variant="caption">{sample.label}</PotoText>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  counts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  countChip: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    minWidth: 74,
    alignItems: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  card: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    width: 112,
    gap: 2,
  },
});
