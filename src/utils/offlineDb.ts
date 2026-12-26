import { ARTERIAL_ROADS, PLACES, SECONDARY_ROADS } from '../data/mapData';
import { MapPoint } from '../types/navigation';

export type OfflineDetailTier = 'hemat' | 'lengkap';

export interface OfflineRegionCatalogItem {
  id: string;
  name: string;
  subtitle: string;
  sizeFullMb: number;
  sizeLiteMb: number;
  roadCount: number;
  poiCount: number;
  isCurrentView?: boolean;
}

export interface DownloadedOfflineRegion {
  id: string;
  name: string;
  subtitle: string;
  tier: OfflineDetailTier;
  sizeMb: number;
  downloadedAt: number;
  lastUpdatedAt: number;
  version: string;
  roadSegments: number;
  poiCount: number;
  needsUpdate?: boolean;
}

export interface QueuedLocationPoint {
  id: string;
  code: string;
  position: MapPoint;
  queuedAt: number;
}

export const OFFLINE_REGION_CATALOG: OfflineRegionCatalogItem[] = [
  {
    id: 'area-layar-ini',
    name: 'Area di Layar (Senopati & SCBD)',
    subtitle: 'Jalan utama, tol, parkir & UGD sekitar',
    sizeFullMb: 45,
    sizeLiteMb: 18,
    roadCount: ARTERIAL_ROADS.length + SECONDARY_ROADS.length,
    poiCount: PLACES.filter((p) => !p.shortcutType).length,
    isCurrentView: true,
  },
  {
    id: 'jakarta-selatan',
    name: 'Jakarta Selatan',
    subtitle: 'Kebayoran, Kemang, Cilandak, Pasar Minggu',
    sizeFullMb: 84,
    sizeLiteMb: 34,
    roadCount: 412,
    poiCount: 1680,
  },
  {
    id: 'jakarta-pusat',
    name: 'Jakarta Pusat',
    subtitle: 'Sudirman, Thamrin, Menteng, Senayan',
    sizeFullMb: 62,
    sizeLiteMb: 26,
    roadCount: 295,
    poiCount: 1240,
  },
  {
    id: 'bandung-raya',
    name: 'Kota Bandung',
    subtitle: 'Dago, Riau, Asia Afrika, Pasteur',
    sizeFullMb: 71,
    sizeLiteMb: 29,
    roadCount: 340,
    poiCount: 980,
  },
];

const DB_NAME = 'arus_offline_db';
const DB_VERSION = 1;
const STORE_REGIONS = 'offlineRegions';
const STORE_QUEUE = 'locationQueue';

function openOfflineDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB tidak tersedia'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_REGIONS)) {
        db.createObjectStore(STORE_REGIONS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_QUEUE)) {
        db.createObjectStore(STORE_QUEUE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Gagal membuka IndexedDB'));
  });
}

export async function getAllDownloadedRegions(): Promise<DownloadedOfflineRegion[]> {
  try {
    const db = await openOfflineDb();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_REGIONS, 'readonly');
      const req = tx.objectStore(STORE_REGIONS).getAll();
      req.onsuccess = () => resolve((req.result as DownloadedOfflineRegion[]) ?? []);
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function putDownloadedRegion(
  region: DownloadedOfflineRegion,
  catalogItem: OfflineRegionCatalogItem
): Promise<void> {
  const payload = {
    meta: region,
    roads: region.tier === 'hemat' ? ARTERIAL_ROADS : [...ARTERIAL_ROADS, ...SECONDARY_ROADS],
    pois: PLACES.filter((p) => !p.shortcutType).slice(0, catalogItem.poiCount),
    compressedVectorFormat: region.tier === 'hemat' ? 'arterial-only-v1' : 'full-layered-v1',
  };

  // Persist structured region metadata in IndexedDB
  try {
    const db = await openOfflineDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_REGIONS, 'readwrite');
      tx.objectStore(STORE_REGIONS).put(region);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // non-fatal fallback
  }

  // Persist vector/road pack in Service Worker Cache API
  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator && navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage({
      type: 'CACHE_REGION_PACK',
      regionId: region.id,
      payload,
    });
  } else if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open('arus-offline-maps-v1');
      await cache.put(
        `./offline-regions/${region.id}.json`,
        new Response(JSON.stringify(payload), { headers: { 'Content-Type': 'application/json' } })
      );
    } catch {
      // ignore cache errors in restricted sandboxes
    }
  }
}

export async function removeDownloadedRegion(regionId: string): Promise<void> {
  try {
    const db = await openOfflineDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_REGIONS, 'readwrite');
      tx.objectStore(STORE_REGIONS).delete(regionId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }

  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator && navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage({
      type: 'DELETE_REGION_PACK',
      regionId,
    });
  } else if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open('arus-offline-maps-v1');
      await cache.delete(`./offline-regions/${regionId}.json`);
    } catch {
      // ignore
    }
  }
}

export async function enqueueOfflineLocation(item: QueuedLocationPoint): Promise<void> {
  try {
    const db = await openOfflineDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_QUEUE, 'readwrite');
      tx.objectStore(STORE_QUEUE).put(item);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

export async function getQueuedLocations(): Promise<QueuedLocationPoint[]> {
  try {
    const db = await openOfflineDb();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_QUEUE, 'readonly');
      const req = tx.objectStore(STORE_QUEUE).getAll();
      req.onsuccess = () => resolve((req.result as QueuedLocationPoint[]) ?? []);
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function clearQueuedLocations(): Promise<void> {
  try {
    const db = await openOfflineDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_QUEUE, 'readwrite');
      tx.objectStore(STORE_QUEUE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

export async function getStorageUsageSummary(): Promise<{ usedMb: number | null; quotaMb: number | null }> {
  try {
    if (navigator.storage && navigator.storage.estimate) {
      const est = await navigator.storage.estimate();
      return {
        usedMb: est.usage ? Math.max(0.1, Number((est.usage / (1024 * 1024)).toFixed(1))) : 0.1,
        quotaMb: est.quota ? Math.round(est.quota / (1024 * 1024)) : null,
      };
    }
  } catch {
    // ignore
  }
  return { usedMb: null, quotaMb: null };
}
