import React, { createContext, useContext, useState, ReactNode } from 'react';

export type RuneState = 'landing' | 'fullscale' | 'interact';

interface RuneContextType {
  state: RuneState;
  setState: (state: RuneState) => void;
  isScenePaused: boolean;
  setIsScenePaused: (paused: boolean) => void;
}

const RuneContext = createContext<RuneContextType | undefined>(undefined);

export function RuneStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<RuneState>('landing');
  const [isScenePaused, setIsScenePaused] = useState(false);

  return (
    <RuneContext.Provider value={{ state, setState, isScenePaused, setIsScenePaused }}>
      {children}
    </RuneContext.Provider>
  );
}

export function useRuneState() {
  const context = useContext(RuneContext);
  if (context === undefined) {
    throw new Error('useRuneState must be used within a RuneStateProvider');
  }
  return context;
}
