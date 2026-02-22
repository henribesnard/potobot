import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { PotoButton, PotoInput, PotoText, useTheme } from '@potobot/ui';
import { useOnboarding } from '../../src/onboarding/OnboardingContext';

function clampAge(value: number) {
  if (value < 4) return 4;
  if (value > 16) return 16;
  return value;
}

export default function ProfileDetailsScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const { state, updateState } = useOnboarding();
  const [ageText, setAgeText] = useState(state.age ? String(state.age) : '');
  const [ageUnknown, setAgeUnknown] = useState(state.age === undefined);

  const parsedAge = useMemo(() => {
    const parsed = Number.parseInt(ageText, 10);
    if (Number.isNaN(parsed)) return undefined;
    return clampAge(parsed);
  }, [ageText]);

  const handleContinue = () => {
    const age = ageUnknown ? undefined : parsedAge;
    updateState({ age });

    if (age === undefined || age < 13) {
      router.push('/onboarding/parent');
      return;
    }

    router.push('/onboarding/confirm');
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <PotoText variant="h1">Derniers details</PotoText>
      <PotoText variant="body" color={theme.colors.textMuted}>
        On regle ton profil avant de partir en mission.
      </PotoText>

      <View style={styles.card}>
        <PotoText variant="body">Quel age as-tu ?</PotoText>
        <PotoInput
          value={ageText}
          onChangeText={(value) => {
            setAgeUnknown(false);
            setAgeText(value.replace(/[^0-9]/g, '').slice(0, 2));
          }}
          placeholder="Ex: 8"
          keyboardType="numeric"
          testID="age-input"
        />
        <Pressable
          onPress={() => {
            setAgeUnknown((prev) => !prev);
            if (!ageUnknown) setAgeText('');
          }}
          style={[styles.unknownButton, { borderColor: theme.colors.primary }]}
          accessibilityRole="button"
        >
          <PotoText variant="caption">
            {ageUnknown ? 'Age inconnu: oui' : 'Je ne sais pas mon age'}
          </PotoText>
        </Pressable>
      </View>

      <PotoButton
        label="Continuer"
        onPress={handleContinue}
        disabled={!ageUnknown && parsedAge === undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    gap: 12,
  },
  card: {
    borderRadius: 16,
    padding: 12,
    backgroundColor: 'rgba(124,58,237,0.08)',
    gap: 8,
  },
  unknownButton: {
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 10,
    alignSelf: 'flex-start',
  },
});
