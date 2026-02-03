import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { initializeDatabase, getRecentLogs, getControlStats } from './config/db.js';
import { initializeWebSocket } from './ws.js';
import Logger from './utils/logger.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database
initializeDatabase();

// REST API Routes

/**
 * GET /status - Get server status
 */
app.get('/status', (req, res) => {
    res.json({
        status: 'online',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

/**
 * GET /logs - Get recent control logs
 */
app.get('/logs', (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 50;
        const logs = getRecentLogs(limit);

        res.json({
            success: true,
            count: logs.length,
            logs
        });
    } catch (error) {
        Logger.error('Error fetching logs:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch logs'
        });
    }
});

/**
 * GET /stats - Get control statistics
 */
app.get('/stats', (req, res) => {
    try {
        const stats = getControlStats();

        res.json({
            success: true,
            stats
        });
    } catch (error) {
        Logger.error('Error fetching stats:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch statistics'
        });
    }
});

/**
 * POST /log - Manually log a control command (optional endpoint)
 */
app.post('/log', (req, res) => {
    try {
        const { command, source } = req.body;

        if (!command || !source) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields: command, source'
            });
        }

        const id = Logger.logCommand(command, source);

        res.json({
            success: true,
            id
        });
    } catch (error) {
        Logger.error('Error logging command:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to log command'
        });
    }
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'healthy' });
});

// Create HTTP server
const server = createServer(app);

// Initialize WebSocket server
initializeWebSocket(server);

// Start server
server.listen(PORT, () => {
    Logger.success(`🚀 Server running on http://localhost:${PORT}`);
    Logger.info(`📡 WebSocket available at ws://localhost:${PORT}/ws`);
    Logger.info(`📊 API endpoints:`);
    Logger.info(`   GET  /status - Server status`);
    Logger.info(`   GET  /logs   - Recent control logs`);
    Logger.info(`   GET  /stats  - Control statistics`);
    Logger.info(`   POST /log    - Manual log entry`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    Logger.info('SIGTERM received, shutting down gracefully...');
    server.close(() => {
        Logger.success('Server closed');
        process.exit(0);
    });
});
