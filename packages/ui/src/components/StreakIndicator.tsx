import React from 'react';
import { View, StyleSheet } from 'react-native';
import { PotoText } from './PotoText';
import { PotoIcon } from './PotoIcon';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

interface StreakIndicatorProps {
  streakDays: number;
  isActive: boolean;
  testID?: string;
}

export function StreakIndicator({ streakDays, isActive, testID }: StreakIndicatorProps) {
  return (
    <View style={styles.container} testID={testID}>
      <PotoIcon name="flame" size={24} color={isActive ? colors.alert : colors.text.muted} />
      <PotoText
        variant="body"
        color={isActive ? colors.alert : colors.text.muted}
        style={styles.text}
      >
        {streakDays}j
      </PotoText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  text: {
    fontWeight: 'bold',
  },
});
