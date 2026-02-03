import { useState, useEffect } from 'react';
import { getGestureEmoji } from '../utils/gestureLogic';
import { getFaceDirectionEmoji } from '../utils/faceDirection';

/**
 * ControlsPanel Component
 * Dashboard showing current status, controls, and settings
 */
function ControlsPanel({
    handEnabled,
    faceEnabled,
    onHandToggle,
    onFaceToggle,
    currentCommand,
    commandSource,
    fps,
    connected,
    sensitivity,
    onSensitivityChange,
    onReset
}) {
    const [soundEnabled, setSoundEnabled] = useState(true);
    const [lastCommand, setLastCommand] = useState(null);

    // Play sound when command changes
    useEffect(() => {
        if (soundEnabled && currentCommand && currentCommand !== lastCommand) {
            playCommandSound(currentCommand);
            setLastCommand(currentCommand);
        }
    }, [currentCommand, soundEnabled, lastCommand]);

    const playCommandSound = (command) => {
        // Create a simple beep using Web Audio API
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            // Different frequencies for different commands
            const frequencies = {
                'FORWARD': 800,
                'BACKWARD': 600,
                'LEFT': 700,
                'RIGHT': 700,
                'STOP': 400
            };

            oscillator.frequency.value = frequencies[command] || 500;
            oscillator.type = 'sine';

            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.1);
        } catch (error) {
            console.error('Error playing sound:', error);
        }
    };

    const getCommandColor = (command) => {
        const colors = {
            'FORWARD': 'from-green-500 to-emerald-500',
            'BACKWARD': 'from-orange-500 to-red-500',
            'LEFT': 'from-blue-500 to-cyan-500',
            'RIGHT': 'from-purple-500 to-pink-500',
            'STOP': 'from-gray-500 to-slate-500'
        };
        return colors[command] || 'from-gray-500 to-slate-500';
    };

    return (
        <div className="glass-panel p-6 space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-primary-400 to-accent-400 bg-clip-text text-transparent">
                    Control Panel
                </h2>
                <div className={`px-3 py-1 rounded-full text-sm font-semibold ${connected ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'
                    }`}>
                    {connected ? '🟢 Connected' : '🔴 Disconnected'}
                </div>
            </div>

            {/* Current Command Display */}
            <div className="glass-panel p-6 text-center">
                <div className="text-sm text-gray-400 mb-2">Current Command</div>
                <div className={`command-display mb-3 ${getCommandColor(currentCommand)}`}>
                    {currentCommand || 'WAITING'}
                </div>
                <div className="text-6xl mb-2">
                    {commandSource === 'hand' ? getGestureEmoji(currentCommand) :
                        commandSource === 'face' ? getFaceDirectionEmoji(currentCommand) : '⏸️'}
                </div>
                <div className="text-sm text-gray-400">
                    Source: {commandSource ? commandSource.toUpperCase() : 'NONE'}
                </div>
            </div>

            {/* Control Mode Toggles */}
            <div className="space-y-3">
                <div className="flex items-center justify-between p-4 glass-panel">
                    <div className="flex items-center gap-3">
                        <span className="text-2xl">✋</span>
                        <div>
                            <div className="font-semibold">Hand Control</div>
                            <div className="text-xs text-gray-400">Use hand gestures</div>
                        </div>
                    </div>
                    <button
                        onClick={onHandToggle}
                        className={`relative w-14 h-7 rounded-full transition-colors ${handEnabled ? 'bg-primary-500' : 'bg-gray-600'
                            }`}
                    >
                        <div className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full transition-transform ${handEnabled ? 'translate-x-7' : ''
                            }`} />
                    </button>
                </div>

                <div className="flex items-center justify-between p-4 glass-panel">
                    <div className="flex items-center gap-3">
                        <span className="text-2xl">😊</span>
                        <div>
                            <div className="font-semibold">Face Control</div>
                            <div className="text-xs text-gray-400">Use head movements</div>
                        </div>
                    </div>
                    <button
                        onClick={onFaceToggle}
                        className={`relative w-14 h-7 rounded-full transition-colors ${faceEnabled ? 'bg-accent-500' : 'bg-gray-600'
                            }`}
                    >
                        <div className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full transition-transform ${faceEnabled ? 'translate-x-7' : ''
                            }`} />
                    </button>
                </div>
            </div>

            {/* Sensitivity Control */}
            <div className="glass-panel p-4">
                <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold">Sensitivity</span>
                    <span className="text-sm text-gray-400">{sensitivity}ms</span>
                </div>
                <input
                    type="range"
                    min="100"
                    max="1000"
                    step="50"
                    value={sensitivity}
                    onChange={(e) => onSensitivityChange(parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>Fast</span>
                    <span>Slow</span>
                </div>
            </div>

            {/* Sound Toggle */}
            <div className="flex items-center justify-between p-4 glass-panel">
                <div className="flex items-center gap-3">
                    <span className="text-2xl">{soundEnabled ? '🔊' : '🔇'}</span>
                    <div>
                        <div className="font-semibold">Sound Effects</div>
                        <div className="text-xs text-gray-400">Audio feedback</div>
                    </div>
                </div>
                <button
                    onClick={() => setSoundEnabled(!soundEnabled)}
                    className={`relative w-14 h-7 rounded-full transition-colors ${soundEnabled ? 'bg-primary-500' : 'bg-gray-600'
                        }`}
                >
                    <div className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full transition-transform ${soundEnabled ? 'translate-x-7' : ''
                        }`} />
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3">
                <div className="glass-panel p-4 text-center">
                    <div className="text-2xl font-bold text-primary-400">{fps}</div>
                    <div className="text-xs text-gray-400">FPS</div>
                </div>
                <div className="glass-panel p-4 text-center">
                    <div className="text-2xl font-bold text-accent-400">
                        {handEnabled && faceEnabled ? 'BOTH' : handEnabled ? 'HAND' : faceEnabled ? 'FACE' : 'NONE'}
                    </div>
                    <div className="text-xs text-gray-400">Mode</div>
                </div>
            </div>

            {/* Reset Button */}
            <button
                onClick={onReset}
                className="w-full btn-secondary flex items-center justify-center gap-2"
            >
                <span>🔄</span>
                <span>Reset Car Position</span>
            </button>
        </div>
    );
}

export default ControlsPanel;
