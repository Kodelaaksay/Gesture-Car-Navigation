/**
 * Car Engine Simulation
 * Manages the virtual car state and processes control commands
 */
class CarEngine {
    constructor() {
        this.state = {
            x: 0,              // X position
            y: 0,              // Y position
            angle: 0,          // Rotation angle in degrees (0 = facing up)
            speed: 0,          // Current speed (-100 to 100)
            maxSpeed: 100,     // Maximum speed
            acceleration: 5,   // Acceleration rate
            turnRate: 5,       // Turn rate in degrees
            isMoving: false,
            currentCommand: 'STOP',
            lastUpdate: Date.now()
        };
    }

    /**
     * Process a control command
     * @param {string} command - FORWARD, BACKWARD, LEFT, RIGHT, STOP
     */
    processCommand(command) {
        this.state.currentCommand = command;
        this.state.lastUpdate = Date.now();

        switch (command) {
            case 'FORWARD':
                this.accelerate(1);
                break;
            case 'BACKWARD':
                this.accelerate(-1);
                break;
            case 'LEFT':
                this.turn(-1);
                break;
            case 'RIGHT':
                this.turn(1);
                break;
            case 'STOP':
                this.stop();
                break;
            default:
                console.warn(`Unknown command: ${command}`);
        }

        return this.getState();
    }

    /**
     * Accelerate the car
     * @param {number} direction - 1 for forward, -1 for backward
     */
    accelerate(direction) {
        const targetSpeed = this.state.maxSpeed * direction;

        if (direction > 0) {
            this.state.speed = Math.min(this.state.speed + this.state.acceleration, targetSpeed);
        } else {
            this.state.speed = Math.max(this.state.speed - this.state.acceleration, targetSpeed);
        }

        this.state.isMoving = true;
        this.updatePosition();
    }

    /**
     * Turn the car
     * @param {number} direction - -1 for left, 1 for right
     */
    turn(direction) {
        this.state.angle += this.state.turnRate * direction;

        // Normalize angle to 0-360
        if (this.state.angle < 0) {
            this.state.angle += 360;
        } else if (this.state.angle >= 360) {
            this.state.angle -= 360;
        }

        this.updatePosition();
    }

    /**
     * Stop the car
     */
    stop() {
        this.state.speed *= 0.8; // Gradual deceleration

        if (Math.abs(this.state.speed) < 1) {
            this.state.speed = 0;
            this.state.isMoving = false;
        }

        this.updatePosition();
    }

    /**
     * Update car position based on speed and angle
     */
    updatePosition() {
        if (this.state.speed !== 0) {
            const radians = (this.state.angle - 90) * (Math.PI / 180);
            this.state.x += Math.cos(radians) * this.state.speed * 0.1;
            this.state.y += Math.sin(radians) * this.state.speed * 0.1;
        }
    }

    /**
     * Get current car state
     */
    getState() {
        return {
            ...this.state,
            timestamp: Date.now()
        };
    }

    /**
     * Reset car to initial state
     */
    reset() {
        this.state = {
            x: 0,
            y: 0,
            angle: 0,
            speed: 0,
            maxSpeed: 100,
            acceleration: 5,
            turnRate: 5,
            isMoving: false,
            currentCommand: 'STOP',
            lastUpdate: Date.now()
        };

        return this.getState();
    }

    /**
     * Update car simulation (called periodically)
     */
    update() {
        // Apply friction/deceleration when no command is active
        const timeSinceLastCommand = Date.now() - this.state.lastUpdate;

        if (timeSinceLastCommand > 500 && this.state.speed !== 0) {
            this.state.speed *= 0.95;

            if (Math.abs(this.state.speed) < 0.5) {
                this.state.speed = 0;
                this.state.isMoving = false;
            }

            this.updatePosition();
        }

        return this.getState();
    }
}

export default CarEngine;
