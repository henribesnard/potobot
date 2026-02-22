import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { PotoText } from '../../src/components/PotoText';
import { ThemeProvider } from '../../src/theme/ThemeProvider';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

describe('PotoText', () => {
  // T-2.1 PotoText affiche le texte fourni
  it('T-2.1 affiche le texte fourni', () => {
    renderWithTheme(<PotoText>Bonjour PotoBot</PotoText>);
    expect(screen.getByText('Bonjour PotoBot')).toBeTruthy();
  });

  // T-2.2 PotoText applique la variante h1 (fontSize 32)
  it('T-2.2 applique la variante h1 (fontSize 32)', () => {
    renderWithTheme(
      <PotoText variant="h1" testID="text">
        Titre
      </PotoText>,
    );
    const text = screen.getByTestId('text');
    const flatStyle = Array.isArray(text.props.style)
      ? Object.assign({}, ...text.props.style)
      : text.props.style;
    expect(flatStyle.fontSize).toBe(32);
  });

  // T-2.3 PotoText applique la variante body (fontSize 16)
  it('T-2.3 applique la variante body (fontSize 16)', () => {
    renderWithTheme(
      <PotoText variant="body" testID="text">
        Corps
      </PotoText>,
    );
    const text = screen.getByTestId('text');
    const flatStyle = Array.isArray(text.props.style)
      ? Object.assign({}, ...text.props.style)
      : text.props.style;
    expect(flatStyle.fontSize).toBe(16);
  });

  // T-2.4 PotoText utilise la police Baloo2 pour les titres
  it('T-2.4 utilise la police Baloo2 pour les titres', () => {
    renderWithTheme(
      <PotoText variant="h1" testID="text">
        Titre
      </PotoText>,
    );
    const text = screen.getByTestId('text');
    const flatStyle = Array.isArray(text.props.style)
      ? Object.assign({}, ...text.props.style)
      : text.props.style;
    expect(flatStyle.fontFamily).toBe('Baloo2-Bold');
  });

  // T-2.5 PotoText utilise la police Nunito pour le corps
  it('T-2.5 utilise la police Nunito pour le corps', () => {
    renderWithTheme(
      <PotoText variant="body" testID="text">
        Corps
      </PotoText>,
    );
    const text = screen.getByTestId('text');
    const flatStyle = Array.isArray(text.props.style)
      ? Object.assign({}, ...text.props.style)
      : text.props.style;
    expect(flatStyle.fontFamily).toBe('Nunito-Regular');
  });
});
