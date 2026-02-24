import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { PotoButton, PotoText } from '@potobot/ui';

interface TeacherLoginFormProps {
  onSubmit: (email: string, password: string) => Promise<void> | void;
  onRegister?: () => void;
}

export function TeacherLoginForm({ onSubmit, onRegister }: TeacherLoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <View style={styles.container}>
      <PotoText variant="h2">Portail Enseignant</PotoText>
      <TextInput
        value={email}
        onChangeText={setEmail}
        placeholder="Email"
        autoCapitalize="none"
        style={styles.input}
        testID="teacher-login-email"
      />
      <TextInput
        value={password}
        onChangeText={setPassword}
        placeholder="Mot de passe"
        secureTextEntry
        style={styles.input}
        testID="teacher-login-password"
      />
      <PotoButton
        label="Se connecter"
        onPress={() => void onSubmit(email, password)}
        testID="teacher-login-submit"
      />
      <PotoButton
        label="Creer un compte"
        variant="ghost"
        onPress={() => onRegister?.()}
        testID="teacher-login-register"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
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
