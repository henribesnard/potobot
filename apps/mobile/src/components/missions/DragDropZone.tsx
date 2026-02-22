import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { PotoText, useTheme } from '@potobot/ui';
import type { CodeBlockItem } from './types';

interface DragDropZoneProps {
  blocks: CodeBlockItem[];
  droppedBlocks: CodeBlockItem[];
  isValidDrop?: (block: CodeBlockItem) => boolean;
  onDrop: (block: CodeBlockItem) => void;
  onHapticFeedback?: () => void;
  testID?: string;
}

export function DragDropZone({
  blocks,
  droppedBlocks,
  isValidDrop,
  onDrop,
  onHapticFeedback,
  testID,
}: DragDropZoneProps) {
  const { theme } = useTheme();
  const [feedback, setFeedback] = useState('');

  const handleDrop = (block: CodeBlockItem) => {
    const valid = isValidDrop ? isValidDrop(block) : true;
    if (!valid) {
      setFeedback('Drop invalide');
      return;
    }

    onDrop(block);
    onHapticFeedback?.();
    setFeedback('Drop valide');
  };

  return (
    <View style={styles.container} testID={testID ?? 'drag-drop-zone'}>
      <PotoText variant="h3">Palette</PotoText>
      <View style={styles.palette}>
        {blocks.map((block) => (
          <Pressable
            key={block.id}
            style={[styles.block, { borderColor: theme.colors.primary }]}
            onPress={() => handleDrop(block)}
            testID={`drag-block-${block.id}`}
          >
            <PotoText variant="caption">{block.label}</PotoText>
          </Pressable>
        ))}
      </View>

      <PotoText variant="h3">Zone de depot</PotoText>
      <View style={[styles.zone, { borderColor: theme.colors.secondary }]}>
        {droppedBlocks.map((block) => (
          <View
            key={`drop-${block.id}-${block.value}`}
            style={styles.dropItem}
            testID={`dropped-${block.id}`}
          >
            <PotoText variant="caption">{block.label}</PotoText>
          </View>
        ))}
      </View>
      <PotoText variant="caption" color={theme.colors.textMuted} testID="drag-drop-feedback">
        {feedback}
      </PotoText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  palette: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  block: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  zone: {
    minHeight: 72,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 8,
    gap: 6,
  },
  dropItem: {
    borderRadius: 8,
    backgroundColor: 'rgba(91,124,255,0.15)',
    padding: 6,
  },
});
