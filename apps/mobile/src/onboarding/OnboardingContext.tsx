import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { starterBots } from '@potobot/shared';
import type { OnboardingState } from './types';

const initialState: OnboardingState = {
  username: '',
  displayName: '',
  pseudonymMode: 'preset',
  selectedCategory: 'animals',
  starterBotId: starterBots[0].id,
  potobotName: starterBots[0].name,
};

interface OnboardingContextValue {
  state: OnboardingState;
  updateState: (patch: Partial<OnboardingState>) => void;
  resetState: () => void;
}

const OnboardingContext = createContext<OnboardingContextValue | undefined>(undefined);

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<OnboardingState>(initialState);

  const updateState = useCallback((patch: Partial<OnboardingState>) => {
    setState((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetState = useCallback(() => {
    setState(initialState);
  }, []);

  const value = useMemo(
    () => ({
      state,
      updateState,
      resetState,
    }),
    [state, updateState, resetState],
  );

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

export function useOnboarding() {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error('useOnboarding must be used within an OnboardingProvider');
  }
  return context;
}
