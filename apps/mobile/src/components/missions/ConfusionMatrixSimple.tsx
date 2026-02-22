import { StyleSheet, View } from 'react-native';
import { PotoText, useTheme } from '@potobot/ui';

interface ConfusionMatrixSimpleProps {
  labels: string[];
  matrix: number[][];
  testID?: string;
}

export function ConfusionMatrixSimple({ labels, matrix, testID }: ConfusionMatrixSimpleProps) {
  const { theme } = useTheme();

  if (labels.length === 0) {
    return (
      <View style={styles.container} testID={testID ?? 'confusion-matrix-simple'}>
        <PotoText variant="h3">Matrice de confusion</PotoText>
        <PotoText variant="caption" color={theme.colors.textMuted}>
          Aucune prediction pour le moment.
        </PotoText>
      </View>
    );
  }

  return (
    <View style={styles.container} testID={testID ?? 'confusion-matrix-simple'}>
      <PotoText variant="h3">Matrice de confusion</PotoText>
      <View style={styles.headerRow}>
        <View style={styles.headerCell} />
        {labels.map((label) => (
          <View key={`header-${label}`} style={styles.headerCell}>
            <PotoText variant="caption">{label}</PotoText>
          </View>
        ))}
      </View>

      {labels.map((label, rowIndex) => (
        <View key={`row-${label}`} style={styles.dataRow}>
          <View style={styles.headerCell}>
            <PotoText variant="caption">{label}</PotoText>
          </View>
          {labels.map((_, colIndex) => {
            const value = matrix[rowIndex]?.[colIndex] ?? 0;
            const diagonal = rowIndex === colIndex;
            return (
              <View
                key={`cell-${rowIndex}-${colIndex}`}
                style={[
                  styles.dataCell,
                  {
                    borderColor: diagonal ? theme.colors.success : theme.colors.alert,
                    backgroundColor: diagonal
                      ? 'rgba(22,163,74,0.15)'
                      : value > 0
                        ? 'rgba(220,38,38,0.15)'
                        : 'rgba(148,163,184,0.08)',
                  },
                ]}
                testID={`confusion-cell-${rowIndex}-${colIndex}`}
              >
                <PotoText variant="caption">
                  {diagonal ? 'OK' : value > 0 ? 'ERR' : '-'} {value}
                </PotoText>
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    gap: 6,
  },
  dataRow: {
    flexDirection: 'row',
    gap: 6,
  },
  headerCell: {
    minWidth: 70,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  dataCell: {
    minWidth: 70,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 4,
    alignItems: 'center',
  },
});
