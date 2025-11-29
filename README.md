# WiFi Heatmap 3D 📡

Real-time WiFi signal strength mapper with interactive 3D visualization. Map your home's WiFi coverage using your phone as a mobile sensor.

![WiFi Heatmap 3D](https://img.shields.io/badge/Next.js-16.0-black?style=for-the-badge&logo=next.js)
![React](https://img.shields.io/badge/React-18-blue?style=for-the-badge&logo=react)
![Three.js](https://img.shields.io/badge/Three.js-3D-orange?style=for-the-badge&logo=three.js)
![WebSocket](https://img.shields.io/badge/WebSocket-Real--time-green?style=for-the-badge)

## ✨ Features

- 🔴 **Live WiFi Monitoring** - Real-time signal strength tracking
- 🏠 **3D House Visualization** - Interactive 3D map of your home
- 📱 **Mobile Controller** - Use your phone as a WiFi sensor
- ⚡ **WebSocket Communication** - Instant data updates
- 🎨 **SCADA-Style UI** - Professional control room interface
- 🎯 **Quick Room Selection** - One-tap position updates
- 📊 **Signal Analytics** - Charts and logs for analysis
- 🌈 **Color-Coded Heatmap** - Visual signal quality indicators

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn
- A mobile phone on the same WiFi network

### Installation

```bash
# Clone the repository
git clone https://github.com/Exan2/wifi-heatmap-3d.git
cd wifi-heatmap-3d

# Install dependencies
npm install

# Start the development server
npm run dev
```

The application will be available at `http://localhost:3000`

## 📱 Usage

### 1. Open Dashboard on Desktop
Navigate to `http://localhost:3000/dashboard` on your computer

### 2. Connect Phone Controller
On your mobile phone, open `http://YOUR_COMPUTER_IP:3000/phone`
- Replace `YOUR_COMPUTER_IP` with your computer's local IP address
- Example: `http://192.168.1.100:3000/phone`

### 3. Start Mapping
1. **Switch to Manual Mode** - Tap "Auto" → "Manual" for signal control
2. **Select Your Room** - Tap a room button (🛋️ Salon, 🍳 Kitchen, etc.)
3. **Adjust Signal Strength** - Slide to match your WiFi strength
4. **Start Transmitting** - Press the green button
5. **Walk Around** - Tap different rooms and adjust signal as you move
6. **View Real-Time Map** - Watch the 3D visualization update live!

## 🏗️ Architecture

```
┌─────────────────┐
│  Phone (Sensor) │
│   📱 Controller │
└────────┬────────┘
         │ WebSocket
         ▼
┌─────────────────┐
│  Next.js Server │
│   🔌 Socket.IO  │
└────────┬────────┘
         │ Broadcast
         ▼
┌─────────────────┐
│ Desktop Browser │
│  📊 Dashboard   │
│  🗺️ 3D Map      │
└─────────────────┘
```

## 🛠️ Tech Stack

- **Frontend**: Next.js 16, React 18, TailwindCSS v4
- **3D Graphics**: Three.js, React Three Fiber
- **Real-time**: Socket.IO, WebSocket
- **Charts**: Recharts
- **State**: Zustand
- **UI**: Radix UI, Lucide Icons

## 📂 Project Structure

```
wifi-heatmap-3d/
├── app/
│   ├── dashboard/      # Main dashboard page
│   ├── map/           # 3D visualization page
│   ├── phone/         # Mobile controller page
│   └── layout.tsx     # Root layout with WebSocket provider
├── components/
│   ├── house-scene.tsx    # 3D house model
│   ├── status-bar.tsx     # Signal status display
│   ├── signal-chart.tsx   # Real-time charts
│   └── logs-panel.tsx     # Activity logs
├── lib/
│   ├── hooks/
│   │   └── use-websocket.ts   # WebSocket client hook
│   ├── websocket-provider.tsx # Shared WebSocket context
│   ├── websocket-server.js    # Socket.IO server
│   └── store.ts              # Zustand state management
└── server.js          # Custom Next.js server
```

## 🎯 Key Features Explained

### Manual Signal Calibration
Since browsers can't access raw WiFi RSSI values, the app uses manual calibration:
- **Excellent** (-30 to -50 dBm): Near router
- **Good** (-50 to -65 dBm): Same room as router
- **Fair** (-65 to -75 dBm): Different room
- **Poor** (-75 to -90 dBm): Far from router

### Quick Room Selection
Pre-configured room buttons for fast position updates:
- One-tap to set your location
- Haptic feedback on selection
- Visual highlight for active room
- Works while transmitting

### SCADA-Style Disconnection
Professional control room aesthetics:
- Dramatic "SIGNAL LOST" overlay when phone disconnects
- Animated warning indicators
- Automatic data clearing
- Real-time connection status

## 🔧 Configuration

### Customize Room Layout
Edit `app/phone/page.tsx` to match your house:

```tsx
{ name: 'Your Room', icon: '🏠', x: 5.0, y: 4.0 }
```

- `x`: 0-10 meters (width)
- `y`: 0-8 meters (height)

### Adjust 3D House Model
Modify `components/house-scene.tsx` to match your floor plan

## 🐛 Troubleshooting

### Phone Shows "Disconnected"
- Ensure both devices are on the same WiFi network
- Check firewall settings (allow port 3000)
- Verify the IP address is correct

### Dashboard Not Updating
- Open browser console (F12) and check for errors
- Verify WebSocket connection: Look for `[WebSocket] Connected!`
- Refresh both phone and desktop pages

### 3D Map Not Showing
- Ensure WebGL is enabled in your browser
- Try a different browser (Chrome/Firefox recommended)
- Check console for Three.js errors

## 📝 License

MIT License - feel free to use this project for personal or commercial purposes.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- 3D visualization powered by [Three.js](https://threejs.org/)
- Real-time communication via [Socket.IO](https://socket.io/)

## 📧 Contact

For questions or feedback, please open an issue on GitHub.

---

**Made with ❤️ for better WiFi coverage mapping**
