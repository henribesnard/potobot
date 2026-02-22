import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MissionEngine, getMissionDefinition } from '@potobot/mission-engine';
import { PotoBotDisplay, PotoButton, PotoStarRating, PotoText, useTheme } from '@potobot/ui';
import {
  CodeBlockPalette,
  ConditionBuilder,
  DragDropZone,
  ExecutionVisualizer,
  GridWorld,
  LoopBuilder,
  SequenceTimeline,
  VariableBox,
} from '../../../../../src/components/missions';
import type {
  CodeBlockItem,
  GridDirection,
  LoopBuilderValue,
} from '../../../../../src/components/missions';
import { submitMission } from '../../../../../src/services/api';

interface MissionUiConfig {
  blocks: CodeBlockItem[];
  conditionInputs: string[];
  conditionActions: string[];
  nestedInputs: string[];
  variableFields: string[];
  loopActions: string[];
  loopConditions: string[];
}

const defaultMissionConfig: MissionUiConfig = {
  blocks: [],
  conditionInputs: [],
  conditionActions: [],
  nestedInputs: [],
  variableFields: [],
  loopActions: ['move', 'turn'],
  loopConditions: ['condition_true', 'condition_false'],
};

const missionConfigs: Record<string, MissionUiConfig> = {
  'g1-p11-m1': {
    ...defaultMissionConfig,
    blocks: [
      { id: 'wake_up', label: 'Se lever', value: 'wake_up' },
      { id: 'wash', label: 'Se laver', value: 'wash' },
      { id: 'eat', label: 'Manger', value: 'eat' },
      { id: 'dress', label: "S'habiller", value: 'dress' },
      { id: 'brush_teeth', label: 'Brosser les dents', value: 'brush_teeth' },
    ],
  },
  'g1-p11-m3': {
    ...defaultMissionConfig,
    blocks: [
      { id: 'spread_dough', label: 'Etaler pate', value: 'spread_dough' },
      { id: 'add_sauce', label: 'Mettre sauce', value: 'add_sauce' },
      { id: 'add_cheese', label: 'Mettre fromage', value: 'add_cheese' },
      { id: 'add_toppings', label: 'Ajouter ingredients', value: 'add_toppings' },
      { id: 'bake', label: 'Enfourner', value: 'bake' },
      { id: 'slice', label: 'Couper', value: 'slice' },
    ],
  },
  'g1-p11-m4': {
    ...defaultMissionConfig,
    blocks: [
      { id: 'wake_up', label: 'Se lever', value: 'wake_up' },
      { id: 'wash', label: 'Se laver', value: 'wash' },
      { id: 'eat', label: 'Manger', value: 'eat' },
      { id: 'dress', label: "S'habiller", value: 'dress' },
      { id: 'brush_teeth', label: 'Brosser dents', value: 'brush_teeth' },
      { id: 'play', label: 'Jouer', value: 'play' },
      { id: 'learn', label: 'Coder', value: 'learn' },
      { id: 'sleep', label: 'Dormir', value: 'sleep' },
      { id: 'read', label: 'Lire', value: 'read' },
      { id: 'stretch', label: 'Etirements', value: 'stretch' },
      { id: 'tidy', label: 'Ranger', value: 'tidy' },
      { id: 'dance', label: 'Danser', value: 'dance' },
    ],
  },
  'g1-p12-m1': {
    ...defaultMissionConfig,
    conditionInputs: ['rain', 'sun', 'snow'],
    conditionActions: ['umbrella', 'glasses', 'coat'],
  },
  'g1-p12-m2': {
    ...defaultMissionConfig,
    conditionInputs: ['red_key', 'blue_key', 'no_key'],
    conditionActions: ['open', 'deny'],
  },
  'g1-p12-m3': {
    ...defaultMissionConfig,
    conditionInputs: ['fruit', 'vegetable', 'other'],
    conditionActions: ['fruit_bin', 'vegetable_bin', 'trash'],
    nestedInputs: ['fruit', 'vegetable'],
  },
  'g1-p12-m4': {
    ...defaultMissionConfig,
    conditionInputs: ['friend', 'unknown', 'parent', 'delivery'],
    conditionActions: ['open', 'alert', 'deny'],
  },
  'g1-p13-m1': {
    ...defaultMissionConfig,
    loopActions: ['arms', 'legs', 'head'],
    loopConditions: ['music_on', 'music_off'],
  },
  'g1-p13-m2': {
    ...defaultMissionConfig,
    loopActions: ['plant'],
    loopConditions: ['spots_left', 'spots_empty'],
    blocks: [{ id: 'plant', label: 'Planter', value: 'plant' }],
  },
  'g1-p13-m3': {
    ...defaultMissionConfig,
    loopActions: ['ring_alarm', 'wait'],
    loopConditions: ['thief_present', 'thief_absent'],
  },
  'g1-p13-m4': {
    ...defaultMissionConfig,
    loopActions: ['square', 'circle', 'triangle'],
    loopConditions: ['repeat', 'stop'],
  },
  'g1-p14-m1': {
    ...defaultMissionConfig,
    variableFields: ['scoreIncrement', 'collectedFruits', 'finalScore'],
  },
  'g1-p14-m2': {
    ...defaultMissionConfig,
    variableFields: [
      'runDelta',
      'eatDelta',
      'sleepDelta',
      'energyStart',
      'events',
      'finalEnergy',
      'gameOver',
    ],
  },
  'g1-p14-m3': {
    ...defaultMissionConfig,
    variableFields: ['password', 'input', 'onMatch', 'onMismatch'],
  },
  'g1-p14-m4': {
    ...defaultMissionConfig,
    variableFields: ['scoreVariable', 'loopType', 'endCondition'],
  },
};

