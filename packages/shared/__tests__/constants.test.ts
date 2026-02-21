import { APP_NAME, VERSION } from '../src';

describe('@potobot/shared', () => {
  // T-0.1 Le package @potobot/shared exporte correctement les constantes
  it('T-0.1 exporte correctement les constantes', () => {
    expect(APP_NAME).toBeDefined();
    expect(VERSION).toBeDefined();
  });

  // T-0.2 Le package @potobot/shared exporte APP_NAME = "PotoBot"
  it('T-0.2 APP_NAME est "PotoBot"', () => {
    expect(APP_NAME).toBe('PotoBot');
  });

  // T-0.3 Le package @potobot/shared exporte VERSION = "0.0.0"
  it('T-0.3 VERSION est "0.0.0"', () => {
    expect(VERSION).toBe('0.0.0');
  });
});
