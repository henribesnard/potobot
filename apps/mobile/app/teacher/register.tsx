import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { PotoButton, PotoText, useTheme } from '@potobot/ui';
import { registerTeacher } from '../../src/services/api';

export default function TeacherRegisterScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const [form, setForm] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    schoolCode: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <PotoText variant="h2">Creation compte enseignant</PotoText>
      <View style={styles.form}>
        <TextInput
          placeholder="Email"
          value={form.email}
          onChangeText={(value) => setForm((previous) => ({ ...previous, email: value }))}
          style={styles.input}
          testID="teacher-register-email"
        />
        <TextInput
          placeholder="Mot de passe"
          secureTextEntry
          value={form.password}
          onChangeText={(value) => setForm((previous) => ({ ...previous, password: value }))}
          style={styles.input}
          testID="teacher-register-password"
        />
        <TextInput
          placeholder="Prenom"
          value={form.firstName}
          onChangeText={(value) => setForm((previous) => ({ ...previous, firstName: value }))}
          style={styles.input}
          testID="teacher-register-first-name"
        />
        <TextInput
          placeholder="Nom"
          value={form.lastName}
          onChangeText={(value) => setForm((previous) => ({ ...previous, lastName: value }))}
          style={styles.input}
          testID="teacher-register-last-name"
        />
        <TextInput
          placeholder="Code ecole"
          value={form.schoolCode}
          onChangeText={(value) => setForm((previous) => ({ ...previous, schoolCode: value }))}
          style={styles.input}
          testID="teacher-register-school-code"
        />
      </View>
      <PotoButton
        label="Creer le compte"
        onPress={async () => {
          try {
            await registerTeacher(form);
            setSuccess('Compte cree, connectez-vous.');
            setError('');
          } catch (submitError) {
            setError(submitError instanceof Error ? submitError.message : 'Inscription impossible');
            setSuccess('');
          }
        }}
        testID="teacher-register-submit"
      />
      <PotoButton
        label="Retour login"
        variant="ghost"
        onPress={() => router.replace('/teacher/login')}
      />
      {success ? (
        <PotoText variant="caption" color={theme.colors.success}>
          {success}
        </PotoText>
      ) : null}
      {error ? (
        <PotoText variant="caption" color={theme.colors.alert}>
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
  form: {
    gap: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#475569',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: '#E2E8F0',
  },
});
