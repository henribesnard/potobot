import React from 'react';
import { StyleSheet } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ThemeProvider } from '@potobot/ui';
import { CustomizationWorkshop } from '../../src/components/gamification';
import type { InventoryApiItem } from '../../src/services/api';

const baseEquipped = {
  hat: null,
  glasses: null,
  antenna: null,
  color: '#7C3AED',
  expression: null,
  dance: null,
  background: null,
};

const items: InventoryApiItem[] = [
  {
    id: 'hat-cap',
    type: 'hat',
    name: 'Casquette',
    rarity: 'common',
    unlockedBy: 'mission:1-11-1',
    previewUrl: '',
    unlocked: true,
    unlockCondition: 'Completer la mission 1-11-1',
    rarityEffect: 'none',
  },
  {
    id: 'glasses-round',
    type: 'glasses',
    name: 'Lunettes',
    rarity: 'common',
    unlockedBy: 'planet:1-11',
    previewUrl: '',
    unlocked: true,
    unlockCondition: 'Completer la planete 1-11',
    rarityEffect: 'none',
  },
  {
    id: 'color-prismatic',
    type: 'color',
    name: 'Prismatique',
    rarity: 'legendary',
    unlockedBy: 'level:30',
    previewUrl: '',
    unlocked: true,
    unlockCondition: 'Atteindre le niveau 30',
    rarityEffect: 'glow',
  },
  {
    id: 'hat-royal',
    type: 'hat',
    name: 'Couronne Royale',
    rarity: 'epic',
    unlockedBy: 'mission:1-14-2',
    previewUrl: '',
    unlocked: false,
    unlockCondition: 'Completer la mission 1-14-2',
    rarityEffect: 'glow',
  },
];

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

describe('CustomizationWorkshop component', () => {
  // T-8.27 Un item verrouille affiche sa condition de deblocage
  it('T-8.27 affiche la condition pour un item verrouille', () => {
    renderWithTheme(
      <CustomizationWorkshop items={items} equipped={baseEquipped} onEquip={jest.fn()} />,
    );
    expect(screen.getByTestId('workshop-item-condition-hat-royal')).toBeTruthy();
  });

  // T-8.28 Equiper un chapeau met a jour le PotoBot visuellement
  it('T-8.28 equiper un chapeau met a jour le preview', () => {
    renderWithTheme(
      <CustomizationWorkshop items={items} equipped={baseEquipped} onEquip={jest.fn()} />,
    );
    fireEvent.press(screen.getByTestId('workshop-item-hat-cap'));
    expect(screen.getByTestId('workshop-preview-hat').children.join('')).toContain('hat-cap');
  });

  // T-8.29 Equiper des lunettes met a jour le PotoBot visuellement
  it('T-8.29 equiper des lunettes met a jour le preview', () => {
    renderWithTheme(
      <CustomizationWorkshop items={items} equipped={baseEquipped} onEquip={jest.fn()} />,
    );
    fireEvent.press(screen.getByTestId('workshop-tab-glasses'));
    fireEvent.press(screen.getByTestId('workshop-item-glasses-round'));
    expect(screen.getByTestId('workshop-preview-glasses').children.join('')).toContain(
      'glasses-round',
    );
  });

  // T-8.30 Equiper une couleur change la couleur du PotoBot
  it('T-8.30 equiper une couleur change la valeur de couleur', () => {
    renderWithTheme(
      <CustomizationWorkshop items={items} equipped={baseEquipped} onEquip={jest.fn()} />,
    );
    fireEvent.press(screen.getByTestId('workshop-tab-color'));
    fireEvent.press(screen.getByTestId('workshop-item-color-prismatic'));
    expect(screen.getByTestId('workshop-preview-color').children.join('')).toContain(
      'color-prismatic',
    );
  });

  // T-8.31 La sauvegarde persiste l'equipement choisi
  it("T-8.31 la sauvegarde appelle l'API d'equipement", () => {
    const onEquip = jest.fn();
    renderWithTheme(
      <CustomizationWorkshop items={items} equipped={baseEquipped} onEquip={onEquip} />,
    );
    fireEvent.press(screen.getByTestId('workshop-item-hat-cap'));
    fireEvent.press(screen.getByTestId('workshop-save'));
    expect(onEquip).toHaveBeenCalledWith('hat-cap');
  });

  // T-8.33 Les items rares ont un effet visuel de rarete
  it('T-8.33 un item rare a un style different', () => {
    renderWithTheme(
      <CustomizationWorkshop items={items} equipped={baseEquipped} onEquip={jest.fn()} />,
    );
    fireEvent.press(screen.getByTestId('workshop-tab-color'));

    const rareStyle = StyleSheet.flatten(
      screen.getByTestId('workshop-item-color-prismatic').props.style,
    );
    fireEvent.press(screen.getByTestId('workshop-tab-hat'));
    const commonStyle = StyleSheet.flatten(screen.getByTestId('workshop-item-hat-cap').props.style);

    expect(rareStyle.backgroundColor).not.toBe(commonStyle.backgroundColor);
  });
});
