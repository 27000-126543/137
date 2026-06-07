import type { Ambulance, Alert, EmergencyCall, RegionStats } from '../../shared/types';

const WS_URL = 'ws://localhost:3001/ws';
const RECONNECT_DELAY = 3000;
const MAX_RECONNECT_ATTEMPTS = 10;

interface AmbulanceLocationData {
  ambulanceId: string;
  plateNumber: string;
  location: { lat: number; lng: number };
  status: Ambulance['status'];
  timestamp: string;
}

interface WebSocketMessage<T = unknown> {
  type: string;
  data: T;
  timestamp?: string;
}

type EventHandler<T = unknown> = (data: T) => void;

interface EventHandlers {
  ambulanceLocation: EventHandler<AmbulanceLocationData>[];
  newAlert: EventHandler<Alert>[];
  alertUpdate: EventHandler<Alert>[];
  newCall: EventHandler<EmergencyCall>[];
  callUpdate: EventHandler<EmergencyCall>[];
  statsUpdate: EventHandler<RegionStats>[];
}

type EventType = keyof EventHandlers;

class WebSocketClient {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private isManualClose = false;
  private eventHandlers: EventHandlers = {
    ambulanceLocation: [],
    newAlert: [],
    alertUpdate: [],
    newCall: [],
    callUpdate: [],
    statsUpdate: [],
  };

  connect(): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      return;
    }

    this.isManualClose = false;
    this.ws = new WebSocket(WS_URL);

    this.ws.onopen = () => {
      console.log('WebSocket connected');
      this.reconnectAttempts = 0;
    };

    this.ws.onmessage = (event: MessageEvent) => {
      try {
        const message = JSON.parse(event.data) as WebSocketMessage;
        this.handleMessage(message);
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };

    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    this.ws.onclose = () => {
      console.log('WebSocket disconnected');
      if (!this.isManualClose) {
        this.scheduleReconnect();
      }
    };
  }

  private handleMessage(message: WebSocketMessage): void {
    const { type, data } = message;

    switch (type) {
      case 'ambulance-location':
        this.emit('ambulanceLocation', data as AmbulanceLocationData);
        break;
      case 'new-alert':
        this.emit('newAlert', data as Alert);
        break;
      case 'alert-update':
        this.emit('alertUpdate', data as Alert);
        break;
      case 'new-call':
        this.emit('newCall', data as EmergencyCall);
        break;
      case 'call-update':
        this.emit('callUpdate', data as EmergencyCall);
        break;
      case 'stats-update':
        this.emit('statsUpdate', data as RegionStats);
        break;
      case 'pong':
        break;
      default:
        console.log('Unknown WebSocket message type:', type);
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
      console.error('Max reconnect attempts reached, giving up');
      return;
    }

    this.reconnectAttempts++;
    const delay = RECONNECT_DELAY * Math.min(this.reconnectAttempts, 5);

    console.log(`Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts}/${MAX_RECONNECT_ATTEMPTS})`);

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
    }

    this.reconnectTimer = setTimeout(() => {
      this.connect();
    }, delay);
  }

  on<T extends EventType>(event: T, handler: EventHandlers[T][number]): void {
    (this.eventHandlers[event] as Array<typeof handler>).push(handler);
  }

  off<T extends EventType>(event: T, handler: EventHandlers[T][number]): void {
    const handlers = this.eventHandlers[event] as Array<typeof handler>;
    const index = handlers.indexOf(handler);
    if (index !== -1) {
      handlers.splice(index, 1);
    }
  }

  private emit<T extends EventType>(event: T, data: Parameters<EventHandlers[T][number]>[0]): void {
    const handlers = this.eventHandlers[event] as Array<(d: unknown) => void>;
    handlers.forEach((handler) => {
      try {
        handler(data);
      } catch (error) {
        console.error(`Error in ${event} handler:`, error);
      }
    });
  }

  send(type: string, data?: unknown): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      const message: WebSocketMessage = { type, data };
      this.ws.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket is not connected, cannot send message');
    }
  }

  ping(): void {
    this.send('ping');
  }

  close(): void {
    this.isManualClose = true;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }
}

export const websocket = new WebSocketClient();

export type { AmbulanceLocationData };
