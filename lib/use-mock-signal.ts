"use client"

import { useEffect } from "react"
import { useSignalStore } from "./store"
import { generateMockSignal } from "./mock-signal"

export function useMockSignal(enabled = true) {
  const addSignal = useSignalStore((state) => state.addSignal)

  useEffect(() => {
    if (!enabled) return

    // Initialize with first signal
    addSignal(generateMockSignal())

    // Update every 1 second
    const interval = setInterval(() => {
      addSignal(generateMockSignal())
    }, 1000)

    return () => clearInterval(interval)
  }, [enabled, addSignal])
}
