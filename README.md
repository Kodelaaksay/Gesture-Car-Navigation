# 🚗 Face & Hand Gesture-Controlled Car Navigation System

A real-time control system that allows users to control a virtual car using **hand gestures** or **face movements** via webcam. Built with React, Node.js, MediaPipe, and WebSockets.

![Project Banner](https://img.shields.io/badge/React-18.2-blue) ![Node.js](https://img.shields.io/badge/Node.js-18+-green) ![MediaPipe](https://img.shields.io/badge/MediaPipe-0.4-orange)

## ✨ Features

- 🖐️ **Hand Gesture Control**: Control the car using hand gestures (stop, forward, backward, left, right)
- 😊 **Face Direction Control**: Steer using head tilts and face orientation
- 🎮 **Real-time Simulation**: Visual car simulation with physics
- 🔊 **Audio Feedback**: Sound effects for command changes
- 📊 **Live Dashboard**: FPS counter, connection status, and control statistics
- 💾 **Database Logging**: SQLite database for control history
- 🎨 **Modern UI**: Glassmorphism design with TailwindCSS
- ⚙️ **Customizable**: Adjustable sensitivity and control modes

## 🎯 Control Gestures

### ✋ Hand Gestures
- **✋ Open Palm** → STOP
- **👆 One Finger Up** → FORWARD
- **✌️ Two Fingers Up** → BACKWARD
- **👉 Point Right** → TURN RIGHT
- **👈 Point Left** → TURN LEFT

### 😊 Face Controls
- **⬅️ Tilt Head Left** → TURN LEFT
- **➡️ Tilt Head Right** → TURN RIGHT
- **⬆️ Look Up** → FORWARD
- **⬇️ Look Down** → STOP

## 🏗️ Project Structure

```
carproject/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js              # SQLite database configuration
│   │   ├── services/
│   │   │   └── carEngine.js       # Car physics simulation
│   │   ├── utils/
│   │   │   └── logger.js          # Logging utility
│   │   ├── server.js              # Express server & REST API
│   │   └── ws.js                  # WebSocket server
│   ├── package.json
│   └── control.db                 # SQLite database (auto-created)
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── HandDetector.jsx   # Hand gesture detection
│   │   │   ├── FaceDetector.jsx   # Face direction detection
│   │   │   ├── CarSimulation.jsx  # Visual car simulation
│   │   │   └── ControlsPanel.jsx  # Control dashboard
│   │   ├── utils/
│   │   │   ├── gestureLogic.js    # Hand gesture recognition logic
│   │   │   ├── faceDirection.js   # Face direction logic
│   │   │   └── websocket.js       # WebSocket client
│   │   ├── App.jsx                # Main application
│   │   ├── main.jsx               # React entry point
│   │   └── index.css              # Global styles
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
│
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ ([Download](https://nodejs.org/))
- **npm** (comes with Node.js)
- **Webcam** (for gesture/face detection)
- **Modern browser** (Chrome, Edge, or Firefox recommended)

### Installation

1. **Clone or navigate to the project directory**:
   ```bash
   cd /Users/akshaykodela/Documents/carproject
   ```

2. **Install backend dependencies**:
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**:
   ```bash
   cd ../frontend
   npm install
   ```

### Running the Application

You need to run both the backend and frontend servers.

#### Terminal 1 - Backend Server
```bash
cd backend
npm run dev
```
The backend will start on **http://localhost:3001**

#### Terminal 2 - Frontend Application
```bash
cd frontend
npm run dev
```
The frontend will start on **http://localhost:5173**

### Usage

1. Open your browser to **http://localhost:5173**
2. **Allow camera access** when prompted
3. **Enable a control mode**:
   - Toggle "Hand Control" for gesture-based control
   - Toggle "Face Control" for head movement control
4. **Start controlling the car**:
   - Show hand gestures or move your head
   - Watch the car simulation respond in real-time
5. **Adjust settings**:
   - Change sensitivity slider for faster/slower response
   - Toggle sound effects on/off
   - Reset car position anytime

## 🔧 Configuration

### Backend Configuration

Edit `backend/src/server.js` to change:
- **Port**: Default is `3001`
- **CORS settings**: Currently allows all origins

### Frontend Configuration

Edit `frontend/src/App.jsx` to change:
- **WebSocket URL**: Default is `ws://localhost:3001/ws`
- **Default sensitivity**: Default is `300ms`

### Sensitivity Settings

Adjust the sensitivity slider in the UI:
- **100ms** - Very fast, immediate response
- **300ms** - Balanced (default)
- **1000ms** - Slow, deliberate control

## 📡 API Endpoints

### REST API

- **GET /status** - Server status and uptime
- **GET /logs?limit=50** - Recent control logs
- **GET /stats** - Control command statistics
- **POST /log** - Manually log a command
- **GET /health** - Health check

### WebSocket

- **ws://localhost:3001/ws** - Real-time control channel

#### WebSocket Messages

**Client → Server:**
```json
{
  "type": "COMMAND",
  "data": {
    "command": "FORWARD",
    "source": "hand"
  }
}
```

**Server → Client:**
```json
{
  "type": "STATE_UPDATE",
  "data": {
    "x": 0,
    "y": 0,
    "angle": 45,
    "speed": 50,
    "isMoving": true,
    "currentCommand": "FORWARD"
  }
}
```

## 🗄️ Database

The system uses **SQLite** to log all control commands.

### Schema

```sql
CREATE TABLE control_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  command TEXT NOT NULL,
  trigger_source TEXT NOT NULL,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Viewing Logs

```bash
cd backend
sqlite3 control.db "SELECT * FROM control_logs ORDER BY timestamp DESC LIMIT 10;"
```

## 🎨 Technologies Used

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **MediaPipe** - Hand & face detection
  - @mediapipe/hands
  - @mediapipe/face_mesh
  - @mediapipe/camera_utils
  - @mediapipe/drawing_utils

### Backend
- **Node.js** - Runtime
- **Express** - Web framework
- **ws** - WebSocket library
- **better-sqlite3** - SQLite database
- **cors** - CORS middleware

## 🐛 Troubleshooting

### Camera Not Working
- Ensure browser has camera permissions
- Check if another application is using the camera
- Try refreshing the page

### WebSocket Connection Failed
- Verify backend server is running on port 3001
- Check firewall settings
- Ensure WebSocket URL matches in `App.jsx`

### Gestures Not Detected
- Ensure good lighting
- Keep hand/face clearly visible in frame
- Adjust sensitivity settings
- Try different gestures

### Performance Issues
- Close other browser tabs
- Reduce browser zoom level
- Check system resources (CPU/Memory)

## 📝 Future Enhancements

- [ ] TensorFlow.js custom gesture model
- [ ] Multi-player mode
- [ ] Physical robot car integration (Raspberry Pi)
- [ ] Voice commands
- [ ] Mobile app version
- [ ] Gesture recording & playback
- [ ] Advanced car physics (drift, acceleration curves)

## 📄 License

MIT License - feel free to use this project for learning or commercial purposes.

## 🙏 Acknowledgments

- **MediaPipe** by Google for computer vision models
- **React** team for the amazing framework
- **TailwindCSS** for beautiful styling utilities

## 📧 Support

For issues or questions, please check:
1. This README
2. Browser console for errors
3. Backend terminal logs

---

**Built with ❤️ using React, MediaPipe, and WebSockets**
