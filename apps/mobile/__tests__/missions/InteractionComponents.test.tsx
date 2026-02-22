import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ThemeProvider } from '@potobot/ui';
import {
  ConditionBuilder,
  DragDropZone,
  ExecutionVisualizer,
  GridWorld,
  LoopBuilder,
  SequenceTimeline,
  VariableBox,
} from '../../src/components/missions';
import type { CodeBlockItem, GridDirection, LoopBuilderValue } from '../../src/components/missions';

const sampleBlocks: CodeBlockItem[] = [
  { id: 'a', label: 'A', value: 'a' },
  { id: 'b', label: 'B', value: 'b' },
];

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

describe('Mission interaction components', () => {
  // T-5.18 DragDropZone accepte un drop valide
  it('T-5.18 DragDropZone accepte un drop valide', () => {
    function Wrapper() {
      const [dropped, setDropped] = useState<CodeBlockItem[]>([]);
      return (
        <DragDropZone
          blocks={sampleBlocks}
          droppedBlocks={dropped}
          onDrop={(block) => setDropped((previous) => [...previous, block])}
        />
      );
    }

    renderWithTheme(<Wrapper />);
    fireEvent.press(screen.getByTestId('drag-block-a'));
    expect(screen.getByTestId('dropped-a')).toBeTruthy();
  });

  // T-5.19 DragDropZone rejette un drop dans une zone invalide
  it('T-5.19 DragDropZone rejette un drop invalide', () => {
    function Wrapper() {
      const [dropped, setDropped] = useState<CodeBlockItem[]>([]);
      return (
        <DragDropZone
          blocks={sampleBlocks}
          droppedBlocks={dropped}
          isValidDrop={(block) => block.id !== 'b'}
          onDrop={(block) => setDropped((previous) => [...previous, block])}
        />
      );
    }

    renderWithTheme(<Wrapper />);
    fireEvent.press(screen.getByTestId('drag-block-b'));
    expect(screen.queryByTestId('dropped-b')).toBeNull();
    expect(screen.getByTestId('drag-drop-feedback').children.join('')).toContain('invalide');
  });

  // T-5.20 DragDropZone fournit un feedback haptique au drop
  it('T-5.20 DragDropZone declenche un callback haptique', () => {
    const onHaptic = jest.fn();

    function Wrapper() {
      const [dropped, setDropped] = useState<CodeBlockItem[]>([]);
      return (
        <DragDropZone
          blocks={sampleBlocks}
          droppedBlocks={dropped}
          onDrop={(block) => setDropped((previous) => [...previous, block])}
          onHapticFeedback={onHaptic}
        />
      );
    }

    renderWithTheme(<Wrapper />);
    fireEvent.press(screen.getByTestId('drag-block-a'));
    expect(onHaptic).toHaveBeenCalledTimes(1);
  });

  // T-5.21 GridWorld affiche la grille avec PotoBot et obstacles
  it('T-5.21 GridWorld affiche la grille avec robot et obstacles', () => {
    function Wrapper() {
      const [path, setPath] = useState<GridDirection[]>([]);
      return (
        <GridWorld
          width={3}
          height={3}
          start={{ x: 0, y: 2 }}
          goal={{ x: 2, y: 0 }}
          obstacles={[{ x: 1, y: 2 }]}
          path={path}
          onChangePath={setPath}
        />
      );
    }

    renderWithTheme(<Wrapper />);
    expect(screen.getByTestId('grid-world')).toBeTruthy();
    expect(screen.getByTestId('grid-position').children.join('')).toContain('x:0 y:2');
    expect(screen.getByTestId('grid-obstacle-1-2')).toBeTruthy();
  });

  // T-5.22 GridWorld deplace PotoBot selon les fleches
  it('T-5.22 GridWorld deplace le robot selon les fleches', () => {
    function Wrapper() {
      const [path, setPath] = useState<GridDirection[]>([]);
      return (
        <GridWorld
          width={3}
          height={3}
          start={{ x: 0, y: 2 }}
          goal={{ x: 2, y: 0 }}
          obstacles={[]}
          path={path}
          onChangePath={setPath}
        />
      );
    }

    renderWithTheme(<Wrapper />);
    fireEvent.press(screen.getByTestId('grid-move-up'));
    expect(screen.getByTestId('grid-position').children.join('')).toContain('x:0 y:1');
  });

  // T-5.23 GridWorld detecte les collisions avec les murs
  it('T-5.23 GridWorld detecte les collisions', () => {
    function Wrapper() {
      const [path, setPath] = useState<GridDirection[]>([]);
      return (
        <GridWorld
          width={3}
          height={3}
          start={{ x: 0, y: 2 }}
          goal={{ x: 2, y: 0 }}
          obstacles={[{ x: 1, y: 2 }]}
          path={path}
          onChangePath={setPath}
        />
      );
    }

    renderWithTheme(<Wrapper />);
    fireEvent.press(screen.getByTestId('grid-move-right'));
    expect(screen.getByTestId('grid-collision')).toBeTruthy();
  });

  // T-5.24 SequenceTimeline permet de reordonner les blocs
  it('T-5.24 SequenceTimeline reordonne les blocs', () => {
    function Wrapper() {
      const [sequence, setSequence] = useState<string[]>(['a', 'b', 'c']);
      return <SequenceTimeline sequence={sequence} onChange={setSequence} />;
    }

    renderWithTheme(<Wrapper />);
    fireEvent.press(screen.getByTestId('timeline-move-down-0'));
    expect(screen.getByTestId('timeline-item-0').children.join('')).toContain('b');
  });

  // T-5.25 ConditionBuilder construit une structure SI/ALORS/SINON valide
  it('T-5.25 ConditionBuilder construit une regle simple', () => {
    function Wrapper() {
      const [conditions, setConditions] = useState<Record<string, string>>({});
      return (
        <ConditionBuilder
          conditions={conditions}
          onChange={setConditions}
          inputs={['rain']}
          actions={['umbrella', 'glasses']}
        />
      );
    }

    renderWithTheme(<Wrapper />);
    fireEvent.press(screen.getByTestId('condition-row-rain'));
    expect(screen.getByText('ALORS umbrella')).toBeTruthy();
  });

  // T-5.26 ConditionBuilder supporte les conditions imbriquees
  it('T-5.26 ConditionBuilder supporte les conditions imbriquees', () => {
    function Wrapper() {
      const [conditions, setConditions] = useState<Record<string, string>>({});
      const [nested, setNested] = useState<Record<string, string>>({ fruit: '' });
      return (
        <ConditionBuilder
          conditions={conditions}
          onChange={setConditions}
          inputs={['other']}
          actions={['trash', 'fruit_bin']}
          nestedConditions={nested}
          onChangeNested={setNested}
        />
      );
    }

    renderWithTheme(<Wrapper />);
    fireEvent.press(screen.getByTestId('condition-nested-row-fruit'));
    expect(screen.getByTestId('condition-nested')).toBeTruthy();
  });

  // T-5.27 LoopBuilder construit une boucle "repete N fois"
  it('T-5.27 LoopBuilder construit une boucle repeat', () => {
    function Wrapper() {
      const [value, setValue] = useState<LoopBuilderValue>({
        mode: 'repeat',
        pattern: [],
        repeat: 1,
        condition: '',
        action: '',
        stopCondition: '',
        useLoop: true,
      });
      return (
        <LoopBuilder
          value={value}
          onChange={setValue}
          availableActions={['arms']}
          availableConditions={['music_on']}
        />
      );
    }

    renderWithTheme(<Wrapper />);
    fireEvent.press(screen.getByTestId('loop-repeat-increase'));
    fireEvent.press(screen.getByTestId('loop-add-action-arms'));
    expect(screen.getByTestId('loop-repeat-value').children.join('')).toContain('2');
    expect(screen.getByTestId('loop-pattern-preview').children.join('')).toContain('arms');
  });

  // T-5.28 LoopBuilder construit une boucle "tant que"
  it('T-5.28 LoopBuilder construit une boucle while', () => {
    function Wrapper() {
      const [value, setValue] = useState<LoopBuilderValue>({
        mode: 'repeat',
        pattern: [],
        repeat: 1,
        condition: '',
        action: '',
        stopCondition: '',
        useLoop: true,
      });
      return (
        <LoopBuilder
          value={value}
          onChange={setValue}
          availableActions={['ring_alarm']}
          availableConditions={['thief_present', 'thief_absent']}
        />
      );
    }

    renderWithTheme(<Wrapper />);
    fireEvent.press(screen.getByTestId('loop-mode-while'));
    fireEvent.press(screen.getByTestId('loop-while-condition'));
    fireEvent.press(screen.getByTestId('loop-while-action'));
    expect(screen.getByText(/Condition: thief_present/)).toBeTruthy();
    expect(screen.getByText(/Action: ring_alarm/)).toBeTruthy();
  });

  // T-5.29 VariableBox affiche le nom et la valeur
  it('T-5.29 VariableBox affiche nom et valeur', () => {
    renderWithTheme(<VariableBox name="Score" value={3} onChange={jest.fn()} />);
    expect(screen.getByText('Score')).toBeTruthy();
    expect(screen.getByTestId('variable-value-Score').props.value).toBe('3');
  });

  // T-5.30 VariableBox met a jour la valeur avec animation
  it('T-5.30 VariableBox met a jour la valeur', () => {
    const onChange = jest.fn();
    const { rerender } = renderWithTheme(
      <VariableBox name="Score" value={1} onChange={onChange} />,
    );
    fireEvent.changeText(screen.getByTestId('variable-value-Score'), '5');
    expect(onChange).toHaveBeenCalledWith('5');

    rerender(
      <ThemeProvider>
        <VariableBox name="Score" value={5} onChange={onChange} />
      </ThemeProvider>,
    );
    expect(screen.getByTestId('variable-value-Score').props.value).toBe('5');
  });

  // T-5.31 ExecutionVisualizer surligne le bloc en cours
  it('T-5.31 ExecutionVisualizer surligne le bloc courant', () => {
    renderWithTheme(
      <ExecutionVisualizer blocks={['a', 'b', 'c']} currentIndex={1} onStepChange={jest.fn()} />,
    );
    const style = StyleSheet.flatten(screen.getByTestId('execution-block-1').props.style);
    expect(style.borderColor).toBe('#F59E0B');
  });

  // T-5.32 ExecutionVisualizer avance pas a pas
  it('T-5.32 ExecutionVisualizer avance pas a pas', () => {
    function Wrapper() {
      const [index, setIndex] = useState(0);
      return (
        <ExecutionVisualizer
          blocks={['a', 'b', 'c']}
          currentIndex={index}
          onStepChange={setIndex}
        />
      );
    }

    renderWithTheme(<Wrapper />);
    fireEvent.press(screen.getByTestId('execution-next-step'));
    expect(
      StyleSheet.flatten(screen.getByTestId('execution-block-1').props.style).borderColor,
    ).toBe('#F59E0B');
    fireEvent.press(screen.getByTestId('execution-prev-step'));
    expect(
      StyleSheet.flatten(screen.getByTestId('execution-block-0').props.style).borderColor,
    ).toBe('#F59E0B');
  });
});
