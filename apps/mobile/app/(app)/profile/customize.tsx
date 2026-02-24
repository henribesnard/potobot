import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet } from 'react-native';
import { PotoText, useTheme } from '@potobot/ui';
import { CustomizationWorkshop } from '../../../src/components/gamification';
import {
  equipInventoryItem,
  getInventory,
  type InventoryApiItem,
  type InventoryResponse,
} from '../../../src/services/api';

const EMPTY_EQUIPPED: InventoryResponse['equipped'] = {
  hat: null,
  glasses: null,
  antenna: null,
  color: '#7C3AED',
  expression: null,
  dance: null,
  background: null,
};

export default function CustomizeScreen() {
  const { theme } = useTheme();
  const [items, setItems] = useState<InventoryApiItem[]>([]);
  const [equipped, setEquipped] = useState<InventoryResponse['equipped']>(EMPTY_EQUIPPED);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const response = await getInventory();
        if (!mounted) return;
        setItems(response.items);
        setEquipped(response.equipped);
        setError(null);
      } catch (loadError) {
        if (!mounted) return;
        setError(loadError instanceof Error ? loadError.message : 'Chargement impossible');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    void load();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <PotoText variant="h1">Atelier</PotoText>
      {loading ? <ActivityIndicator color={theme.colors.primary} /> : null}
      <CustomizationWorkshop
        items={items}
        equipped={equipped}
        onEquip={async (itemId) => {
          const next = await equipInventoryItem(itemId);
          setEquipped(next);
        }}
        onSave={(next) => setEquipped(next)}
      />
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
});
