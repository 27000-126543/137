import { PROVINCES, CITIES, getRegionByCode, getRegionName } from '../../shared/regions.js';
import type {
  Ambulance,
  EmergencyCall,
  HospitalBed,
  MedicineStock,
  Alert,
  AlertType,
  User,
  RegionStats,
  Region,
} from '../../shared/types.js';

const DRIVER_NAMES = [
  '张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十',
  '郑伟', '王芳', '李娜', '刘洋', '陈明', '杨丽', '黄强', '赵敏',
];

const MEDICAL_STAFF_NAMES = [
  '王医生', '李护士', '张医师', '刘护士长', '陈医生', '杨护士',
  '黄医师', '周护士', '吴医生', '郑护士长', '孙医师', '钱护士',
];

const EQUIPMENT_LIST = [
  '心电监护仪', '除颤器', '呼吸机', '氧气瓶', '急救箱', '担架',
  '输液泵', '吸引器', '血压计', '血糖仪', '心电图机', '气道管理包',
];

const PATIENT_CONDITIONS = [
  '急性心肌梗死', '脑卒中', '严重创伤', '心跳呼吸骤停', '严重过敏反应',
  '急性中毒', '消化道出血', '糖尿病酮症酸中毒', '高热惊厥', '急性腹痛',
  '胸部外伤', '颅脑损伤', '骨折', '烧伤', '急产',
  '呼吸困难', '胸痛', '意识障碍', '抽搐', '呕血',
];

const SEVERITIES: Array<'mild' | 'moderate' | 'severe' | 'critical'> = ['mild', 'moderate', 'severe', 'critical'];
const CALL_STATUSES: Array<'pending' | 'dispatched' | 'arrived' | 'transported' | 'completed'> = ['pending', 'dispatched', 'arrived', 'transported', 'completed'];
const AMBULANCE_STATUSES: Array<'idle' | 'on-duty' | 'on-mission' | 'maintenance'> = ['idle', 'on-duty', 'on-mission', 'maintenance'];

const STREET_NAMES = [
  '人民路', '解放路', '建设路', '长江路', '黄河路', '珠江路',
  '中山路', '东风路', '和平路', '文化路', '科技路', '友谊路',
  '幸福路', '光明路', '青年路', '师范路', '医院路', '车站路',
];

const HOSPITAL_NAMES = [
  '第一人民医院', '第二人民医院', '中心医院', '附属医院', '中西医结合医院',
  '人民医院', '中医院', '妇幼保健院', '第三人民医院', '第四人民医院',
];

const MEDICINE_LIST = [
  { name: '肾上腺素', unit: 'mg', minStock: 50 },
  { name: '阿托品', unit: 'mg', minStock: 40 },
  { name: '多巴胺', unit: 'mg', minStock: 60 },
  { name: '利多卡因', unit: 'mg', minStock: 80 },
  { name: '胺碘酮', unit: 'mg', minStock: 30 },
  { name: '硝酸甘油', unit: '片', minStock: 100 },
  { name: '阿司匹林', unit: '片', minStock: 200 },
  { name: '氯吡格雷', unit: '片', minStock: 60 },
  { name: '肝素钠', unit: 'IU', minStock: 100 },
  { name: '低分子肝素', unit: 'IU', minStock: 80 },
  { name: '甘露醇', unit: 'g', minStock: 40 },
  { name: '呋塞米', unit: 'mg', minStock: 50 },
  { name: '地西泮', unit: 'mg', minStock: 30 },
  { name: '苯巴比妥', unit: 'mg', minStock: 25 },
  { name: '氢化可的松', unit: 'mg', minStock: 45 },
  { name: '地塞米松', unit: 'mg', minStock: 35 },
  { name: '胰岛素', unit: 'U', minStock: 120 },
  { name: '葡萄糖', unit: 'g', minStock: 200 },
  { name: '生理盐水', unit: 'ml', minStock: 500 },
  { name: '碳酸氢钠', unit: 'g', minStock: 60 },
];

const ROLE_NAMES: Record<string, string> = {
  dispatcher: '调度员',
  director: '主任',
  bureau: '卫健局',
  chief: '调度长',
};

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min: number, max: number, decimals: number = 6): number {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

function randomPick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomPickMany<T>(arr: T[], min: number, max: number): T[] {
  const count = randomInt(min, max);
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, arr.length));
}

