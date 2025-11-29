import type { SignalData } from "./store"

let lastX = 15
let lastY = 10
let lastDom = -65

export function generateMockSignal(): SignalData {
  // Smooth random walk for position (constrained to house bounds: 0-30, 0-20)
  const xStep = (Math.random() - 0.5) * 2
  const yStep = (Math.random() - 0.5) * 2

  lastX = Math.max(1, Math.min(29, lastX + xStep))
  lastY = Math.max(1, Math.min(19, lastY + yStep))

  // Smooth random walk for dBm (-45 to -95)
  const dBmStep = (Math.random() - 0.5) * 4
  lastDom = Math.max(-95, Math.min(-45, lastDom + dBmStep))

  return {
    dBm: Math.round(lastDom),
    x: Math.round(lastX * 10) / 10,
    y: Math.round(lastY * 10) / 10,
    timestamp: Date.now(),
  }
}

export function getSignalQuality(dBm: number): "excellent" | "good" | "fair" | "poor" {
  if (dBm >= -60) return "excellent"
  if (dBm >= -70) return "good"
  if (dBm >= -85) return "fair"
  return "poor"
}

export function getSignalColor(dBm: number): string {
  if (dBm >= -60) return "#22c55e" // green
  if (dBm >= -70) return "#eab308" // yellow
  if (dBm < -85) return "#ef4444" // red
  return "#f97316" // orange
}
