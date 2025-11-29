export interface SignalData {
    dBm: number
    x: number
    y: number
    timestamp: number
}

export interface WebSocketMessage {
    type: 'signal_update' | 'signal_broadcast' | 'connection_status'
    data: SignalData | { connected: boolean; clientId?: string }
}

export interface ConnectionStatus {
    connected: boolean
    clientId?: string
    phoneConnected: boolean
    lastUpdate?: number
}
