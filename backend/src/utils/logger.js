import { logControl } from '../config/db.js';

/**
 * Logger utility for control commands
 */
class Logger {
    /**
     * Log a control command
     * @param {string} command - Command name
     * @param {string} source - Source of command (hand/face)
     */
    static logCommand(command, source) {
        try {
            const id = logControl(command, source);
            console.log(`📝 Logged: ${command} (${source}) - ID: ${id}`);
            return id;
        } catch (error) {
            console.error('❌ Error logging command:', error);
            return null;
        }
    }

    /**
     * Log info message
     */
    static info(message) {
        console.log(`ℹ️  ${message}`);
    }

    /**
     * Log error message
     */
    static error(message, error) {
        console.error(`❌ ${message}`, error || '');
    }

    /**
     * Log success message
     */
    static success(message) {
        console.log(`✅ ${message}`);
    }

    /**
     * Log warning message
     */
    static warn(message) {
        console.warn(`⚠️  ${message}`);
    }
}

export default Logger;
