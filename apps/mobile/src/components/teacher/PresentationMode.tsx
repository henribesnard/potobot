import { StyleSheet, View } from 'react-native';
import { PotoText } from '@potobot/ui';

interface PresentationModeProps {
  missionTitle: string;
  anonymizedResponses: string[];
}

export function PresentationMode({ missionTitle, anonymizedResponses }: PresentationModeProps) {
  return (
    <View style={styles.container} testID="teacher-presentation-mode">
      <PotoText variant="h2">Mode presentation</PotoText>
      <PotoText variant="body">{missionTitle}</PotoText>
      {anonymizedResponses.map((response, index) => (
        <PotoText
          key={`${response}-${index}`}
          variant="caption"
          testID={`presentation-response-${index}`}
        >
          Reponse {index + 1}: {response}
        </PotoText>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 12,
    padding: 10,
    gap: 8,
  },
});
