import { View, StyleSheet } from 'react-native';
import { PotoText, PotoButton, useTheme } from '@potobot/ui';
import { useRouter } from 'expo-router';

export default function RegisterScreen() {
  const { theme } = useTheme();
  const router = useRouter();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <PotoText variant="h1">Nouvelle aventure</PotoText>
      <PotoText variant="body" color={theme.colors.textMuted}>
        Le profil se cree maintenant via le flux onboarding complet.
      </PotoText>
      <PotoButton
        label="Lancer l'onboarding"
        onPress={() => router.push('/onboarding/welcome')}
        testID="register-button"
      />
      <PotoButton
        label="Deja un compte ? Se connecter"
        variant="ghost"
        onPress={() => router.push('/(auth)/login')}
        testID="login-link"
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
