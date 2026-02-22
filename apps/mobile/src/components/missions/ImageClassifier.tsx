import { Pressable, StyleSheet, View } from 'react-native';
import { PotoText, useTheme } from '@potobot/ui';

interface ImageClassifierProps {
  sampleId: string;
  samplePreview: string;
  categories: string[];
  counts: Record<string, number>;
  onClassify: (category: string, direction: 'left' | 'right') => void;
  onMarkTrap?: (sampleId: string) => void;
  testID?: string;
}

export function ImageClassifier({
  sampleId,
  samplePreview,
  categories,
  counts,
  onClassify,
  onMarkTrap,
  testID,
}: ImageClassifierProps) {
  const { theme } = useTheme();

  const leftCategory = categories[0] ?? 'categorie-1';
  const rightCategory = categories[1] ?? leftCategory;

  return (
    <View style={styles.container} testID={testID ?? 'image-classifier'}>
      <PotoText variant="h3">Classification d image</PotoText>
      <View style={[styles.preview, { borderColor: theme.colors.primary }]}>
        <PotoText variant="caption" color={theme.colors.textMuted}>
          {sampleId}
        </PotoText>
        <PotoText variant="body">{samplePreview}</PotoText>
      </View>

      <View style={styles.swipeRow}>
        <Pressable
          style={[styles.swipeButton, { borderColor: theme.colors.secondary }]}
          onPress={() => onClassify(leftCategory, 'left')}
          testID="image-classifier-swipe-left"
        >
          <PotoText variant="caption">Swipe gauche: {leftCategory}</PotoText>
        </Pressable>
        <Pressable
          style={[styles.swipeButton, { borderColor: theme.colors.secondary }]}
          onPress={() => onClassify(rightCategory, 'right')}
          testID="image-classifier-swipe-right"
        >
          <PotoText variant="caption">Swipe droite: {rightCategory}</PotoText>
        </Pressable>
      </View>

      <View style={styles.categoryList}>
        {categories.map((category) => (
          <Pressable
            key={category}
            style={[styles.categoryChip, { borderColor: theme.colors.textMuted }]}
            onPress={() => onClassify(category, 'right')}
            testID={`image-classifier-category-${category}`}
          >
            <PotoText variant="caption">{category}</PotoText>
            <PotoText variant="caption" testID={`image-classifier-count-${category}`}>
              {counts[category] ?? 0}
            </PotoText>
          </Pressable>
        ))}
      </View>

      {onMarkTrap ? (
        <Pressable
          style={[styles.trapButton, { borderColor: theme.colors.warning }]}
          onPress={() => onMarkTrap(sampleId)}
          testID="image-classifier-mark-trap"
        >
          <PotoText variant="caption">Marquer comme piege</PotoText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  preview: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    minHeight: 74,
    justifyContent: 'center',
    gap: 4,
  },
  swipeRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  swipeButton: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  categoryList: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  categoryChip: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    minWidth: 88,
    alignItems: 'center',
    gap: 2,
  },
  trapButton: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    alignSelf: 'flex-start',
  },
});
