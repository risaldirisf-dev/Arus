export type AppScreen = 'map' | 'search' | 'navigate';

export type ThemePreference = 'auto' | 'light' | 'dark';

export type DominantHand = 'right' | 'left';

export type PoiCategory = 'makan' | 'spbu' | 'parkir' | 'rumah_sakit';

export type ManeuverType = 'straight' | 'right' | 'left' | 'slight-right' | 'slight-left' | 'arrive';

export interface MapPoint {
  x: number;
  y: number;
}

export interface PlaceItem {
  id: string;
  name: string;
  category: PoiCategory;
  address: string;
  district: string;
  distanceKm: number;
  etaMinutes: number;
  openStatus: string;
  detailNote: string;
  position: MapPoint;
  shortcutType?: 'home' | 'work';
}

export interface RouteStep {
  id: string;
  maneuver: ManeuverType;
  instruction: string;
  nextRoad: string;
  distanceMeters: number;
  pointIndex: number; // Index into route polyline where this turn occurs
  speedLimitKmh: number;
  lanes?: Array<{ direction: 'left' | 'straight' | 'right'; active: boolean }>;
}

export interface RouteOption {
  id: string;
  label: string;
  durationMinutes: number;
  distanceKm: number;
  trafficStatus: 'Lancar' | 'Padat merayap' | 'Sedang';
  trafficSummary: string;
  polyline: MapPoint[];
  trafficSegments?: Array<{ from: number; to: number; level: 'moderate' | 'slow' }>;
  steps: RouteStep[];
}

export interface SavedPlaceShortcut {
  id: string;
  label: string;
  subtitle: string;
  type: 'home' | 'work';
  placeId: string;
}

export interface CategoryMeta {
  id: PoiCategory;
  label: string;
  shortLabel: string;
  subtitle: string;
}

export type ShareDuration = '15m' | '1h' | '4h' | 'manual';

export interface ShareSession {
  code: string;
  createdAt: number;
  expiresAt: number | null;
  duration: ShareDuration;
  active: boolean;
  position: MapPoint;
  updatedAt: number;
  ownerLabel: string;
}

export interface TrackedFriend {
  code: string;
  label: string;
  position: MapPoint;
  updatedAt: number;
  roadName: string;
  isSimulatedPeer: boolean;
  active: boolean;
}

