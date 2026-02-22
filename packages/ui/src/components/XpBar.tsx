import React from 'react';
import { View, StyleSheet } from 'react-native';
import { PotoText } from './PotoText';
import { PotoProgressBar } from './PotoProgressBar';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

interface XpBarProps {
  level: number;
  currentXp: number;
  xpForNextLevel: number;
  testID?: string;
}

export function XpBar({ level, currentXp, xpForNextLevel, testID }: XpBarProps) {
  const progress = xpForNextLevel > 0 ? currentXp / xpForNextLevel : 0;

  return (
    <View style={styles.container} testID={testID}>
      <View style={styles.labelRow}>
        <PotoText variant="body" testID={testID ? `${testID}-level` : undefined}>
          Niveau {level}
        </PotoText>
        <PotoText variant="caption" color={colors.text.muted}>
          {currentXp}/{xpForNextLevel} XP
        </PotoText>
      </View>
      <PotoProgressBar
        progress={progress}
        color={colors.warning}
        testID={testID ? `${testID}-bar` : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
