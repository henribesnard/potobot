import React from 'react';
import { Pressable, View, StyleSheet } from 'react-native';
import { PotoText } from './PotoText';
import { PotoIcon } from './PotoIcon';
import { useTheme } from '../theme/ThemeContext';
import { spacing } from '../theme/spacing';

export type PlanetState = 'locked' | 'current' | 'completed';

interface PlanetNodeProps {
  name: string;
  state: PlanetState;
  color?: string;
  onPress?: () => void;
  testID?: string;
}

export function PlanetNode({ name, state, color, onPress, testID }: PlanetNodeProps) {
  const { theme } = useTheme();
  const nodeColor = color ?? theme.colors.primary;
  const isLocked = state === 'locked';

  return (
    <Pressable
      onPress={isLocked ? undefined : onPress}
      disabled={isLocked}
      accessibilityLabel={name}
      testID={testID}
    >
      <View style={styles.container}>
        <View
          style={[
            styles.node,
            {
              backgroundColor: isLocked ? theme.colors.textMuted : nodeColor,
              borderColor: state === 'current' ? theme.colors.warning : 'transparent',
              borderWidth: state === 'current' ? 3 : 0,
            },
          ]}
        >
          {isLocked ? (
            <PotoIcon name="lock" size={20} color="#FFFFFF" />
          ) : state === 'completed' ? (
            <PotoIcon name="check" size={20} color="#FFFFFF" />
          ) : null}
        </View>
        <PotoText variant="caption" style={styles.label}>
          {name}
        </PotoText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  node: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    textAlign: 'center',
    maxWidth: 80,
  },
});
