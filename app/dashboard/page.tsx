"use client"

import { Header } from "@/components/header"
import { StatusBar } from "@/components/status-bar"
import { SignalChart } from "@/components/signal-chart"
import { LogsPanel } from "@/components/logs-panel"
import { useWebSocketContext } from "@/lib/websocket-provider"
import { useSignalStore } from "@/lib/store"
import Link from "next/link"
import { useState, useEffect } from "react"
import { BarChart3, Settings, Map as MapIcon, Wifi, Activity } from "lucide-react"

export default function DashboardPage() {
  const { connectionStatus, onSignalUpdate } = useWebSocketContext()
  const addSignal = useSignalStore((state) => state.addSignal)
  const clearData = useSignalStore((state) => state.clearData)
  const [activeNav, setActiveNav] = useState("real-time-map")
  const history = useSignalStore((state) => state.history)

  // Clear data when phone disconnects
  useEffect(() => {
    if (!connectionStatus.phoneConnected) {
      clearData()
    }
  }, [connectionStatus.phoneConnected, clearData])

  // Listen for WebSocket signal updates
  useEffect(() => {
    const cleanup = onSignalUpdate?.((data) => {
      console.log('Received signal:', data)
      addSignal(data)
    })
    return cleanup
  }, [onSignalUpdate, addSignal])

  const navItems = [
    { id: "real-time-map", label: "Overview", icon: BarChart3 },
    { id: "analytics", label: "Analytics", icon: Wifi },
    { id: "settings", label: "Settings", icon: Settings },
  ]

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white selection:bg-cyan-500/30">
      <Header />

      {/* Background Effects */}
      <div className="fixed inset-0 -z-10 pointer-events-none">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-500/5 rounded-full" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/5 rounded-full" />
      </div>

      <div className="flex pt-20">
        {/* Sidebar */}
        <aside className="hidden md:flex w-64 flex-col fixed left-0 top-20 bottom-0 p-6 gap-4">
          <div className="p-4 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md h-full flex flex-col">
            <div className="space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveNav(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${activeNav === item.id
                      ? "bg-cyan-500 text-black border border-cyan-500"
                      : "text-white/60 hover:bg-white/5 hover:text-white border border-transparent"
                      }`}
                  >
                    <Icon className={`w-5 h-5 ${activeNav === item.id ? "text-black" : "text-white/40 group-hover:text-white"}`} />
                    <span className="font-medium">{item.label}</span>
                  </button>
                )
              })}
            </div>

            <div className="mt-auto pt-6 border-t border-white/10">
              <div className="p-4 rounded-xl bg-black/20 border border-white/5">
                <div className="text-xs text-white/40 uppercase tracking-wider mb-2">System Status</div>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-white/70">Active Session</span>
                  <span className="text-green-400 font-mono">● Online</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/70">Data Points</span>
                  <span className="text-cyan-400 font-mono">{history.length}</span>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-8 md:ml-64">
          <div className="max-w-7xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-white">
                  Dashboard
                </h1>
                <p className="text-white/50 mt-1">Real-time network intelligence</p>
                <div className="flex items-center gap-3 mt-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${connectionStatus.connected ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
                    <span className="text-xs text-white/50">
                      {connectionStatus.connected ? 'Server Connected' : 'Server Disconnected'}
                    </span>
                  </div>
                  {connectionStatus.connected && (
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${connectionStatus.phoneConnected ? 'bg-cyan-400 animate-pulse' : 'bg-white/20'}`} />
                      <span className="text-xs text-white/50">
                        {connectionStatus.phoneConnected ? 'Phone Connected' : 'Waiting for phone...'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <Link
                href="/map"
                className="group px-6 py-2.5 rounded-lg bg-cyan-500 text-black hover:bg-cyan-400 transition-all font-medium flex items-center gap-2"
              >
                <MapIcon className="w-4 h-4" />
                <span>Launch 3D Map</span>
              </Link>
            </div>

            {/* Status Bar */}
            <StatusBar />

            {/* Charts and Logs */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <SignalChart />
              </div>
              <div className="lg:col-span-1">
                <LogsPanel />
              </div>
            </div>

            {/* Mobile Navigation */}
            <div className="md:hidden fixed bottom-6 left-4 right-4 z-40">
              <div className="bg-black/80 backdrop-blur-xl border border-white/10 rounded-2xl p-2 flex justify-around shadow-2xl">
                {navItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveNav(item.id)}
                      className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${activeNav === item.id ? "text-cyan-400" : "text-white/40"
                        }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="text-[10px] font-medium">{item.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </main>

        {/* SCADA-Style Disconnection Overlay */}
        {!connectionStatus.phoneConnected && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center animate-fade-in">
            <div className="text-center space-y-6 animate-scale-in">
              <div className="relative">
                <div className="w-32 h-32 mx-auto rounded-full border-4 border-red-500/30 flex items-center justify-center animate-pulse">
                  <Activity className="w-16 h-16 text-red-500" />
                </div>
                <div className="absolute inset-0 w-32 h-32 mx-auto rounded-full border-4 border-red-500 animate-ping opacity-20" />
              </div>
              <div>
                <h2 className="text-4xl font-bold text-red-500 mb-2 tracking-wider">CONNECTION LOST</h2>
                <p className="text-white/60 text-lg">Waiting for phone controller...</p>
              </div>
              <div className="flex items-center justify-center gap-2 text-white/40 text-sm">
                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span>No signal data</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
