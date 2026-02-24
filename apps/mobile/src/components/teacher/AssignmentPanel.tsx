import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { PotoButton, PotoText } from '@potobot/ui';

interface AssignmentPanelProps {
  students: Array<{ id: string; displayName: string }>;
  onAssign: (payload: {
    type: 'mission' | 'challenge';
    galaxyId: number;
    planetId: number;
    missionId: number;
    targetStudents: string[];
  }) => void;
}

export function AssignmentPanel({ students, onAssign }: AssignmentPanelProps) {
  const [targetMode, setTargetMode] = useState<'all' | 'group'>('all');
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);

  const toggleStudent = (studentId: string) => {
    setSelectedStudents((previous) =>
      previous.includes(studentId)
        ? previous.filter((id) => id !== studentId)
        : [...previous, studentId],
    );
  };

  return (
    <View style={styles.container} testID="teacher-assignment-panel">
      <PotoText variant="h3">Panneau d assignation</PotoText>
      <View style={styles.row}>
        <Pressable
          onPress={() => setTargetMode('all')}
          testID="assign-target-all"
          style={styles.chip}
        >
          <PotoText variant="caption">Toute la classe</PotoText>
        </Pressable>
        <Pressable
          onPress={() => setTargetMode('group')}
          testID="assign-target-group"
          style={styles.chip}
        >
          <PotoText variant="caption">Groupe</PotoText>
        </Pressable>
      </View>

      {targetMode === 'group' ? (
        <View style={styles.group}>
          {students.map((student) => (
            <Pressable
              key={student.id}
              onPress={() => toggleStudent(student.id)}
              style={styles.studentChip}
              testID={`assign-student-${student.id}`}
            >
              <PotoText variant="caption">
                {selectedStudents.includes(student.id) ? '[x]' : '[ ]'} {student.displayName}
              </PotoText>
            </Pressable>
          ))}
        </View>
      ) : null}

      <PotoButton
        label="Assigner mission"
        onPress={() =>
          onAssign({
            type: 'mission',
            galaxyId: 1,
            planetId: 11,
            missionId: 2,
            targetStudents: targetMode === 'all' ? ['all'] : selectedStudents,
          })
        }
        testID="assign-submit"
      />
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
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderColor: '#475569',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  group: {
    gap: 6,
  },
  studentChip: {
    borderWidth: 1,
    borderColor: '#64748B',
    borderRadius: 10,
    padding: 6,
  },
});
