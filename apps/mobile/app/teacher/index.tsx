import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { PotoButton, PotoText, useTheme } from '@potobot/ui';
import {
  AssignmentPanel,
  PresentationMode,
  ReportPanel,
  StudentDetailView,
  TeacherDashboard,
} from '../../src/components/teacher';
import {
  teacherAssign,
  teacherClassReport,
  teacherCreateClass,
  teacherExportClassPdf,
  teacherGetAlerts,
  teacherGetClasses,
  teacherGetDashboard,
  teacherGetStudents,
  type TeacherClassSummary,
  type TeacherDashboardResponse,
} from '../../src/services/api';

const EMPTY_DASHBOARD: TeacherDashboardResponse = {
  classId: '',
  totalStudents: 0,
  averageProgress: 0,
  averageLevel: 0,
  studentsBlocked: [],
  progressByGalaxy: [
    { galaxyId: 1, averageCompletion: 0 },
    { galaxyId: 2, averageCompletion: 0 },
    { galaxyId: 3, averageCompletion: 0 },
  ],
  competenceDistribution: {},
};

export default function TeacherHomeScreen() {
  const { theme } = useTheme();
  const router = useRouter();

  const [classes, setClasses] = useState<TeacherClassSummary[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [dashboard, setDashboard] = useState<TeacherDashboardResponse>(EMPTY_DASHBOARD);
  const [alerts, setAlerts] = useState<Array<{ userId: string; reason: string }>>([]);
  const [students, setStudents] = useState<
    Array<{ id: string; displayName: string; level: number; xp: number; completedMissions: number }>
  >([]);
  const [message, setMessage] = useState('');
  const [report, setReport] = useState<{
    classId: string;
    generatedAt: string;
    dashboard: { totalStudents: number; averageProgress: number };
    crcNMapping: Record<string, string>;
  } | null>(null);

  useEffect(() => {
    let mounted = true;
    const bootstrap = async () => {
      try {
        const loadedClasses = await teacherGetClasses();
        if (!mounted) return;
        if (loadedClasses.length === 0) {
          const created = await teacherCreateClass({ name: 'CE1 - Demo', gradeLevel: 'CE1' });
          setClasses([{ ...created, studentCount: 0, assignmentCount: 0 }]);
          setSelectedClassId(created.id);
        } else {
          setClasses(loadedClasses);
          setSelectedClassId(loadedClasses[0]?.id ?? null);
        }
      } catch (error) {
        setMessage(error instanceof Error ? error.message : 'Chargement enseignant impossible');
      }
    };
    void bootstrap();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedClassId) return;
    let mounted = true;
    const loadClassData = async () => {
      try {
        const [nextDashboard, nextAlerts, nextStudents, nextReport] = await Promise.all([
          teacherGetDashboard(selectedClassId),
          teacherGetAlerts(selectedClassId),
          teacherGetStudents(selectedClassId),
          teacherClassReport(selectedClassId),
        ]);
        if (!mounted) return;
        setDashboard(nextDashboard);
        setAlerts(nextAlerts);
        setStudents(nextStudents);
        setReport(
          nextReport as {
            classId: string;
            generatedAt: string;
            dashboard: { totalStudents: number; averageProgress: number };
            crcNMapping: Record<string, string>;
          },
        );
      } catch (error) {
        if (!mounted) return;
        setMessage(error instanceof Error ? error.message : 'Chargement de classe impossible');
      }
    };
    void loadClassData();
    return () => {
      mounted = false;
    };
  }, [selectedClassId]);

  const selectedStudent = useMemo(() => students[0], [students]);

  if (!selectedClassId) {
    return (
      <ScrollView
        contentContainerStyle={[styles.container, { backgroundColor: theme.colors.background }]}
      >
        <PotoText variant="h1">Portail enseignant</PotoText>
        <PotoButton label="Connexion" onPress={() => router.push('/teacher/login')} />
        {message ? <PotoText variant="caption">{message}</PotoText> : null}
      </ScrollView>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <PotoText variant="h1">Portail enseignant</PotoText>
      <View style={styles.row}>
        {classes.map((classroom) => (
          <PotoButton
            key={classroom.id}
            label={classroom.name}
            variant={selectedClassId === classroom.id ? 'primary' : 'secondary'}
            onPress={() => setSelectedClassId(classroom.id)}
            testID={`teacher-class-${classroom.id}`}
          />
        ))}
      </View>

      <TeacherDashboard dashboard={dashboard} alerts={alerts} />

      <AssignmentPanel
        students={students.map((student) => ({ id: student.id, displayName: student.displayName }))}
        onAssign={(payload) => {
          void teacherAssign(selectedClassId, payload).then((response) => {
            setMessage(`Assignation envoyee a ${response.notifiedStudents.length} eleves`);
          });
        }}
      />

      {selectedStudent ? (
        <StudentDetailView
          student={{
            id: selectedStudent.id,
            displayName: selectedStudent.displayName,
            level: selectedStudent.level,
            xp: selectedStudent.xp,
            missions: [
              { missionLabel: 'G1P1M1', stars: 3, timeSpent: 120, hintsUsed: 0 },
              { missionLabel: 'G1P1M2', stars: 2, timeSpent: 220, hintsUsed: 1 },
            ],
          }}
          onAddNote={(text) => setMessage(`Note ajoutee: ${text}`)}
        />
      ) : null}

      <PresentationMode
        missionTitle="Mission synchronisee en cours"
        anonymizedResponses={['Reponse A', 'Reponse B', 'Reponse C']}
      />

      {report ? (
        <ReportPanel
          report={report}
          onExportPdf={() => {
            void teacherExportClassPdf(selectedClassId).then((blob) => {
              setMessage(`PDF exporte (${blob.size} octets)`);
            });
          }}
        />
      ) : null}

      {message ? (
        <PotoText variant="caption" color={theme.colors.textMuted} testID="teacher-message">
          {message}
        </PotoText>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});
