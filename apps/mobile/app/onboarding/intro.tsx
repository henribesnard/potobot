import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
import { useRouter } from 'expo-router';
import { PotoButton, PotoText, useTheme } from '@potobot/ui';
import { useOnboarding } from '../../src/onboarding/OnboardingContext';
import { STORAGE_KEYS } from '../../src/constants/storage';

const INTRO_DURATION_MS = 90_000;
const INTRO_TICK_MS = 250;

const subtitles = [
  {
    from: 0,
    to: 20,
    text: "Partie 1: coder, c'est donner des ordres clairs a ton robot.",
  },
  {
    from: 20,
    to: 45,
    text: 'Chaque instruction est suivie pas a pas pour atteindre un objectif.',
  },
  {
    from: 45,
    to: 70,
    text: 'Partie 2: en IA, ton robot apprend en observant des exemples.',
  },
  {
    from: 70,
    to: 100,
    text: "Petit a petit, il reconnait des formes tout seul. C'est le Machine Learning !",
  },
] as const;

export default function IntroSceneScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const { updateState } = useOnboarding();
  const [progressPercent, setProgressPercent] = useState(0);
  const [canSkip, setCanSkip] = useState(false);
  const [showQuestion, setShowQuestion] = useState(false);

  useEffect(() => {
    const prepareAudio = async () => {
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
      });
    };
    void prepareAudio();
  }, []);

  useEffect(() => {
    const loadIntroState = async () => {
      const introSeen = await AsyncStorage.getItem(STORAGE_KEYS.introSeen);
      setCanSkip(introSeen === 'true');
    };
    void loadIntroState();
  }, []);

  useEffect(() => {
    if (showQuestion) return;

    const start = Date.now();
    const timer = setInterval(() => {
      const elapsed = Date.now() - start;
      const next = Math.min(100, Math.round((elapsed / INTRO_DURATION_MS) * 100));
      setProgressPercent(next);

      if (next >= 100) {
        clearInterval(timer);
        void AsyncStorage.setItem(STORAGE_KEYS.introSeen, 'true');
        setShowQuestion(true);
      }
    }, INTRO_TICK_MS);

    return () => clearInterval(timer);
  }, [showQuestion]);

  const activeSubtitle = useMemo(() => {
    const match = subtitles.find((subtitle) => {
      return progressPercent >= subtitle.from && progressPercent < subtitle.to;
    });
    return match?.text ?? subtitles[subtitles.length - 1].text;
  }, [progressPercent]);

  const skipIntro = async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.introSeen, 'true');
    setShowQuestion(true);
  };

  const selectLevel = (level: 'beginner' | 'intermediate') => {
    updateState({ initialLevel: level });
    router.push('/onboarding/profile');
  };

  if (showQuestion) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <PotoText variant="h1">Sais-tu ce qu&apos;est le codage ?</PotoText>
        <PotoText variant="body" color={theme.colors.textMuted}>
          As-tu deja programme quelque chose ?
        </PotoText>

        <Pressable
          style={[styles.answerCard, { borderColor: theme.colors.primary }]}
          onPress={() => selectLevel('beginner')}
          accessibilityRole="button"
          testID="level-beginner"
        >
          <PotoText variant="h3">Non, jamais !</PotoText>
          <PotoText variant="body" color={theme.colors.textMuted}>
            On demarre en douceur avec les bases.
          </PotoText>
        </Pressable>

        <Pressable
          style={[styles.answerCard, { borderColor: theme.colors.secondary }]}
          onPress={() => selectLevel('intermediate')}
          accessibilityRole="button"
          testID="level-intermediate"
        >
          <PotoText variant="h3">Oui, un peu !</PotoText>
          <PotoText variant="body" color={theme.colors.textMuted}>
            Super, on va te proposer des defis plus corses.
          </PotoText>
        </Pressable>
      </View>
    );
  }

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      testID="screen-intro"
    >
      <PotoText variant="h1">Scene d&apos;introduction</PotoText>
      <PotoText variant="body" color={theme.colors.textMuted}>
        Premiere fois: la scene est non skippable pour tout comprendre.
      </PotoText>

      <View style={[styles.progressTrack, { backgroundColor: `${theme.colors.primary}20` }]}>
        <View
          style={[
            styles.progressFill,
            { width: `${progressPercent}%`, backgroundColor: theme.colors.primary },
          ]}
        />
      </View>
      <PotoText variant="caption" color={theme.colors.textMuted}>
        {Math.round((progressPercent / 100) * (INTRO_DURATION_MS / 1000))}s /{' '}
        {INTRO_DURATION_MS / 1000}s
      </PotoText>

      <View style={styles.subtitleCard}>
        <PotoText variant="body">{activeSubtitle}</PotoText>
      </View>

      <PotoButton
        label="Lire la voix off"
        variant="secondary"
        onPress={() => Speech.speak(activeSubtitle, { language: 'fr-FR' })}
      />

      {canSkip ? (
        <PotoButton label="Passer l'intro" variant="ghost" onPress={() => void skipIntro()} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    gap: 12,
  },
  progressTrack: {
    height: 12,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  subtitleCard: {
    borderRadius: 16,
    padding: 12,
    backgroundColor: 'rgba(13,148,136,0.12)',
    minHeight: 80,
    justifyContent: 'center',
  },
  answerCard: {
    borderWidth: 2,
    borderRadius: 16,
    padding: 14,
    gap: 6,
  },
});
