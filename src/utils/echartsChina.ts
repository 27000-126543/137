import * as echarts from 'echarts';
import type { EChartsOption } from 'echarts';

type VisualMapOption = NonNullable<EChartsOption['visualMap']>;
type TooltipOption = NonNullable<EChartsOption['tooltip']>;

const MAP_CDN_BASE = 'https://geo.datav.aliyun.com/areas_v3/bound';

interface MapGeoJson {
  type: 'FeatureCollection';
  features: Array<{
    type: 'Feature';
    properties: {
      adcode: string;
      name: string;
      [key: string]: unknown;
    };
    geometry: unknown;
  }>;
}

const registeredMaps = new Set<string>();

export async function registerChinaMap(): Promise<void> {
  const mapName = 'china';
  
  if (registeredMaps.has(mapName)) {
    return;
  }

  try {
    const response = await fetch(`${MAP_CDN_BASE}/100000_full.json`);
    if (!response.ok) {
      throw new Error(`Failed to load China map: ${response.status}`);
    }
    const geoJson = await response.json() as MapGeoJson;
    
    echarts.registerMap(mapName, geoJson as unknown as Parameters<typeof echarts.registerMap>[1]);
    registeredMaps.add(mapName);
  } catch (error) {
    console.error('Failed to register China map:', error);
    throw error;
  }
}

export async function registerProvinceMap(adcode: string): Promise<string> {
  const mapName = `province_${adcode}`;
  
  if (registeredMaps.has(mapName)) {
    return mapName;
  }

  try {
    const response = await fetch(`${MAP_CDN_BASE}/${adcode}_full.json`);
    if (!response.ok) {
      throw new Error(`Failed to load province map ${adcode}: ${response.status}`);
    }
    const geoJson = await response.json() as MapGeoJson;
    
    echarts.registerMap(mapName, geoJson as unknown as Parameters<typeof echarts.registerMap>[1]);
    registeredMaps.add(mapName);
    return mapName;
  } catch (error) {
    console.error(`Failed to register province map ${adcode}:`, error);
    throw error;
  }
}

export function isMapRegistered(mapName: string): boolean {
  return registeredMaps.has(mapName);
}

export function clearRegisteredMaps(): void {
  registeredMaps.clear();
}

export interface MapRegionData {
  name: string;
  value: number;
  adcode?: string;
}

export function getHeatmapVisualMap() {
  return {
    min: 0,
    max: 100,
    left: 'left',
    top: 'bottom',
    text: ['高', '低'],
    calculable: true,
    inRange: {
      color: ['#165DFF', '#4080FF', '#F7BA1E', '#F53F3F'],
    },
    textStyle: {
      color: 'rgba(255, 255, 255, 0.7)',
      fontSize: 12,
    },
  };
}

export function getMapTooltip() {
  return {
    trigger: 'item' as const,
    backgroundColor: 'rgba(10, 22, 40, 0.95)',
    borderColor: 'rgba(22, 93, 255, 0.5)',
    borderWidth: 1,
    padding: [12, 16],
    textStyle: {
      color: 'rgba(255, 255, 255, 0.9)',
      fontSize: 13,
    },
    formatter: (params: any) => {
      const value = params.value ?? params.data?.value ?? 0;
      return `
        <div style="font-weight: 600; margin-bottom: 8px; color: #4080FF;">
          ${params.name}
        </div>
        <div style="display: flex; align-items: center; gap: 8px;">
          <span style="color: rgba(255, 255, 255, 0.6);">呼叫量:</span>
          <span style="font-weight: 600; font-family: 'JetBrains Mono', monospace; color: #F7BA1E;">
            ${value.toLocaleString('zh-CN')}
          </span>
        </div>
      `;
    },
  };
}
