import React from 'react';
import { View, Image, StyleSheet, ImageSourcePropType } from 'react-native';
import { PotoText } from './PotoText';
import { useTheme } from '../theme/ThemeContext';

interface PotoAvatarProps {
  source?: ImageSourcePropType;
  size?: number;
  placeholder?: string;
  testID?: string;
}

export function PotoAvatar({ source, size = 48, placeholder = '?', testID }: PotoAvatarProps) {
  const { theme } = useTheme();
  const borderRadius = size / 2;

  if (source) {
    return (
      <Image
        source={source}
        style={[styles.image, { width: size, height: size, borderRadius }]}
        accessibilityLabel="Avatar"
        testID={testID}
      />
    );
  }

  return (
    <View
      style={[
        styles.placeholder,
        {
          width: size,
          height: size,
          borderRadius,
          backgroundColor: theme.colors.primary,
        },
      ]}
      testID={testID}
    >
      <PotoText variant="body" color="#FFFFFF" style={{ fontSize: size * 0.4 }}>
        {placeholder}
      </PotoText>
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    resizeMode: 'cover',
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
