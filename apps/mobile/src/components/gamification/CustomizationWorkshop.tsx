import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { PotoBotDisplay, PotoButton, PotoText, useTheme } from '@potobot/ui';
import type { InventoryApiItem, InventoryResponse } from '../../services/api';

type EquippedState = InventoryResponse['equipped'];

interface CustomizationWorkshopProps {
  items: InventoryApiItem[];
  equipped: EquippedState;
  onEquip: (itemId: string) => Promise<void> | void;
  onSave?: (equipped: EquippedState) => void;
}

const tabs: Array<{ id: InventoryApiItem['type']; label: string }> = [
  { id: 'hat', label: 'Chapeaux' },
  { id: 'glasses', label: 'Lunettes' },
  { id: 'antenna', label: 'Antennes' },
  { id: 'color', label: 'Couleurs' },
  { id: 'expression', label: 'Expressions' },
  { id: 'dance', label: 'Danses' },
  { id: 'background', label: 'Fonds' },
];

function applyPreview(equipped: EquippedState, item: InventoryApiItem): EquippedState {
  switch (item.type) {
    case 'hat':
      return { ...equipped, hat: item.id };
    case 'glasses':
      return { ...equipped, glasses: item.id };
    case 'antenna':
      return { ...equipped, antenna: item.id };
    case 'color':
      return { ...equipped, color: item.id };
    case 'expression':
      return { ...equipped, expression: item.id };
    case 'dance':
      return { ...equipped, dance: item.id };
    case 'background':
      return { ...equipped, background: item.id };
    default:
      return equipped;
  }
}

export function CustomizationWorkshop({
  items,
  equipped,
  onEquip,
  onSave,
}: CustomizationWorkshopProps) {
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState<InventoryApiItem['type']>('hat');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [preview, setPreview] = useState<EquippedState>(equipped);

  const visibleItems = useMemo(
    () => items.filter((item) => item.type === activeTab),
    [activeTab, items],
  );

  const previewColor =
    preview.color && preview.color.startsWith('#') ? preview.color : theme.colors.primary;

  return (
    <View style={styles.container}>
      <PotoText variant="h2">Atelier de personnalisation</PotoText>

      <View style={styles.previewArea}>
        <PotoBotDisplay
          size={170}
          color={previewColor}
          accessories={{
            hat: Boolean(preview.hat),
            glasses: Boolean(preview.glasses),
            antenna: Boolean(preview.antenna),
          }}
          testID="workshop-preview-bot"
        />
        <PotoText variant="caption" testID="workshop-preview-hat">
          Chapeau: {preview.hat ?? 'Aucun'}
        </PotoText>
        <PotoText variant="caption" testID="workshop-preview-glasses">
          Lunettes: {preview.glasses ?? 'Aucune'}
        </PotoText>
        <PotoText variant="caption" testID="workshop-preview-color">
          Couleur: {preview.color}
        </PotoText>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.tabs}>
          {tabs.map((tab) => (
            <Pressable
              key={tab.id}
              style={[
                styles.tab,
                {
                  borderColor: activeTab === tab.id ? theme.colors.primary : '#374151',
                },
              ]}
              onPress={() => setActiveTab(tab.id)}
              testID={`workshop-tab-${tab.id}`}
            >
              <PotoText variant="caption">{tab.label}</PotoText>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <View style={styles.grid}>
        {visibleItems.map((item) => {
          const selected = selectedItemId === item.id;
          const locked = !item.unlocked;
          return (
            <Pressable
              key={item.id}
              onPress={() => {
                if (locked) return;
                setSelectedItemId(item.id);
                setPreview((prev) => applyPreview(prev, item));
              }}
              style={[
                styles.item,
                {
                  opacity: locked ? 0.55 : 1,
                  borderColor: selected ? theme.colors.primary : '#4B5563',
                  backgroundColor:
                    item.rarity === 'common' ? 'rgba(30,41,59,0.35)' : 'rgba(245,158,11,0.18)',
                },
              ]}
              testID={`workshop-item-${item.id}`}
            >
              <PotoText variant="caption">{item.name}</PotoText>
              <PotoText variant="caption">{item.rarity}</PotoText>
              {!item.unlocked ? (
                <PotoText
                  variant="caption"
                  color={theme.colors.warning}
                  testID={`workshop-item-condition-${item.id}`}
                >
                  {item.unlockCondition}
                </PotoText>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      <PotoButton
        label="Sauvegarder"
        onPress={() => {
          if (selectedItemId) {
            void onEquip(selectedItemId);
          }
          onSave?.(preview);
        }}
        testID="workshop-save"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  previewArea: {
    alignItems: 'center',
    gap: 6,
    borderRadius: 14,
    padding: 10,
    backgroundColor: 'rgba(56,189,248,0.14)',
  },
  tabs: {
    flexDirection: 'row',
    gap: 8,
  },
  tab: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  item: {
    width: 140,
    borderWidth: 1,
    borderRadius: 10,
    padding: 8,
    gap: 3,
  },
});
