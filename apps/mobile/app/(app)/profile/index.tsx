import { useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import {
  PotoAvatar,
  PotoBotDisplay,
  PotoButton,
  PotoText,
  StreakIndicator,
  XpBar,
  useTheme,
} from '@potobot/ui';
import { STORAGE_KEYS } from '../../../src/constants/storage';
import { useProgression } from '../../../src/hooks/useProgression';
import { useUser } from '../../../src/hooks/useUser';
import { deleteMyAccount } from '../../../src/services/api';

export default function ProfileScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const { user, isLoading: isUserLoading, levelProgress } = useUser();
  const { stats } = useProgression();

  const [deleteConfirmStep, setDeleteConfirmStep] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');

  const createdAtLabel = useMemo(() => {
    if (!user?.createdAt) {
      return 'Date inconnue';
    }

    const parsed = new Date(user.createdAt);
    if (Number.isNaN(parsed.getTime())) {
      return 'Date inconnue';
    }

    return parsed.toLocaleDateString('fr-FR');
  }, [user?.createdAt]);

  const accessories = useMemo(
    () => ({
      hat: Boolean(user?.profile?.potobotHatId),
      glasses: Boolean(user?.profile?.potobotGlassesId),
      antenna: Boolean(user?.profile?.potobotAntennaId),
    }),
    [user?.profile?.potobotAntennaId, user?.profile?.potobotGlassesId, user?.profile?.potobotHatId],
  );

  const clearSession = async () => {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.accessToken,
      STORAGE_KEYS.refreshToken,
      STORAGE_KEYS.user,
      STORAGE_KEYS.userProfileCache,
      STORAGE_KEYS.progressionCache,
      STORAGE_KEYS.progressionSummaryCache,
    ]);
  };

  const handleLogout = async () => {
    setError('');
    setDeleteConfirmStep(false);
    await clearSession();
    router.replace('/(auth)/login');
  };

  const handleDeleteAccount = async () => {
    setError('');

    if (!deleteConfirmStep) {
      setDeleteConfirmStep(true);
      return;
    }

    setIsBusy(true);
    try {
      await deleteMyAccount();
      await clearSession();
      router.replace('/onboarding/welcome');
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Suppression impossible');
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { backgroundColor: theme.colors.background }]}
      testID="screen-profil"
    >
      <PotoText variant="h1">Mon Profil</PotoText>

      <View style={styles.identityCard}>
        <PotoAvatar
          placeholder={(user?.displayName ?? '?').charAt(0)}
          size={64}
          testID="profile-avatar"
        />
        <PotoText variant="h2" testID="profile-pseudo">
          {user?.displayName ?? 'Explorateur'}
        </PotoText>
        <PotoText variant="caption" color={theme.colors.textMuted}>
          Inscrit le: {createdAtLabel}
        </PotoText>
      </View>

      <XpBar
        level={user?.level ?? 1}
        currentXp={levelProgress.currentLevelXp}
        xpForNextLevel={levelProgress.xpForNextLevel}
        testID="profile-level"
      />

      <StreakIndicator
        streakDays={user?.streakDays ?? 0}
        isActive={(user?.streakDays ?? 0) > 0}
        testID="profile-streak"
      />

      {user?.limitedMode ? (
        <View
          style={[styles.limitedModeBlock, { borderColor: theme.colors.warning }]}
          testID="profile-limited-mode"
        >
          <PotoText variant="h3">Mode limite actif</PotoText>
          <PotoText variant="caption" color={theme.colors.textMuted}>
            Le consentement parental est requis pour debloquer toutes les fonctions.
          </PotoText>
          <PotoButton
            label="Valider le consentement"
            variant="secondary"
            onPress={() => router.push(`/parent-consent?userId=${encodeURIComponent(user.id)}`)}
            testID="profile-parent-consent-button"
          />
        </View>
      ) : null}

      <View style={styles.statsBlock}>
        <PotoText variant="h3">Statistiques globales</PotoText>
        <PotoText variant="body" testID="profile-stats-missions">
          Missions completees: {stats.completedMissions}/{stats.totalMissions}
        </PotoText>
        <PotoText variant="body" testID="profile-stats-stars">
          Etoiles gagnees: {stats.totalStars}
        </PotoText>
        <PotoText variant="body" testID="profile-stats-time">
          Temps de jeu estime: {stats.estimatedPlayMinutes} min
        </PotoText>
        <PotoText variant="caption" color={theme.colors.textMuted} testID="profile-mastered-skills">
          Competences maitrisees:{' '}
          {stats.masteredSkills.length > 0
            ? stats.masteredSkills.join(', ')
            : 'Aucune pour le moment'}
        </PotoText>
      </View>

      <View style={styles.botBlock}>
        <PotoText variant="h3">Mon PotoBot</PotoText>
        <PotoBotDisplay
          color={user?.profile?.potobotColorHex ?? theme.colors.primary}
          accessories={accessories}
          size={170}
          testID="profile-potobot"
        />
        <PotoButton
          label="Atelier de personnalisation"
          variant="ghost"
          onPress={() => router.push('/(app)/profile/customize')}
          testID="profile-customize-button"
        />
        <PotoButton
          label="Mes trophees"
          variant="secondary"
          onPress={() => router.push('/(app)/profile/trophies')}
          testID="profile-trophies-button"
        />
      </View>

      <PotoButton
        label="Deconnexion"
        variant="secondary"
        onPress={() => void handleLogout()}
        testID="profile-logout-button"
      />

      <PotoButton
        label={deleteConfirmStep ? 'Confirmer suppression' : 'Supprimer mon compte'}
        variant="ghost"
        onPress={() => void handleDeleteAccount()}
        testID="profile-delete-button"
      />
      <PotoButton
        label="Politique de confidentialite"
        variant="ghost"
        onPress={() => router.push('/privacy')}
        testID="profile-privacy-button"
      />

      {deleteConfirmStep ? (
        <PotoText variant="caption" color={theme.colors.warning} testID="profile-delete-hint">
          Appuie encore pour confirmer la suppression definitive.
        </PotoText>
      ) : null}

      {isBusy || isUserLoading ? <ActivityIndicator color={theme.colors.primary} /> : null}
      {error ? (
        <PotoText variant="caption" color={theme.colors.alert} testID="profile-error">
          {error}
        </PotoText>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 12,
  },
  identityCard: {
    alignItems: 'center',
    gap: 6,
    borderRadius: 16,
    padding: 12,
    backgroundColor: 'rgba(91,124,255,0.12)',
  },
  statsBlock: {
    borderRadius: 16,
    padding: 12,
    gap: 6,
    backgroundColor: 'rgba(20,184,166,0.12)',
  },
  botBlock: {
    borderRadius: 16,
    padding: 12,
    gap: 8,
    alignItems: 'center',
    backgroundColor: 'rgba(245,158,11,0.12)',
  },
  limitedModeBlock: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    gap: 8,
    backgroundColor: 'rgba(245,158,11,0.12)',
  },
});
