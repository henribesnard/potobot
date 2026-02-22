import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { spacing } from '../theme/spacing';

interface PotoProgressBarProps {
  progress: number;
  color?: string;
  height?: number;
  testID?: string;
}

export function PotoProgressBar({ progress, color, height = 8, testID }: PotoProgressBarProps) {
  const { theme } = useTheme();
  const fillColor = color ?? theme.colors.primary;
  const clampedProgress = Math.min(1, Math.max(0, progress));

  return (
    <View
      style={[
        styles.track,
        {
          height,
          backgroundColor: theme.mode === 'dark' ? '#3A3A5A' : '#E2E8F0',
        },
      ]}
      testID={testID}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clampedProgress * 100) }}
    >
      <View
        style={[
          styles.fill,
          {
            height,
            backgroundColor: fillColor,
            width: `${clampedProgress * 100}%`,
          },
        ]}
        testID={testID ? `${testID}-fill` : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    borderRadius: spacing.xs,
    overflow: 'hidden',
    width: '100%',
  },
  fill: {
    borderRadius: spacing.xs,
  },
});
