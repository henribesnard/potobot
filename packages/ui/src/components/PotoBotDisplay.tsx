import React from 'react';
import { View, StyleSheet } from 'react-native';
import { spacing } from '../theme/spacing';

interface PotoBotDisplayProps {
  color: string;
  accessories?: {
    hat?: boolean;
    glasses?: boolean;
    antenna?: boolean;
  };
  size?: number;
  testID?: string;
}

export function PotoBotDisplay({
  color,
  accessories = {},
  size = 120,
  testID,
}: PotoBotDisplayProps) {
  const bodySize = size * 0.6;
  const headSize = size * 0.45;

  return (
    <View style={[styles.container, { width: size, height: size }]} testID={testID}>
      {accessories.antenna ? (
        <View
          style={[styles.antenna, { backgroundColor: color }]}
          testID={testID ? `${testID}-antenna` : undefined}
        />
      ) : null}
      <View
        style={[
          styles.head,
          {
            width: headSize,
            height: headSize,
            borderRadius: headSize * 0.3,
            backgroundColor: color,
          },
        ]}
      >
        {accessories.glasses ? (
          <View style={styles.glasses} testID={testID ? `${testID}-glasses` : undefined}>
            <View style={styles.lens} />
            <View style={styles.lens} />
          </View>
        ) : (
          <View style={styles.eyes}>
            <View style={styles.eye} />
            <View style={styles.eye} />
          </View>
        )}
        {accessories.hat ? (
          <View
            style={[styles.hat, { backgroundColor: color, borderColor: '#FFFFFF' }]}
            testID={testID ? `${testID}-hat` : undefined}
          />
        ) : null}
      </View>
      <View
        style={[
          styles.body,
          {
            width: bodySize,
            height: bodySize * 0.7,
            borderRadius: bodySize * 0.2,
            backgroundColor: color,
          },
        ]}
        testID={testID ? `${testID}-body` : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  antenna: {
    width: 4,
    height: 16,
    borderRadius: 2,
    marginBottom: -2,
  },
  head: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  eyes: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  eye: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
  },
  glasses: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  lens: {
    width: 14,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  hat: {
    position: 'absolute',
    top: -8,
    width: '80%',
    height: 12,
    borderRadius: 6,
    borderWidth: 1,
  },
  body: {
    opacity: 0.85,
  },
});