let idCounter = 0;
function generateId(prefix: string): string {
  idCounter++;
  return `${prefix}-${Date.now()}-${idCounter}-${randomInt(1000, 99999)}`;
}

function getAllCities(): Region[] {
  const cities: Region[] = [];
  for (const provinceCities of Object.values(CITIES)) {
    cities.push(...provinceCities);
  }
  return cities;
}

function getProvinceCodePrefix(provinceCode: string): string {
  const province = PROVINCES.find(p => p.code === provinceCode);
  if (!province) return '京';
  const name = province.name;
  if (name.includes('北京')) return '京';
  if (name.includes('天津')) return '津';
  if (name.includes('河北')) return '冀';
  if (name.includes('山西')) return '晋';
  if (name.includes('内蒙古')) return '蒙';
  if (name.includes('辽宁')) return '辽';
  if (name.includes('吉林')) return '吉';
  if (name.includes('黑龙江')) return '黑';
  if (name.includes('上海')) return '沪';
  if (name.includes('江苏')) return '苏';
  if (name.includes('浙江')) return '浙';
  if (name.includes('安徽')) return '皖';
  if (name.includes('福建')) return '闽';
  if (name.includes('江西')) return '赣';
  if (name.includes('山东')) return '鲁';
  if (name.includes('河南')) return '豫';
  if (name.includes('湖北')) return '鄂';
  if (name.includes('湖南')) return '湘';
  if (name.includes('广东')) return '粤';
  if (name.includes('广西')) return '桂';
  if (name.includes('海南')) return '琼';
  if (name.includes('重庆')) return '渝';
  if (name.includes('四川')) return '川';
  if (name.includes('贵州')) return '贵';
  if (name.includes('云南')) return '云';
  if (name.includes('西藏')) return '藏';
  if (name.includes('陕西')) return '陕';
  if (name.includes('甘肃')) return '甘';
  if (name.includes('青海')) return '青';
  if (name.includes('宁夏')) return '宁';
  if (name.includes('新疆')) return '新';
  return '京';
}

export function generateRandomAmbulanceLocation(regionCode: string): { lat: number; lng: number } {
  const region = getRegionByCode(regionCode);
  if (!region) {
    return { lat: 39.9042, lng: 116.4074 };
  }
  return {
    lat: parseFloat((region.lat! + randomFloat(-0.05, 0.05)).toFixed(6)),
    lng: parseFloat((region.lng! + randomFloat(-0.05, 0.05)).toFixed(6)),
  };
}

let plateCounter = 0;
function generateAmbulancesForCity(city: Region): Ambulance[] {
  const count = randomInt(5, 20);
  const ambulances: Ambulance[] = [];
  const province = getRegionByCode(city.parentCode!);
  const platePrefix = province ? getProvinceCodePrefix(province.code) : '京';

  const statusWeights = [0.4, 0.3, 0.2, 0.1];

  for (let i = 0; i < count; i++) {
    const rand = Math.random();
    let cumulative = 0;
    let status: typeof AMBULANCE_STATUSES[number] = 'idle';
    for (let j = 0; j < AMBULANCE_STATUSES.length; j++) {
      cumulative += statusWeights[j];
      if (rand < cumulative) {
        status = AMBULANCE_STATUSES[j];
        break;
      }
    }

    plateCounter++;
    const plateNumber = `${platePrefix}${String(1000 + plateCounter).padStart(5, '0')}救护车`;
    const location = generateRandomAmbulanceLocation(city.code);

    ambulances.push({
      id: generateId('AMB'),
      plateNumber,
      regionCode: city.code,
      status,
      currentLocation: location,
      driver: randomPick(DRIVER_NAMES),
      medicalStaff: randomPickMany(MEDICAL_STAFF_NAMES, 2, 4),
      equipment: randomPickMany(EQUIPMENT_LIST, 4, 8),
      lastUpdateTime: new Date(),
    });
  }

  return ambulances;
}

