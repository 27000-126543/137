import { createServer } from 'http';
import app from './app.js';
import { db } from './data/database.js';
import { initWebSocket, startWebSocketTimers, broadcast } from './websocket.js';
import { generateAllMockData } from './mock/dataGenerator.js';
import { PROVINCES, getRegionName } from '../shared/regions.js';
import {
  AmbulanceRepository,
  CallRepository,
  AlertRepository,
  StatsRepository,
} from './data/repositories.js';
import type { Ambulance, EmergencyCall, Alert, RegionStats } from '../shared/types.js';

const PORT = Number(process.env.PORT) || 3001;

const server = createServer(app);

initWebSocket(server);

async function startAlertDetectionTimer(): Promise<void> {
  setInterval(async () => {
    try {
      const now = new Date();
      const windowStart = new Date(now.getTime() - 30 * 60 * 1000);

      const calls = await CallRepository.getAll();
      const recentCalls = calls.filter(c => c.callTime >= windowStart);

      const regionCalls = new Map<string, EmergencyCall[]>();
      for (const call of recentCalls) {
        if (!regionCalls.has(call.regionCode)) {
          regionCalls.set(call.regionCode, []);
        }
        regionCalls.get(call.regionCode)!.push(call);
      }

      const activeAlerts = await AlertRepository.checkActiveAlerts();
      const existingAlertKeys = new Set(
        activeAlerts.filter(a => a.status === 'active').map(a => `${a.type}-${a.regionCode}`)
      );

      for (const [regionCode, regionCallList] of regionCalls) {
        const callsWithResponse = regionCallList.filter(c => c.responseTime !== undefined);
        if (callsWithResponse.length === 0) continue;

        const avgResponseTime = callsWithResponse.reduce((sum, c) => sum + (c.responseTime || 0), 0) / callsWithResponse.length;

        if (avgResponseTime > 15 && !existingAlertKeys.has(`response-time-${regionCode}`)) {
          const newAlert: Alert = {
            id: `ALT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            type: 'response-time',
            level: avgResponseTime > 20 ? 2 : 1,
            regionCode,
            regionName: getRegionName(regionCode),
            triggerTime: new Date(),
            triggerValue: parseFloat(avgResponseTime.toFixed(1)),
            threshold: 15,
            status: 'active',
            description: `${getRegionName(regionCode)}平均响应时间 ${avgResponseTime.toFixed(1)} 分钟，超过阈值 15 分钟`,
          };

          await AlertRepository.create(newAlert);
          broadcast({ type: 'new-alert', data: newAlert });
          console.log(`New alert detected: response-time in ${regionCode}`);
        }
      }

      const ambulances = await AmbulanceRepository.getAll();
      const regionAmbulances = new Map<string, Ambulance[]>();
      for (const ambulance of ambulances) {
        const provinceCode = ambulance.regionCode.substring(0, 2) + '0000';
        if (!regionAmbulances.has(provinceCode)) {
          regionAmbulances.set(provinceCode, []);
        }
        regionAmbulances.get(provinceCode)!.push(ambulance);
      }

      for (const [regionCode, regionAmbulanceList] of regionAmbulances) {
        const idleRate = regionAmbulanceList.filter(a => a.status === 'idle').length / regionAmbulanceList.length;

        if (idleRate < 0.2 && !existingAlertKeys.has(`idle-rate-${regionCode}`)) {
          const newAlert: Alert = {
            id: `ALT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            type: 'idle-rate',
            level: idleRate < 0.1 ? 2 : 1,
            regionCode,
            regionName: getRegionName(regionCode),
            triggerTime: new Date(),
            triggerValue: parseFloat((idleRate * 100).toFixed(1)),
            threshold: 20,
            status: 'active',
            description: `${getRegionName(regionCode)}救护车闲置率 ${(idleRate * 100).toFixed(1)}%，低于阈值 20%`,
          };

          await AlertRepository.create(newAlert);
          broadcast({ type: 'new-alert', data: newAlert });
          console.log(`New alert detected: idle-rate in ${regionCode}`);
        }
      }
    } catch (error) {
      console.error('Error in alert detection:', error);
    }
  }, 60000);
  console.log('Started alert detection timer (every 1m)');
}

