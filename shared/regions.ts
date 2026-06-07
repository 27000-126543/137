import type { Region } from './types';

export const PROVINCES: Region[] = [
  { code: '110000', name: '北京市', level: 'province', lat: 39.9042, lng: 116.4074 },
  { code: '120000', name: '天津市', level: 'province', lat: 39.0842, lng: 117.2009 },
  { code: '130000', name: '河北省', level: 'province', lat: 38.0428, lng: 114.5149 },
  { code: '140000', name: '山西省', level: 'province', lat: 37.8706, lng: 112.5489 },
  { code: '150000', name: '内蒙古自治区', level: 'province', lat: 40.8426, lng: 111.7490 },
  { code: '210000', name: '辽宁省', level: 'province', lat: 41.8057, lng: 123.4315 },
  { code: '220000', name: '吉林省', level: 'province', lat: 43.8373, lng: 125.2844 },
  { code: '230000', name: '黑龙江省', level: 'province', lat: 45.7423, lng: 126.6617 },
  { code: '310000', name: '上海市', level: 'province', lat: 31.2304, lng: 121.4737 },
  { code: '320000', name: '江苏省', level: 'province', lat: 32.0603, lng: 118.7969 },
  { code: '330000', name: '浙江省', level: 'province', lat: 30.2741, lng: 120.1551 },
  { code: '340000', name: '安徽省', level: 'province', lat: 31.8612, lng: 117.2857 },
  { code: '350000', name: '福建省', level: 'province', lat: 26.0745, lng: 119.2965 },
  { code: '360000', name: '江西省', level: 'province', lat: 28.6820, lng: 115.8579 },
  { code: '370000', name: '山东省', level: 'province', lat: 36.6770, lng: 117.0009 },
  { code: '410000', name: '河南省', level: 'province', lat: 34.7466, lng: 113.6254 },
  { code: '420000', name: '湖北省', level: 'province', lat: 30.5928, lng: 114.3055 },
  { code: '430000', name: '湖南省', level: 'province', lat: 28.2282, lng: 112.9388 },
  { code: '440000', name: '广东省', level: 'province', lat: 23.1291, lng: 113.2644 },
  { code: '450000', name: '广西壮族自治区', level: 'province', lat: 22.8170, lng: 108.3665 },
  { code: '460000', name: '海南省', level: 'province', lat: 20.0174, lng: 110.3492 },
  { code: '500000', name: '重庆市', level: 'province', lat: 29.5630, lng: 106.5516 },
  { code: '510000', name: '四川省', level: 'province', lat: 30.5728, lng: 104.0668 },
  { code: '520000', name: '贵州省', level: 'province', lat: 26.6470, lng: 106.6302 },
  { code: '530000', name: '云南省', level: 'province', lat: 24.8801, lng: 102.8329 },
  { code: '540000', name: '西藏自治区', level: 'province', lat: 29.6525, lng: 91.1322 },
  { code: '610000', name: '陕西省', level: 'province', lat: 34.3416, lng: 108.9398 },
  { code: '620000', name: '甘肃省', level: 'province', lat: 36.0611, lng: 103.8343 },
  { code: '630000', name: '青海省', level: 'province', lat: 36.6232, lng: 101.7804 },
  { code: '640000', name: '宁夏回族自治区', level: 'province', lat: 38.4872, lng: 106.2309 },
  { code: '650000', name: '新疆维吾尔自治区', level: 'province', lat: 43.7928, lng: 87.6177 },
  { code: '710000', name: '台湾省', level: 'province', lat: 25.0330, lng: 121.5654 },
  { code: '810000', name: '香港特别行政区', level: 'province', lat: 22.3193, lng: 114.1694 },
  { code: '820000', name: '澳门特别行政区', level: 'province', lat: 22.1987, lng: 113.5439 },
];

