import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { PotoText, useTheme } from '@potobot/ui';

interface VariableBoxProps {
  name: string;
  value: string | number;
  onChange: (value: string) => void;
  testID?: string;
}

export function VariableBox({ name, value, onChange, testID }: VariableBoxProps) {
  const { theme } = useTheme();
  const [textValue, setTextValue] = useState(String(value));
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setTextValue(String(value));
    if (process.env.NODE_ENV === 'test') {
      pulse.setValue(0);
      return;
    }

    Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 120, useNativeDriver: false }),
      Animated.timing(pulse, { toValue: 0, duration: 160, useNativeDriver: false }),
    ]).start();
  }, [pulse, value]);

  const backgroundColor = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(91,124,255,0.08)', 'rgba(91,124,255,0.28)'],
  });

  return (
    <Animated.View
      style={[styles.container, { borderColor: theme.colors.primary, backgroundColor }]}
      testID={testID ?? `variable-box-${name}`}
    >
      <PotoText variant="caption">{name}</PotoText>
      <View style={styles.valueRow}>
        <TextInput
          value={textValue}
          onChangeText={(nextValue) => {
            setTextValue(nextValue);
            onChange(nextValue);
          }}
          style={[styles.input, { color: theme.colors.text }]}
          testID={`variable-value-${name}`}
        />
        <Pressable
          onPress={() => {
            const numeric = Number(textValue);
            if (!Number.isFinite(numeric)) return;
            const next = String(numeric + 1);
            setTextValue(next);
            onChange(next);
          }}
          testID={`variable-inc-${name}`}
          style={styles.button}
        >
          <PotoText variant="caption">+1</PotoText>
        </Pressable>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    gap: 8,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    minWidth: 80,
  },
  button: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
});