export function generateMockCall(regionCode?: string): EmergencyCall {
  const now = new Date();
  const callTime = new Date(now.getTime() - randomInt(0, 24 * 60 * 60 * 1000));

  let city: Region;
  if (regionCode) {
    const region = getRegionByCode(regionCode);
    if (region && region.level === 'city') {
      city = region;
    } else {
      const cities = getAllCities();
      city = randomPick(cities);
    }
  } else {
    const cities = getAllCities();
    city = randomPick(cities);
  }

  const streetNumber = randomInt(1, 999);
  const streetName = randomPick(STREET_NAMES);
  const address = `${city.name}${streetName}${streetNumber}号`;

  const severityWeights = [0.25, 0.35, 0.3, 0.1];
  const rand = Math.random();
  let cumulative = 0;
  let severity: typeof SEVERITIES[number] = 'moderate';
  for (let i = 0; i < SEVERITIES.length; i++) {
    cumulative += severityWeights[i];
    if (rand < cumulative) {
      severity = SEVERITIES[i];
      break;
    }
  }

  const statusWeights = [0.05, 0.1, 0.1, 0.15, 0.6];
  let statusRand = Math.random();
  cumulative = 0;
  let status: typeof CALL_STATUSES[number] = 'completed';
  for (let i = 0; i < CALL_STATUSES.length; i++) {
    cumulative += statusWeights[i];
    if (statusRand < cumulative) {
      status = CALL_STATUSES[i];
      break;
    }
  }

  let responseTime: number | undefined;
  if (status !== 'pending') {
    const baseResponse = severity === 'critical' ? 3 : severity === 'severe' ? 5 : severity === 'moderate' ? 8 : 12;
    responseTime = Math.min(30, baseResponse + randomInt(0, 15));
  }

  let success: boolean | undefined;
  if (status === 'completed') {
    success = Math.random() > 0.08;
  }

  return {
    id: generateId('CALL'),
    callTime,
    regionCode: city.code,
    address,
    patientCondition: randomPick(PATIENT_CONDITIONS),
    severity,
    status,
    responseTime,
    success,
  };
}

function generateCallsForCity(city: Region): EmergencyCall[] {
  const count = randomInt(10, 50);
  const calls: EmergencyCall[] = [];
  for (let i = 0; i < count; i++) {
    calls.push(generateMockCall(city.code));
  }
  return calls;
}

function generateHospitalsForCity(city: Region): { beds: HospitalBed[]; medicines: MedicineStock[] } {
  const hospitalCount = randomInt(2, 5);
  const shuffledHospitalNames = [...HOSPITAL_NAMES].sort(() => Math.random() - 0.5);
  const selectedHospitals = shuffledHospitalNames.slice(0, hospitalCount);

  const beds: HospitalBed[] = [];
  const medicines: MedicineStock[] = [];

  for (const hospitalName of selectedHospitals) {
    const fullHospitalName = `${city.name}${hospitalName}`;
    const totalBeds = randomInt(200, 800);
    const availableBeds = Math.floor(totalBeds * randomFloat(0.1, 0.4));
    const icuBeds = randomInt(10, 50);
    const availableIcuBeds = Math.floor(icuBeds * randomFloat(0.05, 0.3));

    beds.push({
      id: generateId('BED'),
      hospitalName: fullHospitalName,
      regionCode: city.code,
      totalBeds,
      availableBeds,
      icuBeds,
      availableIcuBeds,
      lastUpdateTime: new Date(),
    });

    const medicineCount = randomInt(10, 20);
    const shuffledMedicines = [...MEDICINE_LIST].sort(() => Math.random() - 0.5);
    const selectedMedicines = shuffledMedicines.slice(0, medicineCount);

    for (const med of selectedMedicines) {
      medicines.push({
        id: generateId('MED'),
        hospitalName: fullHospitalName,
        regionCode: city.code,
        medicineName: med.name,
        stock: med.minStock + randomInt(0, med.minStock * 3),
        unit: med.unit,
        minStock: med.minStock,
        lastUpdateTime: new Date(),
      });
    }
  }

  return { beds, medicines };
}

