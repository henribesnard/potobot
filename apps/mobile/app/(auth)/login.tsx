import { View, StyleSheet } from 'react-native';
import { PotoText, PotoButton, PotoInput, useTheme } from '@potobot/ui';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { login } from '../../src/services/api';
import { STORAGE_KEYS } from '../../src/constants/storage';

export default function LoginScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!username.trim()) return;

    setError('');
    setLoading(true);
    try {
      const result = await login(username.trim());
      await AsyncStorage.multiSet([
        [STORAGE_KEYS.accessToken, result.accessToken],
        [STORAGE_KEYS.refreshToken, result.refreshToken],
        [STORAGE_KEYS.user, JSON.stringify(result.user)],
        [STORAGE_KEYS.onboardingCompleted, 'true'],
      ]);
      router.replace('/(app)');
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Connexion impossible');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <PotoText variant="h1">PotoBot</PotoText>
      <PotoText variant="body" color={theme.colors.textMuted}>
        Entre ton pseudo pour jouer
      </PotoText>
      <PotoInput
        value={username}
        onChangeText={setUsername}
        placeholder="Ton pseudo"
        testID="login-username"
      />
      <PotoButton
        label={loading ? 'Connexion...' : 'Jouer'}
        onPress={() => void handleLogin()}
        disabled={loading || username.trim().length < 3}
        testID="login-button"
      />
      {error ? (
        <PotoText variant="caption" color={theme.colors.alert}>
          {error}
        </PotoText>
      ) : null}
      <PotoButton
        label="Commencer l'onboarding"
        variant="ghost"
        onPress={() => router.push('/onboarding/welcome')}
        testID="register-link"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 16,
  },
});