async function startStatsUpdateTimer(): Promise<void> {
  setInterval(async () => {
    try {
      const now = new Date();
      const periodStart = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      const periodEnd = now;

      for (const province of PROVINCES) {
        const calls = await CallRepository.getAll();
        const provinceCalls = calls.filter(c => {
          const regionPrefix = c.regionCode.substring(0, 2);
          return regionPrefix === province.code.substring(0, 2) &&
                 c.callTime >= periodStart && c.callTime <= periodEnd;
        });

        const ambulances = await AmbulanceRepository.getAll();
        const provinceAmbulances = ambulances.filter(a =>
          a.regionCode.substring(0, 2) === province.code.substring(0, 2)
        );

        const totalCalls = provinceCalls.length;
        const completedCalls = provinceCalls.filter(c => c.status === 'completed');
        const successfulCalls = completedCalls.filter(c => c.success);
        const respondedCalls = provinceCalls.filter(c => c.responseTime !== undefined);
        const transferredCalls = provinceCalls.filter(c => c.status === 'transported' || c.status === 'completed');

        const avgResponseTime = respondedCalls.length > 0
          ? respondedCalls.reduce((sum, c) => sum + (c.responseTime || 0), 0) / respondedCalls.length
          : 0;

        const dispatchRate = totalCalls > 0
          ? provinceCalls.filter(c => c.status !== 'pending').length / totalCalls
          : 0;

        const successRate = completedCalls.length > 0
          ? successfulCalls.length / completedCalls.length
          : 0;

        const transferRate = totalCalls > 0
          ? transferredCalls.length / totalCalls
          : 0;

        const idleRate = provinceAmbulances.length > 0
          ? provinceAmbulances.filter(a => a.status === 'idle').length / provinceAmbulances.length
          : 0;

        const stats: RegionStats = {
          regionCode: province.code,
          regionName: province.name,
          period: 'day',
          periodStart,
          periodEnd,
          totalCalls,
          avgResponseTime: parseFloat(avgResponseTime.toFixed(1)),
          dispatchRate: parseFloat((dispatchRate * 100).toFixed(1)),
          successRate: parseFloat((successRate * 100).toFixed(1)),
          transferRate: parseFloat((transferRate * 100).toFixed(1)),
          idleRate: parseFloat((idleRate * 100).toFixed(1)),
        };

        await StatsRepository.create(stats);
        broadcast({ type: 'stats-update', data: stats });
      }
      console.log('Stats update completed');
    } catch (error) {
      console.error('Error in stats update:', error);
    }
  }, 300000);
  console.log('Started stats update timer (every 5m)');
}

interface RegionRow {
  code: string;
}

async function initializeRegions(): Promise<void> {
  const existingRegions = await new Promise<RegionRow[]>((resolve, reject) => {
    db.all('SELECT code FROM region LIMIT 1', (err, rows) => {
      if (err) reject(err);
      else resolve(rows as RegionRow[]);
    });
  });

  if (existingRegions.length === 0) {
    const allRegions: Array<{
      code: string;
      name: string;
      level: string;
      parentCode?: string;
      lat?: number;
      lng?: number;
    }> = [...PROVINCES];
    const citiesModule = await import('../shared/regions.js');
    for (const provinceCode of Object.keys(citiesModule.CITIES)) {
      allRegions.push(...citiesModule.CITIES[provinceCode]);
    }

    const stmt = db.prepare('INSERT INTO region (code, name, level, parent_code, lat, lng) VALUES (?, ?, ?, ?, ?, ?)');
    for (const region of allRegions) {
      stmt.run(
        region.code,
        region.name,
        region.level,
        region.parentCode || null,
        region.lat || null,
        region.lng || null
      );
    }
    stmt.finalize();
    console.log('Region data initialized');
  }
}

async function initializeServer(): Promise<void> {
  try {
    console.log('Initializing database...');

    await new Promise<void>((resolve, reject) => {
      db.serialize(() => {
        db.run('PRAGMA foreign_keys = ON', (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
    });

    console.log('Generating mock data...');
    await generateAllMockData(db);
    console.log('Mock data generated successfully');

    console.log('Starting scheduled tasks...');
    await startAlertDetectionTimer();
    await startStatsUpdateTimer();
    startWebSocketTimers();

    server.listen(PORT, () => {
      console.log(`========================================`);
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📡 WebSocket available at ws://localhost:${PORT}/ws`);
      console.log(`🔍 Health check: http://localhost:${PORT}/api/health`);
      console.log(`========================================`);
    });
  } catch (error) {
    console.error('Failed to initialize server:', error);
    process.exit(1);
  }
}

process.on('SIGTERM', () => {
  console.log('SIGTERM signal received');
  server.close(() => {
    console.log('Server closed');
    db.close();
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received');
  server.close(() => {
    console.log('Server closed');
    db.close();
    process.exit(0);
  });
});

initializeServer();

export default app;
export { server };