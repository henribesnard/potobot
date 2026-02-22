import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import LottieView from 'lottie-react-native';
import { useRouter } from 'expo-router';
import { PotoButton, PotoText } from '@potobot/ui';

const AUTO_NEXT_MS = 2500;

export default function OnboardingWelcomeScreen() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace('/onboarding/pseudonym');
    }, AUTO_NEXT_MS);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <View style={styles.container} testID="onboarding-welcome">
      <View style={styles.center}>
        <LottieView
          source={require('../../assets/animations/potobot-idle.json')}
          autoPlay
          loop
          style={styles.animation}
        />
        <PotoText variant="h1" color="#FFFFFF">
          Bienvenue dans PotoBot
        </PotoText>
        <PotoText variant="body" color="#E9D5FF" style={styles.subtitle}>
          Eduque ton compagnon et pars a l'aventure !
        </PotoText>
      </View>

      <PotoButton label="Commencer" onPress={() => router.replace('/onboarding/pseudonym')} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#7C3AED',
    padding: 24,
    justifyContent: 'space-between',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  animation: {
    width: 180,
    height: 180,
  },
  subtitle: {
    textAlign: 'center',
  },
});
