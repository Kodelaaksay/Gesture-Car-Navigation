import { useState, useEffect, useCallback } from 'react';
import HandDetector from './components/HandDetector';
import FaceDetector from './components/FaceDetector';
import CarSimulation from './components/CarSimulation';
import ControlsPanel from './components/ControlsPanel';
import WebSocketClient from './utils/websocket';

const WS_URL = 'ws://localhost:3001/ws';

function App() {
    // Control modes
    const [handEnabled, setHandEnabled] = useState(false);
    const [faceEnabled, setFaceEnabled] = useState(false);

    // Current state
    const [currentCommand, setCurrentCommand] = useState('STOP');
    const [commandSource, setCommandSource] = useState(null);
    const [carState, setCarState] = useState({
        x: 0,
        y: 0,
        angle: 0,
        speed: 0,
        isMoving: false,
        currentCommand: 'STOP'
    });

    // Connection state
    const [connected, setConnected] = useState(false);
    const [wsClient, setWsClient] = useState(null);

    // Settings
    const [sensitivity, setSensitivity] = useState(300);
    const [fps, setFps] = useState(0);

    // FPS counter
    useEffect(() => {
        let frameCount = 0;
        let lastTime = Date.now();

        const interval = setInterval(() => {
            const now = Date.now();
            const delta = (now - lastTime) / 1000;
            setFps(Math.round(frameCount / delta));
            frameCount = 0;
            lastTime = now;
        }, 1000);

        const countFrame = () => {
            frameCount++;
            requestAnimationFrame(countFrame);
        };
        countFrame();

        return () => clearInterval(interval);
    }, []);

    // Initialize WebSocket
    useEffect(() => {
        const client = new WebSocketClient(WS_URL);

        client.on('open', () => {
            setConnected(true);
            console.log('Connected to server');
        });

        client.on('close', () => {
            setConnected(false);
            console.log('Disconnected from server');
        });

        client.on('stateUpdate', (state) => {
            setCarState(state);
        });

        client.connect();
        setWsClient(client);

        return () => {
            client.disconnect();
        };
    }, []);

    // Load settings from localStorage
    useEffect(() => {
        const savedSettings = localStorage.getItem('carNavSettings');
        if (savedSettings) {
            try {
                const settings = JSON.parse(savedSettings);
                if (settings.sensitivity) setSensitivity(settings.sensitivity);
                if (settings.handEnabled !== undefined) setHandEnabled(settings.handEnabled);
                if (settings.faceEnabled !== undefined) setFaceEnabled(settings.faceEnabled);
            } catch (error) {
                console.error('Error loading settings:', error);
            }
        }
    }, []);

    // Save settings to localStorage
    useEffect(() => {
        const settings = {
            sensitivity,
            handEnabled,
            faceEnabled
        };
        localStorage.setItem('carNavSettings', JSON.stringify(settings));
    }, [sensitivity, handEnabled, faceEnabled]);

    // Handle gesture detection
    const handleGestureDetected = useCallback((gesture) => {
        if (!handEnabled || !wsClient) return;

        setCurrentCommand(gesture);
        setCommandSource('hand');
        wsClient.sendCommand(gesture, 'hand');
    }, [handEnabled, wsClient]);

    // Handle face direction detection
    const handleDirectionDetected = useCallback((direction) => {
        if (!faceEnabled || !wsClient) return;

        setCurrentCommand(direction);
        setCommandSource('face');
        wsClient.sendCommand(direction, 'face');
    }, [faceEnabled, wsClient]);

    // Reset car
    const handleReset = useCallback(() => {
        if (wsClient) {
            wsClient.reset();
            setCurrentCommand('STOP');
            setCommandSource(null);
        }
    }, [wsClient]);

    return (
        <div className="min-h-screen p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <header className="text-center mb-8">
                    <h1 className="text-5xl font-bold mb-3 bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600 bg-clip-text text-transparent animate-pulse-slow">
                        🚗 Gesture Car Navigation
                    </h1>
                    <p className="text-gray-600 text-lg">
                        Control the car using hand gestures or face movements
                    </p>
                </header>

                {/* Main Content - Side by Side Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Left Column - Camera Feed */}
                    <div className="space-y-6">
                        {/* Camera Feed */}
                        <div className="glass-panel p-4">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-xl font-bold text-blue-600">
                                    {handEnabled ? '✋ Hand Detection' : faceEnabled ? '😊 Face Detection' : '📷 Camera Feed'}
                                </h3>
                                <div className="text-sm text-gray-600">
                                    {handEnabled && faceEnabled ? 'Both modes active' :
                                        handEnabled ? 'Hand mode' :
                                            faceEnabled ? 'Face mode' :
                                                'Select a mode'}
                                </div>
                            </div>

                            {!handEnabled && !faceEnabled && (
                                <div className="aspect-video bg-gray-100 rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center">
                                    <div className="text-center">
                                        <div className="text-6xl mb-4">📹</div>
                                        <div className="text-xl font-semibold mb-2 text-gray-700">Enable a Control Mode</div>
                                        <div className="text-gray-500">
                                            Turn on Hand or Face control to start
                                        </div>
                                    </div>
                                </div>
                            )}

                            {handEnabled && (
                                <HandDetector
                                    enabled={handEnabled}
                                    onGestureDetected={handleGestureDetected}
                                    sensitivity={sensitivity}
                                />
                            )}

                            {faceEnabled && !handEnabled && (
                                <FaceDetector
                                    enabled={faceEnabled}
                                    onDirectionDetected={handleDirectionDetected}
                                    sensitivity={sensitivity}
                                />
                            )}
                        </div>

                        {/* Controls Panel */}
                        <ControlsPanel
                            handEnabled={handEnabled}
                            faceEnabled={faceEnabled}
                            onHandToggle={() => setHandEnabled(!handEnabled)}
                            onFaceToggle={() => setFaceEnabled(!faceEnabled)}
                            currentCommand={currentCommand}
                            commandSource={commandSource}
                            fps={fps}
                            connected={connected}
                            sensitivity={sensitivity}
                            onSensitivityChange={setSensitivity}
                            onReset={handleReset}
                        />

                        {/* Instructions */}
                        <div className="glass-panel p-6">
                            <h3 className="text-xl font-bold mb-4 text-blue-600">📖 Instructions</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <h4 className="font-semibold mb-2 text-blue-500">✋ Hand Gestures</h4>
                                    <ul className="space-y-1 text-sm text-gray-700">
                                        <li>✋ Open Palm → <strong>STOP</strong></li>
                                        <li>👆 One Finger → <strong>FORWARD</strong></li>
                                        <li>✌️ Two Fingers → <strong>BACKWARD</strong></li>
                                        <li>👉 Point Right → <strong>TURN RIGHT</strong></li>
                                        <li>👈 Point Left → <strong>TURN LEFT</strong></li>
                                    </ul>
                                </div>
                                <div>
                                    <h4 className="font-semibold mb-2 text-purple-500">😊 Face Controls</h4>
                                    <ul className="space-y-1 text-sm text-gray-700">
                                        <li>⬅️ Tilt Head Left → <strong>LEFT</strong></li>
                                        <li>➡️ Tilt Head Right → <strong>RIGHT</strong></li>
                                        <li>⬆️ Look Up → <strong>FORWARD</strong></li>
                                        <li>⬇️ Look Down → <strong>STOP</strong></li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Car Simulation */}
                    <div className="space-y-6">
                        <CarSimulation carState={carState} />
                    </div>
                </div>

                {/* Footer */}
                <footer className="mt-8 text-center text-gray-500 text-sm">
                    <p>Built with React, MediaPipe, and WebSockets</p>
                </footer>
            </div>
        </div>
    );
}

export default App;
