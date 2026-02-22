import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Redirect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '@potobot/ui';
import { STORAGE_KEYS } from '../src/constants/storage';

type BootDestination = '/(app)' | '/(auth)/login' | '/onboarding/welcome';

export default function RootIndex() {
  const { theme } = useTheme();
  const [destination, setDestination] = useState<BootDestination | null>(null);

  useEffect(() => {
    const resolveDestination = async () => {
      const values = await AsyncStorage.multiGet([
        STORAGE_KEYS.accessToken,
        STORAGE_KEYS.onboardingCompleted,
      ]);

      const accessToken = values[0]?.[1];
      const onboardingCompleted = values[1]?.[1] === 'true';

      if (accessToken) {
        setDestination('/(app)');
        return;
      }

      setDestination(onboardingCompleted ? '/(auth)/login' : '/onboarding/welcome');
    };

    void resolveDestination();
  }, []);

  if (!destination) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return <Redirect href={destination} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
