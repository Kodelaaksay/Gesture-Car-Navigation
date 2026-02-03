import { useEffect, useRef } from 'react';

/**
 * CarSimulation Component
 * Visual representation of the car moving based on backend state
 * Features: Scrolling road, realistic car rendering, speedometer, environmental elements
 */
function CarSimulation({ carState }) {
    const canvasRef = useRef(null);
    const animationRef = useRef(null);
    const roadOffsetRef = useRef(0);
    const distanceRef = useRef(0);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;

        const draw = () => {
            // Clear canvas
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Update road offset based on car speed
            if (carState.speed !== 0) {
                roadOffsetRef.current += carState.speed * 0.1;
                distanceRef.current += Math.abs(carState.speed) * 0.01;
            }

            // Draw sky/background
            drawBackground(ctx, canvas.width, canvas.height);

            // Draw environment (trees, buildings) with parallax
            drawEnvironment(ctx, canvas.width, canvas.height, roadOffsetRef.current);

            // Draw scrolling road
            drawRoad(ctx, canvas.width, canvas.height, roadOffsetRef.current);

            // Draw car (centered)
            drawCar(ctx, centerX, centerY, carState);

            // Draw UI overlays
            drawSpeedometer(ctx, carState, canvas.width, canvas.height);
            drawDistance(ctx, distanceRef.current, canvas.width);
            drawInfo(ctx, carState);

            animationRef.current = requestAnimationFrame(draw);
        };

        draw();

        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [carState]);

    const drawBackground = (ctx, width, height) => {
        // Sky gradient
        const gradient = ctx.createLinearGradient(0, 0, 0, height);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(1, '#E0F6FF');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);

        // Sun
        ctx.fillStyle = '#FFD700';
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#FFD700';
        ctx.beginPath();
        ctx.arc(width - 80, 60, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    };

    const drawEnvironment = (ctx, width, height, offset) => {
        // Trees on the sides with parallax effect
        const treeOffset = (offset * 0.3) % 150;

        for (let i = -1; i < 6; i++) {
            const y = i * 150 - treeOffset;

            // Left side trees
            drawTree(ctx, 50, y, '#228B22');
            drawTree(ctx, 80, y + 75, '#2E8B57');

            // Right side trees
            drawTree(ctx, width - 50, y, '#228B22');
            drawTree(ctx, width - 80, y + 75, '#2E8B57');
        }
    };

    const drawTree = (ctx, x, y, color) => {
        if (y < -50 || y > 450) return;

        // Tree trunk
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(x - 5, y, 10, 30);

        // Tree foliage
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y - 10, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x - 10, y, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x + 10, y, 15, 0, Math.PI * 2);
        ctx.fill();
    };

    const drawRoad = (ctx, width, height, offset) => {
        const roadWidth = 300;
        const roadLeft = (width - roadWidth) / 2;

        // Grass on sides
        ctx.fillStyle = '#90EE90';
        ctx.fillRect(0, 0, roadLeft, height);
        ctx.fillRect(roadLeft + roadWidth, 0, width - (roadLeft + roadWidth), height);

        // Road base
        ctx.fillStyle = '#404040';
        ctx.fillRect(roadLeft, 0, roadWidth, height);

        // Road edges
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(roadLeft, 0, 5, height);
        ctx.fillRect(roadLeft + roadWidth - 5, 0, 5, height);

        // Center dashed line
        ctx.fillStyle = '#FFFF00';
        const dashLength = 40;
        const dashGap = 30;
        const dashOffset = offset % (dashLength + dashGap);

        for (let y = -dashOffset; y < height; y += dashLength + dashGap) {
            ctx.fillRect(roadLeft + roadWidth / 2 - 3, y, 6, dashLength);
        }

        // Side dashed lines
        const sideLineOffset = offset % (dashLength + dashGap);
        for (let y = -sideLineOffset; y < height; y += dashLength + dashGap) {
            ctx.fillRect(roadLeft + 60, y, 3, dashLength);
            ctx.fillRect(roadLeft + roadWidth - 63, y, 3, dashLength);
        }
    };

    const drawCar = (ctx, x, y, state) => {
        ctx.save();

        // Apply rotation for turning
        ctx.translate(x, y);
        ctx.rotate((state.angle || 0) * Math.PI / 180);

        // Car shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(0, 35, 35, 15, 0, 0, Math.PI * 2);
        ctx.fill();

        // Car body dimensions
        const carWidth = 50;
        const carHeight = 80;

        // Main body gradient
        const gradient = ctx.createLinearGradient(0, -carHeight / 2, 0, carHeight / 2);
        gradient.addColorStop(0, '#FF4444');
        gradient.addColorStop(0.5, '#CC0000');
        gradient.addColorStop(1, '#990000');

        ctx.fillStyle = gradient;
        ctx.fillRect(-carWidth / 2, -carHeight / 2, carWidth, carHeight);

        // Car outline
        ctx.strokeStyle = '#660000';
        ctx.lineWidth = 2;
        ctx.strokeRect(-carWidth / 2, -carHeight / 2, carWidth, carHeight);

        // Windshield
        ctx.fillStyle = 'rgba(135, 206, 250, 0.6)';
        ctx.fillRect(-carWidth / 2 + 5, -carHeight / 2 + 10, carWidth - 10, 20);

        // Rear window
        ctx.fillRect(-carWidth / 2 + 5, carHeight / 2 - 25, carWidth - 10, 15);

        // Wheels
        ctx.fillStyle = '#1a1a1a';
        const wheelWidth = 8;
        const wheelHeight = 16;

        // Front wheels
        ctx.fillRect(-carWidth / 2 - 6, -carHeight / 2 + 15, wheelWidth, wheelHeight);
        ctx.fillRect(carWidth / 2 - 2, -carHeight / 2 + 15, wheelWidth, wheelHeight);

        // Rear wheels
        ctx.fillRect(-carWidth / 2 - 6, carHeight / 2 - 31, wheelWidth, wheelHeight);
        ctx.fillRect(carWidth / 2 - 2, carHeight / 2 - 31, wheelWidth, wheelHeight);

        // Headlights (glow when moving)
        if (state.isMoving && state.speed > 0) {
            ctx.fillStyle = '#FFFF00';
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#FFFF00';
        } else {
            ctx.fillStyle = '#FFFFFF';
            ctx.shadowBlur = 0;
        }
        ctx.fillRect(-carWidth / 2 + 10, -carHeight / 2 - 3, 10, 5);
        ctx.fillRect(carWidth / 2 - 20, -carHeight / 2 - 3, 10, 5);
        ctx.shadowBlur = 0;

        // Brake lights (red when stopping or reversing)
        if (state.speed < 0 || state.currentCommand === 'STOP') {
            ctx.fillStyle = '#FF0000';
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#FF0000';
            ctx.fillRect(-carWidth / 2 + 10, carHeight / 2 - 2, 10, 4);
            ctx.fillRect(carWidth / 2 - 20, carHeight / 2 - 2, 10, 4);
            ctx.shadowBlur = 0;
        }

        // Turn signals
        if (state.currentCommand === 'LEFT' || state.currentCommand === 'RIGHT') {
            const blinkOn = Math.floor(Date.now() / 500) % 2 === 0;
            if (blinkOn) {
                ctx.fillStyle = '#FFA500';
                ctx.shadowBlur = 10;
                ctx.shadowColor = '#FFA500';

                if (state.currentCommand === 'LEFT') {
                    ctx.fillRect(-carWidth / 2 + 5, -carHeight / 2 + 5, 8, 6);
                } else {
                    ctx.fillRect(carWidth / 2 - 13, -carHeight / 2 + 5, 8, 6);
                }
                ctx.shadowBlur = 0;
            }
        }

        ctx.restore();
    };

    const drawSpeedometer = (ctx, state, width, height) => {
        const x = width - 100;
        const y = height - 100;
        const radius = 60;

        // Speedometer background
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#333';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Speed arc
        const speed = Math.abs(state.speed || 0);
        const maxSpeed = 100;
        const speedAngle = (speed / maxSpeed) * Math.PI * 1.5;

        ctx.strokeStyle = speed > 70 ? '#FF4444' : speed > 40 ? '#FFA500' : '#44FF44';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(x, y, radius - 10, -Math.PI * 0.75, -Math.PI * 0.75 + speedAngle);
        ctx.stroke();

        // Speed text
        ctx.fillStyle = '#333';
        ctx.font = 'bold 20px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(Math.round(speed), x, y + 5);

        ctx.font = '12px Inter';
        ctx.fillText('km/h', x, y + 20);

        // Direction indicator
        ctx.font = 'bold 14px Inter';
        ctx.fillText(state.currentCommand || 'STOP', x, y - 20);
    };

    const drawDistance = (ctx, distance, width) => {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.fillRect(width - 150, 10, 140, 40);

        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.strokeRect(width - 150, 10, 140, 40);

        ctx.fillStyle = '#333';
        ctx.font = 'bold 16px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(`Distance: ${Math.round(distance)}m`, width - 80, 35);
    };

    const drawInfo = (ctx, state) => {
        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.fillRect(10, 10, 180, 80);

        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.strokeRect(10, 10, 180, 80);

        ctx.fillStyle = '#333';
        ctx.font = 'bold 14px Inter';
        ctx.textAlign = 'left';
        ctx.fillText(`Speed: ${Math.round(state.speed || 0)} km/h`, 20, 30);
        ctx.fillText(`Angle: ${Math.round(state.angle || 0)}°`, 20, 50);
        ctx.fillText(`Status: ${state.isMoving ? '🚗 Moving' : '🛑 Stopped'}`, 20, 70);
        ctx.restore();
    };

    return (
        <div className="glass-panel p-4">
            <h3 className="text-xl font-bold mb-3 text-blue-600">🎮 Car Simulation</h3>
            <canvas
                ref={canvasRef}
                width={600}
                height={400}
                className="w-full bg-gradient-to-b from-sky-200 to-green-100 rounded-xl border-2 border-gray-300 shadow-lg"
            />
        </div>
    );
}

export default CarSimulation;
