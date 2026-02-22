import React from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import { PotoText } from './PotoText';
import { useTheme } from '../theme/ThemeContext';
import { spacing } from '../theme/spacing';
import { fontFamilies } from '../theme/typography';

interface PotoInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  error?: string;
  testID?: string;
}

export function PotoInput({ value, onChangeText, placeholder, error, testID }: PotoInputProps) {
  const { theme } = useTheme();

  return (
    <View>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textMuted}
        accessibilityLabel={placeholder ?? 'Saisie'}
        testID={testID}
        style={[
          styles.input,
          {
            color: theme.colors.text,
            backgroundColor: theme.mode === 'dark' ? '#2A2A4A' : '#F1F5F9',
            borderColor: error ? theme.colors.alert : theme.colors.primary,
            fontFamily: fontFamilies.body,
          },
        ]}
      />
      {error ? (
        <PotoText variant="caption" color={theme.colors.alert} style={styles.error}>
          {error}
        </PotoText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 48,
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 16,
  },
  error: {
    marginTop: spacing.xs,
    marginLeft: spacing.sm,
  },
});
