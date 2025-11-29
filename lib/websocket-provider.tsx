"use client"

import { createContext, useContext, ReactNode } from 'react'
import { useWebSocket } from '@/lib/hooks/use-websocket'
import type { SignalData, ConnectionStatus } from '@/lib/types/signal'
import type { Socket } from 'socket.io-client'

interface WebSocketContextType {
    socket: Socket | null
    connectionStatus: ConnectionStatus
    sendSignal: (data: SignalData) => void
    onSignalUpdate: ((callback: (data: SignalData) => void) => (() => void) | undefined) | undefined
}

const WebSocketContext = createContext<WebSocketContextType | null>(null)

export function WebSocketProvider({ children }: { children: ReactNode }) {
    const websocket = useWebSocket()

    return (
        <WebSocketContext.Provider value={websocket}>
            {children}
        </WebSocketContext.Provider>
    )
}

export function useWebSocketContext() {
    const context = useContext(WebSocketContext)
    if (!context) {
        throw new Error('useWebSocketContext must be used within WebSocketProvider')
    }
    return context
}