function generateAlerts(ambulances: Ambulance[], calls: EmergencyCall[], cities: Region[]): Alert[] {
  const alerts: Alert[] = [];
  const alertCount = randomInt(2, 5);

  const slowResponseCities = [...cities].sort(() => Math.random() - 0.5).slice(0, Math.ceil(alertCount / 2));
  for (const city of slowResponseCities) {
    const cityCalls = calls.filter(c => c.regionCode === city.code && c.responseTime);
    const avgResponse = cityCalls.length > 0
      ? cityCalls.reduce((sum, c) => sum + (c.responseTime || 0), 0) / cityCalls.length
      : randomInt(15, 25);

    alerts.push({
      id: generateId('ALT'),
      type: 'response-time',
      level: avgResponse > 20 ? 2 : 1,
      regionCode: city.code,
      regionName: getRegionName(city.code),
      triggerTime: new Date(),
      triggerValue: parseFloat(avgResponse.toFixed(1)),
      threshold: 15,
      status: 'active',
      description: `${getRegionName(city.code)}平均响应时间超过阈值`,
    });
  }

  const remainingAlerts = alertCount - alerts.length;
  if (remainingAlerts > 0) {
    const provincesWithLowIdle = [...PROVINCES].sort(() => Math.random() - 0.5).slice(0, remainingAlerts);
    for (const province of provincesWithLowIdle) {
      const provinceAmbulances = ambulances.filter(a => {
        const region = getRegionByCode(a.regionCode);
        return region?.parentCode === province.code;
      });

      const idleRate = provinceAmbulances.length > 0
        ? provinceAmbulances.filter(a => a.status === 'idle').length / provinceAmbulances.length
        : randomFloat(0.05, 0.15);

      alerts.push({
        id: generateId('ALT'),
        type: 'idle-rate',
        level: idleRate < 0.1 ? 2 : 1,
        regionCode: province.code,
        regionName: province.name,
        triggerTime: new Date(),
        triggerValue: parseFloat((idleRate * 100).toFixed(1)),
        threshold: 20,
        status: 'active',
        description: `${province.name}救护车闲置率过低`,
      });
    }
  }

  return alerts;
}

function generateUsers(): User[] {
  const roles: Array<'dispatcher' | 'director' | 'bureau' | 'chief'> = ['dispatcher', 'director', 'bureau', 'chief'];
  const users: User[] = [];

  for (const role of roles) {
    users.push({
      id: generateId('USR'),
      username: role,
      role,
      name: ROLE_NAMES[role],
      regionCode: '100000',
    });
  }

  return users;
}

function generateRegionStats(
  calls: EmergencyCall[],
  ambulances: Ambulance[],
  period: 'hour' | 'day' | 'week' | 'month' = 'day'
): RegionStats[] {
  const stats: RegionStats[] = [];
  const now = new Date();
  let periodStart: Date;
  let periodEnd: Date;

  switch (period) {
    case 'hour':
      periodStart = new Date(now.getTime() - 60 * 60 * 1000);
      break;
    case 'week':
      periodStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    case 'month':
      periodStart = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      break;
    default:
      periodStart = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  }
  periodEnd = now;

  for (const province of PROVINCES) {
    const provinceCities = CITIES[province.code] || [];
    if (provinceCities.length === 0) continue;

    const provinceCalls = calls.filter(c => {
      const region = getRegionByCode(c.regionCode);
      return region?.parentCode === province.code && c.callTime >= periodStart && c.callTime <= periodEnd;
    });

    const provinceAmbulances = ambulances.filter(a => {
      const region = getRegionByCode(a.regionCode);
      return region?.parentCode === province.code;
    });

    const totalCalls = provinceCalls.length;
    const completedCalls = provinceCalls.filter(c => c.status === 'completed');
    const successfulCalls = completedCalls.filter(c => c.success);
    const respondedCalls = provinceCalls.filter(c => c.responseTime !== undefined);
    const transferredCalls = provinceCalls.filter(c => c.status === 'transported' || c.status === 'completed');

    const avgResponseTime = respondedCalls.length > 0
      ? (respondedCalls.reduce((sum, c) => sum + (c.responseTime || 0), 0) / respondedCalls.length) * 60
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

    stats.push({
      regionCode: province.code,
      regionName: province.name,
      period,
      periodStart,
      periodEnd,
      totalCalls,
      avgResponseTime: parseFloat(avgResponseTime.toFixed(1)),
      dispatchRate: parseFloat((dispatchRate * 100).toFixed(1)),
      successRate: parseFloat((successRate * 100).toFixed(1)),
      transferRate: parseFloat((transferRate * 100).toFixed(1)),
      idleRate: parseFloat((idleRate * 100).toFixed(1)),
    });
  }

  return stats;
}

