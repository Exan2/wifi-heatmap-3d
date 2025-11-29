"use client"

import { QRCodeSVG } from 'qrcode.react'
import { useEffect, useState } from 'react'

export function QRCode() {
    const [url, setUrl] = useState('')

    useEffect(() => {
        // Get local IP address (will show localhost in development)
        const getLocalUrl = () => {
            if (typeof window !== 'undefined') {
                const protocol = window.location.protocol
                const hostname = window.location.hostname
                const port = window.location.port || '3000'
                return `${protocol}//${hostname}:${port}/phone`
            }
            return ''
        }

        setUrl(getLocalUrl())
    }, [])

    if (!url) return null

    return (
        <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
            <div className="text-center mb-4">
                <h3 className="text-lg font-semibold text-white mb-2">Phone Controller</h3>
                <p className="text-sm text-white/50">Scan with your phone to start mapping</p>
            </div>
            <div className="bg-white p-4 rounded-xl inline-block">
                <QRCodeSVG value={url} size={200} level="H" />
            </div>
            <div className="mt-4 text-xs text-white/40 text-center font-mono break-all">
                {url}
            </div>
        </div>
    )
}
