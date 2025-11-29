"use client"

import { Header } from "@/components/header"
import { HouseScene } from "@/components/house-scene"
import { useWebSocketContext } from "@/lib/websocket-provider"
import { useSignalStore } from "@/lib/store"
import { getSignalQuality, getSignalColor } from "@/lib/mock-signal"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Maximize2, Radio } from "lucide-react"
import Link from "next/link"
import { useEffect } from "react"

export default function MapPage() {
  const { connectionStatus, onSignalUpdate } = useWebSocketContext()
  const addSignal = useSignalStore((state) => state.addSignal)
  const clearData = useSignalStore((state) => state.clearData)
  const currentSignal = useSignalStore((state) => state.currentSignal)

  // Clear data when phone disconnects
  useEffect(() => {
    if (!connectionStatus.phoneConnected) {
      clearData()
    }
  }, [connectionStatus.phoneConnected, clearData])

  // Listen for WebSocket signal updates
  useEffect(() => {
    const cleanup = onSignalUpdate?.((data) => {
      console.log('[Map] Received signal:', data)
      addSignal(data)
    })
    return cleanup
  }, [onSignalUpdate, addSignal])

  return (
    <div className="h-screen w-screen bg-[#0a0a0a] overflow-hidden flex flex-col">
      <Header />

      {/* Main 3D View */}
      <div className="flex-1 relative">
        <HouseScene />

        {/* Overlay UI */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Top Left - Signal Info */}
          <div className="absolute top-6 left-6 pointer-events-auto">
            <div className="bg-black/90 backdrop-blur-xl border-2 border-cyan-500/30 rounded-2xl p-6 min-w-[320px] shadow-2xl shadow-cyan-500/20">
              <div className="flex items-center gap-3 mb-5">
                <div className="p-2 bg-cyan-500/20 rounded-lg">
                  <Radio className="w-6 h-6 text-cyan-400" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white font-mono">LIVE SIGNAL</h2>
                  <div className="flex items-center gap-2 mt-0.5">
                    <div className={`w-2 h-2 rounded-full ${currentSignal ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
                    <span className="text-xs text-white/50 font-mono">{currentSignal ? 'ACTIVE' : 'NO DATA'}</span>
                  </div>
                </div>
              </div>

              {currentSignal ? (
                <>
                  <div className="space-y-5">
                    {/* Signal Strength with Progress Bar */}
                    <div>
                      <div className="text-xs text-white/40 uppercase tracking-wider mb-2 font-mono">Signal Strength</div>
                      <div className="flex items-baseline gap-2 mb-2">
                        <span className={`text-5xl font-bold font-mono ${getSignalColor(currentSignal.dBm)}`}>
                          {currentSignal.dBm}
                        </span>
                        <span className="text-white/50 text-lg font-mono">dBm</span>
                      </div>
                      {/* Signal Quality Bar */}
                      <div className="relative h-2 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${getSignalColor(currentSignal.dBm).replace('text-', 'bg-')} transition-all duration-500`}
                          style={{ width: `${Math.min(100, Math.max(0, (currentSignal.dBm + 90) / 60 * 100))}%` }}
                        />
                      </div>
                      <div className={`text-sm mt-2 font-bold ${getSignalColor(currentSignal.dBm)}`}>
                        ● {getSignalQuality(currentSignal.dBm).toUpperCase()}
                      </div>
                    </div>

                    {/* Position with Visual Indicators */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-cyan-500/10 rounded-xl p-3 border border-cyan-500/30">
                        <div className="text-xs text-cyan-400 uppercase tracking-wider mb-1 font-mono">X Axis</div>
                        <div className="text-2xl font-bold text-cyan-400 font-mono">
                          {currentSignal.x.toFixed(1)}m
                        </div>
                      </div>
                      <div className="bg-blue-500/10 rounded-xl p-3 border border-blue-500/30">
                        <div className="text-xs text-blue-400 uppercase tracking-wider mb-1 font-mono">Y Axis</div>
                        <div className="text-2xl font-bold text-blue-400 font-mono">
                          {currentSignal.y.toFixed(1)}m
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <div className="text-white/20 text-sm font-mono">Waiting for signal data...</div>
                  <div className="text-white/10 text-xs font-mono mt-2">Start transmitting from phone</div>
                </div>
              )}
            </div>
          </div>

          {/* Top Right - Signal Legend */}
          <div className="absolute top-6 right-6 pointer-events-auto">
            <div className="bg-black/90 backdrop-blur-xl border-2 border-white/20 rounded-2xl p-6 min-w-[260px] shadow-2xl">
              <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-wider font-mono flex items-center gap-2">
                <div className="w-1 h-4 bg-cyan-400 rounded" />
                Signal Quality
              </h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 group hover:bg-white/5 p-2 rounded-lg transition-all">
                  <div className="w-5 h-5 rounded-full bg-green-400 shadow-lg shadow-green-400/50" />
                  <div>
                    <div className="text-sm text-white font-mono font-medium">Excellent</div>
                    <div className="text-xs text-white/40 font-mono">-30 to -50 dBm</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 group hover:bg-white/5 p-2 rounded-lg transition-all">
                  <div className="w-5 h-5 rounded-full bg-cyan-400 shadow-lg shadow-cyan-400/50" />
                  <div>
                    <div className="text-sm text-white font-mono font-medium">Good</div>
                    <div className="text-xs text-white/40 font-mono">-50 to -65 dBm</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 group hover:bg-white/5 p-2 rounded-lg transition-all">
                  <div className="w-5 h-5 rounded-full bg-yellow-400 shadow-lg shadow-yellow-400/50" />
                  <div>
                    <div className="text-sm text-white font-mono font-medium">Fair</div>
                    <div className="text-xs text-white/40 font-mono">-65 to -75 dBm</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 group hover:bg-white/5 p-2 rounded-lg transition-all">
                  <div className="w-5 h-5 rounded-full bg-red-400 shadow-lg shadow-red-400/50" />
                  <div>
                    <div className="text-sm text-white font-mono font-medium">Poor</div>
                    <div className="text-xs text-white/40 font-mono">-75 to -90 dBm</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Left - Back Button */}
          <div className="absolute bottom-6 left-6 pointer-events-auto">
            <Link href="/dashboard">
              <Button
                variant="outline"
                className="bg-black/90 border-white/20 text-white hover:bg-cyan-500/10 hover:border-cyan-500/50 hover:text-cyan-400 transition-all duration-300 font-mono text-xs uppercase tracking-wider backdrop-blur-xl"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Return to Dashboard
              </Button>
            </Link>
          </div>

          {/* Bottom Right Info */}
          <div className="absolute bottom-6 right-6 flex items-center gap-3 px-4 py-2 rounded-lg bg-black/90 border border-white/10 backdrop-blur-xl pointer-events-auto">
            <Maximize2 className="w-3 h-3 text-white/40" />
            <span className="text-[10px] font-mono text-white/40 uppercase tracking-wider">3D Visualization Active</span>
          </div>
        </div>
      </div>

      {/* SCADA-Style Disconnection Overlay */}
      {!connectionStatus.phoneConnected && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center animate-fade-in">
          <div className="text-center space-y-8 animate-scale-in">
            <div className="relative">
              <div className="w-40 h-40 mx-auto rounded-full border-4 border-red-500/30 flex items-center justify-center animate-pulse">
                <Radio className="w-20 h-20 text-red-500" />
              </div>
              <div className="absolute inset-0 w-40 h-40 mx-auto rounded-full border-4 border-red-500 animate-ping opacity-20" />
              <div className="absolute inset-0 w-40 h-40 mx-auto rounded-full border-2 border-red-500/50" style={{ animation: 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite', animationDelay: '0.5s' }} />
            </div>
            <div>
              <h2 className="text-5xl font-bold text-red-500 mb-3 tracking-widest font-mono">SIGNAL LOST</h2>
              <p className="text-white/60 text-xl font-mono">3D MAP OFFLINE</p>
              <p className="text-white/40 text-sm mt-2 font-mono">Awaiting phone controller connection...</p>
            </div>
            <div className="flex items-center justify-center gap-3 text-white/40 text-sm font-mono">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span>NO DATA</span>
              </div>
              <span className="text-white/20">|</span>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-red-500/50" />
                <span>STANDBY MODE</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
