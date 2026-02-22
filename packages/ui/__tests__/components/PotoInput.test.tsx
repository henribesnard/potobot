import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { PotoInput } from '../../src/components/PotoInput';
import { ThemeProvider } from '../../src/theme/ThemeProvider';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

describe('PotoInput', () => {
  // T-2.22 PotoInput affiche la valeur
  it('T-2.22 affiche la valeur', () => {
    renderWithTheme(<PotoInput value="Luna" onChangeText={() => {}} testID="input" />);
    const input = screen.getByTestId('input');
    expect(input.props.value).toBe('Luna');
  });

  // T-2.23 PotoInput appelle onChangeText quand le texte change
  it('T-2.23 appelle onChangeText quand le texte change', () => {
    const onChangeText = jest.fn();
    renderWithTheme(<PotoInput value="" onChangeText={onChangeText} testID="input" />);
    fireEvent.changeText(screen.getByTestId('input'), 'Luna');
    expect(onChangeText).toHaveBeenCalledWith('Luna');
  });
});
