"use client"

import Link from "next/link"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { ArrowRight, Wifi, Map, BarChart3, Smartphone, Zap, Layers, Shield, Activity, Radio } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white overflow-x-hidden selection:bg-cyan-500/30">
      <Header />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden">
        {/* Geometric Background */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-cyan-500/5 rounded-full" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-500/5 rounded-full" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-white/5 rounded-full" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-white/5 rounded-full" />
        </div>

        <div className="container mx-auto px-4 text-center relative z-10 max-w-5xl">
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 mb-8">
            <Radio className="w-4 h-4 text-cyan-400" />
            <span className="text-sm font-medium text-cyan-300 uppercase tracking-wide">Real-Time Signal Intelligence</span>
          </div>

          <h1 className="text-7xl md:text-8xl font-bold tracking-tight mb-8 leading-tight">
            <span className="text-white">
              WiFi Mapping
            </span>
            <br />
            <span className="text-cyan-400">
              Redefined
            </span>
          </h1>

          <p className="text-xl text-white/60 max-w-2xl mx-auto mb-12 leading-relaxed">
            Professional-grade network visualization. Monitor signal strength, track device location,
            and optimize your wireless infrastructure with precision 3D mapping.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/dashboard">
              <Button size="lg" className="h-14 px-8 rounded-lg bg-cyan-500 text-black hover:bg-cyan-400 transition-all font-semibold text-lg border-0">
                Launch Dashboard
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link href="/map">
              <Button size="lg" variant="outline" className="h-14 px-8 rounded-lg border-white/20 bg-transparent hover:bg-white/10 text-white transition-all">
                Explore 3D Map
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-32 relative border-t border-white/5">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">Powerful Features</h2>
            <p className="text-white/50 text-lg">Everything you need for professional network analysis</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {[
              {
                icon: Layers,
                title: "3D Visualization",
                desc: "Interactive house models with real-time signal mapping and position tracking.",
                color: "cyan"
              },
              {
                icon: Activity,
                title: "Live Analytics",
                desc: "Real-time dBm monitoring with historical data and stability metrics.",
                color: "blue"
              },
              {
                icon: Shield,
                title: "Network Insights",
                desc: "Identify dead zones, optimize router placement, and improve coverage.",
                color: "purple"
              }
            ].map((feature, i) => (
              <div key={i} className="group relative p-8 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all duration-300">
                <div className={`w-14 h-14 rounded-xl ${feature.color === 'cyan' ? 'bg-cyan-500' :
                    feature.color === 'blue' ? 'bg-blue-500' :
                      'bg-purple-500'
                  } flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className="w-7 h-7 text-black" />
                </div>
                <h3 className="text-2xl font-bold mb-3 text-white">{feature.title}</h3>
                <p className="text-white/50 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 border-y border-white/5 bg-white/[0.02]">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12 text-center max-w-5xl mx-auto">
            {[
              { label: "Active Users", value: "2,500+", color: "cyan" },
              { label: "Signals Mapped", value: "1M+", color: "blue" },
              { label: "Accuracy Rate", value: "99.9%", color: "purple" },
              { label: "Uptime", value: "100%", color: "green" }
            ].map((stat, i) => (
              <div key={i}>
                <div className={`text-5xl md:text-6xl font-bold mb-2 ${stat.color === 'cyan' ? 'text-cyan-400' :
                    stat.color === 'blue' ? 'text-blue-400' :
                      stat.color === 'purple' ? 'text-purple-400' :
                        'text-green-400'
                  }`}>
                  {stat.value}
                </div>
                <div className="text-sm font-medium text-white/40 uppercase tracking-wider">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-cyan-500/5" />
        <div className="container mx-auto px-4 relative z-10 text-center">
          <h2 className="text-5xl md:text-6xl font-bold mb-8 text-white">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-white/60 mb-12 max-w-2xl mx-auto">
            Join professionals who trust our platform for network optimization and signal analysis.
          </p>
          <Link href="/dashboard">
            <Button size="lg" className="h-16 px-10 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black text-lg font-bold transition-all">
              Start Mapping Now
            </Button>
          </Link>
        </div>
      </section>

      <footer className="py-12 border-t border-white/10 text-center text-white/30 text-sm">
        <p>© 2024 WiFiMap Intelligence. Professional Network Analysis Platform.</p>
      </footer>
    </div>
  )
}
