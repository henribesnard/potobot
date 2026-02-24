import { StyleSheet, View } from 'react-native';
import { PotoButton, PotoText } from '@potobot/ui';

interface ReportPanelProps {
  report: {
    classId: string;
    generatedAt: string;
    dashboard: {
      totalStudents: number;
      averageProgress: number;
    };
    crcNMapping: Record<string, string>;
  };
  onExportPdf: () => void;
}

export function ReportPanel({ report, onExportPdf }: ReportPanelProps) {
  return (
    <View style={styles.container} testID="teacher-report-panel">
      <PotoText variant="h3">Rapport de seance</PotoText>
      <PotoText variant="caption">Classe: {report.classId}</PotoText>
      <PotoText variant="caption">Eleves: {report.dashboard.totalStudents}</PotoText>
      <PotoText variant="caption">
        Progression moyenne: {report.dashboard.averageProgress}%
      </PotoText>
      <PotoText variant="h3">Alignement CRCN</PotoText>
      {Object.entries(report.crcNMapping).map(([skill, label]) => (
        <PotoText key={skill} variant="caption" testID={`crcn-${skill}`}>
          {skill}: {label}
        </PotoText>
      ))}
      <PotoButton label="Exporter PDF" onPress={onExportPdf} testID="teacher-export-pdf" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 12,
    padding: 10,
    gap: 8,
  },
});
