import { useEffect, useRef, useState } from 'react';
import { Hands } from '@mediapipe/hands';
import { Camera } from '@mediapipe/camera_utils';
import { drawConnectors, drawLandmarks } from '@mediapipe/drawing_utils';
import { HAND_CONNECTIONS } from '@mediapipe/hands';
import { detectHandGesture, GestureDebouncer } from '../utils/gestureLogic';

/**
 * HandDetector Component
 * Detects hand gestures using MediaPipe Hands
 */
function HandDetector({ enabled, onGestureDetected, sensitivity = 300 }) {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const debouncerRef = useRef(new GestureDebouncer(sensitivity));

    useEffect(() => {
        if (!enabled) return;

        let camera = null;
        let hands = null;

        const initializeHands = async () => {
            try {
                setIsLoading(true);
                setError(null);

                // Initialize MediaPipe Hands
                hands = new Hands({
                    locateFile: (file) => {
                        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
                    }
                });

                hands.setOptions({
                    maxNumHands: 1,
                    modelComplexity: 1,
                    minDetectionConfidence: 0.7,
                    minTrackingConfidence: 0.7
                });

                hands.onResults(onResults);

                // Initialize camera
                if (videoRef.current) {
                    camera = new Camera(videoRef.current, {
                        onFrame: async () => {
                            if (hands && videoRef.current) {
                                await hands.send({ image: videoRef.current });
                            }
                        },
                        width: 640,
                        height: 480
                    });

                    await camera.start();
                    setIsLoading(false);
                }
            } catch (err) {
                console.error('Error initializing hand detection:', err);
                setError('Failed to initialize camera or hand detection');
                setIsLoading(false);
            }
        };

        const onResults = (results) => {
            if (!canvasRef.current) return;

            const canvasCtx = canvasRef.current.getContext('2d');
            const canvas = canvasRef.current;

            // Clear canvas
            canvasCtx.save();
            canvasCtx.clearRect(0, 0, canvas.width, canvas.height);

            // Draw video frame
            canvasCtx.drawImage(results.image, 0, 0, canvas.width, canvas.height);

            // Draw hand landmarks
            if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
                for (const landmarks of results.multiHandLandmarks) {
                    // Draw connections
                    drawConnectors(canvasCtx, landmarks, HAND_CONNECTIONS, {
                        color: '#00FF00',
                        lineWidth: 2
                    });

                    // Draw landmarks
                    drawLandmarks(canvasCtx, landmarks, {
                        color: '#FF0000',
                        lineWidth: 1,
                        radius: 3
                    });

                    // Detect gesture
                    const gesture = detectHandGesture(landmarks);
                    if (gesture && debouncerRef.current.shouldTrigger(gesture)) {
                        onGestureDetected(gesture);
                    }

                    // Display detected gesture on canvas
                    if (gesture) {
                        canvasCtx.font = 'bold 24px Inter';
                        canvasCtx.fillStyle = '#00FF00';
                        canvasCtx.fillText(gesture, 10, 30);
                    }
                }
            }

            canvasCtx.restore();
        };

        initializeHands();

        // Cleanup
        return () => {
            if (camera) {
                camera.stop();
            }
            if (hands) {
                hands.close();
            }
        };
    }, [enabled, onGestureDetected, sensitivity]);

    // Update debouncer sensitivity
    useEffect(() => {
        debouncerRef.current = new GestureDebouncer(sensitivity);
    }, [sensitivity]);

    if (!enabled) {
        return null;
    }

    return (
        <div className="relative">
            <video
                ref={videoRef}
                className="hidden"
                playsInline
            />
            <canvas
                ref={canvasRef}
                width={640}
                height={480}
                className="w-full h-full rounded-xl border-2 border-primary-500 glow"
            />
            {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-xl">
                    <div className="text-white text-lg font-semibold">
                        Initializing Hand Detection...
                    </div>
                </div>
            )}
            {error && (
                <div className="absolute inset-0 flex items-center justify-center bg-red-500/50 rounded-xl">
                    <div className="text-white text-lg font-semibold">
                        {error}
                    </div>
                </div>
            )}
        </div>
    );
}

export default HandDetector;
