import React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';
import { typography } from '../theme/typography';
import { useTheme } from '../theme/ThemeContext';

export type PotoTextVariant = 'h1' | 'h2' | 'h3' | 'body' | 'caption';

interface PotoTextProps extends TextProps {
  variant?: PotoTextVariant;
  color?: string;
}

export function PotoText({ variant = 'body', color, style, ...props }: PotoTextProps) {
  const { theme } = useTheme();
  const variantStyle = typography[variant];
  const textColor = color ?? theme.colors.text;

  return <Text style={[styles.base, variantStyle, { color: textColor }, style]} {...props} />;
}

const styles = StyleSheet.create({
  base: {},
});
