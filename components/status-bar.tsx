"use client"

import { useSignalStore } from "@/lib/store"
import { getSignalQuality } from "@/lib/mock-signal"
import { Card } from "@/components/ui/card"
import { Activity, Signal, Wifi } from "lucide-react"
import { memo } from "react"

function StatusBarComponent() {
  const currentSignal = useSignalStore((state) => state.currentSignal)
  const getAverageDom = useSignalStore((state) => state.getAverageDom)
  const getStability = useSignalStore((state) => state.getStability)

  const average = getAverageDom()
  const stability = Math.round(getStability())
  const quality = currentSignal ? getSignalQuality(currentSignal.dBm) : "unknown"

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card className="p-6 bg-white/5 border-white/10 backdrop-blur-md text-white transition-all duration-300 hover:shadow-xl hover:-translate-y-1 animate-fade-in-up will-change-transform">
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm text-white/60 font-medium">Current Signal</div>
          <div className="p-2 rounded-lg bg-cyan-500/10">
            <Wifi className="w-4 h-4 text-cyan-400" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-bold tracking-tight transition-all duration-300 ease-out">
            {currentSignal?.dBm ?? "-"}
          </span>
          <span className="text-sm text-white/40 font-medium">dBm</span>
        </div>
        <div className="mt-3 inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-white/10 text-white/80 capitalize border border-white/5 transition-all duration-300 ease-out">
          {quality} Quality
        </div>
      </Card>

      <Card className="p-6 bg-white/5 border-white/10 backdrop-blur-md text-white transition-all duration-300 hover:shadow-xl hover:-translate-y-1 animate-fade-in-up delay-100 will-change-transform">
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm text-white/60 font-medium">Average (30s)</div>
          <div className="p-2 rounded-lg bg-blue-500/10">
            <Signal className="w-4 h-4 text-blue-400" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-bold tracking-tight transition-all duration-300 ease-out">{average}</span>
          <span className="text-sm text-white/40 font-medium">dBm</span>
        </div>
        <div className="mt-3 text-xs text-white/40">
          Smoothed over last 30 seconds
        </div>
      </Card>

      <Card className="p-6 bg-white/5 border-white/10 backdrop-blur-md text-white transition-all duration-300 hover:shadow-xl hover:-translate-y-1 animate-fade-in-up delay-200 will-change-transform">
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm text-white/60 font-medium">Signal Stability</div>
          <div className="p-2 rounded-lg bg-purple-500/10">
            <Activity className="w-4 h-4 text-purple-400" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-bold tracking-tight transition-all duration-300 ease-out">{stability}%</span>
        </div>
        <div className="h-2 mt-4 w-full bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-cyan-500 transition-all duration-700 ease-out relative will-change-transform"
            style={{ width: `${stability}%` }}
          >
            <div className="absolute inset-0 bg-white/20 animate-pulse" />
          </div>
        </div>
      </Card>
    </div>
  )
}

export const StatusBar = memo(StatusBarComponent)
