import { Pressable, StyleSheet, View } from 'react-native';
import { PotoText, useTheme } from '@potobot/ui';

interface ConditionBuilderProps {
  conditions: Record<string, string>;
  onChange: (conditions: Record<string, string>) => void;
  inputs: string[];
  actions: string[];
  nestedConditions?: Record<string, string>;
  onChangeNested?: (conditions: Record<string, string>) => void;
  testID?: string;
}

function cycleAction(current: string | undefined, actions: string[]): string {
  if (actions.length === 0) {
    return '';
  }

  const index = actions.indexOf(current ?? '');
  if (index < 0 || index === actions.length - 1) {
    return actions[0] ?? '';
  }

  return actions[index + 1] ?? actions[0] ?? '';
}

export function ConditionBuilder({
  conditions,
  onChange,
  inputs,
  actions,
  nestedConditions,
  onChangeNested,
  testID,
}: ConditionBuilderProps) {
  const { theme } = useTheme();

  const handlePress = (input: string) => {
    onChange({
      ...conditions,
      [input]: cycleAction(conditions[input], actions),
    });
  };

  const handleNestedPress = (input: string) => {
    if (!nestedConditions || !onChangeNested) {
      return;
    }

    onChangeNested({
      ...nestedConditions,
      [input]: cycleAction(nestedConditions[input], actions),
    });
  };

  return (
    <View style={styles.container} testID={testID ?? 'condition-builder'}>
      {inputs.map((input) => (
        <Pressable
          key={`if-${input}`}
          onPress={() => handlePress(input)}
          style={[styles.row, { borderColor: theme.colors.secondary }]}
          testID={`condition-row-${input}`}
        >
          <PotoText variant="caption">SI {input}</PotoText>
          <PotoText variant="caption">ALORS {conditions[input] ?? '...'}</PotoText>
        </Pressable>
      ))}

      {nestedConditions && onChangeNested ? (
        <View style={styles.nestedBlock} testID="condition-nested">
          <PotoText variant="caption" color={theme.colors.textMuted}>
            SINON SI ...
          </PotoText>
          {Object.keys(nestedConditions).map((input) => (
            <Pressable
              key={`nested-${input}`}
              onPress={() => handleNestedPress(input)}
              style={[styles.row, { borderColor: theme.colors.warning }]}
              testID={`condition-nested-row-${input}`}
            >
              <PotoText variant="caption">SI {input}</PotoText>
              <PotoText variant="caption">ALORS {nestedConditions[input] ?? '...'}</PotoText>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  row: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nestedBlock: {
    gap: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
    padding: 8,
  },
});
