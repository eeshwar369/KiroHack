import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config';
import { connectWithRetry } from './config/database';
import { errorHandler } from './middleware/errorHandler';
import { setupWebSocket } from './websocket';

const app: Application = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(morgan('combined'));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
import authRoutes from './routes/auth';
import micrositeRoutes from './routes/microsites';

app.use('/api/auth', authRoutes);
app.use('/api/microsites', micrositeRoutes);

// Error handling
app.use(errorHandler);

async function startServer() {
  try {
    // Connect to database with retry logic
    await connectWithRetry();
    
    // Start HTTP server
    const server = app.listen(config.server.port, () => {
      console.log(`✓ Server running on port ${config.server.port}`);
      console.log(`✓ Environment: ${config.server.env}`);
    });

    // Setup WebSocket
    setupWebSocket(server);

    // Graceful shutdown
    process.on('SIGTERM', async () => {
      console.log('SIGTERM received, shutting down gracefully...');
      server.close(() => {
        console.log('✓ Server closed');
        process.exit(0);
      });
    });

  } catch (error) {
    console.error('✗ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

export default app;
