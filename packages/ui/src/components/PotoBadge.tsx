import React from 'react';
import { View, StyleSheet } from 'react-native';
import { PotoText } from './PotoText';
import { colors } from '../theme/colors';

interface PotoBadgeProps {
  count: number;
  color?: string;
  testID?: string;
}

export function PotoBadge({ count, color, testID }: PotoBadgeProps) {
  const bgColor = color ?? colors.alert;

  return (
    <View style={[styles.badge, { backgroundColor: bgColor }]} testID={testID}>
      <PotoText variant="caption" color="#FFFFFF" style={styles.text}>
        {count > 99 ? '99+' : String(count)}
      </PotoText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  text: {
    fontSize: 12,
    fontWeight: 'bold',
    lineHeight: 14,
  },
});
