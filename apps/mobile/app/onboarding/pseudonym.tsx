import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Speech from 'expo-speech';
import { pseudonymsByCategory, type PseudonymCategory } from '@potobot/shared';
import { PotoButton, PotoInput, PotoText, useTheme } from '@potobot/ui';
import { useOnboarding } from '../../src/onboarding/OnboardingContext';
import type { PseudonymMode } from '../../src/onboarding/types';
import { buildUsername, sanitizePseudonym } from '../../src/onboarding/pseudonym.utils';

const MODE_LABELS: Record<PseudonymMode, string> = {
  preset: 'Liste rigolote',
  voice: 'Entree vocale',
  keyboard: 'Clavier illustre',
};

export default function PseudonymScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const { updateState } = useOnboarding();
  const celebrationScale = useRef(new Animated.Value(1)).current;

  const [mode, setMode] = useState<PseudonymMode>('preset');
  const [category, setCategory] = useState<PseudonymCategory>('animals');
  const [selectedPreset, setSelectedPreset] = useState('');
  const [voiceCandidate, setVoiceCandidate] = useState('');
  const [voiceConfirmed, setVoiceConfirmed] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState('');
  const [keyboardCandidate, setKeyboardCandidate] = useState('');
  const [keyboardSelected, setKeyboardSelected] = useState('');
  const [gridHeight, setGridHeight] = useState(0);

  const finalPseudonym = useMemo(() => {
    if (mode === 'preset') return selectedPreset;
    if (mode === 'voice') return voiceConfirmed ? voiceCandidate : '';
    return keyboardSelected;
  }, [mode, selectedPreset, voiceCandidate, voiceConfirmed, keyboardSelected]);

  useEffect(() => {
    if (!finalPseudonym) return;

    Animated.sequence([
      Animated.spring(celebrationScale, {
        toValue: 1.08,
        useNativeDriver: true,
      }),
      Animated.spring(celebrationScale, {
        toValue: 1,
        useNativeDriver: true,
      }),
    ]).start();
  }, [celebrationScale, finalPseudonym]);

  const handleVoiceCapture = () => {
    const maybeWindow = globalThis as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        maxAlternatives: number;
        onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        maxAlternatives: number;
        onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        start: () => void;
      };
    };
    const SpeechRecognition = maybeWindow.SpeechRecognition ?? maybeWindow.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceStatus("La reconnaissance vocale n'est pas disponible ici.");
      return;
    }

    setVoiceStatus('Ecoute en cours...');
    const recognition = new SpeechRecognition();
    recognition.lang = 'fr-FR';
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const transcript = sanitizePseudonym(event.results?.[0]?.[0]?.transcript ?? '');
      if (!transcript) {
        setVoiceStatus('Aucun prenom detecte, recommence.');
        return;
      }
      setVoiceCandidate(transcript);
      setVoiceConfirmed(false);
      setVoiceStatus(`Tu t'appelles "${transcript}" ?`);
      Speech.speak(`Tu t'appelles ${transcript} ?`, { language: 'fr-FR' });
    };
    recognition.onerror = () => {
      setVoiceStatus('Impossible de transcrire. Essaie encore.');
    };
    recognition.start();
  };

  const handleContinue = () => {
    const cleanedDisplayName = finalPseudonym.trim();
    let username = buildUsername(cleanedDisplayName);
    if (username.length < 3) {
      username = `poto_${username}`.slice(0, 20);
    }

    updateState({
      displayName: cleanedDisplayName,
      username,
      pseudonymMode: mode,
      selectedCategory: category,
    });

    router.push('/onboarding/bot');
  };

  const onGridLayout = (event: LayoutChangeEvent) => {
    setGridHeight(event.nativeEvent.layout.height);
  };

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      testID="screen-pseudonym"
    >
      <PotoText variant="h1">Qui es-tu ?</PotoText>
      <PotoText variant="body" color={theme.colors.textMuted}>
        Choisis ton pseudo de heros du code.
      </PotoText>

      <View style={styles.modeRow}>
        {(Object.keys(MODE_LABELS) as PseudonymMode[]).map((itemMode) => (
          <Pressable
            key={itemMode}
            onPress={() => setMode(itemMode)}
            style={[
              styles.modeButton,
              {
                backgroundColor: mode === itemMode ? theme.colors.primary : 'transparent',
                borderColor: theme.colors.primary,
              },
            ]}
            accessibilityRole="button"
          >
            <PotoText
              variant="caption"
              color={mode === itemMode ? '#FFFFFF' : theme.colors.primary}
            >
              {MODE_LABELS[itemMode]}
            </PotoText>
          </Pressable>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {mode === 'preset' ? (
          <>
            <View style={styles.categoryRow}>
              {(Object.keys(pseudonymsByCategory) as PseudonymCategory[]).map((itemCategory) => (
                <Pressable
                  key={itemCategory}
                  onPress={() => setCategory(itemCategory)}
                  style={[
                    styles.categoryButton,
                    {
                      borderColor: theme.colors.primary,
                      backgroundColor:
                        category === itemCategory ? `${theme.colors.primary}22` : 'transparent',
                    },
                  ]}
                  accessibilityRole="button"
                >
                  <PotoText variant="caption">{itemCategory}</PotoText>
                </Pressable>
              ))}
            </View>

            <View style={styles.grid} onLayout={onGridLayout}>
              {pseudonymsByCategory[category].map((item) => {
                const selected = selectedPreset === item.label;
                return (
                  <Pressable
                    key={item.id}
                    style={[
                      styles.pseudoChip,
                      {
                        borderColor: selected ? theme.colors.primary : theme.colors.textMuted,
                        backgroundColor: selected ? `${theme.colors.primary}20` : 'transparent',
                      },
                    ]}
                    onPress={() => setSelectedPreset(item.label)}
                    accessibilityRole="button"
                    accessibilityLabel={`Pseudo ${item.label}`}
                  >
                    <PotoText variant="caption">{item.label}</PotoText>
                  </Pressable>
                );
              })}
            </View>
            {gridHeight > 0 ? (
              <PotoText variant="caption" color={theme.colors.textMuted}>
                {pseudonymsByCategory[category].length} pseudos disponibles dans cette categorie
              </PotoText>
            ) : null}
          </>
        ) : null}

        {mode === 'voice' ? (
          <View style={styles.voiceBlock}>
            <PotoButton label="Parler au micro" onPress={handleVoiceCapture} />
            <PotoText variant="body" color={theme.colors.textMuted}>
              {voiceStatus || 'Appuie et dis ton prenom.'}
            </PotoText>
            {voiceCandidate ? (
              <View style={styles.voiceActions}>
                <PotoButton
                  label="Oui"
                  onPress={() => {
                    setVoiceConfirmed(true);
                    setVoiceStatus('Super !');
                  }}
                />
                <PotoButton
                  label="Non, recommencer"
                  variant="ghost"
                  onPress={() => {
                    setVoiceCandidate('');
                    setVoiceConfirmed(false);
                    setVoiceStatus('On recommence.');
                  }}
                />
              </View>
            ) : null}
          </View>
        ) : null}

        {mode === 'keyboard' ? (
          <View style={styles.keyboardBlock}>
            <PotoInput
              value={keyboardCandidate}
              onChangeText={(value) => {
                setKeyboardCandidate(sanitizePseudonym(value));
                setKeyboardSelected('');
              }}
              placeholder="Ecris ton pseudo"
              maxLength={20}
            />
            <PotoText variant="caption" color={theme.colors.textMuted}>
              {keyboardCandidate.length}/20 caracteres
            </PotoText>
            <PotoButton
              label="C'est moi !"
              onPress={() => setKeyboardSelected(keyboardCandidate.trim())}
              disabled={keyboardCandidate.trim().length < 3}
            />
          </View>
        ) : null}
      </ScrollView>

      <Animated.View style={{ transform: [{ scale: celebrationScale }] }}>
        <PotoText variant="h2" style={styles.selectedPseudo}>
          {finalPseudonym || 'Pseudo en attente...'}
        </PotoText>
      </Animated.View>

      <PotoButton
        label="Continuer"
        onPress={handleContinue}
        disabled={!finalPseudonym}
        testID="pseudonym-continue"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    gap: 12,
  },
  modeRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  modeButton: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  scrollContent: {
    gap: 12,
    paddingBottom: 8,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryButton: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pseudoChip: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  voiceBlock: {
    gap: 12,
  },
  voiceActions: {
    gap: 8,
  },
  keyboardBlock: {
    gap: 8,
  },
  selectedPseudo: {
    textAlign: 'center',
  },
});
