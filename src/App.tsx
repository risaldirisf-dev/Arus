import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DesignInspector } from './components/DesignInspector';
import { InteractiveMap, MapLayerMode } from './components/InteractiveMap';
import { LiveShareSheet, ShareSheetTab } from './components/LiveShareSheet';
import { MainMapOverlay } from './components/MainMapOverlay';
import { OfflineMapsSheet } from './components/OfflineMapsSheet';
import { QuickSearchSheet } from './components/QuickSearchSheet';
import { TurnByTurnView } from './components/TurnByTurnView';
import {
  DEFAULT_DEMO_PLACE_ID,
  DRIVER_ORIGIN,
  PLACES,
  buildRoutesForDestination,
  getProgressForIndex,
  interpolatePoint,
} from './data/mapData';
import {
  AppScreen,
  DominantHand,
  MapPoint,
  PlaceItem,
  PoiCategory,
  ShareDuration,
  ShareSession,
  ThemePreference,
  TrackedFriend,
} from './types/navigation';
import {
  DownloadedOfflineRegion,
  OFFLINE_REGION_CATALOG,
  OfflineDetailTier,
  OfflineRegionCatalogItem,
  clearQueuedLocations,
  enqueueOfflineLocation,
  getAllDownloadedRegions,
  getQueuedLocations,
  getStorageUsageSummary,
  putDownloadedRegion,
  removeDownloadedRegion,
} from './utils/offlineDb';
import {
  DEMO_FRIEND_CODE,
  DEMO_FRIEND_PATH,
  SHARE_CHANNEL_NAME,
  SHARE_REGISTRY_KEY,
  generateShareCode,
  getDurationMs,
  isValidShareCode,
  normalizeShareCode,
  readShareRegistry,
  revokeShareSession,
  saveShareSession,
} from './utils/shareCode';

const STORAGE_SAVED_KEY = 'arus_saved_places_v1';
const STORAGE_RECENT_KEY = 'arus_recent_queries_v1';
const STORAGE_THEME_KEY = 'arus_theme_pref_v1';
const STORAGE_HAND_KEY = 'arus_dominant_hand_v1';
const STORAGE_TIER_KEY = 'arus_offline_tier_v1';
const STORAGE_AUTO_UPDATE_KEY = 'arus_auto_update_wifi_v1';

