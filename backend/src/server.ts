import app from './app';
import config from './config/env';
import pool from './config/database';
import { ensureDirectory } from './utils/fileSystem';
import path from 'path';

const PORT = config.server.port;

// Test database connection
const testDatabaseConnection = async () => {
  try {
    const client = await pool.connect();
    console.log('✅ Database connected successfully');
    client.release();
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    process.exit(1);
  }
};

// Ensure storage directories exist
const setupStorageDirectories = async () => {
  try {
    const storagePath = config.storage.path;
    await ensureDirectory(storagePath);
    await ensureDirectory(path.join(storagePath, 'dms'));
    await ensureDirectory(path.join(storagePath, 'qp'));
    await ensureDirectory(path.join(storagePath, 'iso'));
    await ensureDirectory('temp');
    console.log('✅ Storage directories initialized');
  } catch (error) {
    console.error('❌ Failed to setup storage directories:', error);
    process.exit(1);
  }
};

// Start server
const startServer = async () => {
  try {
    await testDatabaseConnection();
    await setupStorageDirectories();

    app.listen(PORT, () => {
      console.log('');
      console.log('╔════════════════════════════════════════════════════╗');
      console.log('║   University Document Management Portal - API     ║');
      console.log('╚════════════════════════════════════════════════════╝');
      console.log('');
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📝 Environment: ${config.server.nodeEnv}`);
      console.log(`💾 Database: ${config.db.name}@${config.db.host}:${config.db.port}`);
      console.log('');
      console.log('Available endpoints:');
      console.log('  GET  /health');
      console.log('  POST /api/auth/login');
      console.log('  POST /api/auth/logout');
      console.log('  POST /api/auth/refresh');
      console.log('  GET  /api/auth/me');
      console.log('');
      console.log('Press CTRL-C to stop');
      console.log('');
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM signal received: closing server');
  await pool.end();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('\nSIGINT signal received: closing server');
  await pool.end();
  process.exit(0);
});

// Start the server
startServer();
