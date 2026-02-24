import React from 'react';
import { StyleSheet } from 'react-native';
import { render, screen } from '@testing-library/react-native';
import { ThemeProvider } from '@potobot/ui';
import { SkillTree } from '../../src/components/gamification';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

describe('SkillTree component', () => {
  // T-8.19 L'arbre affiche 10 noeuds
  it("T-8.19 l'arbre affiche 10 noeuds", () => {
    renderWithTheme(<SkillTree masteredNodeIds={[]} />);
    expect(screen.getByTestId('skill-tree-node-sequence')).toBeTruthy();
    expect(screen.getByTestId('skill-tree-node-condition')).toBeTruthy();
    expect(screen.getByTestId('skill-tree-node-loop')).toBeTruthy();
    expect(screen.getByTestId('skill-tree-node-variable')).toBeTruthy();
    expect(screen.getByTestId('skill-tree-node-data')).toBeTruthy();
    expect(screen.getByTestId('skill-tree-node-recognition')).toBeTruthy();
    expect(screen.getByTestId('skill-tree-node-training')).toBeTruthy();
    expect(screen.getByTestId('skill-tree-node-reward')).toBeTruthy();
    expect(screen.getByTestId('skill-tree-node-strategy')).toBeTruthy();
    expect(screen.getByTestId('skill-tree-node-ethics')).toBeTruthy();
  });

  // T-8.20 Les noeuds verrouilles sont gris avec cadenas
  it('T-8.20 les noeuds verrouilles affichent un cadenas', () => {
    renderWithTheme(<SkillTree masteredNodeIds={[]} />);
    expect(screen.getByTestId('skill-tree-node-condition-lock')).toBeTruthy();
  });

  // T-8.21 Les noeuds en cours ont l'animation de croissance
  it('T-8.21 les noeuds en cours affichent GROW', () => {
    renderWithTheme(<SkillTree masteredNodeIds={[]} />);
    expect(screen.getByTestId('skill-tree-node-sequence-growth')).toBeTruthy();
  });

  // T-8.22 Les noeuds maitrises ont les etoiles
  it('T-8.22 les noeuds maitrises affichent des etoiles', () => {
    renderWithTheme(<SkillTree masteredNodeIds={['sequence']} />);
    expect(screen.getByTestId('skill-tree-node-sequence-stars')).toBeTruthy();
  });

  // T-8.23 Completer une planete debloque le noeud correspondant
  it('T-8.23 sequence maitrisee debloque condition', () => {
    renderWithTheme(<SkillTree masteredNodeIds={['sequence']} />);
    expect(screen.getByTestId('skill-tree-node-condition-growth')).toBeTruthy();
  });

  // T-8.24 Les prerequis sont respectes (pas de noeud debloque sans prereqs)
  it('T-8.24 ethics reste verrouille sans prerequis', () => {
    renderWithTheme(<SkillTree masteredNodeIds={['sequence']} />);
    expect(screen.getByTestId('skill-tree-node-ethics-lock')).toBeTruthy();
  });

  // T-8.25 Le tronc grossit avec le nombre de noeuds maitrises
  it('T-8.25 le tronc grossit avec la maitrise', () => {
    const { rerender } = renderWithTheme(<SkillTree masteredNodeIds={[]} />);
    const smallTrunk = StyleSheet.flatten(screen.getByTestId('skill-tree-trunk').props.style);

    rerender(
      <ThemeProvider>
        <SkillTree masteredNodeIds={['sequence', 'condition', 'loop', 'variable']} />
      </ThemeProvider>,
    );

    const biggerTrunk = StyleSheet.flatten(screen.getByTestId('skill-tree-trunk').props.style);
    expect((biggerTrunk.width as number) > (smallTrunk.width as number)).toBe(true);
  });
});