const DEFAULT_RECENTS = ['SPBU Pertamina Sudirman', 'Ashta SCBD', 'RS Pusat Pertamina', 'Kopi Tuku Senopati'];

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('map');
  const [themePref, setThemePref] = useState<ThemePreference>(() =>
    readStorage<ThemePreference>(STORAGE_THEME_KEY, 'auto')
  );
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  );
  const [dominantHand, setDominantHand] = useState<DominantHand>(() =>
    readStorage<DominantHand>(STORAGE_HAND_KEY, 'right')
  );
  const [mapLayer, setMapLayer] = useState<MapLayerMode>('standar');
  const [showThumbZone, setShowThumbZone] = useState(false);

  const [savedIds, setSavedIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_SAVED_KEY, ['makan-kopi-senopati', 'spbu-pertamina-sudirman'])
  );
  const [recentQueries, setRecentQueries] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_RECENT_KEY, DEFAULT_RECENTS)
  );

  const [activeCategory, setActiveCategory] = useState<PoiCategory | null>(null);
  const [voiceLaunch, setVoiceLaunch] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState<PlaceItem | null>(null);
  const [activeRouteId, setActiveRouteId] = useState<string | null>(null);

  const [panOffset, setPanOffset] = useState<MapPoint>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState<number>(1.05);

  // Offline Maps & Connectivity state
  const [browserOnline, setBrowserOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [simulatedOffline, setSimulatedOffline] = useState(false);
  const [offlineSheetOpen, setOfflineSheetOpen] = useState(false);
  const [detailTier, setDetailTier] = useState<OfflineDetailTier>(() =>
    readStorage<OfflineDetailTier>(STORAGE_TIER_KEY, 'lengkap')
  );
  const [autoUpdateWifi, setAutoUpdateWifi] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_AUTO_UPDATE_KEY, true)
  );
  const [downloadedRegions, setDownloadedRegions] = useState<DownloadedOfflineRegion[]>([]);
  const [downloadingMap, setDownloadingMap] = useState<Record<string, number>>({});
  const [queuedShareCount, setQueuedShareCount] = useState(0);
  const [storageUsage, setStorageUsage] = useState<{ usedMb: number | null; quotaMb: number | null }>({
    usedMb: null,
    quotaMb: null,
  });
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  // Live Share by Code state
  const [shareSheetOpen, setShareSheetOpen] = useState(false);
  const [shareSheetTab, setShareSheetTab] = useState<ShareSheetTab>('share');
  const [activeShare, setActiveShare] = useState<ShareSession | null>(null);
  const [trackedFriend, setTrackedFriend] = useState<TrackedFriend | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const friendStepRef = useRef(0);
  const channelRef = useRef<BroadcastChannel | null>(null);

  // Navigation simulation state
  const [navProgress, setNavProgress] = useState(0);
  const [isSimulating, setIsSimulating] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isOffRoute, setIsOffRoute] = useState(false);
  const lastSpokenStepId = useRef<string | null>(null);

  const isOffline = simulatedOffline || !browserOnline;
  const prevOfflineRef = useRef(isOffline);

  // Real browser connectivity listeners
  useEffect(() => {
    const onOnline = () => setBrowserOnline(true);
    const onOffline = () => setBrowserOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Load initial offline regions (seed Senopati & SCBD pack once so offline mode works immediately) & queue count
  useEffect(() => {
    let mounted = true;
    const init = async () => {
      const existing = await getAllDownloadedRegions();
      if (!mounted) return;
      if (existing.length === 0) {
        const defaultItem = OFFLINE_REGION_CATALOG[0];
        const seeded: DownloadedOfflineRegion = {
          id: defaultItem.id,
          name: defaultItem.name,
          subtitle: defaultItem.subtitle,
          tier: 'lengkap',
          sizeMb: defaultItem.sizeFullMb,
          downloadedAt: Date.now(),
          lastUpdatedAt: Date.now(),
          version: '1.0',
          roadSegments: defaultItem.roadCount,
          poiCount: defaultItem.poiCount,
        };
        await putDownloadedRegion(seeded, defaultItem);
        if (mounted) setDownloadedRegions([seeded]);
      } else {
        setDownloadedRegions(existing);
      }
      const queued = await getQueuedLocations();
      if (mounted) setQueuedShareCount(queued.length);
      const usage = await getStorageUsageSummary();
      if (mounted) setStorageUsage(usage);
    };
    init();
    return () => {
      mounted = false;
    };
  }, []);

  // Listen to OS dark mode changes for "Otomatis"
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    media.addEventListener('change', handler);
    return () => media.removeEventListener('change', handler);
  }, []);

  const isDark = themePref === 'auto' ? systemPrefersDark : themePref === 'dark';

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  // Persist lightweight preferences in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedIds));
      window.localStorage.setItem(STORAGE_RECENT_KEY, JSON.stringify(recentQueries));
      window.localStorage.setItem(STORAGE_THEME_KEY, JSON.stringify(themePref));
      window.localStorage.setItem(STORAGE_HAND_KEY, JSON.stringify(dominantHand));
      window.localStorage.setItem(STORAGE_TIER_KEY, JSON.stringify(detailTier));
      window.localStorage.setItem(STORAGE_AUTO_UPDATE_KEY, JSON.stringify(autoUpdateWifi));
    } catch {
      // ignore storage errors
    }
  }, [savedIds, recentQueries, themePref, dominantHand, detailTier, autoUpdateWifi]);

  // 1-second clock tick whenever sharing or tracking is active
  useEffect(() => {
    if (!activeShare?.active && !trackedFriend?.active) return;
    const id = window.setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      if (activeShare?.active && activeShare.expiresAt !== null && current >= activeShare.expiresAt) {
        revokeShareSession(activeShare.code);
        setActiveShare(null);
        channelRef.current?.postMessage({ type: 'revoke', code: activeShare.code });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeShare, trackedFriend]);

  const routes = useMemo(() => {
    if (!selectedPlace) return [];
    return buildRoutesForDestination(selectedPlace);
  }, [selectedPlace]);

  const activeRoute = useMemo(() => {
    if (routes.length === 0) return null;
    return routes.find((r) => r.id === activeRouteId) ?? routes[0];
  }, [routes, activeRouteId]);

  useEffect(() => {
    if (routes.length > 0 && !routes.some((r) => r.id === activeRouteId)) {
      setActiveRouteId(routes[0].id);
    }
  }, [routes, activeRouteId]);

  // Driving simulation ticker
  useEffect(() => {
    if (screen !== 'navigate' || !isSimulating || !activeRoute || isOffRoute) return;
    if (navProgress >= 1) return;

    const timer = window.setInterval(() => {
      setNavProgress((prev) => {
        const next = prev + 0.0085;
        return next >= 1 ? 1 : next;
      });
    }, 120);

    return () => window.clearInterval(timer);
  }, [screen, isSimulating, activeRoute, navProgress, isOffRoute]);

  const driverTelemetry = useMemo(() => {
    if (screen !== 'navigate' || !activeRoute) {
      return {
        point: DRIVER_ORIGIN,
        routeAnchorPoint: DRIVER_ORIGIN,
        angleDeg: 0,
        currentStep: null,
        nextStep: null,
        distanceToTurnMeters: 0,
        remainingMinutes: 0,
        remainingKm: 0,
        speedKmh: 0,
      };
    }

    const { point, angleDeg } = interpolatePoint(activeRoute.polyline, navProgress);
    const displayPoint = isOffRoute ? { x: point.x - 52, y: point.y + 18 } : point;
    const totalMeters = activeRoute.distanceKm * 1000;
    const remainingMeters = Math.max(0, totalMeters * (1 - navProgress));
    const remainingKm = remainingMeters / 1000;
    const remainingMinutes = Math.max(0, activeRoute.durationMinutes * (1 - navProgress));

    const stepsWithProgress = activeRoute.steps.map((s) => ({
      step: s,
      threshold: getProgressForIndex(activeRoute.polyline, s.pointIndex),
    }));

    let currentIdx = 0;
    for (let i = 0; i < stepsWithProgress.length - 1; i++) {
      if (navProgress >= stepsWithProgress[i].threshold) {
        currentIdx = i;
      }
    }
    const currentStep = stepsWithProgress[currentIdx].step;
    const nextEntry = stepsWithProgress[currentIdx + 1] ?? null;

    const distToNext = nextEntry
      ? Math.max(10, (nextEntry.threshold - navProgress) * totalMeters)
      : remainingMeters;

    const speedBase = currentStep.speedLimitKmh;
    const slowFactor = distToNext < 90 && currentStep.maneuver !== 'arrive' ? 0.65 : 0.92;
    const speedKmh =
      navProgress >= 0.985 || !isSimulating
        ? 0
        : Math.max(18, Math.round(speedBase * slowFactor + Math.sin(navProgress * 22) * 3));

    return {
      point: displayPoint,
      routeAnchorPoint: point,
      angleDeg,
      currentStep,
      nextStep: nextEntry ? nextEntry.step : null,
      distanceToTurnMeters: distToNext,
      remainingMinutes,
      remainingKm,
      speedKmh,
    };
  }, [screen, activeRoute, navProgress, isSimulating, isOffRoute]);

  // Cross-tab BroadcastChannel sync
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const ch = new BroadcastChannel(SHARE_CHANNEL_NAME);
    channelRef.current = ch;

    ch.onmessage = (event: MessageEvent<{ type: string; code: string; session?: ShareSession }>) => {
      const msg = event.data;
      if (!msg || !msg.code || isOffline) return;
      setTrackedFriend((prev) => {
        if (!prev || prev.code !== msg.code) return prev;
        if (msg.type === 'revoke') {
          setTrackError(`Sesi ${msg.code} telah dihentikan oleh pemilik.`);
          return null;
        }
        if (msg.type === 'update' && msg.session && msg.session.active) {
          return {
            ...prev,
            position: msg.session.position,
            updatedAt: msg.session.updatedAt,
            roadName: 'Lokasi langsung (tab lain)',
            active: true,
          };
        }
        return prev;
      });
    };

    return () => {
      ch.close();
      channelRef.current = null;
    };
  }, [isOffline]);

  // Broadcast OR queue offline share position updates
  useEffect(() => {
    if (!activeShare || !activeShare.active) return;
    const syncOrQueue = async () => {
      const ts = Date.now();
      if (isOffline) {
        await enqueueOfflineLocation({
          id: `${activeShare.code}-${ts}`,
          code: activeShare.code,
          position: driverTelemetry.point,
          queuedAt: ts,
        });
        const queued = await getQueuedLocations();
        setQueuedShareCount(queued.length);
        return;
      }

      const updated: ShareSession = {
        ...activeShare,
        position: driverTelemetry.point,
        updatedAt: ts,
      };
      saveShareSession(updated);
      channelRef.current?.postMessage({ type: 'update', code: updated.code, session: updated });
    };

    syncOrQueue();
    const id = window.setInterval(syncOrQueue, 3000);
    return () => window.clearInterval(id);
  }, [activeShare, driverTelemetry.point, isOffline]);

  // Auto-flush offline queue when reconnecting back to Online
  useEffect(() => {
    const wasOffline = prevOfflineRef.current;
    prevOfflineRef.current = isOffline;

    if (wasOffline && !isOffline) {
      const flush = async () => {
        const queued = await getQueuedLocations();
        if (queued.length > 0 && activeShare?.active) {
          const latest = queued[queued.length - 1];
          const synced: ShareSession = {
            ...activeShare,
            position: latest.position,
            updatedAt: Date.now(),
          };
          saveShareSession(synced);
          channelRef.current?.postMessage({ type: 'update', code: synced.code, session: synced });
          await clearQueuedLocations();
          setQueuedShareCount(0);
          setSyncNotice(`${queued.length} lokasi terkirim`);
          window.setTimeout(() => setSyncNotice(null), 3200);
        } else if (queued.length > 0) {
          await clearQueuedLocations();
          setQueuedShareCount(0);
        }
      };
      flush();
    }
  }, [isOffline, activeShare]);

  // Simulate smooth real-time friend movement when online
  useEffect(() => {
    if (!trackedFriend || !trackedFriend.active || !trackedFriend.isSimulatedPeer || isOffline) return;
    const id = window.setInterval(() => {
      friendStepRef.current = (friendStepRef.current + 1) % DEMO_FRIEND_PATH.length;
      const next = DEMO_FRIEND_PATH[friendStepRef.current];
      const ts = Date.now();
      setNowMs(ts);
      setTrackedFriend((prev) =>
        prev
          ? {
              ...prev,
              position: next.point,
              roadName: next.roadName,
              updatedAt: ts,
            }
          : prev
      );
    }, 3200);
    return () => window.clearInterval(id);
  }, [trackedFriend?.active, trackedFriend?.isSimulatedPeer, trackedFriend?.code, isOffline]);

  // Optional Indonesian Web Speech API voice guidance
  useEffect(() => {
    if (screen !== 'navigate' || isMuted || !driverTelemetry.currentStep) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const text = isOffRoute
      ? 'Anda keluar dari rute. Kembali ke garis rute terdekat.'
      : driverTelemetry.currentStep.instruction;
    const key = isOffRoute ? 'off-route' : driverTelemetry.currentStep.id;
    if (lastSpokenStepId.current === key) return;
    lastSpokenStepId.current = key;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'id-ID';
      utterance.rate = 1.02;
      window.speechSynthesis.speak(utterance);
    } catch {
      // ignore speech errors
    }
  }, [screen, isMuted, driverTelemetry.currentStep, isOffRoute]);

  const handleOpenSearch = useCallback((category: PoiCategory | null = null, startVoice = false) => {
    setShareSheetOpen(false);
    setOfflineSheetOpen(false);
    setActiveCategory(category);
    setVoiceLaunch(startVoice);
    setScreen('search');
  }, []);

  const handleSelectPlace = useCallback((place: PlaceItem) => {
    setSelectedPlace(place);
    setPanOffset({ x: 0, y: 0 });
    setScreen('map');
  }, []);

  const handleSelectShortcut = useCallback((placeId: string) => {
    const place = PLACES.find((p) => p.id === placeId);
    if (place) {
      setSelectedPlace(place);
      setActiveCategory(null);
      setPanOffset({ x: 0, y: 0 });
      setScreen('map');
    }
  }, []);

  const handleStartNavigation = useCallback(() => {
    setShareSheetOpen(false);
    setOfflineSheetOpen(false);
    if (!selectedPlace) {
      const demo = PLACES.find((p) => p.id === DEFAULT_DEMO_PLACE_ID) ?? PLACES[0];
      setSelectedPlace(demo);
    }
    setNavProgress(0);
    setIsOffRoute(false);
    setIsSimulating(true);
    lastSpokenStepId.current = null;
    setScreen('navigate');
  }, [selectedPlace]);

  const handleSwitchScreen = useCallback(
    (target: AppScreen) => {
      setShareSheetOpen(false);
      setOfflineSheetOpen(false);
      if (target === 'navigate') {
        const dest = selectedPlace ?? PLACES.find((p) => p.id === DEFAULT_DEMO_PLACE_ID) ?? PLACES[0];
        setSelectedPlace(dest);
        setNavProgress(0.08);
        setIsOffRoute(false);
        setIsSimulating(true);
        lastSpokenStepId.current = null;
      }
      if (target === 'search') {
        setVoiceLaunch(false);
      }
      setScreen(target);
    },
    [selectedPlace]
  );

  const handleEndNavigation = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSimulating(false);
    setIsOffRoute(false);
    setNavProgress(0);
    setScreen('map');
  }, []);

  const handleToggleSave = useCallback((placeId: string) => {
    setSavedIds((prev) =>
      prev.includes(placeId) ? prev.filter((id) => id !== placeId) : [...prev, placeId]
    );
  }, []);

  const handleAddRecentQuery = useCallback((q: string) => {
    setRecentQueries((prev) => [q, ...prev.filter((item) => item.toLowerCase() !== q.toLowerCase())].slice(0, 6));
  }, []);

  const handleCycleTheme = useCallback(() => {
    setThemePref((prev) => (prev === 'auto' ? 'dark' : prev === 'dark' ? 'light' : 'auto'));
  }, []);

  const handleRecenter = useCallback(() => {
    setPanOffset({ x: 0, y: 0 });
    setZoom(1.08);
  }, []);

  const handleFocusFriend = useCallback(() => {
    if (!trackedFriend) return;
    setScreen('map');
    setSelectedPlace(null);
    setPanOffset({
      x: trackedFriend.position.x - 465,
      y: trackedFriend.position.y - 590,
    });
    setZoom(1.18);
  }, [trackedFriend]);

  // Route directly to a friend's last known position (works completely offline!)
  const handleRouteToFriend = useCallback(() => {
    if (!trackedFriend) return;
    const friendPlace: PlaceItem = {
      id: `friend-${trackedFriend.code}`,
      name: `Lokasi terakhir ${trackedFriend.label}`,
      category: 'parkir',
      address: `${trackedFriend.roadName} · ${trackedFriend.code}`,
      district: trackedFriend.roadName,
      distanceKm: 1.4,
      etaMinutes: 6,
      openStatus: isOffline ? 'Offline · titik terakhir' : 'Langsung',
      detailNote: 'Rute lokal perangkat',
      position: trackedFriend.position,
    };
    setSelectedPlace(friendPlace);
    setShareSheetOpen(false);
    setOfflineSheetOpen(false);
    setNavProgress(0);
    setIsOffRoute(false);
    setIsSimulating(true);
    setScreen('navigate');
  }, [trackedFriend, isOffline]);

  const handleQuickStopDuringNav = useCallback((category: PoiCategory) => {
    const match = PLACES.filter((p) => p.category === category && !p.shortcutType).sort(
      (a, b) => a.distanceKm - b.distanceKm
    )[0];
    if (match) {
      setSelectedPlace(match);
      setActiveCategory(category);
      setNavProgress(0);
      setIsOffRoute(false);
      setIsSimulating(true);
      lastSpokenStepId.current = null;
    }
  }, []);

  // Live Share by Code handlers
  const handleOpenShareSheet = useCallback((tab: ShareSheetTab) => {
    setTrackError(null);
    setOfflineSheetOpen(false);
    setShareSheetTab(tab);
    setScreen('map');
    setShareSheetOpen(true);
  }, []);

  const handleOpenOfflineSheet = useCallback(() => {
    setShareSheetOpen(false);
    setOfflineSheetOpen(true);
    getStorageUsageSummary().then(setStorageUsage);
  }, []);

  const handleCreateShare = useCallback(
    (duration: ShareDuration) => {
      const now = Date.now();
      const ms = getDurationMs(duration);
      const code = generateShareCode();
      const session: ShareSession = {
        code,
        createdAt: now,
        expiresAt: ms !== null ? now + ms : null,
        duration,
        active: true,
        position: driverTelemetry.point,
        updatedAt: now,
        ownerLabel: 'Pengguna Arus',
      };
      saveShareSession(session);
      setNowMs(now);
      setActiveShare(session);
      if (!isOffline) {
        channelRef.current?.postMessage({ type: 'update', code, session });
      }
    },
    [driverTelemetry.point, isOffline]
  );

  const handleStopShare = useCallback(async () => {
    if (!activeShare) return;
    revokeShareSession(activeShare.code);
    channelRef.current?.postMessage({ type: 'revoke', code: activeShare.code });
    await clearQueuedLocations();
    setQueuedShareCount(0);
    setActiveShare(null);
  }, [activeShare]);

  const handleJoinCode = useCallback((rawCode: string) => {
    if (!isValidShareCode(rawCode)) {
      setTrackError('Masukkan 6 karakter kode yang valid (contoh: MAP-7K9).');
      return;
    }
    const code = normalizeShareCode(rawCode);
    const now = Date.now();

    const registry = readShareRegistry();
    const found = registry[code];
    if (found) {
      if (!found.active || (found.expiresAt !== null && now >= found.expiresAt)) {
        setTrackError(`Kode ${code} sudah tidak aktif atau telah dicabut.`);
        return;
      }
      setTrackError(null);
      setNowMs(now);
      setTrackedFriend({
        code,
        label: 'Teman Anda',
        position: found.position,
        updatedAt: found.updatedAt,
        roadName: 'Lokasi langsung',
        isSimulatedPeer: false,
        active: true,
      });
      setPanOffset({ x: found.position.x - 465, y: found.position.y - 590 });
      setZoom(1.12);
      return;
    }

    if (code === DEMO_FRIEND_CODE) {
      friendStepRef.current = 0;
      const start = DEMO_FRIEND_PATH[0];
      setTrackError(null);
      setNowMs(now);
      setTrackedFriend({
        code: DEMO_FRIEND_CODE,
        label: 'Raka',
        position: start.point,
        updatedAt: now,
        roadName: start.roadName,
        isSimulatedPeer: true,
        active: true,
      });
      setPanOffset({ x: start.point.x - 465, y: start.point.y - 590 });
      setZoom(1.12);
      return;
    }

    setTrackError(`Kode ${code} tidak ditemukan atau sesi telah berakhir.`);
  }, []);

  const handleStopTracking = useCallback(() => {
    setTrackedFriend(null);
    setTrackError(null);
  }, []);

  // Offline Map region download / delete handlers
  const handleDownloadRegion = useCallback(
    (item: OfflineRegionCatalogItem) => {
      if (isOffline || downloadingMap[item.id] !== undefined) return;
      const targetSize = detailTier === 'hemat' ? item.sizeLiteMb : item.sizeFullMb;
      let pct = 10;
      setDownloadingMap((prev) => ({ ...prev, [item.id]: pct }));

      const timer = window.setInterval(async () => {
        pct = Math.min(100, pct + Math.round(14 + Math.random() * 14));
        setDownloadingMap((prev) => ({ ...prev, [item.id]: pct }));
        if (pct >= 100) {
          window.clearInterval(timer);
          const downloaded: DownloadedOfflineRegion = {
            id: item.id,
            name: item.name,
            subtitle: item.subtitle,
            tier: detailTier,
            sizeMb: targetSize,
            downloadedAt: Date.now(),
            lastUpdatedAt: Date.now(),
            version: '1.0',
            roadSegments: item.roadCount,
            poiCount: item.poiCount,
          };
          await putDownloadedRegion(downloaded, item);
          setDownloadedRegions((prev) => [...prev.filter((r) => r.id !== item.id), downloaded]);
          setDownloadingMap((prev) => {
            const copy = { ...prev };
            delete copy[item.id];
            return copy;
          });
          getStorageUsageSummary().then(setStorageUsage);
        }
      }, 220);
    },
    [detailTier, downloadingMap, isOffline]
  );

  const handleDeleteRegion = useCallback(async (regionId: string) => {
    await removeDownloadedRegion(regionId);
    setDownloadedRegions((prev) => prev.filter((r) => r.id !== regionId));
    getStorageUsageSummary().then(setStorageUsage);
  }, []);

  const handleClearAllMaps = useCallback(async () => {
    for (const r of downloadedRegions) {
      await removeDownloadedRegion(r.id);
    }
    setDownloadedRegions([]);
    getStorageUsageSummary().then(setStorageUsage);
  }, [downloadedRegions]);

  const clockLabel = new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const offRouteGuide =
    screen === 'navigate' && isOffRoute
      ? { from: driverTelemetry.point, to: driverTelemetry.routeAnchorPoint }
      : null;

  return (
    <div className="h-[100dvh] w-full flex overflow-hidden bg-[#E9EDF2] dark:bg-[#0B0E13] text-[#0F172A] dark:text-[#F1F5F9]">
      {/* Primary Interactive Canvas */}
      <main className="relative flex-1 h-full flex items-center justify-center lg:p-6 overflow-hidden">
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_40%,rgba(22,92,229,0.06),transparent_62%)] dark:bg-[radial-gradient(circle_at_50%_40%,rgba(93,162,255,0.08),transparent_60%)]"
        />

        {/* Responsive Mobile Frame */}
        <div className="relative w-full h-full lg:w-[390px] lg:h-[min(844px,calc(100vh-48px))] lg:rounded-[46px] lg:border-[10px] lg:border-[#1E242D] dark:lg:border-[#232B36] lg:shadow-[0_28px_72px_rgba(15,23,42,0.22)] dark:lg:shadow-[0_32px_84px_rgba(0,0,0,0.65)] overflow-hidden bg-[#ECEFF3] dark:bg-[#12161C] flex flex-col">
          {/* Desktop-only subtle smartphone status bar */}
          <div className="hidden lg:flex items-center justify-between px-7 pt-3 pb-1.5 bg-transparent z-40 pointer-events-none shrink-0 absolute top-0 left-0 right-0">
            <span className="text-[13px] font-semibold tabular-nums text-[#0F172A] dark:text-[#F1F5F9]">
              {clockLabel}
            </span>
            <div className="w-[92px] h-[24px] rounded-full bg-[#11151B]" />
            <span className="text-[12px] font-semibold tabular-nums text-[#0F172A] dark:text-[#F1F5F9]">
              {isOffline ? 'Offline' : '5G · 94%'}
            </span>
          </div>

          {/* Core Viewport Area */}
          <div className="relative flex-1 w-full h-full overflow-hidden">
            <InteractiveMap
              screen={screen}
              isDark={isDark}
              mapLayer={mapLayer}
              places={PLACES}
              activeCategory={activeCategory}
              selectedPlace={selectedPlace}
              routes={routes}
              activeRouteId={activeRouteId}
              driverPosition={driverTelemetry.point}
              driverAngle={driverTelemetry.angleDeg}
              panOffset={panOffset}
              zoom={zoom}
              showThumbZone={showThumbZone}
              dominantHand={dominantHand}
              trackedFriend={trackedFriend}
              offRouteGuide={offRouteGuide}
              onPanChange={setPanOffset}
              onZoomChange={setZoom}
              onSelectPlace={handleSelectPlace}
              onSelectRoute={setActiveRouteId}
              onTapFriend={() => handleOpenShareSheet('track')}
            />

            {/* Screen 1: Layar Beranda Peta */}
            {screen === 'map' && !shareSheetOpen && !offlineSheetOpen && (
              <div className="absolute inset-0 lg:pt-8">
                <MainMapOverlay
                  isDark={isDark}
                  themePref={themePref}
                  mapLayer={mapLayer}
                  dominantHand={dominantHand}
                  selectedPlace={selectedPlace}
                  routes={routes}
                  activeRouteId={activeRouteId}
                  activeCategory={activeCategory}
                  savedIds={savedIds}
                  activeShare={activeShare}
                  trackedFriend={trackedFriend}
                  nowMs={nowMs}
                  isOffline={isOffline}
                  queuedShareCount={queuedShareCount}
                  downloadedCount={downloadedRegions.length}
                  syncNotice={syncNotice}
                  onOpenSearch={handleOpenSearch}
                  onClearCategory={() => setActiveCategory(null)}
                  onSelectShortcut={handleSelectShortcut}
                  onClearDestination={() => setSelectedPlace(null)}
                  onSelectRoute={setActiveRouteId}
                  onStartNavigation={handleStartNavigation}
                  onToggleSave={handleToggleSave}
                  onRecenter={handleRecenter}
                  onFocusFriend={handleFocusFriend}
                  onRouteToFriend={handleRouteToFriend}
                  onZoomIn={() => setZoom((z) => Math.min(1.9, Number((z + 0.18).toFixed(2))))}
                  onZoomOut={() => setZoom((z) => Math.max(0.7, Number((z - 0.18).toFixed(2))))}
                  onCycleTheme={handleCycleTheme}
                  onLayerChange={setMapLayer}
                  onOpenShareSheet={handleOpenShareSheet}
                  onOpenOfflineSheet={handleOpenOfflineSheet}
                  onStopShare={handleStopShare}
                />
              </div>
            )}

            {/* Screen 2: Layar Pencarian Cepat */}
            {screen === 'search' && (
              <div className="absolute inset-0 lg:pt-8">
                <QuickSearchSheet
                  places={PLACES}
                  activeCategory={activeCategory}
                  savedIds={savedIds}
                  recentQueries={recentQueries}
                  initialVoiceMode={voiceLaunch}
                  isOffline={isOffline}
                  onCategoryChange={setActiveCategory}
                  onSelectPlace={handleSelectPlace}
                  onToggleSave={handleToggleSave}
                  onAddRecentQuery={handleAddRecentQuery}
                  onClose={() => setScreen('map')}
                />
              </div>
            )}

            {/* Screen 3: Layar Navigasi Turn-by-Turn */}
            {screen === 'navigate' && selectedPlace && activeRoute && driverTelemetry.currentStep && (
              <div className="absolute inset-0 lg:pt-8">
                <TurnByTurnView
                  destination={selectedPlace}
                  route={activeRoute}
                  progress={navProgress}
                  currentStep={driverTelemetry.currentStep}
                  nextStep={driverTelemetry.nextStep}
                  distanceToTurnMeters={driverTelemetry.distanceToTurnMeters}
                  remainingMinutes={driverTelemetry.remainingMinutes}
                  remainingKm={driverTelemetry.remainingKm}
                  speedKmh={driverTelemetry.speedKmh}
                  isSimulating={isSimulating}
                  isMuted={isMuted}
                  dominantHand={dominantHand}
                  activeShareCode={activeShare?.active ? activeShare.code : null}
                  isOffline={isOffline}
                  isOffRoute={isOffRoute}
                  onToggleOffRoute={() => setIsOffRoute((v) => !v)}
                  onToggleSimulate={() => setIsSimulating((s) => !s)}
                  onRestartSimulation={() => {
                    setNavProgress(0);
                    setIsOffRoute(false);
                    setIsSimulating(true);
                    lastSpokenStepId.current = null;
                  }}
                  onToggleMute={() => setIsMuted((m) => !m)}
                  onQuickStop={handleQuickStopDuringNav}
                  onStopShare={handleStopShare}
                  onEndNavigation={handleEndNavigation}
                />
              </div>
            )}

            {/* Sheet 4: Berbagi Lokasi Berbasis Kode */}
            {shareSheetOpen && (
              <div className="absolute inset-0 lg:pt-8">
                <LiveShareSheet
                  initialTab={shareSheetTab}
                  nowMs={nowMs}
                  driverPosition={driverTelemetry.point}
                  activeShare={activeShare}
                  trackedFriend={trackedFriend}
                  trackError={trackError}
                  isOffline={isOffline}
                  queuedShareCount={queuedShareCount}
                  onCreateShare={handleCreateShare}
                  onStopShare={handleStopShare}
                  onJoinCode={handleJoinCode}
                  onStopTracking={handleStopTracking}
                  onFocusFriend={handleFocusFriend}
                  onRouteToFriend={handleRouteToFriend}
                  onFocusSelf={handleRecenter}
                  onClearError={() => setTrackError(null)}
                  onClose={() => setShareSheetOpen(false)}
                />
              </div>
            )}

            {/* Sheet 5: Peta Offline (Service Worker + IndexedDB) */}
            {offlineSheetOpen && (
              <div className="absolute inset-0 lg:pt-8">
                <OfflineMapsSheet
                  isOffline={isOffline}
                  simulatedOffline={simulatedOffline}
                  detailTier={detailTier}
                  autoUpdateWifi={autoUpdateWifi}
                  downloadedRegions={downloadedRegions}
                  downloadingMap={downloadingMap}
                  queuedShareCount={queuedShareCount}
                  storageUsage={storageUsage}
                  onToggleSimulatedOffline={() => setSimulatedOffline((v) => !v)}
                  onTierChange={setDetailTier}
                  onToggleAutoUpdate={() => setAutoUpdateWifi((v) => !v)}
                  onDownloadRegion={handleDownloadRegion}
                  onDeleteRegion={handleDeleteRegion}
                  onClearAllMaps={handleClearAllMaps}
                  onClose={() => setOfflineSheetOpen(false)}
                />
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Desktop Companion UX Inspector */}
      <DesignInspector
        screen={screen}
        themePref={themePref}
        isDark={isDark}
        showThumbZone={showThumbZone}
        dominantHand={dominantHand}
        shareActive={Boolean(activeShare?.active)}
        trackingActive={Boolean(trackedFriend?.active)}
        isOffline={isOffline}
        downloadedCount={downloadedRegions.length}
        queuedShareCount={queuedShareCount}
        onSelectScreen={handleSwitchScreen}
        onOpenShareSheet={handleOpenShareSheet}
        onOpenOfflineSheet={handleOpenOfflineSheet}
        onToggleOffline={() => setSimulatedOffline((v) => !v)}
        onThemeChange={setThemePref}
        onToggleThumbZone={() => setShowThumbZone((v) => !v)}
        onHandChange={setDominantHand}
      />
    </div>
  );
}
