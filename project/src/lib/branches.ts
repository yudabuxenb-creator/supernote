export interface SuperChain {
  id: string;
  name: string;
  color: string;
  priceLevel: 1 | 2 | 3;
}

export interface Branch {
  id: string;
  chainId: string;
  chainName: string;
  name: string;
  city: string;
  address: string;
  description: string;
  mapImage: string;
  lat: number;
  lng: number;
  openHour: number;
  closeHour: number;
  priceLevel: 1 | 2 | 3;
  priceMultiplier: number;
  aisles: number[];
  missingBarcodes: string[];
}

export const CHAINS: SuperChain[] = [
  { id: 'osher-ad', name: 'אושר עד', color: '#d8232a', priceLevel: 2 },
  { id: 'shufersal', name: 'שופרסל', color: '#0d5eaf', priceLevel: 3 },
  { id: 'merbaz', name: 'מרב מזון כל', color: '#0e7a4d', priceLevel: 1 },
  { id: 'rav-chaniuk', name: 'רב חניון', color: '#b4632a', priceLevel: 1 },
];

const MAP_IMAGE = '/image copy.png';

export const BRANCHES: Branch[] = [
  {
    id: 'osher-ad-bnei-brak',
    chainId: 'osher-ad',
    chainName: 'אושר עד',
    name: 'אושר עד · בני ברק',
    city: 'בני ברק',
    address: 'רחוב ז\'בוטינסקי 12',
    description: 'הסניף המרכזי עם מחלקת החלב והמדפים הרחבה',
    mapImage: MAP_IMAGE,
    lat: 32.0853,
    lng: 34.8338,
    openHour: 7,
    closeHour: 23,
    priceLevel: 2,
    priceMultiplier: 1.0,
    aisles: [1, 2, 3, 4, 5],
    missingBarcodes: [],
  },
  {
    id: 'osher-ad-jerusalem',
    chainId: 'osher-ad',
    chainName: 'אושר עד',
    name: 'אושר עד · ירושלים',
    city: 'ירושלים',
    address: 'שדרות הרצל 84',
    description: 'סניף מרווח עם מסלול קניות נוח',
    mapImage: MAP_IMAGE,
    lat: 31.7713,
    lng: 35.2170,
    openHour: 7,
    closeHour: 22,
    priceLevel: 2,
    priceMultiplier: 1.04,
    aisles: [1, 2, 3, 4, 5],
    missingBarcodes: ['7290000010004'],
  },
  {
    id: 'osher-ad-petah-tikva',
    chainId: 'osher-ad',
    chainName: 'אושר עד',
    name: 'אושר עד · פתח תקווה',
    city: 'פתח תקווה',
    address: 'רחוב הרצל 40',
    description: 'סניף משפחתי עם ניווט מהיר בין המעברים',
    mapImage: MAP_IMAGE,
    lat: 32.0870,
    lng: 34.7870,
    openHour: 7,
    closeHour: 22,
    priceLevel: 2,
    priceMultiplier: 1.02,
    aisles: [1, 2, 3, 4, 5],
    missingBarcodes: [],
  },
  {
    id: 'shufersal-ramat-gan',
    chainId: 'shufersal',
    chainName: 'שופרסל',
    name: 'שופרסל · רמת גן',
    city: 'רמת גן',
    address: 'רחוב ביאליק 30',
    description: 'סניף דיל גדול עם חניה חינם לשעתיים',
    mapImage: MAP_IMAGE,
    lat: 32.0684,
    lng: 34.8248,
    openHour: 7,
    closeHour: 23,
    priceLevel: 3,
    priceMultiplier: 1.12,
    aisles: [1, 2, 3, 4, 5],
    missingBarcodes: ['7290000010004', '7290000010009'],
  },
  {
    id: 'shufersal-tel-aviv',
    chainId: 'shufersal',
    chainName: 'שופרסל',
    name: 'שופרסל · תל אביב',
    city: 'תל אביב',
    address: 'אבן גבירול 71',
    description: 'סניף שכונתי במרכז העיר',
    mapImage: MAP_IMAGE,
    lat: 32.0740,
    lng: 34.7925,
    openHour: 8,
    closeHour: 22,
    priceLevel: 3,
    priceMultiplier: 1.15,
    aisles: [1, 2, 3, 4, 5],
    missingBarcodes: ['7290000010004'],
  },
  {
    id: 'merbaz-bnei-brak',
    chainId: 'merbaz',
    chainName: 'מרב מזון כל',
    name: 'מרב מזון כל · בני ברק',
    city: 'בני ברק',
    address: 'רחוב הרב קוק 5',
    description: 'המחירים הזולים באזור, מבצעי 1+1 שבועיים',
    mapImage: MAP_IMAGE,
    lat: 32.0810,
    lng: 34.8410,
    openHour: 7,
    closeHour: 21,
    priceLevel: 1,
    priceMultiplier: 0.91,
    aisles: [1, 2, 3, 4, 5],
    missingBarcodes: ['7290000010007', '7290000010010'],
  },
  {
    id: 'merbaz-rishon',
    chainId: 'merbaz',
    chainName: 'מרב מזון כל',
    name: 'מרב מזון כל · ראשון לציון',
    city: 'ראשון לציון',
    address: 'רחוב הציונות 60',
    description: 'סניף אזורי עם מחירי סיטונאי',
    mapImage: MAP_IMAGE,
    lat: 31.9710,
    lng: 34.7890,
    openHour: 7,
    closeHour: 22,
    priceLevel: 1,
    priceMultiplier: 0.93,
    aisles: [1, 2, 3, 4, 5],
    missingBarcodes: [],
  },
  {
    id: 'rav-holon',
    chainId: 'rav-chaniuk',
    chainName: 'רב חניון',
    name: 'רב חניון · חולון',
    city: 'חולון',
    address: 'רחוב גולדה מאיר 11',
    description: 'מבצעים יומיים ומחירים מוזלים',
    mapImage: MAP_IMAGE,
    lat: 32.0110,
    lng: 34.7740,
    openHour: 7,
    closeHour: 23,
    priceLevel: 1,
    priceMultiplier: 0.95,
    aisles: [1, 2, 3, 4, 5],
    missingBarcodes: ['7290000010005'],
  },
];

