import React, { createContext, useContext, useState, ReactNode } from 'react';

export type RuneState = 'landing' | 'fullscale' | 'interact' | 'activated' | 'selecting' | 'transitioning';
export type BrandSelection = 'sindrok' | 'skald' | null;

interface RuneContextType {
  state: RuneState;
  setState: (state: RuneState) => void;
  selectedBrand: BrandSelection;
  setSelectedBrand: (brand: BrandSelection) => void;
}

const RuneContext = createContext<RuneContextType | undefined>(undefined);

export function RuneStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<RuneState>('landing');
  const [selectedBrand, setSelectedBrand] = useState<BrandSelection>(null);

  return (
    <RuneContext.Provider value={{ state, setState, selectedBrand, setSelectedBrand }}>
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
