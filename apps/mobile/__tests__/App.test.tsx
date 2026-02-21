import React from 'react';
import { render, screen } from '@testing-library/react-native';
import App from '../App';

describe('App', () => {
  // T-0.7 L'app mobile se monte sans erreur
  it('T-0.7 se monte sans erreur', () => {
    const { toJSON } = render(<App />);
    expect(toJSON()).toBeTruthy();
  });

  // T-0.8 L'ecran par defaut affiche "PotoBot" quelque part
  it('T-0.8 affiche "PotoBot"', () => {
    render(<App />);
    expect(screen.getByText('PotoBot')).toBeTruthy();
  });

  // T-0.9 L'ecran affiche le sous-titre
  it('T-0.9 affiche le sous-titre', () => {
    render(<App />);
    expect(screen.getByText('Eduque ton compagnon')).toBeTruthy();
  });
});
