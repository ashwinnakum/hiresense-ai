import { createContext, useEffect, useReducer, type Dispatch, type ReactNode } from "react"
import type { AppData } from "@/types"
import { createSeedData } from "@/data/seed"
import { readStorage, writeStorage } from "@/hooks/useLocalStorage"
import { reducer, type Action } from "./reducer"

/** Versioned key: bump it if the data shape changes, so old data is ignored safely. */
export const STORAGE_KEY = "hiresense:v1"

function isAppData(v: unknown): v is AppData {
  if (!v || typeof v !== "object") return false
  const d = v as Record<string, unknown>
  return ["jobs", "candidates", "applications", "interviews"].every((k) => Array.isArray(d[k]))
}

export const AppStateContext = createContext<AppData | null>(null)
export const AppDispatchContext = createContext<Dispatch<Action> | null>(null)

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, () =>
    readStorage(STORAGE_KEY, createSeedData, isAppData)
  )

  useEffect(() => {
    writeStorage(STORAGE_KEY, state)
  }, [state])

  return (
    <AppStateContext.Provider value={state}>
      <AppDispatchContext.Provider value={dispatch}>{children}</AppDispatchContext.Provider>
    </AppStateContext.Provider>
  )
}
