"use client"

import { useSignalStore } from "@/lib/store"
import { Card } from "@/components/ui/card"
import { getSignalQuality } from "@/lib/mock-signal"
import { Download, ScrollText } from "lucide-react"
import { memo, useCallback } from "react"

function LogsPanelComponent() {
  const history = useSignalStore((state) => state.history)

  const recentLogs = history.slice(-8).reverse()

  const handleExport = useCallback(() => {
    const csv = history.map((s) => `${new Date(s.timestamp).toISOString()},${s.dBm},${s.x},${s.y}`).join("\n")
    const blob = new Blob([`timestamp,dBm,x,y\n${csv}`], {
      type: "text/csv",
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `signal-export-${Date.now()}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }, [history])

  return (
    <Card className="p-6 bg-white/5 border-white/10 backdrop-blur-md text-white h-full flex flex-col transition-all duration-300 hover:shadow-xl hover:-translate-y-1 animate-fade-in-up delay-400 will-change-transform">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-blue-500/10">
            <ScrollText className="w-4 h-4 text-blue-400" />
          </div>
          <h3 className="text-lg font-semibold">Event Log</h3>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 text-xs px-3 py-1.5 rounded-lg bg-white/10 hover:bg-cyan-500/20 transition-all duration-300 ease-out text-white/80 border border-white/5 hover:border-cyan-500/30"
        >
          <Download className="w-3 h-3" />
          Export CSV
        </button>
      </div>

      <div className="space-y-2 overflow-y-auto flex-1 pr-2 custom-scrollbar">
        {recentLogs.length === 0 ? (
          <div className="text-sm text-white/40 py-12 text-center border border-dashed border-white/10 rounded-xl animate-pulse">
            Waiting for signal data...
          </div>
        ) : (
          recentLogs.map((log, idx) => {
            const time = new Date(log.timestamp).toLocaleTimeString("en-US", {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
              hour12: false,
            })
            const quality = getSignalQuality(log.dBm)
            const qualityColor = {
              excellent: "text-green-400",
              good: "text-yellow-400",
              fair: "text-orange-400",
              poor: "text-red-400",
            }[quality]

            return (
              <div
                key={`${log.timestamp}-${idx}`}
                className="flex items-center justify-between text-sm p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300 ease-out border border-white/5 hover:border-white/10 animate-fade-in will-change-transform"
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <div className="font-mono text-xs text-white/40">{time}</div>
                <div className="flex items-center gap-3">
                  <span className={`font-semibold ${qualityColor} transition-all duration-300 ease-out`}>{log.dBm} dBm</span>
                  <span className="text-xs text-white/40 font-mono">
                    X:{log.x.toFixed(0)} Y:{log.y.toFixed(0)}
                  </span>
                </div>
              </div>
            )
          })
        )}
      </div>
    </Card>
  )
}

export const LogsPanel = memo(LogsPanelComponent)