function parseVariableValue(raw: string): string | number | boolean {
  const normalized = raw.trim();
  if (normalized === 'true') return true;
  if (normalized === 'false') return false;
  if (normalized !== '' && !Number.isNaN(Number(normalized))) {
    return Number(normalized);
  }

  return raw;
}

export default function MissionScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{
    galaxyId?: string;
    planetId?: string;
    missionId?: string;
  }>();

  const galaxyId = Number(params.galaxyId ?? '');
  const planetId = Number(params.planetId ?? '');
  const missionId = Number(params.missionId ?? '');

  const definition = useMemo(
    () => getMissionDefinition(galaxyId, planetId, missionId),
    [galaxyId, missionId, planetId],
  );
  const config = useMemo(
    () =>
      definition ? (missionConfigs[definition.id] ?? defaultMissionConfig) : defaultMissionConfig,
    [definition],
  );

  const engineRef = useRef<MissionEngine | null>(null);
  const [startedAt, setStartedAt] = useState<number>(Date.now());
  const [sequence, setSequence] = useState<string[]>([]);
  const [gridPath, setGridPath] = useState<GridDirection[]>([]);
  const [conditions, setConditions] = useState<Record<string, string>>({});
  const [nestedConditions, setNestedConditions] = useState<Record<string, string>>({});
  const [loopValue, setLoopValue] = useState<LoopBuilderValue>({
    mode: 'repeat',
    pattern: [],
    repeat: 1,
    condition: '',
    action: '',
    stopCondition: '',
    useLoop: true,
  });
  const [variables, setVariables] = useState<Record<string, string>>({});
  const [executionIndex, setExecutionIndex] = useState(0);
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2 | 3>(0);
  const [hintMessage, setHintMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{
    success: boolean;
    score: number;
    stars: number;
    feedback: string;
  } | null>(null);

  useEffect(() => {
    if (!definition) return;
    const engine = new MissionEngine();
    engine.load(definition);
    engineRef.current = engine;
    setStartedAt(Date.now());
    setSequence([]);
    setGridPath([]);
    setConditions({});
    setNestedConditions({});
    setLoopValue({
      mode: definition.id === 'g1-p13-m3' ? 'while' : 'repeat',
      pattern: [],
      repeat: 1,
      condition: '',
      action: '',
      stopCondition: '',
      useLoop: true,
    });
    const initialVariables: Record<string, string> = {};
    for (const field of config.variableFields) {
      initialVariables[field] = '';
    }
    setVariables(initialVariables);
    setExecutionIndex(0);
    setHintLevel(0);
    setHintMessage('');
    setError('');
    setResult(null);
  }, [config.variableFields, definition]);

  if (!definition) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <PotoText variant="h2">Mission introuvable</PotoText>
        <PotoButton label="Retour" variant="ghost" onPress={() => router.back()} />
      </View>
    );
  }

  const droppedBlocks = sequence.map((value, index) => {
    const block = config.blocks.find((item) => item.value === value);
    return block ?? { id: `${value}-${index}`, label: value, value };
  });

  const buildSolution = (): Record<string, unknown> => {
    if (definition.type === 'grid-movement') {
      return { path: gridPath };
    }

    if (definition.type === 'condition-builder') {
      if (definition.id === 'g1-p12-m4') {
        const serializedConditions = Object.entries(conditions)
          .filter(([, value]) => value.length > 0)
          .map(([input, value]) => `${input}_${value}`);
        return { conditions: serializedConditions };
      }

      return { conditions };
    }

    if (definition.type === 'loop-builder') {
      if (definition.id === 'g1-p13-m3') {
        return {
          whileLoop: {
            condition: loopValue.condition,
            action: loopValue.action,
            stopCondition: loopValue.stopCondition,
          },
        };
      }

      const expanded = Array.from({ length: loopValue.repeat }, () => loopValue.pattern).flat();
      return {
        loop: {
          pattern: loopValue.pattern,
          repeat: loopValue.repeat,
          expanded,
          useLoop: loopValue.useLoop,
        },
        sequence,
      };
    }

    if (definition.type === 'variable-manager') {
      const parsedVariables: Record<string, unknown> = {};
      for (const [name, value] of Object.entries(variables)) {
        if (definition.id === 'g1-p14-m2' && name === 'events') {
          parsedVariables[name] = value
            .split(',')
            .map((entry) => entry.trim())
            .filter((entry) => entry.length > 0);
        } else {
          parsedVariables[name] = parseVariableValue(value);
        }
      }
      return { variables: parsedVariables };
    }

    return { sequence };
  };

  const handleRequestHint = () => {
    if (!engineRef.current) return;
    if (hintLevel >= 3) return;

    const nextLevel = (hintLevel + 1) as 1 | 2 | 3;
    const hint = engineRef.current.getHint(nextLevel);
    setHintLevel(nextLevel);
    setHintMessage(hint.message);
  };

  const handleSubmit = async () => {
    if (!engineRef.current) return;
    setSubmitting(true);
    setError('');
    setResult(null);

    const solution = buildSolution();
    const elapsed = Math.max(1, Math.round((Date.now() - startedAt) / 1000));

    try {
      engineRef.current.load(definition);
      engineRef.current.executeAction({
        type: 'set-solution',
        payload: solution as Record<string, unknown>,
      });
      for (let level = 1; level <= hintLevel; level += 1) {
        engineRef.current.getHint(level as 1 | 2 | 3);
      }
      engineRef.current.setElapsedTime(elapsed);
      const localValidation = engineRef.current.validate();
      const localScore = engineRef.current.getScore();

      const remote = await submitMission({
        galaxyId,
        planetId,
        missionId,
        solution,
        timeSpent: elapsed,
        hintsUsed: hintLevel,
      });

      setResult({
        success: remote.success,
        score: remote.score.score,
        stars: remote.score.stars,
        feedback: remote.validation.feedback || localValidation.feedback,
      });

      if (!remote.success && !localValidation.success) {
        setError('Solution incorrecte, ajuste ton programme.');
      }

      if (remote.success) {
        setHintMessage(
          `Mission validee ! XP gagne: ${remote.progression?.xpGained ?? localScore.xpReward}`,
        );
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Soumission impossible');
    } finally {
      setSubmitting(false);
    }
  };

  const addBlockToSequence = (block: CodeBlockItem) => {
    setSequence((previous) => [...previous, block.value]);
  };

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { backgroundColor: theme.colors.background }]}
      testID="screen-mission"
    >
      <PotoText variant="h1">{definition.title}</PotoText>
      <PotoText variant="caption" color={theme.colors.textMuted}>
        {definition.instructions.join(' ')}
      </PotoText>

      {definition.type === 'sequence-builder' || definition.type === 'free-form' ? (
        <View style={styles.section}>
          <CodeBlockPalette blocks={config.blocks} onSelect={addBlockToSequence} />
          <DragDropZone
            blocks={config.blocks}
            droppedBlocks={droppedBlocks}
            onDrop={addBlockToSequence}
            onHapticFeedback={() => setHintMessage('Bloc ajoute avec snap feedback.')}
          />
          <SequenceTimeline sequence={sequence} onChange={setSequence} />
          <ExecutionVisualizer
            blocks={sequence}
            currentIndex={executionIndex}
            onStepChange={setExecutionIndex}
          />
          <PotoButton label="Vider la sequence" variant="ghost" onPress={() => setSequence([])} />
        </View>
      ) : null}

      {definition.type === 'grid-movement' ? (
        <View style={styles.section}>
          <GridWorld
            width={5}
            height={5}
            start={{ x: 0, y: 4 }}
            goal={{ x: 4, y: 0 }}
            obstacles={[
              { x: 1, y: 4 },
              { x: 1, y: 3 },
              { x: 2, y: 3 },
              { x: 3, y: 1 },
            ]}
            path={gridPath}
            onChangePath={setGridPath}
          />
          <PotoButton
            label="Reinitialiser le chemin"
            variant="ghost"
            onPress={() => setGridPath([])}
          />
        </View>
      ) : null}

      {definition.type === 'condition-builder' ? (
        <View style={styles.section}>
          <ConditionBuilder
            inputs={config.conditionInputs}
            actions={config.conditionActions}
            conditions={conditions}
            onChange={setConditions}
            nestedConditions={
              config.nestedInputs.length > 0
                ? config.nestedInputs.reduce<Record<string, string>>((accumulator, input) => {
                    accumulator[input] = nestedConditions[input] ?? '';
                    return accumulator;
                  }, {})
                : undefined
            }
            onChangeNested={config.nestedInputs.length > 0 ? setNestedConditions : undefined}
          />
        </View>
      ) : null}

      {definition.type === 'loop-builder' ? (
        <View style={styles.section}>
          <LoopBuilder
            value={loopValue}
            availableActions={config.loopActions}
            availableConditions={config.loopConditions}
            onChange={setLoopValue}
          />
          {definition.id === 'g1-p13-m2' ? (
            <Pressable
              style={styles.switchButton}
              onPress={() =>
                setLoopValue((previous) => ({
                  ...previous,
                  useLoop: !previous.useLoop,
                }))
              }
              testID="garden-use-loop-toggle"
            >
              <PotoText variant="caption">
                Mode {loopValue.useLoop ? 'avec boucle' : 'sans boucle'}
              </PotoText>
            </Pressable>
          ) : null}
          {!loopValue.useLoop && definition.id === 'g1-p13-m2' ? (
            <View style={styles.section}>
              <CodeBlockPalette blocks={config.blocks} onSelect={addBlockToSequence} />
              <SequenceTimeline sequence={sequence} onChange={setSequence} />
            </View>
          ) : null}
        </View>
      ) : null}

      {definition.type === 'variable-manager' ? (
        <View style={styles.section}>
          {config.variableFields.map((field) => (
            <VariableBox
              key={field}
              name={field}
              value={variables[field] ?? ''}
              onChange={(value) => setVariables((previous) => ({ ...previous, [field]: value }))}
            />
          ))}
        </View>
      ) : null}

      <View style={styles.actions}>
        <PotoButton
          label={hintLevel >= 3 ? 'Aide max atteinte' : 'Demander un indice'}
          variant="ghost"
          onPress={handleRequestHint}
          disabled={hintLevel >= 3}
          testID="mission-hint-button"
        />
        <PotoButton
          label={submitting ? 'Validation...' : 'Valider la mission'}
          onPress={() => void handleSubmit()}
          disabled={submitting}
          testID="mission-submit-button"
        />
      </View>

      {submitting ? <ActivityIndicator color={theme.colors.primary} /> : null}
      {hintMessage ? (
        <PotoText variant="caption" color={theme.colors.textMuted} testID="mission-hint-message">
          {hintMessage}
        </PotoText>
      ) : null}
      {error ? (
        <PotoText variant="caption" color={theme.colors.alert} testID="mission-error">
          {error}
        </PotoText>
      ) : null}

      {result ? (
        <View style={styles.resultCard} testID="mission-result">
          <PotoBotDisplay
            color={result.success ? theme.colors.success : theme.colors.alert}
            accessories={{ antenna: true }}
            size={120}
          />
          <PotoText variant="h3">
            {result.success ? 'Mission reussie !' : 'Mission a corriger'}
          </PotoText>
          <PotoText variant="body">Score: {result.score}</PotoText>
          <PotoStarRating rating={(result.stars > 3 ? 3 : result.stars) as 0 | 1 | 2 | 3} />
          <PotoText variant="caption" color={theme.colors.textMuted}>
            {result.feedback}
          </PotoText>
          <PotoButton label="Retour aux missions" variant="ghost" onPress={() => router.back()} />
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 20,
  },
  section: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.3)',
    padding: 10,
    gap: 8,
  },
  actions: {
    gap: 8,
  },
  resultCard: {
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(245,158,11,0.4)',
    padding: 12,
    gap: 8,
    backgroundColor: 'rgba(245,158,11,0.1)',
  },
  switchButton: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.6)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },
});
