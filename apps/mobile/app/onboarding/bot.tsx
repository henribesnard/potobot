import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { starterBots } from '@potobot/shared';
import { PotoBotDisplay, PotoButton, PotoInput, PotoText, useTheme } from '@potobot/ui';
import { useOnboarding } from '../../src/onboarding/OnboardingContext';

function sanitizeBotName(value: string): string {
  return value
    .replace(/[^a-zA-Z0-9À-ÖØ-öø-ÿ _-]/g, '')
    .trimStart()
    .slice(0, 15);
}

export default function BotSelectionScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const { state, updateState } = useOnboarding();

  const initialSelected =
    starterBots.find((bot) => bot.id === state.starterBotId) ?? starterBots[0];
  const [selectedBotId, setSelectedBotId] = useState(initialSelected.id);
  const [customBotName, setCustomBotName] = useState(state.potobotName || initialSelected.name);

  const selectedBot = useMemo(
    () => starterBots.find((bot) => bot.id === selectedBotId) ?? starterBots[0],
    [selectedBotId],
  );

  const handleContinue = () => {
    updateState({
      starterBotId: selectedBot.id,
      potobotName: customBotName.trim() || selectedBot.name,
    });
    router.push('/onboarding/intro');
  };

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      testID="screen-bot-selection"
    >
      <PotoText variant="h1">Choisis ton PotoBot</PotoText>
      <PotoText variant="body" color={theme.colors.textMuted}>
        Ton compagnon de depart pour explorer les galaxies.
      </PotoText>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.carousel}
      >
        {starterBots.map((bot) => {
          const selected = bot.id === selectedBotId;
          return (
            <Pressable
              key={bot.id}
              onPress={() => setSelectedBotId(bot.id)}
              style={[
                styles.botCard,
                {
                  borderColor: selected ? theme.colors.primary : theme.colors.textMuted,
                  transform: [{ scale: selected ? 1.05 : 1 }],
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Choisir ${bot.name}`}
            >
              <PotoBotDisplay
                color={bot.color}
                accessories={{ antenna: true }}
                size={96}
                testID={`starter-bot-${bot.id}`}
              />
              <PotoText variant="h3">{bot.name}</PotoText>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.descriptionCard}>
        <PotoText variant="h2">{selectedBot.name}</PotoText>
        <PotoText variant="body" color={theme.colors.textMuted}>
          {selectedBot.description}
        </PotoText>
      </View>

      <View style={styles.renameBlock}>
        <PotoText variant="body">Renomme ton PotoBot</PotoText>
        <PotoInput
          value={customBotName}
          onChangeText={(value) => setCustomBotName(sanitizeBotName(value))}
          placeholder={selectedBot.name}
          maxLength={15}
          testID="bot-custom-name"
        />
        <PotoText variant="caption" color={theme.colors.textMuted}>
          {customBotName.length}/15 caracteres
        </PotoText>
      </View>

      <PotoButton label="Choisir ce PotoBot" onPress={handleContinue} testID="bot-continue" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    gap: 12,
  },
  carousel: {
    gap: 10,
    paddingVertical: 8,
  },
  botCard: {
    borderWidth: 2,
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    gap: 8,
    width: 150,
  },
  descriptionCard: {
    borderRadius: 16,
    padding: 12,
    backgroundColor: 'rgba(124,58,237,0.08)',
    gap: 6,
  },
  renameBlock: {
    gap: 6,
  },
});
