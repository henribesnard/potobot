import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { PotoButton, PotoText, useTheme } from '@potobot/ui';

type Language = 'fr' | 'en';
type Audience = 'child' | 'parent';

const privacyContent: Record<Language, Record<Audience, string[]>> = {
  fr: {
    child: [
      'Nous gardons seulement les informations utiles pour tes missions.',
      "Nous ne montrons aucune publicite et nous n'utilisons pas de tracking publicitaire.",
      "Si un parent n'a pas valide le consentement, ton compte reste en mode limite.",
      'Tu peux demander a un parent de supprimer ton compte ou tes enregistrements vocaux.',
    ],
    parent: [
      'Conformite RGPD/COPPA: consentement parental verifiable pour les comptes < 13 ans.',
      'Droit a la portabilite: export ZIP des donnees via /api/users/me/export.',
      'Droit a l effacement: suppression complete via /api/users/me avec conservation anonymisee.',
      'Les enregistrements vocaux sont chiffres au repos (AES-256) et purges apres 90 jours non confirmes.',
    ],
  },
  en: {
    child: [
      'We only keep information needed to run your learning missions.',
      'There are no ads and no ad tracking in the app.',
      'If parental consent is missing, the account stays in limited mode.',
      'A parent can delete your account or voice recordings at any time.',
    ],
    parent: [
      'GDPR/COPPA compliance: verifiable parental consent is required for children under 13.',
      'Data portability: personal data can be exported as a ZIP from /api/users/me/export.',
      'Right to erasure: /api/users/me deletes personal data while keeping anonymized aggregates.',
      'Voice recordings are encrypted at rest (AES-256) and auto-deleted after 90 days if unconfirmed.',
    ],
  },
};

export default function PrivacyPolicyScreen() {
  const { theme } = useTheme();
  const [language, setLanguage] = useState<Language>('fr');
  const [audience, setAudience] = useState<Audience>('child');

  const paragraphs = useMemo(() => privacyContent[language][audience], [audience, language]);

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { backgroundColor: theme.colors.background }]}
      testID="screen-privacy-policy"
    >
      <PotoText variant="h1">Politique de confidentialite</PotoText>
      <PotoText variant="body" color={theme.colors.textMuted}>
        {language === 'fr'
          ? 'Version enfant et version parent/enseignant disponibles.'
          : 'Child-friendly and parent/teacher legal versions are available.'}
      </PotoText>

      <View style={styles.segmentRow}>
        <PotoButton
          label="FR"
          variant={language === 'fr' ? 'primary' : 'secondary'}
          onPress={() => setLanguage('fr')}
          testID="privacy-language-fr"
        />
        <PotoButton
          label="EN"
          variant={language === 'en' ? 'primary' : 'secondary'}
          onPress={() => setLanguage('en')}
          testID="privacy-language-en"
        />
      </View>

      <View style={styles.segmentRow}>
        <PotoButton
          label={language === 'fr' ? 'Version enfant' : 'Child version'}
          variant={audience === 'child' ? 'primary' : 'secondary'}
          onPress={() => setAudience('child')}
          testID="privacy-audience-child"
        />
        <PotoButton
          label={language === 'fr' ? 'Version parent' : 'Parent version'}
          variant={audience === 'parent' ? 'primary' : 'secondary'}
          onPress={() => setAudience('parent')}
          testID="privacy-audience-parent"
        />
      </View>

      <View style={styles.card}>
        {paragraphs.map((paragraph, index) => (
          <PotoText
            key={`${language}-${audience}-${index}`}
            variant="body"
            testID={`privacy-line-${index}`}
          >
            - {paragraph}
          </PotoText>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    gap: 12,
  },
  segmentRow: {
    flexDirection: 'row',
    gap: 8,
  },
  card: {
    borderRadius: 16,
    padding: 12,
    gap: 8,
    backgroundColor: 'rgba(56,189,248,0.12)',
  },
});
