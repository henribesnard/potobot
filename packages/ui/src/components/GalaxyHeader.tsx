import React from 'react';
import { View, StyleSheet } from 'react-native';
import { PotoText } from './PotoText';
import { PotoIcon } from './PotoIcon';
import { PotoProgressBar } from './PotoProgressBar';
import type { IconName } from './PotoIcon';
import { spacing } from '../theme/spacing';

interface GalaxyHeaderProps {
  title: string;
  icon?: IconName;
  progress: number;
  testID?: string;
}

export function GalaxyHeader({ title, icon, progress, testID }: GalaxyHeaderProps) {
  return (
    <View style={styles.container} testID={testID}>
      <View style={styles.titleRow}>
        {icon ? <PotoIcon name={icon} size={28} /> : null}
        <PotoText variant="h2" style={styles.title}>
          {title}
        </PotoText>
      </View>
      <PotoProgressBar progress={progress} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
  },
});
