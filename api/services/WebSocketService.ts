import { WebSocketServer, WebSocket } from 'ws';
import type { Server } from 'http';
import type { Alert, EmergencyCall, RegionStats } from '../../shared/types.js';

interface AmbulanceLocationData {
  ambulanceId: string;
  plateNumber: string;
  location: {
    lat: number;
    lng: number;
  };
  status: string;
  timestamp: Date;
}

interface BroadcastMessage<T = unknown> {
  type: 'ambulance-location' | 'new-alert' | 'call-update' | 'stats-update';
  data: T;
  timestamp: Date;
}

export class WebSocketService {
  private wss: WebSocketServer;
  private clients: Set<WebSocket>;

  constructor(server?: Server) {
    this.clients = new Set();
    
    if (server) {
      this.wss = new WebSocketServer({ server, path: '/ws' });
      this.setupConnectionHandlers();
    } else {
      this.wss = new WebSocketServer({ noServer: true });
    }
  }

  attachToServer(server: Server): void {
    if (this.wss) {
      this.wss.close();
    }
    this.wss = new WebSocketServer({ server, path: '/ws' });
    this.setupConnectionHandlers();
  }

  private setupConnectionHandlers(): void {
    this.wss.on('connection', (ws: WebSocket) => {
      this.clients.add(ws);

      ws.on('close', () => {
        this.clients.delete(ws);
      });

      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
        this.clients.delete(ws);
      });
    });
  }

  broadcastAmbulanceLocation(data: AmbulanceLocationData): void {
    const message: BroadcastMessage<AmbulanceLocationData> = {
      type: 'ambulance-location',
      data,
      timestamp: new Date(),
    };
    this.broadcast(message);
  }

  broadcastNewAlert(alert: Alert): void {
    const message: BroadcastMessage<Alert> = {
      type: 'new-alert',
      data: alert,
      timestamp: new Date(),
    };
    this.broadcast(message);
  }

  broadcastCallUpdate(call: EmergencyCall): void {
    const message: BroadcastMessage<EmergencyCall> = {
      type: 'call-update',
      data: call,
      timestamp: new Date(),
    };
    this.broadcast(message);
  }

  broadcastStatsUpdate(stats: RegionStats): void {
    const message: BroadcastMessage<RegionStats> = {
      type: 'stats-update',
      data: stats,
      timestamp: new Date(),
    };
    this.broadcast(message);
  }

  private broadcast<T>(message: BroadcastMessage<T>): void {
    const messageStr = JSON.stringify(message, this.serialize);

    for (const client of this.clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(messageStr);
      }
    }
  }

  private serialize(_key: string, value: unknown): unknown {
    if (value instanceof Date) {
      return value.toISOString();
    }
    return value;
  }

  getClientCount(): number {
    return this.clients.size;
  }

  close(): void {
    for (const client of this.clients) {
      client.close();
    }
    this.clients.clear();
    this.wss.close();
  }
}
