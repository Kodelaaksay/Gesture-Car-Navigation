/**
 * Gesture recognition logic for hand landmarks
 * Detects: Open Palm (Stop), One Finger (Forward), Two Fingers (Reverse), Point Left/Right
 */

/**
 * Calculate distance between two landmarks
 */
function getDistance(point1, point2) {
    const dx = point1.x - point2.x;
    const dy = point1.y - point2.y;
    const dz = (point1.z || 0) - (point2.z || 0);
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/**
 * Check if a finger is extended
 * @param {Array} landmarks - Hand landmarks
 * @param {number} fingerTip - Index of finger tip
 * @param {number} fingerPip - Index of finger PIP joint
 * @param {number} fingerMcp - Index of finger MCP joint
 */
function isFingerExtended(landmarks, fingerTip, fingerPip, fingerMcp) {
    const tipToPip = getDistance(landmarks[fingerTip], landmarks[fingerPip]);
    const pipToMcp = getDistance(landmarks[fingerPip], landmarks[fingerMcp]);

    // Finger is extended if tip is farther from MCP than PIP
    return tipToPip > pipToMcp * 0.8;
}

/**
 * Detect gesture from hand landmarks
 * @param {Array} landmarks - MediaPipe hand landmarks (21 points)
 * @returns {string|null} - Detected gesture command
 */
export function detectHandGesture(landmarks) {
    if (!landmarks || landmarks.length !== 21) {
        return null;
    }

    // Landmark indices (MediaPipe Hands)
    const THUMB_TIP = 4;
    const INDEX_TIP = 8, INDEX_PIP = 6, INDEX_MCP = 5;
    const MIDDLE_TIP = 12, MIDDLE_PIP = 10, MIDDLE_MCP = 9;
    const RING_TIP = 16, RING_PIP = 14, RING_MCP = 13;
    const PINKY_TIP = 20, PINKY_PIP = 18, PINKY_MCP = 17;
    const WRIST = 0;

    // Check which fingers are extended
    const thumbExtended = getDistance(landmarks[THUMB_TIP], landmarks[WRIST]) >
        getDistance(landmarks[INDEX_MCP], landmarks[WRIST]) * 0.6;
    const indexExtended = isFingerExtended(landmarks, INDEX_TIP, INDEX_PIP, INDEX_MCP);
    const middleExtended = isFingerExtended(landmarks, MIDDLE_TIP, MIDDLE_PIP, MIDDLE_MCP);
    const ringExtended = isFingerExtended(landmarks, RING_TIP, RING_PIP, RING_MCP);
    const pinkyExtended = isFingerExtended(landmarks, PINKY_TIP, PINKY_PIP, PINKY_MCP);

    const extendedCount = [indexExtended, middleExtended, ringExtended, pinkyExtended]
        .filter(Boolean).length;

    // ✋ Open Palm (all fingers extended) → STOP
    if (extendedCount >= 4) {
        return 'STOP';
    }

    // 👆 One Finger Up (index only) → FORWARD
    if (indexExtended && !middleExtended && !ringExtended && !pinkyExtended) {
        return 'FORWARD';
    }

    // ✌ Two Fingers Up (index + middle) → BACKWARD
    if (indexExtended && middleExtended && !ringExtended && !pinkyExtended) {
        return 'BACKWARD';
    }

    // 👉 Point Right (hand tilted right)
    // Check if index finger is pointing horizontally to the right
    if (indexExtended && !middleExtended) {
        const indexTip = landmarks[INDEX_TIP];
        const indexMcp = landmarks[INDEX_MCP];
        const wrist = landmarks[WRIST];

        // Calculate horizontal displacement
        const horizontalDisplacement = indexTip.x - wrist.x;

        // Calculate if finger is pointing horizontally (not up/down)
        const verticalDisplacement = Math.abs(indexTip.y - indexMcp.y);
        const isHorizontal = verticalDisplacement < 0.1;

        // If index tip is significantly to the right of wrist
        if (horizontalDisplacement > 0.10 && isHorizontal) {
            return 'RIGHT';
        }

        // 👈 Point Left (hand tilted left)
        if (horizontalDisplacement < -0.10 && isHorizontal) {
            return 'LEFT';
        }
    }

    return null;
}

/**
 * Get gesture emoji for display
 */
export function getGestureEmoji(gesture) {
    const emojiMap = {
        'STOP': '✋',
        'FORWARD': '👆',
        'BACKWARD': '✌️',
        'LEFT': '👈',
        'RIGHT': '👉'
    };
    return emojiMap[gesture] || '🤷';
}

/**
 * Debounce gesture detection to prevent rapid firing
 */
export class GestureDebouncer {
    constructor(delayMs = 300) {
        this.lastGesture = null;
        this.lastTime = 0;
        this.delayMs = delayMs;
    }

    shouldTrigger(gesture) {
        const now = Date.now();

        if (gesture === this.lastGesture && now - this.lastTime < this.delayMs) {
            return false;
        }

        this.lastGesture = gesture;
        this.lastTime = now;
        return true;
    }

    reset() {
        this.lastGesture = null;
        this.lastTime = 0;
    }
}
