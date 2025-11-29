"use client"

import { useEffect, useState, useCallback, useRef } from 'react'
import { io, Socket } from 'socket.io-client'
import type { SignalData, ConnectionStatus } from '@/lib/types/signal'

export function useWebSocket() {
    const [socket, setSocket] = useState<Socket | null>(null)
    const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({
        connected: false,
        phoneConnected: false,
    })
    const reconnectTimeoutRef = useRef<NodeJS.Timeout>()

    useEffect(() => {
        // Initialize socket connection
        // Use current host instead of hardcoded localhost
        const host = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'

        console.log('[WebSocket] Connecting to:', host)

        const socketInstance = io(host, {
            path: '/api/socket',
            transports: ['websocket', 'polling'],
        })

        socketInstance.on('connect', () => {
            console.log('[WebSocket] Connected! Socket ID:', socketInstance.id)
            setConnectionStatus(prev => ({ ...prev, connected: true }))
        })

        socketInstance.on('disconnect', () => {
            console.log('[WebSocket] Disconnected')
            setConnectionStatus(prev => ({ ...prev, connected: false, phoneConnected: false }))

            // Auto-reconnect after 2 seconds
            reconnectTimeoutRef.current = setTimeout(() => {
                console.log('[WebSocket] Attempting to reconnect...')
                socketInstance.connect()
            }, 2000)
        })

        socketInstance.on('phone_status', (data: { connected: boolean }) => {
            console.log('[WebSocket] Phone status update:', data)
            setConnectionStatus(prev => ({ ...prev, phoneConnected: data.connected }))
        })

        socketInstance.on('signal_broadcast', (data) => {
            console.log('[WebSocket] Received broadcast in hook:', data)
        })

        socketInstance.on('connect_error', (error) => {
            console.error('[WebSocket] Connection error:', error)
        })

        setSocket(socketInstance)

        // Store socket globally for phone page
        if (typeof window !== 'undefined') {
            (window as any).__socket = socketInstance
        }

        return () => {
            if (reconnectTimeoutRef.current) {
                clearTimeout(reconnectTimeoutRef.current)
            }
            socketInstance.disconnect()
        }
    }, [])

    const sendSignal = useCallback((data: SignalData) => {
        if (socket?.connected) {
            console.log('[WebSocket] Sending signal:', data)
            socket.emit('signal_update', data)
        } else {
            console.warn('[WebSocket] Cannot send - not connected')
        }
    }, [socket])

    const onSignalUpdate = useCallback((callback: (data: SignalData) => void) => {
        if (socket) {
            console.log('[WebSocket] Registering signal_broadcast listener')
            socket.on('signal_broadcast', callback)
            return () => {
                console.log('[WebSocket] Removing signal_broadcast listener')
                socket.off('signal_broadcast', callback)
            }
        }
    }, [socket])

    return {
        socket,
        connectionStatus,
        sendSignal,
        onSignalUpdate,
    }
}
