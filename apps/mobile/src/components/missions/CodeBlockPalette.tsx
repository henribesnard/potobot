import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { PotoText, useTheme } from '@potobot/ui';
import type { CodeBlockItem } from './types';

interface CodeBlockPaletteProps {
  blocks: CodeBlockItem[];
  onSelect: (block: CodeBlockItem) => void;
  testID?: string;
}

export function CodeBlockPalette({ blocks, onSelect, testID }: CodeBlockPaletteProps) {
  const { theme } = useTheme();

  return (
    <ScrollView
      horizontal
      contentContainerStyle={styles.container}
      testID={testID ?? 'code-block-palette'}
    >
      {blocks.map((block) => (
        <Pressable
          key={block.id}
          style={[styles.block, { borderColor: theme.colors.primary }]}
          onPress={() => onSelect(block)}
          testID={`palette-block-${block.id}`}
        >
          <PotoText variant="caption">{block.label}</PotoText>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
    paddingVertical: 4,
    paddingRight: 8,
  },
  block: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
});