export function getChainColor(chainId: string): string {
  return CHAINS.find((chain) => chain.id === chainId)?.color ?? '#124b72';
}

const DEFAULT_USER_LOCATION = { lat: 32.0853, lng: 34.8338, label: 'בני ברק (ברירת מחדל)' };

export function getUserLocation(): Promise<{ lat: number; lng: number; label: string | null }> {
  return new Promise((resolve) => {
    if (!('geolocation' in navigator)) {
      resolve(DEFAULT_USER_LOCATION);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => resolve({ lat: position.coords.latitude, lng: position.coords.longitude, label: null }),
      () => resolve(DEFAULT_USER_LOCATION),
      { timeout: 6000, maximumAge: 5 * 60 * 1000 },
    );
  });
}

const EARTH_RADIUS_KM = 6371;

export function distanceKm(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
): number {
  const dLat = ((to.lat - from.lat) * Math.PI) / 180;
  const dLng = ((to.lng - from.lng) * Math.PI) / 180;
  const lat1 = (from.lat * Math.PI) / 180;
  const lat2 = (to.lat * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return Math.round(EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

export function isOpenNow(branch: Branch, now: Date = new Date()): boolean {
  const hour = now.getHours() + now.getMinutes() / 60;
  if (branch.closeHour <= branch.openHour) return hour >= branch.openHour || hour < branch.closeHour;
  return hour >= branch.openHour && hour < branch.closeHour;
}

export function openingHoursText(branch: Branch): string {
  const pad = (h: number) => `${h}`.padStart(2, '0');
  return `${pad(branch.openHour)}:00–${pad(branch.closeHour)}:00`;
}

export function priceLevelLabel(level: 1 | 2 | 3): string {
  if (level === 1) return 'זול';
  if (level === 2) return 'בינוני';
  return 'יוקרתי';
}
