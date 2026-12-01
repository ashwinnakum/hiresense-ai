import { useEffect, useState } from "react"

/** Reads a JSON value once from localStorage and writes it back on every change. */
export function useLocalStorage<T>(key: string, initial: () => T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(key)
      return raw ? (JSON.parse(raw) as T) : initial()
    } catch {
      return initial()
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Storage full or blocked (private mode): the app keeps working in memory.
    }
  }, [key, value])

  return [value, setValue] as const
}

/** Loads a value from localStorage, falling back when missing or corrupt. */
export function readStorage<T>(key: string, fallback: () => T, isValid: (v: unknown) => v is T): T {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback()
    const parsed: unknown = JSON.parse(raw)
    return isValid(parsed) ? parsed : fallback()
  } catch {
    return fallback()
  }
}

export function writeStorage(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore: storage may be full or blocked.
  }
}
