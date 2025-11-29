const { Server: HTTPServer } = require('http')
const { Server: SocketIOServer } = require('socket.io')

let io = null

function initSocketServer(server) {
    if (io) {
        return io
    }

    io = new SocketIOServer(server, {
        path: '/api/socket',
        cors: {
            origin: '*',
            methods: ['GET', 'POST'],
        },
    })

    let phoneConnected = false

    io.on('connection', (socket) => {
        console.log('Client connected:', socket.id)

        // Notify all clients about phone connection status
        socket.on('phone_connected', () => {
            phoneConnected = true
            console.log('Phone controller connected')
            console.log('Broadcasting phone_status to', io.sockets.sockets.size, 'clients')
            io.emit('phone_status', { connected: true })
            console.log('phone_status broadcast sent')
        })

        socket.on('phone_disconnected', () => {
            phoneConnected = false
            io?.emit('phone_status', { connected: false })
            console.log('Phone controller disconnected')
        })

        // Handle signal updates from phone
        socket.on('signal_update', (data) => {
            console.log('Signal update received:', data)
            console.log('Broadcasting to', io.sockets.sockets.size, 'connected clients')
            // Broadcast to all connected clients (dashboard/map)
            io.emit('signal_broadcast', data)
            console.log('Broadcast sent')
        })

        socket.on('disconnect', () => {
            console.log('Client disconnected:', socket.id)
            // If it was the phone, notify others
            if (phoneConnected) {
                phoneConnected = false
                io?.emit('phone_status', { connected: false })
            }
        })
    })

    return io
}

function getSocketServer() {
    return io
}

module.exports = { initSocketServer, getSocketServer }
