import { useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { PotoButton, PotoInput, PotoText, useTheme } from '@potobot/ui';
import { sendParentConsent } from '../src/services/api';

export default function ParentConsentPage() {
  const { theme } = useTheme();
  const params = useLocalSearchParams<{ userId?: string; token?: string }>();
  const [userId, setUserId] = useState(params.userId ?? '');
  const [token, setToken] = useState(params.token ?? '');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const canSubmit = useMemo(
    () => userId.trim().length > 0 && token.trim().length > 0,
    [token, userId],
  );

  const handleSubmit = async () => {
    if (!canSubmit) return;

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const result = await sendParentConsent(userId.trim(), token.trim());
      setMessage(result.message);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Validation impossible');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <PotoText variant="h1">Consentement parental</PotoText>
      <PotoText variant="body" color={theme.colors.textMuted}>
        Merci de valider l&apos;autorisation pour activer le compte enfant.
      </PotoText>

      <PotoInput
        value={userId}
        onChangeText={setUserId}
        placeholder="userId"
        autoCapitalize="none"
      />
      <PotoInput
        value={token}
        onChangeText={setToken}
        placeholder="consentToken"
        autoCapitalize="none"
      />

      <PotoButton
        label={loading ? 'Validation...' : 'Valider le consentement'}
        onPress={() => void handleSubmit()}
        disabled={loading || !canSubmit}
      />

      {loading ? <ActivityIndicator size="small" color={theme.colors.primary} /> : null}
      {message ? <PotoText color={theme.colors.success}>{message}</PotoText> : null}
      {error ? <PotoText color={theme.colors.alert}>{error}</PotoText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    gap: 12,
  },
});
