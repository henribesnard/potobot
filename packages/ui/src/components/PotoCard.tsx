import React from 'react';
import { View, ViewProps, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { shadows } from '../theme/shadows';
import { spacing } from '../theme/spacing';

interface PotoCardProps extends ViewProps {
  children: React.ReactNode;
}

export function PotoCard({ children, style, ...props }: PotoCardProps) {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.card,
        shadows.medium,
        { backgroundColor: theme.mode === 'dark' ? '#2A2A4A' : '#FFFFFF' },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: spacing.md,
  },
});
