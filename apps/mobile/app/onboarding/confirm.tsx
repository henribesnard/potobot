import { useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { starterBots } from '@potobot/shared';
import { PotoBotDisplay, PotoButton, PotoText, useTheme } from '@potobot/ui';
import { useOnboarding } from '../../src/onboarding/OnboardingContext';
import { STORAGE_KEYS } from '../../src/constants/storage';
import { register } from '../../src/services/api';

export default function OnboardingConfirmScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const { state, resetState } = useOnboarding();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const selectedBot = useMemo(
    () => starterBots.find((bot) => bot.id === state.starterBotId) ?? starterBots[0],
    [state.starterBotId],
  );

  const needsParentEmail = state.age === undefined || state.age < 13;
  const canSubmit = Boolean(state.username && state.displayName && state.initialLevel);

  const handleStartAdventure = async () => {
    if (!canSubmit) return;
    if (needsParentEmail && !state.parentEmail) {
      setError("L'email du parent est necessaire pour continuer.");
      router.push('/onboarding/parent');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const result = await register({
        username: state.username,
        displayName: state.displayName,
        age: state.age,
        parentEmail: state.parentEmail,
        avatarId: selectedBot.id,
        potobotName: state.potobotName || selectedBot.name,
        initialLevel: state.initialLevel,
      });

      await AsyncStorage.multiSet([
        [STORAGE_KEYS.accessToken, result.accessToken],
        [STORAGE_KEYS.refreshToken, result.refreshToken],
        [STORAGE_KEYS.user, JSON.stringify(result.user)],
        [STORAGE_KEYS.limitedMode, result.limitedMode ? 'true' : 'false'],
        [STORAGE_KEYS.onboardingCompleted, 'true'],
      ]);

      resetState();
      router.replace('/(app)');
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      testID="screen-onboarding-confirm"
    >
      <PotoText variant="h1">Voila ton PotoBot !</PotoText>
      <PotoText variant="body" color={theme.colors.textMuted}>
        {state.displayName}, ton compagnon {state.potobotName || selectedBot.name} est pret pour
        l&apos;aventure.
      </PotoText>

      <View style={styles.robotCard}>
        <PotoBotDisplay color={selectedBot.color} accessories={{ antenna: true }} size={150} />
        <PotoText variant="h2">{state.potobotName || selectedBot.name}</PotoText>
        <PotoText variant="caption" color={theme.colors.textMuted}>
          Niveau initial: {state.initialLevel === 'intermediate' ? 'intermediaire' : 'debutant'}
        </PotoText>
      </View>

      {error ? (
        <PotoText variant="caption" color={theme.colors.alert}>
          {error}
        </PotoText>
      ) : null}

      <PotoButton
        label={loading ? 'Decollage en cours...' : "C'est parti !"}
        onPress={() => void handleStartAdventure()}
        disabled={loading || !canSubmit}
        testID="confirm-submit"
      />

      {loading ? <ActivityIndicator color={theme.colors.primary} size="small" /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    gap: 12,
  },
  robotCard: {
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(245,158,11,0.10)',
  },
});
