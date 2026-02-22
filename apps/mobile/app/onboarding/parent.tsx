import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { PotoButton, PotoInput, PotoText, useTheme } from '@potobot/ui';
import { useOnboarding } from '../../src/onboarding/OnboardingContext';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ParentConsentStepScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const { state, updateState } = useOnboarding();
  const [parentEmail, setParentEmail] = useState(state.parentEmail ?? '');

  const valid = emailRegex.test(parentEmail.trim());

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      testID="screen-parent-email"
    >
      <PotoText variant="h1">Demande a un adulte</PotoText>
      <PotoText variant="body" color={theme.colors.textMuted}>
        Pour continuer, on a besoin de l&apos;email d&apos;un parent.
      </PotoText>

      <View style={styles.card}>
        <PotoInput
          value={parentEmail}
          onChangeText={setParentEmail}
          placeholder="email.parent@exemple.com"
          keyboardType="email-address"
          autoCapitalize="none"
          testID="parent-email-input"
        />
        <PotoText variant="caption" color={theme.colors.textMuted}>
          Un lien de consentement sera envoye au parent.
        </PotoText>
      </View>

      <PotoButton
        label="Continuer"
        onPress={() => {
          updateState({ parentEmail: parentEmail.trim() });
          router.push('/onboarding/confirm');
        }}
        disabled={!valid}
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
    backgroundColor: 'rgba(13,148,136,0.10)',
    gap: 8,
  },
});
