import React from 'react';
import { Modal, View, Pressable, StyleSheet } from 'react-native';
import { PotoText } from './PotoText';
import { PotoIcon } from './PotoIcon';
import { useTheme } from '../theme/ThemeContext';
import { spacing } from '../theme/spacing';

interface PotoModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  testID?: string;
}

export function PotoModal({ visible, onClose, title, children, testID }: PotoModalProps) {
  const { theme } = useTheme();

  return (
    <Modal visible={visible} animationType="slide" transparent={false} testID={testID}>
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.header}>
          {title ? <PotoText variant="h2">{title}</PotoText> : <View />}
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Fermer"
            testID={testID ? `${testID}-close` : 'modal-close'}
            style={styles.closeButton}
          >
            <PotoIcon name="close" size={28} />
          </Pressable>
        </View>
        <View style={styles.content}>{children}</View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: spacing.xxl,
    paddingHorizontal: spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: spacing.md,
  },
  closeButton: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },
});