export function updateAmbulanceLocations(ambulances: Ambulance[]): Ambulance[] {
  return ambulances.map(ambulance => {
    if (ambulance.status === 'maintenance') {
      return ambulance;
    }

    const maxOffset = ambulance.status === 'on-mission' ? 0.01 : 0.005;
    const newLocation = {
      lat: parseFloat((ambulance.currentLocation.lat + randomFloat(-maxOffset, maxOffset)).toFixed(6)),
      lng: parseFloat((ambulance.currentLocation.lng + randomFloat(-maxOffset, maxOffset)).toFixed(6)),
    };

    return {
      ...ambulance,
      currentLocation: newLocation,
      lastUpdateTime: new Date(),
    };
  });
}

async function clearTables(db: any): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    db.serialize(() => {
      db.run('DELETE FROM region_stats');
      db.run('DELETE FROM approval');
      db.run('DELETE FROM alert');
      db.run('DELETE FROM medicine_stock');
      db.run('DELETE FROM hospital_bed');
      db.run('DELETE FROM emergency_call');
      db.run('DELETE FROM ambulance');
      db.run('DELETE FROM user', (err: Error | null) => {
        if (err) reject(err);
        else resolve();
      });
    });
  });
}

async function insertAmbulances(db: any, ambulances: Ambulance[]): Promise<void> {
  for (const ambulance of ambulances) {
    await new Promise<void>((resolve, reject) => {
      db.run(
        `INSERT INTO ambulance (id, plate_number, region_code, status, current_lat, current_lng, driver, medical_staff, equipment, last_update_time)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          ambulance.id,
          ambulance.plateNumber,
          ambulance.regionCode,
          ambulance.status,
          ambulance.currentLocation.lat,
          ambulance.currentLocation.lng,
          ambulance.driver,
          JSON.stringify(ambulance.medicalStaff),
          JSON.stringify(ambulance.equipment),
          ambulance.lastUpdateTime.toISOString(),
        ],
        (err: Error | null) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  }
}

async function insertCalls(db: any, calls: EmergencyCall[]): Promise<void> {
  for (const call of calls) {
    await new Promise<void>((resolve, reject) => {
      db.run(
        `INSERT INTO emergency_call (id, call_time, region_code, address, patient_condition, severity, status, assigned_ambulance_id, response_time, success)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          call.id,
          call.callTime.toISOString(),
          call.regionCode,
          call.address,
          call.patientCondition,
          call.severity,
          call.status,
          call.assignedAmbulanceId || null,
          call.responseTime || null,
          call.success !== undefined ? (call.success ? 1 : 0) : null,
        ],
        (err: Error | null) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  }
}

async function insertHospitalBeds(db: any, beds: HospitalBed[]): Promise<void> {
  for (const bed of beds) {
    await new Promise<void>((resolve, reject) => {
      db.run(
        `INSERT INTO hospital_bed (id, hospital_name, region_code, total_beds, available_beds, icu_beds, available_icu_beds, last_update_time)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          bed.id,
          bed.hospitalName,
          bed.regionCode,
          bed.totalBeds,
          bed.availableBeds,
          bed.icuBeds,
          bed.availableIcuBeds,
          bed.lastUpdateTime.toISOString(),
        ],
        (err: Error | null) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  }
}

async function insertMedicineStocks(db: any, medicines: MedicineStock[]): Promise<void> {
  for (const medicine of medicines) {
    await new Promise<void>((resolve, reject) => {
      db.run(
        `INSERT INTO medicine_stock (id, hospital_name, region_code, medicine_name, stock, unit, min_stock, last_update_time)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          medicine.id,
          medicine.hospitalName,
          medicine.regionCode,
          medicine.medicineName,
          medicine.stock,
          medicine.unit,
          medicine.minStock,
          medicine.lastUpdateTime.toISOString(),
        ],
        (err: Error | null) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  }
}

async function insertAlerts(db: any, alerts: Alert[]): Promise<void> {
  for (const alert of alerts) {
    await new Promise<void>((resolve, reject) => {
      db.run(
        `INSERT INTO alert (id, type, level, region_code, trigger_time, trigger_value, threshold, status, escalation_time, resolved_time, description)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          alert.id,
          alert.type,
          alert.level,
          alert.regionCode,
          alert.triggerTime.toISOString(),
          alert.triggerValue,
          alert.threshold,
          alert.status,
          alert.escalationTime?.toISOString() || null,
          alert.resolvedTime?.toISOString() || null,
          alert.description || null,
        ],
        (err: Error | null) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  }
}

async function insertUsers(db: any, users: User[]): Promise<void> {
  for (const user of users) {
    await new Promise<void>((resolve, reject) => {
      db.run(
        `INSERT INTO user (id, username, password_hash, role, name, region_code)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          user.id,
          user.username,
          '123456',
          user.role,
          user.name,
          user.regionCode || null,
        ],
        (err: Error | null) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  }
}

async function insertRegionStats(db: any, stats: RegionStats[]): Promise<void> {
  for (const stat of stats) {
    await new Promise<void>((resolve, reject) => {
      db.run(
        `INSERT INTO region_stats (id, region_code, period, period_start, period_end, total_calls, avg_response_time, dispatch_rate, success_rate, transfer_rate, idle_rate)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          generateId('STAT'),
          stat.regionCode,
          stat.period,
          stat.periodStart.toISOString(),
          stat.periodEnd.toISOString(),
          stat.totalCalls,
          stat.avgResponseTime,
          stat.dispatchRate,
          stat.successRate,
          stat.transferRate,
          stat.idleRate,
        ],
        (err: Error | null) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  }
}

async function insertRegions(db: any): Promise<void> {
  const allRegions: Region[] = [
    { code: '100000', name: '全国', level: 'country' },
    ...PROVINCES.map(p => ({ ...p, parentCode: '100000' })),
  ];

  for (const provinceCities of Object.values(CITIES)) {
    allRegions.push(...provinceCities);
  }

  for (const region of allRegions) {
    await new Promise<void>((resolve, reject) => {
      db.run(
        `INSERT OR IGNORE INTO region (code, name, level, parent_code, lat, lng)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          region.code,
          region.name,
          region.level,
          region.parentCode || null,
          region.lat || null,
          region.lng || null,
        ],
        (err: Error | null) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  }
}

export async function generateAllMockData(db: any): Promise<{
  ambulances: Ambulance[];
  calls: EmergencyCall[];
  hospitalBeds: HospitalBed[];
  medicineStocks: MedicineStock[];
  alerts: Alert[];
  users: User[];
  stats: RegionStats[];
}> {
  const cities = getAllCities();

  let allAmbulances: Ambulance[] = [];
  let allCalls: EmergencyCall[] = [];
  let allBeds: HospitalBed[] = [];
  let allMedicines: MedicineStock[] = [];

  for (const city of cities) {
    allAmbulances = allAmbulances.concat(generateAmbulancesForCity(city));
    allCalls = allCalls.concat(generateCallsForCity(city));
    const { beds, medicines } = generateHospitalsForCity(city);
    allBeds = allBeds.concat(beds);
    allMedicines = allMedicines.concat(medicines);
  }

  const pendingCalls = allCalls.filter(c => c.status === 'pending' || c.status === 'dispatched');
  const availableAmbulances = allAmbulances.filter(a => a.status === 'idle' || a.status === 'on-duty');

  for (const call of pendingCalls) {
    if (availableAmbulances.length > 0 && Math.random() > 0.3) {
      const ambulance = randomPick(availableAmbulances);
      call.assignedAmbulanceId = ambulance.id;
      if (call.status === 'pending') {
        call.status = 'dispatched';
      }
    }
  }

  const alerts = generateAlerts(allAmbulances, allCalls, cities);
  const users = generateUsers();
  const stats = generateRegionStats(allCalls, allAmbulances);

  await insertRegions(db);
  await clearTables(db);
  await insertAmbulances(db, allAmbulances);
  await insertCalls(db, allCalls);
  await insertHospitalBeds(db, allBeds);
  await insertMedicineStocks(db, allMedicines);
  await insertAlerts(db, alerts);
  await insertUsers(db, users);
  await insertRegionStats(db, stats);

  return {
    ambulances: allAmbulances,
    calls: allCalls,
    hospitalBeds: allBeds,
    medicineStocks: allMedicines,
    alerts,
    users,
    stats,
  };
}
