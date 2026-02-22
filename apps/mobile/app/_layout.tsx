import { Slot } from 'expo-router';
import { useFonts } from 'expo-font';
import { ThemeProvider } from '@potobot/ui';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { OnboardingProvider } from '../src/onboarding/OnboardingContext';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    'Baloo2-Bold': require('../assets/fonts/Baloo2-Bold.ttf'),
    'Baloo2-Regular': require('../assets/fonts/Baloo2-Regular.ttf'),
    'Nunito-Bold': require('../assets/fonts/Nunito-Bold.ttf'),
    'Nunito-Regular': require('../assets/fonts/Nunito-Regular.ttf'),
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <ThemeProvider initialMode="dark">
      <OnboardingProvider>
        <Slot />
      </OnboardingProvider>
    </ThemeProvider>
  );
}
