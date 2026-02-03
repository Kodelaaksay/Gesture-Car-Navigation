import { useEffect, useRef, useState } from 'react';
import { FaceMesh } from '@mediapipe/face_mesh';
import { Camera } from '@mediapipe/camera_utils';
import { drawConnectors } from '@mediapipe/drawing_utils';
import { FACEMESH_TESSELATION } from '@mediapipe/face_mesh';
import { detectFaceDirection, FaceDirectionDebouncer } from '../utils/faceDirection';

/**
 * FaceDetector Component
 * Detects face direction using MediaPipe FaceMesh
 */
function FaceDetector({ enabled, onDirectionDetected, sensitivity = 300 }) {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const debouncerRef = useRef(new FaceDirectionDebouncer(sensitivity));

    useEffect(() => {
        if (!enabled) return;

        let camera = null;
        let faceMesh = null;

        const initializeFaceMesh = async () => {
            try {
                setIsLoading(true);
                setError(null);

                // Initialize MediaPipe FaceMesh
                faceMesh = new FaceMesh({
                    locateFile: (file) => {
                        return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
                    }
                });

                faceMesh.setOptions({
                    maxNumFaces: 1,
                    refineLandmarks: true,
                    minDetectionConfidence: 0.7,
                    minTrackingConfidence: 0.7
                });

                faceMesh.onResults(onResults);

                // Initialize camera
                if (videoRef.current) {
                    camera = new Camera(videoRef.current, {
                        onFrame: async () => {
                            if (faceMesh && videoRef.current) {
                                await faceMesh.send({ image: videoRef.current });
                            }
                        },
                        width: 640,
                        height: 480
                    });

                    await camera.start();
                    setIsLoading(false);
                }
            } catch (err) {
                console.error('Error initializing face detection:', err);
                setError('Failed to initialize camera or face detection');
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

            // Draw face mesh
            if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
                for (const landmarks of results.multiFaceLandmarks) {
                    // Draw face mesh tesselation
                    drawConnectors(canvasCtx, landmarks, FACEMESH_TESSELATION, {
                        color: '#C0C0C070',
                        lineWidth: 1
                    });

                    // Detect face direction
                    const direction = detectFaceDirection(landmarks);
                    if (direction && debouncerRef.current.shouldTrigger(direction)) {
                        onDirectionDetected(direction);
                    }

                    // Display detected direction on canvas
                    if (direction) {
                        canvasCtx.font = 'bold 24px Inter';
                        canvasCtx.fillStyle = '#00FFFF';
                        canvasCtx.fillText(direction, 10, 30);
                    }
                }
            }

            canvasCtx.restore();
        };

        initializeFaceMesh();

        // Cleanup
        return () => {
            if (camera) {
                camera.stop();
            }
            if (faceMesh) {
                faceMesh.close();
            }
        };
    }, [enabled, onDirectionDetected, sensitivity]);

    // Update debouncer sensitivity
    useEffect(() => {
        debouncerRef.current = new FaceDirectionDebouncer(sensitivity);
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
                className="w-full h-full rounded-xl border-2 border-accent-500 glow-accent"
            />
            {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-xl">
                    <div className="text-white text-lg font-semibold">
                        Initializing Face Detection...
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

export default FaceDetector;
