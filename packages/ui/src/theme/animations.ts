import { Easing } from 'react-native';

export const durations = {
  fast: 150,
  normal: 300,
  slow: 500,
};

export const easings = {
  easeIn: Easing.bezier(0.42, 0, 1, 1),
  easeOut: Easing.bezier(0, 0, 0.58, 1),
  easeInOut: Easing.bezier(0.42, 0, 0.58, 1),
  spring: Easing.bezier(0.175, 0.885, 0.32, 1.275),
};

export const animations = {
  durations,
  easings,
};
