import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Initialize SQLite database
const dbPath = join(__dirname, '../../control.db');
const db = new Database(dbPath);

// Enable WAL mode for better concurrent access
db.pragma('journal_mode = WAL');

/**
 * Initialize database schema
 * Creates control_logs table if it doesn't exist
 */
export function initializeDatabase() {
  const createTableSQL = `
    CREATE TABLE IF NOT EXISTS control_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      command TEXT NOT NULL,
      trigger_source TEXT NOT NULL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `;
  
  db.exec(createTableSQL);
  console.log('✅ Database initialized successfully');
}

/**
 * Insert a control log entry
 * @param {string} command - The command executed (FORWARD, BACKWARD, LEFT, RIGHT, STOP)
 * @param {string} triggerSource - Source of the command (hand, face)
 */
export function logControl(command, triggerSource) {
  const stmt = db.prepare(`
    INSERT INTO control_logs (command, trigger_source)
    VALUES (?, ?)
  `);
  
  const info = stmt.run(command, triggerSource);
  return info.lastInsertRowid;
}

/**
 * Get recent control logs
 * @param {number} limit - Number of logs to retrieve
 */
export function getRecentLogs(limit = 50) {
  const stmt = db.prepare(`
    SELECT * FROM control_logs
    ORDER BY timestamp DESC
    LIMIT ?
  `);
  
  return stmt.all(limit);
}

/**
 * Get control statistics
 */
export function getControlStats() {
  const stmt = db.prepare(`
    SELECT 
      command,
      trigger_source,
      COUNT(*) as count
    FROM control_logs
    GROUP BY command, trigger_source
    ORDER BY count DESC
  `);
  
  return stmt.all();
}

export default db;
