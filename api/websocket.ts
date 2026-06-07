import { WebSocketServer, WebSocket } from 'ws';
import type { Server } from 'http';
import type { Ambulance } from '../shared/types.js';
import { AmbulanceRepository, CallRepository, AlertRepository } from './data/repositories.js';
import { generateMockCall } from './mock/dataGenerator.js';

interface WebSocketMessage {
  type: string;
  data: unknown;
}

interface AmbulanceLocationUpdate {
  ambulanceId: string;
  plateNumber: string;
  location: { lat: number; lng: number };
  status: Ambulance['status'];
  timestamp: Date;
}

let wss: WebSocketServer | null = null;
const clients = new Map<string, WebSocket>();

function generateClientId(): string {
  return `client-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function serialize(_key: string, value: unknown): unknown {
  if (value instanceof Date) {
    return value.toISOString();
  }
  return value;
}

export function broadcast(message: WebSocketMessage): void {
  const messageStr = JSON.stringify(message, serialize);
  for (const client of clients.values()) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(messageStr);
    }
  }
}

async function broadcastAmbulanceLocation(): Promise<void> {
  const ambulances = await AmbulanceRepository.getAll();
  if (ambulances.length === 0) return;

  const randomIndex = Math.floor(Math.random() * ambulances.length);
  const ambulance = ambulances[randomIndex];

  if (ambulance.status === 'maintenance') return;

  const maxOffset = ambulance.status === 'on-mission' ? 0.01 : 0.005;
  const newLocation = {
    lat: parseFloat((ambulance.currentLocation.lat + (Math.random() - 0.5) * 2 * maxOffset).toFixed(6)),
    lng: parseFloat((ambulance.currentLocation.lng + (Math.random() - 0.5) * 2 * maxOffset).toFixed(6)),
  };

  await AmbulanceRepository.updateLocation(ambulance.id, newLocation.lat, newLocation.lng);

  const update: AmbulanceLocationUpdate = {
    ambulanceId: ambulance.id,
    plateNumber: ambulance.plateNumber,
    location: newLocation,
    status: ambulance.status,
    timestamp: new Date(),
  };

  broadcast({
    type: 'ambulance-location',
    data: update,
  });
}

async function broadcastNewCall(): Promise<void> {
  const call = generateMockCall();
  await CallRepository.create(call);

  broadcast({
    type: 'new-call',
    data: call,
  });
}

async function checkAndBroadcastAlerts(): Promise<void> {
  const activeAlerts = await AlertRepository.checkActiveAlerts();
  const recentAlerts = activeAlerts.filter(alert => {
    const triggerTime = new Date(alert.triggerTime).getTime();
    const now = Date.now();
    return now - triggerTime < 30 * 1000;
  });

  for (const alert of recentAlerts) {
    broadcast({
      type: 'new-alert',
      data: alert,
    });
  }
}

function handleClientMessage(ws: WebSocket, message: string): void {
  try {
    const data = JSON.parse(message) as WebSocketMessage;
    console.log('Received WebSocket message:', data.type);

    switch (data.type) {
      case 'ping':
        ws.send(JSON.stringify({ type: 'pong', data: { timestamp: new Date() } }, serialize));
        break;
      default:
        console.log('Unknown message type:', data.type);
    }
  } catch (error) {
    console.error('Failed to parse WebSocket message:', error);
  }
}

export function initWebSocket(server: Server): WebSocketServer {
  wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws: WebSocket) => {
    const clientId = generateClientId();
    clients.set(clientId, ws);

    console.log(`WebSocket client connected: ${clientId}, total: ${clients.size}`);

    ws.on('message', (message: Buffer) => {
      handleClientMessage(ws, message.toString());
    });

    ws.on('close', () => {
      clients.delete(clientId);
      console.log(`WebSocket client disconnected: ${clientId}, total: ${clients.size}`);
    });

    ws.on('error', (error) => {
      console.error(`WebSocket client error ${clientId}:`, error);
      clients.delete(clientId);
    });
  });

  console.log('WebSocket server initialized on path /ws');

  return wss;
}

export function startWebSocketTimers(): void {
  setInterval(broadcastAmbulanceLocation, 2000);
  console.log('Started ambulance location timer (every 2s)');

  setInterval(broadcastNewCall, 10000);
  console.log('Started new call timer (every 10s)');

  setInterval(checkAndBroadcastAlerts, 30000);
  console.log('Started alert check timer (every 30s)');
}

export function getWebSocketServer(): WebSocketServer | null {
  return wss;
}

export function getClientCount(): number {
  return clients.size;
}

export { wss };
