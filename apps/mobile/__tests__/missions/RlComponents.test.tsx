import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { QTableVisualization } from '@potobot/ml-engine';
import { ThemeProvider } from '@potobot/ui';
import {
  MazeEditor,
  QTableView,
  RLGrid,
  RewardEditor,
  RewardGraph,
  TrainingControls,
} from '../../src/components/missions';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

describe('RL mission components', () => {
  // T-7.16 RLGrid affiche une grille de la bonne taille
  it('T-7.16 RLGrid affiche la bonne taille', () => {
    renderWithTheme(<RLGrid gridSize={3} botPosition={{ x: 0, y: 0 }} rewards={{}} path={[]} />);

    for (let y = 0; y < 3; y += 1) {
      for (let x = 0; x < 3; x += 1) {
        expect(screen.getByTestId(`rl-grid-cell-${x}-${y}`)).toBeTruthy();
      }
    }
  });

  // T-7.17 RLGrid place PotoBot a la position correcte
  it('T-7.17 RLGrid place PotoBot a la bonne position', () => {
    renderWithTheme(<RLGrid gridSize={3} botPosition={{ x: 1, y: 2 }} rewards={{}} path={[]} />);
    expect(screen.getByTestId('rl-grid-bot-1-2')).toBeTruthy();
  });

  // T-7.18 RLGrid affiche les icones de recompense/penalite
  it('T-7.18 RLGrid affiche recompenses et penalites', () => {
    renderWithTheme(
      <RLGrid
        gridSize={3}
        botPosition={{ x: 0, y: 0 }}
        rewards={{ '1,1': 5, '2,2': -4 }}
        path={[]}
      />,
    );

    expect(screen.getByTestId('rl-grid-reward-1-1')).toBeTruthy();
    expect(screen.getByTestId('rl-grid-penalty-2-2')).toBeTruthy();
  });

  // T-7.19 RLGrid anime le deplacement de PotoBot
  it('T-7.19 RLGrid met a jour la position de PotoBot', () => {
    const { rerender } = renderWithTheme(
      <RLGrid gridSize={3} botPosition={{ x: 0, y: 0 }} rewards={{}} path={[]} />,
    );

    rerender(
      <ThemeProvider>
        <RLGrid gridSize={3} botPosition={{ x: 2, y: 1 }} rewards={{}} path={[]} />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('rl-grid-bot-2-1')).toBeTruthy();
  });

  // T-7.20 RLGrid trace le chemin emprunte
  it('T-7.20 RLGrid trace le chemin', () => {
    renderWithTheme(
      <RLGrid
        gridSize={3}
        botPosition={{ x: 2, y: 2 }}
        rewards={{}}
        path={[
          { x: 0, y: 0 },
          { x: 1, y: 0 },
          { x: 1, y: 1 },
        ]}
      />,
    );

    expect(screen.getByTestId('rl-grid-path-0-0')).toBeTruthy();
    expect(screen.getByTestId('rl-grid-path-1-0')).toBeTruthy();
    expect(screen.getByTestId('rl-grid-path-1-1')).toBeTruthy();
  });

  // T-7.21 RewardEditor permet d'assigner une valeur a une case
  it('T-7.21 RewardEditor assigne une valeur a une case', () => {
    const onApply = jest.fn();

    function Wrapper() {
      const [value, setValue] = useState(0);
      return (
        <RewardEditor
          selectedCell={{ x: 1, y: 1 }}
          value={value}
          onChange={setValue}
          onApply={onApply}
        />
      );
    }

    renderWithTheme(<Wrapper />);
    fireEvent.press(screen.getByTestId('reward-editor-increase'));
    fireEvent.press(screen.getByTestId('reward-editor-apply'));
    expect(onApply).toHaveBeenCalledWith({ x: 1, y: 1 }, 1);
  });

  // T-7.22 RewardEditor affiche la valeur avec la bonne couleur
  it('T-7.22 RewardEditor change la couleur selon la valeur', () => {
    const { rerender } = renderWithTheme(
      <RewardEditor
        selectedCell={{ x: 1, y: 1 }}
        value={-3}
        onChange={jest.fn()}
        onApply={jest.fn()}
      />,
    );
    const negativeStyle = StyleSheet.flatten(screen.getByTestId('reward-editor-value').props.style);

    rerender(
      <ThemeProvider>
        <RewardEditor
          selectedCell={{ x: 1, y: 1 }}
          value={3}
          onChange={jest.fn()}
          onApply={jest.fn()}
        />
      </ThemeProvider>,
    );
    const positiveStyle = StyleSheet.flatten(screen.getByTestId('reward-editor-value').props.style);

    expect(negativeStyle.color).not.toBe(positiveStyle.color);
  });

  // T-7.23 TrainingControls lance 1 essai
  it('T-7.23 TrainingControls lance 1 essai', () => {
    const onRun = jest.fn();
    renderWithTheme(
      <TrainingControls
        speed={1}
        isPaused={false}
        onRunEpisodes={onRun}
        onSpeedChange={jest.fn()}
        onPause={jest.fn()}
        onReset={jest.fn()}
      />,
    );

    fireEvent.press(screen.getByTestId('training-run-1'));
    expect(onRun).toHaveBeenCalledWith(1);
  });

  // T-7.24 TrainingControls lance 10 essais
  it('T-7.24 TrainingControls lance 10 essais', () => {
    const onRun = jest.fn();
    renderWithTheme(
      <TrainingControls
        speed={1}
        isPaused={false}
        onRunEpisodes={onRun}
        onSpeedChange={jest.fn()}
        onPause={jest.fn()}
        onReset={jest.fn()}
      />,
    );

    fireEvent.press(screen.getByTestId('training-run-10'));
    expect(onRun).toHaveBeenCalledWith(10);
  });

  // T-7.25 TrainingControls pause l'entrainement
  it("T-7.25 TrainingControls met l'entrainement en pause", () => {
    const onPause = jest.fn();
    renderWithTheme(
      <TrainingControls
        speed={1}
        isPaused={false}
        onRunEpisodes={jest.fn()}
        onSpeedChange={jest.fn()}
        onPause={onPause}
        onReset={jest.fn()}
      />,
    );

    fireEvent.press(screen.getByTestId('training-pause'));
    expect(onPause).toHaveBeenCalledTimes(1);
  });

  // T-7.26 QTableView affiche les fleches directionnelles
  it('T-7.26 QTableView affiche les fleches directionnelles', () => {
    const qTable: QTableVisualization = {
      cells: [
        {
          position: { x: 0, y: 0 },
          values: { up: 0, down: 0, left: 0, right: 2 },
          bestAction: 'right',
        },
      ],
    };

    renderWithTheme(<QTableView qTable={qTable} />);
    expect(screen.getByTestId('qtable-arrow-0-0').children.join('')).toContain('>');
  });

  // T-7.27 QTableView met a jour les fleches apres un episode
  it('T-7.27 QTableView met a jour les fleches', () => {
    const { rerender } = renderWithTheme(
      <QTableView
        qTable={{
          cells: [
            {
              position: { x: 0, y: 0 },
              values: { up: 2, down: 0, left: 0, right: 0 },
              bestAction: 'up',
            },
          ],
        }}
      />,
    );

    rerender(
      <ThemeProvider>
        <QTableView
          qTable={{
            cells: [
              {
                position: { x: 0, y: 0 },
                values: { up: 0, down: 0, left: 0, right: 3 },
                bestAction: 'right',
              },
            ],
          }}
        />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('qtable-arrow-0-0').children.join('')).toContain('>');
  });

  // T-7.28 RewardGraph trace la courbe de recompenses cumulees
  it('T-7.28 RewardGraph trace la courbe', () => {
    renderWithTheme(<RewardGraph rewards={[1, 3, -2, 4]} />);
    expect(screen.getByTestId('reward-graph-point-0')).toBeTruthy();
    expect(screen.getByTestId('reward-graph-point-3')).toBeTruthy();
  });

  // T-7.29 MazeEditor permet de placer des murs
  it('T-7.29 MazeEditor place des murs', () => {
    renderWithTheme(<MazeEditor gridSize={3} onSave={jest.fn()} />);
    fireEvent.press(screen.getByTestId('maze-mode-wall'));
    fireEvent.press(screen.getByTestId('maze-cell-1-1'));
    expect(screen.getByTestId('maze-tile-1-1').children.join('')).toContain('#');
  });

  // T-7.30 MazeEditor permet de placer des tresors
  it('T-7.30 MazeEditor place des tresors', () => {
    renderWithTheme(<MazeEditor gridSize={3} onSave={jest.fn()} />);
    fireEvent.press(screen.getByTestId('maze-mode-treasure'));
    fireEvent.press(screen.getByTestId('maze-cell-0-2'));
    expect(screen.getByTestId('maze-tile-0-2').children.join('')).toContain('$');
  });

  // T-7.31 MazeEditor sauvegarde le labyrinthe
  it('T-7.31 MazeEditor sauvegarde le labyrinthe', () => {
    const onSave = jest.fn();
    renderWithTheme(<MazeEditor gridSize={3} onSave={onSave} />);
    fireEvent.press(screen.getByTestId('maze-mode-wall'));
    fireEvent.press(screen.getByTestId('maze-cell-1-1'));
    fireEvent.press(screen.getByTestId('maze-save'));
    expect(onSave).toHaveBeenCalledTimes(1);
    const saved = onSave.mock.calls[0]?.[0] as { tiles: Record<string, string> };
    expect(saved.tiles['1,1']).toBe('wall');
  });
});
