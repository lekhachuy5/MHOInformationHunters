import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

const STORAGE_KEY = 'mho-patch';

interface PatchContextValue {
  /** null = patch hiện tại (current_patch) */
  patch: string | null;
  setPatch: (version: string | null) => void;
}

const PatchContext = createContext<PatchContextValue | null>(null);

function readInitial(): string | null {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function PatchProvider({ children }: { children: ReactNode }) {
  const [patch, setPatchState] = useState<string | null>(readInitial);

  const value = useMemo<PatchContextValue>(
    () => ({
      patch,
      setPatch: (version) => {
        setPatchState(version);
        try {
          if (version) sessionStorage.setItem(STORAGE_KEY, version);
          else sessionStorage.removeItem(STORAGE_KEY);
        } catch {
          /* bỏ qua */
        }
      },
    }),
    [patch],
  );

  return <PatchContext.Provider value={value}>{children}</PatchContext.Provider>;
}

export function usePatch(): PatchContextValue {
  const ctx = useContext(PatchContext);
  if (!ctx) throw new Error('usePatch phải nằm trong <PatchProvider>');
  return ctx;
}
