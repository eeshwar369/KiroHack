import { Server as HTTPServer } from 'http';
import WebSocket, { WebSocketServer } from 'ws';

let wss: WebSocketServer;

export function setupWebSocket(server: HTTPServer): void {
  wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws: WebSocket) => {
    console.log('✓ WebSocket client connected');

    ws.on('message', (message: string) => {
      console.log('Received:', message.toString());
    });

    ws.on('close', () => {
      console.log('✓ WebSocket client disconnected');
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
    });

    // Send welcome message
    ws.send(JSON.stringify({ type: 'connected', message: 'Welcome to PhantomForge' }));
  });

  console.log('✓ WebSocket server initialized');
}

export function broadcastProgress(micrositeId: string, status: any): void {
  if (!wss) return;

  const message = JSON.stringify({
    type: 'generation_progress',
    micrositeId,
    ...status
  });

  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

export function sendToClient(clientId: string, data: any): void {
  if (!wss) return;

  const message = JSON.stringify(data);

  wss.clients.forEach((client: any) => {
    if (client.id === clientId && client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}
