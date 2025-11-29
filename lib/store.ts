import { create } from "zustand"
import type { SignalData } from "./types/signal"

interface SignalStore {
  currentSignal: SignalData | null
  history: SignalData[]
  addSignal: (signal: SignalData) => void
  clearData: () => void
  getAverageDom: () => number
  getStability: () => number
}

export const useSignalStore = create<SignalStore>((set, get) => ({
  currentSignal: null,
  history: [],
  addSignal: (signal: SignalData) =>
    set((state) => {
      const newHistory = [...state.history, signal].slice(-30) // Keep last 30 seconds
      return {
        currentSignal: signal,
        history: newHistory,
      }
    }),
  clearData: () =>
    set({
      currentSignal: null,
      history: [],
    }),
  getAverageDom: () => {
    const { history } = get()
    if (history.length === 0) return 0
    const sum = history.reduce((acc, s) => acc + s.dBm, 0)
    return Math.round(sum / history.length)
  },
  getStability: () => {
    const { history } = get()
    if (history.length < 2) return 100
    const dBmValues = history.map((s) => s.dBm)
    const mean = dBmValues.reduce((a, b) => a + b, 0) / dBmValues.length
    const variance = dBmValues.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / dBmValues.length
    const stdDev = Math.sqrt(variance)
    // Convert std deviation to stability percentage (lower variation = higher stability)
    return Math.max(0, Math.min(100, 100 - stdDev * 2))
  },
}))
