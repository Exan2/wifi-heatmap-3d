"use client"

import { useSignalStore } from "@/lib/store"
import { Card } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts"
import { memo, useMemo } from "react"

function SignalChartComponent() {
  const history = useSignalStore((state) => state.history)

  const chartData = useMemo(() =>
    history.map((signal, index) => ({
      index,
      dBm: signal.dBm,
      time: new Date(signal.timestamp).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }),
    })),
    [history]
  )

  return (
    <Card className="p-6 bg-white/5 border-white/10 backdrop-blur-md text-white h-full transition-all duration-300 hover:shadow-xl hover:-translate-y-1 animate-fade-in-up delay-300 will-change-transform">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold">Signal Strength History</h3>
          <p className="text-sm text-white/40 mt-1">Real-time dBm fluctuations</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-white/40">
          <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
          Live Data
        </div>
      </div>

      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorDbm" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis
              dataKey="time"
              tick={{ fontSize: 11, fill: "rgba(255,255,255,0.4)" }}
              axisLine={false}
              tickLine={false}
              dy={10}
            />
            <YAxis
              domain={[-95, -45]}
              tick={{ fontSize: 11, fill: "rgba(255,255,255,0.4)" }}
              axisLine={false}
              tickLine={false}
              dx={-10}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(0,0,0,0.9)",
                border: "1px solid rgba(6,182,212,0.3)",
                borderRadius: "12px",
                backdropFilter: "blur(8px)",
                boxShadow: "0 4px 20px rgba(0,0,0,0.5)"
              }}
              itemStyle={{ color: "#06b6d4", fontWeight: "600" }}
              labelStyle={{ color: "rgba(255,255,255,0.6)", marginBottom: "4px" }}
              formatter={(value) => [`${value} dBm`, "Signal Strength"]}
            />
            <Area
              type="monotone"
              dataKey="dBm"
              stroke="#06b6d4"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorDbm)"
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}

export const SignalChart = memo(SignalChartComponent)
