import { Platform } from 'react-native';

const baseShadow = (elevation: number, opacity: number) => ({
  ...Platform.select({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: elevation / 2 },
      shadowOpacity: opacity,
      shadowRadius: elevation,
    },
    android: {
      elevation,
    },
    default: {},
  }),
});

export const shadows = {
  light: baseShadow(2, 0.1),
  medium: baseShadow(4, 0.15),
  heavy: baseShadow(8, 0.2),
};
