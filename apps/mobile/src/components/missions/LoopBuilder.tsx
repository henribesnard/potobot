import { Pressable, StyleSheet, View } from 'react-native';
import { PotoText, useTheme } from '@potobot/ui';
import type { LoopBuilderValue } from './types';

interface LoopBuilderProps {
  value: LoopBuilderValue;
  availableActions: string[];
  availableConditions: string[];
  onChange: (value: LoopBuilderValue) => void;
  testID?: string;
}

function cycle(current: string, options: string[]): string {
  if (options.length === 0) return '';
  const currentIndex = options.indexOf(current);
  if (currentIndex < 0 || currentIndex === options.length - 1) {
    return options[0] ?? '';
  }

  return options[currentIndex + 1] ?? options[0] ?? '';
}

export function LoopBuilder({
  value,
  availableActions,
  availableConditions,
  onChange,
  testID,
}: LoopBuilderProps) {
  const { theme } = useTheme();

  const update = (patch: Partial<LoopBuilderValue>) => {
    onChange({ ...value, ...patch });
  };

  return (
    <View style={styles.container} testID={testID ?? 'loop-builder'}>
      <View style={styles.modeRow}>
        <Pressable
          onPress={() => update({ mode: 'repeat' })}
          testID="loop-mode-repeat"
          style={[
            styles.modeButton,
            value.mode === 'repeat' && { borderColor: theme.colors.primary },
          ]}
        >
          <PotoText variant="caption">Repete N fois</PotoText>
        </Pressable>
        <Pressable
          onPress={() => update({ mode: 'while' })}
          testID="loop-mode-while"
          style={[
            styles.modeButton,
            value.mode === 'while' && { borderColor: theme.colors.primary },
          ]}
        >
          <PotoText variant="caption">Tant que</PotoText>
        </Pressable>
      </View>

      {value.mode === 'repeat' ? (
        <View style={styles.repeatBlock}>
          <PotoText variant="caption" testID="loop-repeat-value">
            Repete: {value.repeat}
          </PotoText>
          <View style={styles.modeRow}>
            <Pressable
              onPress={() => update({ repeat: Math.max(1, value.repeat - 1) })}
              testID="loop-repeat-decrease"
              style={styles.control}
            >
              <PotoText variant="caption">-</PotoText>
            </Pressable>
            <Pressable
              onPress={() => update({ repeat: Math.min(10, value.repeat + 1) })}
              testID="loop-repeat-increase"
              style={styles.control}
            >
              <PotoText variant="caption">+</PotoText>
            </Pressable>
          </View>

          <View style={styles.modeRow}>
            {availableActions.map((action) => (
              <Pressable
                key={action}
                onPress={() => update({ pattern: [...value.pattern, action], useLoop: true })}
                testID={`loop-add-action-${action}`}
                style={styles.control}
              >
                <PotoText variant="caption">{action}</PotoText>
              </Pressable>
            ))}
          </View>
          <PotoText variant="caption" testID="loop-pattern-preview">
            {value.pattern.join(' -> ') || 'Aucun bloc'}
          </PotoText>
        </View>
      ) : (
        <View style={styles.whileBlock}>
          <Pressable
            onPress={() => update({ condition: cycle(value.condition, availableConditions) })}
            testID="loop-while-condition"
            style={[styles.control, { borderColor: theme.colors.warning }]}
          >
            <PotoText variant="caption">Condition: {value.condition || '...'}</PotoText>
          </Pressable>
          <Pressable
            onPress={() => update({ action: cycle(value.action, availableActions) })}
            testID="loop-while-action"
            style={[styles.control, { borderColor: theme.colors.warning }]}
          >
            <PotoText variant="caption">Action: {value.action || '...'}</PotoText>
          </Pressable>
          <Pressable
            onPress={() =>
              update({ stopCondition: cycle(value.stopCondition, availableConditions) })
            }
            testID="loop-while-stop"
            style={[styles.control, { borderColor: theme.colors.warning }]}
          >
            <PotoText variant="caption">Arret: {value.stopCondition || '...'}</PotoText>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  modeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  modeButton: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  repeatBlock: {
    gap: 8,
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
  },
  whileBlock: {
    gap: 8,
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
  },
  control: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
});
