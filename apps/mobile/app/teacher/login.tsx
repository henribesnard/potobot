import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { PotoText, useTheme } from '@potobot/ui';
import { TeacherLoginForm } from '../../src/components/teacher';
import { STORAGE_KEYS } from '../../src/constants/storage';
import { loginTeacher } from '../../src/services/api';

export default function TeacherLoginScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const [error, setError] = useState('');

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <TeacherLoginForm
        onSubmit={async (email, password) => {
          try {
            const response = await loginTeacher(email, password);
            await AsyncStorage.multiSet([
              [STORAGE_KEYS.teacherAccessToken, response.accessToken],
              [STORAGE_KEYS.teacherRefreshToken, response.refreshToken],
              [STORAGE_KEYS.teacherProfile, JSON.stringify(response.teacher)],
              [STORAGE_KEYS.accessToken, response.accessToken],
              [STORAGE_KEYS.refreshToken, response.refreshToken],
            ]);
            router.replace('/teacher');
          } catch (submitError) {
            setError(submitError instanceof Error ? submitError.message : 'Connexion impossible');
          }
        }}
        onRegister={() => router.push('/teacher/register')}
      />
      {error ? (
        <PotoText variant="caption" color={theme.colors.alert} testID="teacher-login-error">
          {error}
        </PotoText>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 10,
  },
});
