import React from 'react';
import { View, StyleSheet } from 'react-native';
import { PotoIcon } from './PotoIcon';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

interface PotoStarRatingProps {
  rating: 0 | 1 | 2 | 3;
  maxStars?: number;
  size?: number;
  testID?: string;
}

export function PotoStarRating({ rating, maxStars = 3, size = 24, testID }: PotoStarRatingProps) {
  return (
    <View style={styles.container} testID={testID}>
      {Array.from({ length: maxStars }, (_, i) => (
        <PotoIcon
          key={i}
          name={i < rating ? 'star' : 'star-outline'}
          size={size}
          color={i < rating ? colors.warning : '#94A3B8'}
          testID={testID ? `${testID}-star-${i}` : undefined}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
});
