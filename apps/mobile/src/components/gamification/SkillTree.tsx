import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { PotoText, useTheme } from '@potobot/ui';
import { skillTree, type SkillNodeState } from '@potobot/shared';

interface SkillTreeProps {
  masteredNodeIds: string[];
  inProgressNodeIds?: string[];
  onSelectNode?: (nodeId: string) => void;
  testID?: string;
}

function getNodeState(
  nodeId: string,
  masteredSet: Set<string>,
  inProgressSet: Set<string>,
): SkillNodeState {
  if (masteredSet.has(nodeId)) {
    return 'mastered';
  }
  if (inProgressSet.has(nodeId)) {
    return 'in_progress';
  }

  const node = skillTree.find((candidate) => candidate.id === nodeId);
  if (!node) {
    return 'locked';
  }

  const prereqsMet = node.prereqs.every((prereq) => masteredSet.has(prereq));
  return prereqsMet ? 'in_progress' : 'locked';
}

export function SkillTree({
  masteredNodeIds,
  inProgressNodeIds = [],
  onSelectNode,
  testID,
}: SkillTreeProps) {
  const { theme } = useTheme();
  const masteredSet = useMemo(() => new Set(masteredNodeIds), [masteredNodeIds]);
  const inProgressSet = useMemo(() => new Set(inProgressNodeIds), [inProgressNodeIds]);
  const trunkSize = 24 + Math.min(masteredSet.size, 10) * 4;

  return (
    <View style={styles.container} testID={testID ?? 'skill-tree'}>
      <View
        style={[styles.trunk, { width: trunkSize, backgroundColor: theme.colors.primary }]}
        testID="skill-tree-trunk"
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.treeContent}>
          {skillTree.map((node) => {
            const state = getNodeState(node.id, masteredSet, inProgressSet);
            const isLocked = state === 'locked';
            const isMastered = state === 'mastered';
            const isInProgress = state === 'in_progress';

            const backgroundColor = isLocked ? '#6B7280' : isMastered ? '#16A34A' : '#0EA5E9';

            return (
              <Pressable
                key={node.id}
                style={[styles.node, { backgroundColor }]}
                onPress={() => onSelectNode?.(node.id)}
                disabled={!onSelectNode}
                testID={`skill-tree-node-${node.id}`}
              >
                <PotoText variant="caption" color="#FFFFFF">
                  {node.label}
                </PotoText>
                {isLocked ? (
                  <PotoText
                    variant="caption"
                    color="#FFFFFF"
                    testID={`skill-tree-node-${node.id}-lock`}
                  >
                    LOCK
                  </PotoText>
                ) : null}
                {isInProgress ? (
                  <PotoText
                    variant="caption"
                    color="#E0F2FE"
                    testID={`skill-tree-node-${node.id}-growth`}
                  >
                    GROW
                  </PotoText>
                ) : null}
                {isMastered ? (
                  <PotoText
                    variant="caption"
                    color="#FEF08A"
                    testID={`skill-tree-node-${node.id}-stars`}
                  >
                    ***
                  </PotoText>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  trunk: {
    height: 10,
    borderRadius: 999,
    alignSelf: 'center',
  },
  treeContent: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    minWidth: 760,
    paddingBottom: 8,
  },
  node: {
    width: 148,
    borderRadius: 14,
    padding: 10,
    gap: 4,
  },
});
