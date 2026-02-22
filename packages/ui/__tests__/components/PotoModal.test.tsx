import React from 'react';
import { Text } from 'react-native';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { PotoModal } from '../../src/components/PotoModal';
import { ThemeProvider } from '../../src/theme/ThemeProvider';

jest.mock('react-native-svg', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: (props: Record<string, unknown>) => React.createElement(View, props),
    Svg: (props: Record<string, unknown>) => React.createElement(View, props),
    Path: (props: Record<string, unknown>) => React.createElement(View, props),
  };
});

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

describe('PotoModal', () => {
  // T-2.20 PotoModal s'affiche quand visible=true
  it('T-2.20 s affiche quand visible=true', () => {
    renderWithTheme(
      <PotoModal visible={true} onClose={() => {}} testID="modal">
        <Text>Contenu modal</Text>
      </PotoModal>,
    );
    expect(screen.getByText('Contenu modal')).toBeTruthy();
  });

  // T-2.21 PotoModal se ferme quand on appuie sur le bouton fermer
  it('T-2.21 se ferme quand on appuie sur le bouton fermer', () => {
    const onClose = jest.fn();
    renderWithTheme(
      <PotoModal visible={true} onClose={onClose} testID="modal">
        <Text>Contenu</Text>
      </PotoModal>,
    );
    fireEvent.press(screen.getByTestId('modal-close'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
