# Gesture Car Navigation - Setup Guide

## Quick Start

### 1. Install Dependencies

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd frontend
npm install
```

### 2. Start the Application

Open two terminal windows:

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### 3. Open in Browser

Navigate to: **http://localhost:5173**

### 4. Allow Camera Access

When prompted, click "Allow" to grant camera permissions.

### 5. Enable Control Mode

- Toggle "Hand Control" ON for gesture control
- Toggle "Face Control" ON for head movement control

### 6. Start Controlling!

Show hand gestures or move your head to control the virtual car.

## Hand Gestures

- ✋ **Open Palm** → Stop
- 👆 **One Finger** → Forward
- ✌️ **Two Fingers** → Backward
- 👉 **Point Right** → Turn Right
- 👈 **Point Left** → Turn Left

## Face Controls

- ⬅️ **Tilt Left** → Turn Left
- ➡️ **Tilt Right** → Turn Right
- ⬆️ **Look Up** → Forward
- ⬇️ **Look Down** → Stop

## Troubleshooting

**Camera not working?**
- Check browser permissions
- Refresh the page
- Try a different browser

**Connection failed?**
- Ensure backend is running on port 3001
- Check terminal for errors

**Gestures not detected?**
- Ensure good lighting
- Keep hand/face in frame
- Adjust sensitivity slider

## Tips

- Start with **300ms sensitivity** (default)
- Use **one control mode** at a time for best results
- Enable **sound effects** for audio feedback
- Click **Reset** to return car to center

Enjoy! 🚗✨
