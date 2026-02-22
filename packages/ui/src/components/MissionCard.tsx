import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { PotoCard } from './PotoCard';
import { PotoText } from './PotoText';
import { PotoIcon } from './PotoIcon';
import { PotoStarRating } from './PotoStarRating';
import { useTheme } from '../theme/ThemeContext';
import { spacing } from '../theme/spacing';

export type MissionState = 'locked' | 'unlocked' | 'completed';

interface MissionCardProps {
  title: string;
  state: MissionState;
  stars?: 0 | 1 | 2 | 3;
  onPress?: () => void;
  testID?: string;
}

export function MissionCard({ title, state, stars = 0, onPress, testID }: MissionCardProps) {
  const { theme } = useTheme();
  const isLocked = state === 'locked';

  return (
    <Pressable
      onPress={isLocked ? undefined : onPress}
      disabled={isLocked}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: isLocked }}
      testID={testID}
    >
      <PotoCard style={[styles.card, isLocked && styles.locked]}>
        {isLocked ? (
          <PotoIcon
            name="lock"
            size={32}
            color={theme.colors.textMuted}
            testID={testID ? `${testID}-lock` : undefined}
          />
        ) : null}
        <PotoText variant="h3" style={styles.title}>
          {title}
        </PotoText>
        {state === 'completed' ? (
          <PotoStarRating rating={stars} testID={testID ? `${testID}-stars` : undefined} />
        ) : null}
      </PotoCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    textAlign: 'center',
  },
  locked: {
    opacity: 0.5,
  },
});
