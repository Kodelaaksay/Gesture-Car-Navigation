/**
 * Face direction detection logic using MediaPipe FaceMesh landmarks
 * Detects head tilt and orientation for car control
 */

/**
 * Calculate angle between three points
 */
function calculateAngle(a, b, c) {
    const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
    let angle = Math.abs(radians * 180.0 / Math.PI);
    if (angle > 180.0) {
        angle = 360 - angle;
    }
    return angle;
}

/**
 * Detect face direction from FaceMesh landmarks
 * @param {Array} landmarks - MediaPipe FaceMesh landmarks (468 points)
 * @returns {string|null} - Detected direction command
 */
export function detectFaceDirection(landmarks) {
    if (!landmarks || landmarks.length < 468) {
        return null;
    }

    // Key landmark indices for face orientation
    const NOSE_TIP = 1;
    const LEFT_EYE = 33;
    const RIGHT_EYE = 263;
    const CHIN = 152;
    const FOREHEAD = 10;
    const LEFT_CHEEK = 234;
    const RIGHT_CHEEK = 454;

    const noseTip = landmarks[NOSE_TIP];
    const leftEye = landmarks[LEFT_EYE];
    const rightEye = landmarks[RIGHT_EYE];
    const chin = landmarks[CHIN];
    const forehead = landmarks[FOREHEAD];

    // Calculate face center
    const faceCenter = {
        x: (leftEye.x + rightEye.x) / 2,
        y: (leftEye.y + rightEye.y) / 2,
        z: (leftEye.z + rightEye.z) / 2
    };

    // HEAD TILT (Left/Right steering)
    // Calculate horizontal offset of nose from face center
    const horizontalOffset = noseTip.x - faceCenter.x;

    // Tilt thresholds
    const TILT_THRESHOLD = 0.03;

    if (horizontalOffset < -TILT_THRESHOLD) {
        return 'LEFT';
    } else if (horizontalOffset > TILT_THRESHOLD) {
        return 'RIGHT';
    }

    // VERTICAL ORIENTATION (Forward/Stop)
    // Calculate vertical offset
    const verticalOffset = noseTip.y - faceCenter.y;
    const VERTICAL_THRESHOLD = 0.05;

    // Face looking up → FORWARD
    if (verticalOffset < -VERTICAL_THRESHOLD) {
        return 'FORWARD';
    }

    // Face looking down → STOP
    if (verticalOffset > VERTICAL_THRESHOLD) {
        return 'STOP';
    }

    return null;
}

/**
 * Get face direction emoji for display
 */
export function getFaceDirectionEmoji(direction) {
    const emojiMap = {
        'LEFT': '⬅️',
        'RIGHT': '➡️',
        'FORWARD': '⬆️',
        'STOP': '⬇️',
        'BACKWARD': '⬇️'
    };
    return emojiMap[direction] || '😐';
}

/**
 * Calculate head pose angles (pitch, yaw, roll)
 * For advanced control or visualization
 */
export function calculateHeadPose(landmarks) {
    if (!landmarks || landmarks.length < 468) {
        return { pitch: 0, yaw: 0, roll: 0 };
    }

    const NOSE_TIP = 1;
    const LEFT_EYE = 33;
    const RIGHT_EYE = 263;
    const CHIN = 152;

    const noseTip = landmarks[NOSE_TIP];
    const leftEye = landmarks[LEFT_EYE];
    const rightEye = landmarks[RIGHT_EYE];
    const chin = landmarks[CHIN];

    // Calculate roll (head tilt left/right)
    const eyeDeltaX = rightEye.x - leftEye.x;
    const eyeDeltaY = rightEye.y - leftEye.y;
    const roll = Math.atan2(eyeDeltaY, eyeDeltaX) * (180 / Math.PI);

    // Calculate pitch (head up/down)
    const faceHeight = Math.abs(chin.y - ((leftEye.y + rightEye.y) / 2));
    const pitch = (noseTip.y - ((leftEye.y + rightEye.y) / 2)) / faceHeight * 90;

    // Calculate yaw (head left/right rotation)
    const faceCenter = (leftEye.x + rightEye.x) / 2;
    const yaw = (noseTip.x - faceCenter) / Math.abs(rightEye.x - leftEye.x) * 90;

    return {
        pitch: Math.round(pitch),
        yaw: Math.round(yaw),
        roll: Math.round(roll)
    };
}

/**
 * Debouncer for face direction (similar to gesture debouncer)
 */
export class FaceDirectionDebouncer {
    constructor(delayMs = 300) {
        this.lastDirection = null;
        this.lastTime = 0;
        this.delayMs = delayMs;
    }

    shouldTrigger(direction) {
        const now = Date.now();

        if (direction === this.lastDirection && now - this.lastTime < this.delayMs) {
            return false;
        }

        this.lastDirection = direction;
        this.lastTime = now;
        return true;
    }

    reset() {
        this.lastDirection = null;
        this.lastTime = 0;
    }
}