export const CITIES: Record<string, Region[]> = {
  '110000': [
    { code: '110101', name: '东城区', level: 'city', parentCode: '110000', lat: 39.9283, lng: 116.4161 },
    { code: '110102', name: '西城区', level: 'city', parentCode: '110000', lat: 39.9153, lng: 116.3661 },
    { code: '110105', name: '朝阳区', level: 'city', parentCode: '110000', lat: 39.9219, lng: 116.4437 },
    { code: '110106', name: '丰台区', level: 'city', parentCode: '110000', lat: 39.8571, lng: 116.2869 },
    { code: '110108', name: '海淀区', level: 'city', parentCode: '110000', lat: 39.9599, lng: 116.2981 },
  ],
  '310000': [
    { code: '310101', name: '黄浦区', level: 'city', parentCode: '310000', lat: 31.2304, lng: 121.4737 },
    { code: '310104', name: '徐汇区', level: 'city', parentCode: '310000', lat: 31.1917, lng: 121.4365 },
    { code: '310105', name: '长宁区', level: 'city', parentCode: '310000', lat: 31.2205, lng: 121.4255 },
    { code: '310106', name: '静安区', level: 'city', parentCode: '310000', lat: 31.2289, lng: 121.4482 },
    { code: '310110', name: '杨浦区', level: 'city', parentCode: '310000', lat: 31.2569, lng: 121.5217 },
  ],
  '440000': [
    { code: '440100', name: '广州市', level: 'city', parentCode: '440000', lat: 23.1291, lng: 113.2644 },
    { code: '440300', name: '深圳市', level: 'city', parentCode: '440000', lat: 22.5431, lng: 114.0579 },
    { code: '440600', name: '佛山市', level: 'city', parentCode: '440000', lat: 23.0218, lng: 113.1219 },
    { code: '441900', name: '东莞市', level: 'city', parentCode: '440000', lat: 23.0489, lng: 113.7447 },
    { code: '440400', name: '珠海市', level: 'city', parentCode: '440000', lat: 22.2707, lng: 113.5767 },
  ],
  '320000': [
    { code: '320100', name: '南京市', level: 'city', parentCode: '320000', lat: 32.0603, lng: 118.7969 },
    { code: '320200', name: '无锡市', level: 'city', parentCode: '320000', lat: 31.4912, lng: 120.3119 },
    { code: '320500', name: '苏州市', level: 'city', parentCode: '320000', lat: 31.2990, lng: 120.5853 },
    { code: '320400', name: '常州市', level: 'city', parentCode: '320000', lat: 31.7727, lng: 119.9469 },
    { code: '320600', name: '南通市', level: 'city', parentCode: '320000', lat: 31.9802, lng: 120.8942 },
  ],
  '330000': [
    { code: '330100', name: '杭州市', level: 'city', parentCode: '330000', lat: 30.2741, lng: 120.1551 },
    { code: '330200', name: '宁波市', level: 'city', parentCode: '330000', lat: 29.8683, lng: 121.5440 },
    { code: '330300', name: '温州市', level: 'city', parentCode: '330000', lat: 27.9939, lng: 120.6994 },
    { code: '330400', name: '嘉兴市', level: 'city', parentCode: '330000', lat: 30.7465, lng: 120.7555 },
    { code: '330600', name: '绍兴市', level: 'city', parentCode: '330000', lat: 30.0305, lng: 120.5801 },
  ],
  '420000': [
    { code: '420100', name: '武汉市', level: 'city', parentCode: '420000', lat: 30.5928, lng: 114.3055 },
    { code: '420200', name: '黄石市', level: 'city', parentCode: '420000', lat: 30.1956, lng: 115.0393 },
    { code: '420300', name: '十堰市', level: 'city', parentCode: '420000', lat: 32.6470, lng: 110.7843 },
    { code: '420500', name: '宜昌市', level: 'city', parentCode: '420000', lat: 30.6919, lng: 111.2865 },
    { code: '420600', name: '襄阳市', level: 'city', parentCode: '420000', lat: 32.0089, lng: 112.1225 },
  ],
  '510000': [
    { code: '510100', name: '成都市', level: 'city', parentCode: '510000', lat: 30.5728, lng: 104.0668 },
    { code: '510300', name: '自贡市', level: 'city', parentCode: '510000', lat: 29.3392, lng: 104.7784 },
    { code: '510400', name: '攀枝花市', level: 'city', parentCode: '510000', lat: 26.5824, lng: 101.7185 },
    { code: '510500', name: '泸州市', level: 'city', parentCode: '510000', lat: 28.8721, lng: 105.4415 },
    { code: '510700', name: '绵阳市', level: 'city', parentCode: '510000', lat: 31.4674, lng: 104.7417 },
  ],
};

export function getRegionByCode(code: string): Region | undefined {
  if (code === '100000') {
    return { code: '100000', name: '全国', level: 'country', lat: 35.8617, lng: 104.1954 };
  }
  const province = PROVINCES.find(p => p.code === code);
  if (province) return province;
  for (const cities of Object.values(CITIES)) {
    const city = cities.find(c => c.code === code);
    if (city) return city;
  }
  return undefined;
}

export function getChildrenRegions(parentCode: string): Region[] {
  if (parentCode === '100000') {
    return PROVINCES;
  }
  return CITIES[parentCode] || [];
}

export function getRegionName(code: string): string {
  const region = getRegionByCode(code);
  return region?.name || code;
}
