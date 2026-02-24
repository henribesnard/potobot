import { StyleSheet, View } from 'react-native';
import { PotoProgressBar, PotoText } from '@potobot/ui';
import type { TeacherDashboardResponse } from '../../services/api';

interface TeacherDashboardProps {
  dashboard: TeacherDashboardResponse;
  alerts: Array<{ userId: string; reason: string }>;
}

export function TeacherDashboard({ dashboard, alerts }: TeacherDashboardProps) {
  return (
    <View style={styles.container} testID="teacher-dashboard">
      <PotoText variant="h2">Dashboard de classe</PotoText>
      <PotoText variant="body">Eleves: {dashboard.totalStudents}</PotoText>
      <PotoText variant="body">Progression moyenne: {dashboard.averageProgress}%</PotoText>

      <View testID="teacher-competence-thermometer" style={styles.section}>
        <PotoText variant="h3">Thermometre de competences</PotoText>
        {dashboard.progressByGalaxy.map((entry) => (
          <View key={entry.galaxyId} style={styles.row}>
            <PotoText variant="caption">Galaxie {entry.galaxyId}</PotoText>
            <PotoProgressBar
              progress={entry.averageCompletion / 100}
              color={
                entry.galaxyId === 1 ? '#5B7CFF' : entry.galaxyId === 2 ? '#14B8A6' : '#F59E0B'
              }
              testID={`teacher-thermometer-g${entry.galaxyId}`}
            />
          </View>
        ))}
      </View>

      <View style={styles.section} testID="teacher-alerts">
        <PotoText variant="h3">Alertes</PotoText>
        {alerts.length === 0 ? (
          <PotoText variant="caption">Aucune alerte</PotoText>
        ) : (
          alerts.map((alert) => (
            <PotoText key={alert.userId} variant="caption" testID={`teacher-alert-${alert.userId}`}>
              {alert.userId} - {alert.reason}
            </PotoText>
          ))
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  section: {
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 12,
    padding: 10,
    gap: 8,
  },
  row: {
    gap: 4,
  },
});
