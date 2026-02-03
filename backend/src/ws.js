import { WebSocketServer } from 'ws';
import Logger from './utils/logger.js';
import CarEngine from './services/carEngine.js';

// Initialize car engine
const carEngine = new CarEngine();

// Valid commands
const VALID_COMMANDS = ['FORWARD', 'BACKWARD', 'LEFT', 'RIGHT', 'STOP'];

/**
 * Initialize WebSocket server
 * @param {Object} server - HTTP server instance
 */
export function initializeWebSocket(server) {
    const wss = new WebSocketServer({ server, path: '/ws' });

    Logger.success('WebSocket server initialized on /ws');

    // Broadcast car state to all connected clients
    function broadcastState(state) {
        const message = JSON.stringify({
            type: 'STATE_UPDATE',
            data: state
        });

        wss.clients.forEach((client) => {
            if (client.readyState === 1) { // WebSocket.OPEN
                client.send(message);
            }
        });
    }

    // Update car state periodically
    setInterval(() => {
        const state = carEngine.update();
        broadcastState(state);
    }, 50); // 20 FPS update rate

    wss.on('connection', (ws, req) => {
        const clientIp = req.socket.remoteAddress;
        Logger.info(`New WebSocket connection from ${clientIp}`);

        // Send current state immediately on connection
        ws.send(JSON.stringify({
            type: 'STATE_UPDATE',
            data: carEngine.getState()
        }));

        ws.on('message', (data) => {
            try {
                const message = JSON.parse(data.toString());

                switch (message.type) {
                    case 'COMMAND':
                        handleCommand(message.data, ws);
                        break;
                    case 'RESET':
                        handleReset(ws);
                        break;
                    case 'PING':
                        ws.send(JSON.stringify({ type: 'PONG', timestamp: Date.now() }));
                        break;
                    default:
                        Logger.warn(`Unknown message type: ${message.type}`);
                }
            } catch (error) {
                Logger.error('Error parsing WebSocket message:', error);
                ws.send(JSON.stringify({
                    type: 'ERROR',
                    message: 'Invalid message format'
                }));
            }
        });

        ws.on('close', () => {
            Logger.info(`WebSocket connection closed from ${clientIp}`);
        });

        ws.on('error', (error) => {
            Logger.error('WebSocket error:', error);
        });
    });

    /**
     * Handle control command
     */
    function handleCommand(data, ws) {
        const { command, source } = data;

        if (!VALID_COMMANDS.includes(command)) {
            ws.send(JSON.stringify({
                type: 'ERROR',
                message: `Invalid command: ${command}`
            }));
            return;
        }

        // Process command through car engine
        const newState = carEngine.processCommand(command);

        // Log to database
        Logger.logCommand(command, source || 'unknown');

        // Broadcast new state to all clients
        broadcastState(newState);

        // Send acknowledgment to sender
        ws.send(JSON.stringify({
            type: 'COMMAND_ACK',
            command,
            timestamp: Date.now()
        }));
    }

    /**
     * Handle reset command
     */
    function handleReset(ws) {
        const newState = carEngine.reset();
        Logger.info('Car engine reset');

        broadcastState(newState);

        ws.send(JSON.stringify({
            type: 'RESET_ACK',
            timestamp: Date.now()
        }));
    }

    return wss;
}
