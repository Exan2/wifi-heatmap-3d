"use client"

import { useEffect, useState, useCallback, useRef } from 'react'
import { useWebSocketContext } from '@/lib/websocket-provider'
import type { SignalData } from '@/lib/types/signal'
import { Radio, Wifi, MapPin, Activity } from 'lucide-react'

export default function PhoneControllerPage() {
    const { connectionStatus, sendSignal } = useWebSocketContext()
    const [signalStrength, setSignalStrength] = useState<number>(-70)
    const signalStrengthRef = useRef<number>(-70) // Track current value
    const [position, setPosition] = useState<{ x: number; y: number } | null>(null)
    const positionRef = useRef<{ x: number; y: number } | null>(null) // Track current position
    const [isTransmitting, setIsTransmitting] = useState(false)
    const [manualMode, setManualMode] = useState(false) // Manual calibration mode
    const [autoTrack, setAutoTrack] = useState(false) // Auto position tracking
    const transmitIntervalRef = useRef<NodeJS.Timeout>()
    const lastUpdateTime = useRef<number>(Date.now())

    // Estimate WiFi signal strength (only when not in manual mode)
    useEffect(() => {
        if (manualMode) return // Skip auto-update in manual mode

        const updateSignal = () => {
            // Try to get network information
            if ('connection' in navigator) {
                const conn = (navigator as any).connection
                if (conn) {
                    console.log('[Phone] Network info:', {
                        effectiveType: conn.effectiveType,
                        downlink: conn.downlink,
                        rtt: conn.rtt,
                        saveData: conn.saveData
                    })

                    // Estimate dBm based on connection quality
                    // Better estimation using downlink speed and RTT
                    const downlink = conn.downlink || 1 // Mbps
                    const rtt = conn.rtt || 100 // ms

                    let estimatedDbm = -70

                    // High quality: fast speed, low latency
                    if (downlink > 10 && rtt < 50) {
                        estimatedDbm = -40 + Math.random() * 10 // Excellent: -40 to -30
                    }
                    // Good quality
                    else if (downlink > 5 && rtt < 100) {
                        estimatedDbm = -55 + Math.random() * 10 // Good: -55 to -45
                    }
                    // Fair quality
                    else if (downlink > 1 && rtt < 200) {
                        estimatedDbm = -70 + Math.random() * 10 // Fair: -70 to -60
                    }
                    // Poor quality
                    else {
                        estimatedDbm = -85 + Math.random() * 10 // Poor: -85 to -75
                    }

                    setSignalStrength(Math.round(estimatedDbm))
                    signalStrengthRef.current = Math.round(estimatedDbm) // Update ref
                    console.log('[Phone] Estimated dBm:', Math.round(estimatedDbm))
                }
            } else {
                // Fallback: random variation around -70 dBm
                const dbm = -70 + Math.round(Math.random() * 20 - 10)
                setSignalStrength(dbm)
                signalStrengthRef.current = dbm // Update ref
                console.log('[Phone] Fallback dBm:', dbm)
            }
        }

        updateSignal()
        const interval = setInterval(updateSignal, 2000)
        return () => clearInterval(interval)
    }, [manualMode])

    // Notify server that phone is connected
    useEffect(() => {
        if (connectionStatus.connected) {
            // Send phone_connected event
            const socket = (window as any).__socket
            if (socket) {
                console.log('[Phone] Sending phone_connected event')
                socket.emit('phone_connected')
            } else {
                console.warn('[Phone] Socket not available')
            }
        }
    }, [connectionStatus.connected])

    // Auto position tracking using motion sensors
    useEffect(() => {
        if (!autoTrack || !position) return

        let velocity = { x: 0, y: 0 }
        let lastAcceleration = { x: 0, y: 0, z: 0 }

        const handleMotion = (event: DeviceMotionEvent) => {
            if (!event.accelerationIncludingGravity) return

            const acc = event.accelerationIncludingGravity
            const now = Date.now()
            const dt = (now - lastUpdateTime.current) / 1000 // seconds

            if (dt < 0.1) return // Throttle updates

            // Simple step detection based on acceleration changes
            const accMagnitude = Math.sqrt(
                Math.pow(acc.x || 0, 2) +
                Math.pow(acc.y || 0, 2) +
                Math.pow(acc.z || 0, 2)
            )

            // Detect significant movement (step)
            if (accMagnitude > 12) { // Threshold for step detection
                // Estimate direction from acceleration
                const dx = (acc.x || 0) * 0.05 // Scale factor
                const dy = (acc.y || 0) * 0.05

                // Update position
                const newX = Math.max(0, Math.min(10, (positionRef.current?.x || 5) + dx))
                const newY = Math.max(0, Math.min(8, (positionRef.current?.y || 4) + dy))

                const newPos = { x: newX, y: newY }
                setPosition(newPos)
                positionRef.current = newPos

                console.log('[AutoTrack] Position updated:', newPos)
            }

            lastUpdateTime.current = now
            lastAcceleration = { x: acc.x || 0, y: acc.y || 0, z: acc.z || 0 }
        }

        // Request permission for iOS
        if (typeof window !== 'undefined' && typeof DeviceMotionEvent !== 'undefined') {
            if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
                (DeviceMotionEvent as any).requestPermission()
                    .then((response: string) => {
                        if (response === 'granted') {
                            window.addEventListener('devicemotion', handleMotion)
                        }
                    })
                    .catch(console.error)
            } else {
                window.addEventListener('devicemotion', handleMotion)
            }
        }

        return () => {
            window.removeEventListener('devicemotion', handleMotion)
        }
    }, [autoTrack, position])

    // Handle position selection on floor plan
    const handleFloorPlanClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect()
        const x = ((e.clientX - rect.left) / rect.width) * 10 // Scale to 0-10 range
        const y = ((e.clientY - rect.top) / rect.height) * 8 // Scale to 0-8 range

        const newPos = { x, y }
        setPosition(newPos)
        positionRef.current = newPos // Update ref too

        // Haptic feedback if available
        if ('vibrate' in navigator) {
            navigator.vibrate(50)
        }
    }, [])

    // Start/stop transmitting
    const toggleTransmit = useCallback(() => {
        if (isTransmitting) {
            // Stop transmitting
            if (transmitIntervalRef.current) {
                clearInterval(transmitIntervalRef.current)
            }
            setIsTransmitting(false)
        } else {
            // Start transmitting
            if (!position) {
                alert('Please tap your position on the floor plan first!')
                return
            }

            setIsTransmitting(true)

            // Send signal immediately
            const data: SignalData = {
                dBm: signalStrength,
                x: position.x,
                y: position.y,
                timestamp: Date.now(),
            }
            sendSignal(data)

            // Then send every second with CURRENT signal strength and position
            transmitIntervalRef.current = setInterval(() => {
                const currentPos = positionRef.current || position!
                const newData: SignalData = {
                    dBm: signalStrengthRef.current, // Use ref for current value!
                    x: currentPos.x,
                    y: currentPos.y,
                    timestamp: Date.now(),
                }
                console.log('[Phone] Transmitting:', newData)
                sendSignal(newData)
            }, 1000)
        }
    }, [isTransmitting, position, signalStrength, sendSignal])

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (transmitIntervalRef.current) {
                clearInterval(transmitIntervalRef.current)
            }
        }
    }, [])

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white p-4 selection:bg-cyan-500/30">
            {/* Header */}
            <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                    <h1 className="text-2xl font-bold">WiFi Controller</h1>
                    <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${connectionStatus.connected ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
                        <span className="text-xs text-white/60">
                            {connectionStatus.connected ? 'Connected' : 'Disconnected'}
                        </span>
                    </div>
                </div>
                <p className="text-sm text-white/50">Tap your position on the floor plan below</p>
            </div>

            {/* Signal Strength Display */}
            <div className="mb-6 p-4 rounded-xl bg-white/5 border border-white/10">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                        <Wifi className="w-5 h-5 text-cyan-400" />
                        <span className="text-sm font-medium">WiFi Signal</span>
                    </div>
                    <button
                        onClick={() => setManualMode(!manualMode)}
                        className={`text-xs px-3 py-1 rounded-full transition-all ${manualMode
                            ? 'bg-cyan-500 text-black'
                            : 'bg-white/10 text-white/60'
                            }`}
                    >
                        {manualMode ? 'Manual' : 'Auto'}
                    </button>
                </div>
                <div className="text-4xl font-bold font-mono mb-1">{signalStrength} <span className="text-lg text-white/50">dBm</span></div>
                <div className="text-xs text-white/40 mb-3">
                    {manualMode ? 'Manual calibration mode' : 'Auto-detected from network'}
                </div>

                {/* Manual Slider */}
                {manualMode && (
                    <div className="mt-4 space-y-2">
                        <div className="flex justify-between text-xs text-white/50">
                            <span>Weak (-90)</span>
                            <span>Strong (-30)</span>
                        </div>
                        <input
                            type="range"
                            min="-90"
                            max="-30"
                            value={signalStrength}
                            onChange={(e) => {
                                const value = parseInt(e.target.value)
                                setSignalStrength(value)
                                signalStrengthRef.current = value
                            }}
                            className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                        />
                        <div className="text-center text-xs text-white/40">
                            Slide to adjust signal strength manually
                        </div>
                    </div>
                )}
            </div>

            {/* Floor Plan */}
            <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                        <MapPin className="w-5 h-5 text-blue-400" />
                        <span className="text-sm font-medium">Your Position</span>
                    </div>
                    <button
                        onClick={() => {
                            if (!autoTrack && position) {
                                // Request motion permission on iOS (only in browser)
                                if (typeof window !== 'undefined' && typeof DeviceMotionEvent !== 'undefined') {
                                    if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
                                        (DeviceMotionEvent as any).requestPermission()
                                            .then((response: string) => {
                                                if (response === 'granted') {
                                                    setAutoTrack(true)
                                                }
                                            })
                                            .catch(console.error)
                                    } else {
                                        setAutoTrack(true)
                                    }
                                } else {
                                    setAutoTrack(true)
                                }
                            } else {
                                setAutoTrack(false)
                            }
                        }}
                        disabled={!position}
                        className={`text-xs px-3 py-1 rounded-full transition-all ${autoTrack
                            ? 'bg-green-500 text-black animate-pulse'
                            : 'bg-white/10 text-white/60 disabled:opacity-30'
                            }`}
                    >
                        {autoTrack ? '🚶 Auto-Track ON' : 'Auto-Track'}
                    </button>
                </div>
                <div
                    onClick={handleFloorPlanClick}
                    className="relative w-full aspect-[5/4] bg-white/5 border-2 border-dashed border-white/20 rounded-xl overflow-hidden cursor-crosshair active:border-cyan-500"
                    style={{
                        backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.05) 1px, transparent 1px)',
                        backgroundSize: '20px 20px',
                    }}
                >
                    {/* Floor plan overlay */}
                    <div className="absolute inset-0 flex items-center justify-center text-white/20 text-sm">
                        Tap to set position
                    </div>

                    {/* Position marker */}
                    {position && (
                        <div
                            className="absolute w-6 h-6 -ml-3 -mt-3 bg-cyan-500 rounded-full border-4 border-white/30 shadow-lg shadow-cyan-500/50 animate-pulse"
                            style={{
                                left: `${(position.x / 10) * 100}%`,
                                top: `${(position.y / 8) * 100}%`,
                            }}
                        />
                    )}
                </div>
                {position && (
                    <div className="mt-2 text-xs text-white/50 font-mono text-center">
                        Position: X:{position.x.toFixed(1)} Y:{position.y.toFixed(1)}
                    </div>
                )}

                {/* Quick Room Selection */}
                <div className="mt-4 space-y-3">
                    <div className="text-xs text-white/40 uppercase tracking-wider font-mono text-center">
                        📍 Quick Room Selection
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        {[
                            { name: 'Room 1', icon: '�️', x: 1.5, y: 2.0 },
                            { name: 'Salon', icon: '🛋️', x: 5.0, y: 2.0 },
                            { name: 'Kitchen', icon: '🍳', x: 8.5, y: 2.0 },
                            { name: 'Room 2', icon: '🛏️', x: 1.5, y: 6.0 },
                            { name: 'Bathroom', icon: '🚿', x: 5.0, y: 6.0 },
                            { name: 'Hallway', icon: '🚪', x: 8.5, y: 6.0 },
                        ].map((room) => (
                            <button
                                key={room.name}
                                onClick={() => {
                                    const newPos = { x: room.x, y: room.y }
                                    setPosition(newPos)
                                    positionRef.current = newPos
                                    // Haptic feedback
                                    if ('vibrate' in navigator) {
                                        navigator.vibrate(30)
                                    }
                                }}
                                className={`p-3 rounded-xl border-2 transition-all ${position?.x === room.x && position?.y === room.y
                                    ? 'bg-cyan-500/20 border-cyan-500 shadow-lg shadow-cyan-500/30'
                                    : 'bg-white/5 border-white/20 hover:border-cyan-500/50 hover:bg-white/10'
                                    }`}
                            >
                                <div className="text-2xl mb-1">{room.icon}</div>
                                <div className="text-xs text-white/70 font-medium">{room.name}</div>
                            </button>
                        ))}
                    </div>
                    <div className="text-[10px] text-white/30 text-center font-mono">
                        Tap a room to quickly set your position
                    </div>
                </div>
            </div>

            {/* Transmit Button */}
            <button
                onClick={toggleTransmit}
                disabled={!connectionStatus.connected}
                className={`w-full py-4 rounded-xl font-semibold text-lg transition-all ${isTransmitting
                    ? 'bg-red-500 hover:bg-red-600 text-white'
                    : 'bg-cyan-500 hover:bg-cyan-400 text-black disabled:bg-white/10 disabled:text-white/30'
                    }`}
            >
                <div className="flex items-center justify-center gap-2">
                    <Radio className={`w-5 h-5 ${isTransmitting ? 'animate-pulse' : ''}`} />
                    {isTransmitting ? 'Stop Transmitting' : 'Start Transmitting'}
                </div>
            </button>

            {isTransmitting && (
                <div className="mt-4 p-3 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-center">
                    <div className="text-sm text-cyan-400">
                        📡 Broadcasting signal data every second
                    </div>
                </div>
            )}

            {/* Instructions */}
            <div className="mt-6 p-4 rounded-xl bg-white/5 border border-white/10">
                <h3 className="text-sm font-semibold mb-2">Instructions:</h3>
                <ol className="text-xs text-white/60 space-y-1 list-decimal list-inside">
                    <li>Tap your current position on the floor plan</li>
                    <li>Press "Start Transmitting" to begin sending data</li>
                    <li>Walk around your house to map WiFi signal</li>
                    <li>View real-time updates on your desktop dashboard</li>
                </ol>
            </div>
        </div>
    )
}
