import { Pressable, StyleSheet, View } from 'react-native';
import { PotoText } from '@potobot/ui';

interface AchievementToastProps {
  visible: boolean;
  title: string;
  onDismiss: () => void;
}

export function AchievementToast({ visible, title, onDismiss }: AchievementToastProps) {
  if (!visible) {
    return null;
  }

  return (
    <Pressable onPress={onDismiss} testID="achievement-toast">
      <View style={styles.container}>
        <PotoText variant="caption">Achievement debloque</PotoText>
        <PotoText variant="body">{title}</PotoText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F59E0B',
    backgroundColor: 'rgba(245,158,11,0.14)',
    padding: 10,
    gap: 4,
  },
});
