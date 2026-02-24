import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ThemeProvider } from '@potobot/ui';
import { ProjectGallery, type GalleryProject } from '../../src/components/gamification';

const projects: GalleryProject[] = [
  {
    id: '1-11-4',
    title: 'Parade',
    description: 'Projet sequence',
    galaxyId: 1,
    planetId: 11,
    score: 88,
    stars: 3,
    completedAt: '2026-02-10T10:00:00.000Z',
    screenshotUrl: '/gallery/1-11-4.png',
  },
  {
    id: '2-21-4',
    title: 'Musee',
    description: 'Projet data',
    galaxyId: 2,
    planetId: 21,
    score: 65,
    stars: 2,
    completedAt: '2026-02-12T10:00:00.000Z',
    screenshotUrl: '/gallery/2-21-4.png',
  },
];

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

describe('ProjectGallery component', () => {
  // T-8.50 La galerie affiche tous les projets completes
  it('T-8.50 affiche tous les projets', () => {
    renderWithTheme(
      <ProjectGallery projects={projects} onReplay={jest.fn()} onShare={jest.fn()} />,
    );
    expect(screen.getByTestId('gallery-project-1-11-4')).toBeTruthy();
    expect(screen.getByTestId('gallery-project-2-21-4')).toBeTruthy();
  });

  // T-8.51 Un projet affiche sa capture d'ecran et son score
  it("T-8.51 affiche la capture et le score d'un projet", () => {
    renderWithTheme(
      <ProjectGallery projects={projects} onReplay={jest.fn()} onShare={jest.fn()} />,
    );
    expect(screen.getByTestId('gallery-project-screenshot-1-11-4')).toBeTruthy();
    expect(screen.getByTestId('gallery-project-score-1-11-4').children.join('')).toContain('88');
  });

  // T-8.52 Le filtre par galaxie fonctionne
  it('T-8.52 filtre par galaxie', () => {
    renderWithTheme(
      <ProjectGallery projects={projects} onReplay={jest.fn()} onShare={jest.fn()} />,
    );
    fireEvent.press(screen.getByTestId('gallery-filter-g1'));
    expect(screen.getByTestId('gallery-project-1-11-4')).toBeTruthy();
    expect(screen.queryByTestId('gallery-project-2-21-4')).toBeNull();
  });

  // T-8.53 Le tri par date fonctionne
  it('T-8.53 tri par date fonctionne', () => {
    renderWithTheme(
      <ProjectGallery projects={projects} onReplay={jest.fn()} onShare={jest.fn()} />,
    );
    fireEvent.press(screen.getByTestId('gallery-sort-date'));
    const cards = screen.getAllByTestId(/gallery-project-/);
    expect(cards[0]?.props.testID).toBe('gallery-project-2-21-4');
  });

  // T-8.54 Le bouton "Rejouer" renvoie vers le projet
  it('T-8.54 bouton rejouer appelle callback', () => {
    const onReplay = jest.fn();
    renderWithTheme(<ProjectGallery projects={projects} onReplay={onReplay} onShare={jest.fn()} />);
    fireEvent.press(screen.getByTestId('gallery-replay-1-11-4'));
    expect(onReplay).toHaveBeenCalledWith('1-11-4');
  });

  // T-8.55 Le bouton "Partager" genere un lien/image partageable
  it('T-8.55 bouton partager appelle callback', () => {
    const onShare = jest.fn();
    renderWithTheme(<ProjectGallery projects={projects} onReplay={jest.fn()} onShare={onShare} />);
    fireEvent.press(screen.getByTestId('gallery-share-1-11-4'));
    expect(onShare).toHaveBeenCalledWith('1-11-4');
  });
});
