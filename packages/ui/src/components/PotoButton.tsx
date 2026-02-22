import React, { useRef } from 'react';
import { Pressable, Animated, StyleSheet, ViewStyle } from 'react-native';
import { PotoText } from './PotoText';
import { useTheme } from '../theme/ThemeContext';
import { spacing } from '../theme/spacing';

export type PotoButtonVariant = 'primary' | 'secondary' | 'ghost' | 'icon';

interface PotoButtonProps {
  label: string;
  onPress: () => void;
  variant?: PotoButtonVariant;
  disabled?: boolean;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  style?: ViewStyle;
  testID?: string;
}

export function PotoButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  iconLeft,
  iconRight,
  style,
  testID,
}: PotoButtonProps) {
  const { theme } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const variantStyles = getVariantStyles(variant, theme.colors);

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      testID={testID}
    >
      <Animated.View
        style={[
          styles.base,
          variantStyles.container,
          disabled && styles.disabled,
          { transform: [{ scale: scaleAnim }] },
          style,
        ]}
      >
        {iconLeft}
        <PotoText variant="body" color={variantStyles.textColor} style={styles.label}>
          {label}
        </PotoText>
        {iconRight}
      </Animated.View>
    </Pressable>
  );
}

function getVariantStyles(
  variant: PotoButtonVariant,
  colors: { primary: string; secondary: string },
) {
  switch (variant) {
    case 'primary':
      return {
        container: { backgroundColor: colors.primary } as ViewStyle,
        textColor: '#FFFFFF',
      };
    case 'secondary':
      return {
        container: { backgroundColor: colors.secondary } as ViewStyle,
        textColor: '#FFFFFF',
      };
    case 'ghost':
      return {
        container: {
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: colors.primary,
        } as ViewStyle,
        textColor: colors.primary,
      };
    case 'icon':
      return {
        container: {
          backgroundColor: colors.primary,
          borderRadius: 24,
          paddingHorizontal: spacing.md,
        } as ViewStyle,
        textColor: '#FFFFFF',
      };
  }
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    minWidth: 48,
    borderRadius: 12,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  label: {
    fontWeight: 'bold',
  },
  disabled: {
    opacity: 0.5,
  },
});
