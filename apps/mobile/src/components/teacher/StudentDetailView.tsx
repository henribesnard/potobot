import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { PotoButton, PotoText } from '@potobot/ui';

export interface TeacherStudentMissionDetail {
  missionLabel: string;
  stars: number;
  timeSpent: number;
  hintsUsed: number;
}

interface StudentDetailViewProps {
  student: {
    id: string;
    displayName: string;
    level: number;
    xp: number;
    missions: TeacherStudentMissionDetail[];
  };
  onAddNote: (text: string) => void;
}

export function StudentDetailView({ student, onAddNote }: StudentDetailViewProps) {
  const [note, setNote] = useState('');

  return (
    <View style={styles.container} testID="teacher-student-detail">
      <PotoText variant="h2">{student.displayName}</PotoText>
      <PotoText variant="body">
        Niveau {student.level} - {student.xp} XP
      </PotoText>

      <View style={styles.section}>
        <PotoText variant="h3">Progression detaillee</PotoText>
        {student.missions.map((mission) => (
          <PotoText
            key={mission.missionLabel}
            variant="caption"
            testID={`student-mission-${mission.missionLabel}`}
          >
            {mission.missionLabel} | Etoiles {mission.stars} | Temps {mission.timeSpent}s | Aides{' '}
            {mission.hintsUsed}
          </PotoText>
        ))}
      </View>

      <View style={styles.section}>
        <PotoText variant="h3">Annotation enseignant</PotoText>
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="Ajouter une note"
          style={styles.input}
          testID="teacher-note-input"
        />
        <PotoButton
          label="Ajouter la note"
          onPress={() => {
            onAddNote(note);
            setNote('');
          }}
          testID="teacher-note-submit"
        />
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
    gap: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#475569',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: '#E2E8F0',
  },
});
