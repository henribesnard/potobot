import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ThemeProvider } from '@potobot/ui';
import {
  AssignmentPanel,
  PresentationMode,
  ReportPanel,
  StudentDetailView,
  TeacherDashboard,
  TeacherLoginForm,
} from '../../src/components/teacher';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

describe('Teacher portal UI', () => {
  // T-9.28 Le login enseignant fonctionne
  it('T-9.28 le formulaire de login enseignant fonctionne', () => {
    const onSubmit = jest.fn();
    renderWithTheme(<TeacherLoginForm onSubmit={onSubmit} />);
    fireEvent.changeText(screen.getByTestId('teacher-login-email'), 'teacher@ecole.fr');
    fireEvent.changeText(screen.getByTestId('teacher-login-password'), 'secret1234');
    fireEvent.press(screen.getByTestId('teacher-login-submit'));
    expect(onSubmit).toHaveBeenCalledWith('teacher@ecole.fr', 'secret1234');
  });

  // T-9.29 Le dashboard affiche le thermometre de competences
  it('T-9.29 le dashboard affiche le thermometre', () => {
    renderWithTheme(
      <TeacherDashboard
        dashboard={{
          classId: 'class-1',
          totalStudents: 25,
          averageProgress: 45.2,
          averageLevel: 12,
          studentsBlocked: [],
          progressByGalaxy: [
            { galaxyId: 1, averageCompletion: 78.5 },
            { galaxyId: 2, averageCompletion: 32.1 },
            { galaxyId: 3, averageCompletion: 0.0 },
          ],
          competenceDistribution: { low: 3, medium: 10, high: 12 },
        }}
        alerts={[]}
      />,
    );
    expect(screen.getByTestId('teacher-competence-thermometer')).toBeTruthy();
  });

  // T-9.30 Le dashboard affiche les alertes d'eleves bloques
  it('T-9.30 le dashboard affiche les alertes', () => {
    renderWithTheme(
      <TeacherDashboard
        dashboard={{
          classId: 'class-1',
          totalStudents: 25,
          averageProgress: 45.2,
          averageLevel: 12,
          studentsBlocked: ['u-2'],
          progressByGalaxy: [
            { galaxyId: 1, averageCompletion: 78.5 },
            { galaxyId: 2, averageCompletion: 32.1 },
            { galaxyId: 3, averageCompletion: 0.0 },
          ],
          competenceDistribution: { low: 3, medium: 10, high: 12 },
        }}
        alerts={[{ userId: 'u-2', reason: 'blocked' }]}
      />,
    );
    expect(screen.getByTestId('teacher-alert-u-2')).toBeTruthy();
  });

  // T-9.31 La vue eleve montre la progression detaillee
  it('T-9.31 la vue eleve montre la progression detaillee', () => {
    renderWithTheme(
      <StudentDetailView
        student={{
          id: 'u-1',
          displayName: 'Luna',
          level: 8,
          xp: 820,
          missions: [{ missionLabel: 'G1P1M1', stars: 3, timeSpent: 120, hintsUsed: 1 }],
        }}
        onAddNote={jest.fn()}
      />,
    );
    expect(screen.getByTestId('student-mission-G1P1M1')).toBeTruthy();
  });

  // T-9.32 L'enseignant peut ajouter une annotation
  it("T-9.32 l'enseignant peut ajouter une annotation", () => {
    const onAddNote = jest.fn();
    renderWithTheme(
      <StudentDetailView
        student={{
          id: 'u-1',
          displayName: 'Luna',
          level: 8,
          xp: 820,
          missions: [{ missionLabel: 'G1P1M1', stars: 3, timeSpent: 120, hintsUsed: 1 }],
        }}
        onAddNote={onAddNote}
      />,
    );
    fireEvent.changeText(screen.getByTestId('teacher-note-input'), 'Excellent travail');
    fireEvent.press(screen.getByTestId('teacher-note-submit'));
    expect(onAddNote).toHaveBeenCalledWith('Excellent travail');
  });

  // T-9.33 L'assignation differenciee fonctionne (groupes d'eleves)
  it('T-9.33 assignment panel gere les groupes', () => {
    const onAssign = jest.fn();
    renderWithTheme(
      <AssignmentPanel
        students={[
          { id: 'u-1', displayName: 'Luna' },
          { id: 'u-2', displayName: 'Leo' },
        ]}
        onAssign={onAssign}
      />,
    );
    fireEvent.press(screen.getByTestId('assign-target-group'));
    fireEvent.press(screen.getByTestId('assign-student-u-1'));
    fireEvent.press(screen.getByTestId('assign-submit'));
    expect(onAssign).toHaveBeenCalledWith(expect.objectContaining({ targetStudents: ['u-1'] }));
  });

  // T-9.34 Le mode presentation projette la mission en cours
  it('T-9.34 presentation mode affiche la mission et les reponses', () => {
    renderWithTheme(
      <PresentationMode missionTitle="Mission de classe" anonymizedResponses={['A', 'B']} />,
    );
    expect(screen.getByTestId('teacher-presentation-mode')).toBeTruthy();
    expect(screen.getByTestId('presentation-response-0')).toBeTruthy();
  });

  // T-9.35 Le rapport de seance est genere correctement
  it('T-9.35 report panel affiche le rapport', () => {
    renderWithTheme(
      <ReportPanel
        report={{
          classId: 'class-1',
          generatedAt: '2026-02-24',
          dashboard: { totalStudents: 24, averageProgress: 51.2 },
          crcNMapping: { sequence: 'CRCN 1.1 - Developper des documents textuels' },
        }}
        onExportPdf={jest.fn()}
      />,
    );
    expect(screen.getByTestId('teacher-report-panel')).toBeTruthy();
  });

  // T-9.36 L'export PDF est telechargeable et lisible
  it("T-9.36 le bouton d'export PDF fonctionne", () => {
    const onExportPdf = jest.fn();
    renderWithTheme(
      <ReportPanel
        report={{
          classId: 'class-1',
          generatedAt: '2026-02-24',
          dashboard: { totalStudents: 24, averageProgress: 51.2 },
          crcNMapping: { sequence: 'CRCN 1.1 - Developper des documents textuels' },
        }}
        onExportPdf={onExportPdf}
      />,
    );
    fireEvent.press(screen.getByTestId('teacher-export-pdf'));
    expect(onExportPdf).toHaveBeenCalledTimes(1);
  });

  // T-9.37 L'alignement CRCN est correct pour chaque competence
  it('T-9.37 le mapping CRCN est affiche', () => {
    renderWithTheme(
      <ReportPanel
        report={{
          classId: 'class-1',
          generatedAt: '2026-02-24',
          dashboard: { totalStudents: 24, averageProgress: 51.2 },
          crcNMapping: {
            sequence: 'CRCN 1.1 - Developper des documents textuels',
            loop: 'CRCN 3.4 - Programmer',
          },
        }}
        onExportPdf={jest.fn()}
      />,
    );
    expect(screen.getByTestId('crcn-sequence')).toBeTruthy();
    expect(screen.getByTestId('crcn-loop')).toBeTruthy();
  });
});
