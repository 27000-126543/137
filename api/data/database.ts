import sqlite3 from 'sqlite3';
import { join } from 'path';

const DB_PATH = join(process.cwd(), 'api', 'data', 'ems.db');
const Database = sqlite3.verbose().Database;

export const db = new Database(DB_PATH, (err) => {
  if (err) {
    console.error('Failed to connect to database:', err.message);
    process.exit(1);
  }
  console.log('Connected to SQLite database');
});

db.serialize(() => {
  db.run(`PRAGMA foreign_keys = ON`);

  db.run(`CREATE TABLE IF NOT EXISTS region (
    code TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    level TEXT NOT NULL CHECK (level IN ('country', 'province', 'city', 'district')),
    parent_code TEXT,
    lat REAL,
    lng REAL,
    FOREIGN KEY (parent_code) REFERENCES region(code)
  )`);

  db.run(`CREATE INDEX IF NOT EXISTS idx_region_parent_code ON region(parent_code)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_region_level ON region(level)`);

  db.run(`CREATE TABLE IF NOT EXISTS ambulance (
    id TEXT PRIMARY KEY,
    plate_number TEXT NOT NULL,
    region_code TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('idle', 'on-duty', 'on-mission', 'maintenance')),
    current_lat REAL NOT NULL,
    current_lng REAL NOT NULL,
    driver TEXT NOT NULL,
    medical_staff TEXT NOT NULL,
    equipment TEXT NOT NULL,
    last_update_time TEXT NOT NULL,
    FOREIGN KEY (region_code) REFERENCES region(code)
  )`);

  db.run(`CREATE INDEX IF NOT EXISTS idx_ambulance_region_code ON ambulance(region_code)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_ambulance_status ON ambulance(status)`);

  db.run(`CREATE TABLE IF NOT EXISTS emergency_call (
    id TEXT PRIMARY KEY,
    call_time TEXT NOT NULL,
    region_code TEXT NOT NULL,
    address TEXT NOT NULL,
    patient_condition TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('mild', 'moderate', 'severe', 'critical')),
    status TEXT NOT NULL CHECK (status IN ('pending', 'dispatched', 'arrived', 'transported', 'completed')),
    assigned_ambulance_id TEXT,
    response_time REAL,
    success INTEGER,
    FOREIGN KEY (region_code) REFERENCES region(code),
    FOREIGN KEY (assigned_ambulance_id) REFERENCES ambulance(id)
  )`);

  db.run(`CREATE INDEX IF NOT EXISTS idx_call_region_code ON emergency_call(region_code)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_call_status ON emergency_call(status)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_call_severity ON emergency_call(severity)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_call_time ON emergency_call(call_time)`);

  db.run(`CREATE TABLE IF NOT EXISTS hospital_bed (
    id TEXT PRIMARY KEY,
    hospital_name TEXT NOT NULL,
    region_code TEXT NOT NULL,
    total_beds INTEGER NOT NULL,
    available_beds INTEGER NOT NULL,
    icu_beds INTEGER NOT NULL,
    available_icu_beds INTEGER NOT NULL,
    last_update_time TEXT NOT NULL,
    FOREIGN KEY (region_code) REFERENCES region(code)
  )`);

  db.run(`CREATE INDEX IF NOT EXISTS idx_bed_region_code ON hospital_bed(region_code)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_bed_hospital ON hospital_bed(hospital_name)`);

  db.run(`CREATE TABLE IF NOT EXISTS medicine_stock (
    id TEXT PRIMARY KEY,
    hospital_name TEXT NOT NULL,
    region_code TEXT NOT NULL,
    medicine_name TEXT NOT NULL,
    stock INTEGER NOT NULL,
    unit TEXT NOT NULL,
    min_stock INTEGER NOT NULL,
    last_update_time TEXT NOT NULL,
    FOREIGN KEY (region_code) REFERENCES region(code)
  )`);

  db.run(`CREATE INDEX IF NOT EXISTS idx_medicine_region_code ON medicine_stock(region_code)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_medicine_name ON medicine_stock(medicine_name)`);

  db.run(`CREATE TABLE IF NOT EXISTS alert (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL CHECK (type IN ('response-time', 'idle-rate', 'bed-shortage', 'medicine-shortage')),
    level INTEGER NOT NULL CHECK (level IN (1, 2)),
    region_code TEXT NOT NULL,
    trigger_time TEXT NOT NULL,
    trigger_value REAL NOT NULL,
    threshold REAL NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('active', 'acknowledged', 'resolved', 'escalated')),
    escalation_time TEXT,
    resolved_time TEXT,
    description TEXT,
    FOREIGN KEY (region_code) REFERENCES region(code)
  )`);

  db.run(`CREATE INDEX IF NOT EXISTS idx_alert_region_code ON alert(region_code)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_alert_status ON alert(status)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_alert_type ON alert(type)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_alert_time ON alert(trigger_time)`);

  db.run(`CREATE TABLE IF NOT EXISTS approval (
    id TEXT PRIMARY KEY,
    alert_id TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('cross-region-dispatch', 'temporary-station')),
    status TEXT NOT NULL CHECK (status IN ('pending-dispatcher', 'pending-director', 'pending-bureau', 'approved', 'rejected')),
    current_step INTEGER NOT NULL CHECK (current_step IN (1, 2, 3)),
    applicant TEXT NOT NULL,
    apply_time TEXT NOT NULL,
    steps TEXT NOT NULL,
    dispatch_plan TEXT,
    FOREIGN KEY (alert_id) REFERENCES alert(id)
  )`);

  db.run(`CREATE INDEX IF NOT EXISTS idx_approval_alert_id ON approval(alert_id)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_approval_status ON approval(status)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_approval_type ON approval(type)`);

  db.run(`CREATE TABLE IF NOT EXISTS region_stats (
    id TEXT PRIMARY KEY,
    region_code TEXT NOT NULL,
    period TEXT NOT NULL CHECK (period IN ('hour', 'day', 'week', 'month')),
    period_start TEXT NOT NULL,
    period_end TEXT NOT NULL,
    total_calls INTEGER NOT NULL,
    avg_response_time REAL NOT NULL,
    dispatch_rate REAL NOT NULL,
    success_rate REAL NOT NULL,
    transfer_rate REAL NOT NULL,
    idle_rate REAL NOT NULL,
    FOREIGN KEY (region_code) REFERENCES region(code)
  )`);

  db.run(`CREATE INDEX IF NOT EXISTS idx_stats_region_code ON region_stats(region_code)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_stats_period ON region_stats(period)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_stats_time ON region_stats(period_start)`);

  db.run(`CREATE TABLE IF NOT EXISTS user (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('dispatcher', 'director', 'bureau', 'chief')),
    name TEXT NOT NULL,
    region_code TEXT,
    FOREIGN KEY (region_code) REFERENCES region(code)
  )`);

  db.run(`CREATE INDEX IF NOT EXISTS idx_user_username ON user(username)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_user_role ON user(role)`);

  console.log('All tables initialized successfully');
});

export function runQuery(sql: string, params: any[] = []): Promise<void> {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve();
    });
  });
}

export function getOne<T>(sql: string, params: any[] = []): Promise<T | undefined> {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row as T | undefined);
    });
  });
}

export function getAll<T>(sql: string, params: any[] = []): Promise<T[]> {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows as T[]);
    });
  });
}

export default db;
