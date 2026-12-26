import {
  Bookmark,
  Briefcase,
  Download,
  Home,
  Layers,
  LocateFixed,
  Mic,
  Minus,
  Moon,
  Navigation,
  Navigation2,
  Plus,
  Search,
  Square,
  Sun,
  SunMoon,
  Users,
  WifiOff,
  X,
} from 'lucide-react';
import React, { useRef, useState } from 'react';
import { CATEGORY_META, SAVED_SHORTCUTS, formatArrivalClock, formatKm } from '../data/mapData';
import {
  DominantHand,
  PlaceItem,
  PoiCategory,
  RouteOption,
  ShareSession,
  ThemePreference,
  TrackedFriend,
} from '../types/navigation';
import { formatSecondsAgo } from '../utils/shareCode';
import { CategoryIcon, getCategoryTintClasses } from './CategoryIcon';
import { MapLayerMode } from './InteractiveMap';

interface MainMapOverlayProps {
  isDark: boolean;
  themePref: ThemePreference;
  mapLayer: MapLayerMode;
  dominantHand: DominantHand;
  selectedPlace: PlaceItem | null;
  routes: RouteOption[];
  activeRouteId: string | null;
  activeCategory: PoiCategory | null;
  savedIds: string[];
  activeShare: ShareSession | null;
  trackedFriend: TrackedFriend | null;
  nowMs: number;
  isOffline: boolean;
  queuedShareCount: number;
  downloadedCount: number;
  syncNotice: string | null;
  onOpenSearch: (category?: PoiCategory | null, startVoice?: boolean) => void;
  onClearCategory: () => void;
  onSelectShortcut: (placeId: string) => void;
  onClearDestination: () => void;
  onSelectRoute: (routeId: string) => void;
  onStartNavigation: () => void;
  onToggleSave: (placeId: string) => void;
  onRecenter: () => void;
  onFocusFriend: () => void;
  onRouteToFriend: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onCycleTheme: () => void;
  onLayerChange: (layer: MapLayerMode) => void;
  onOpenShareSheet: (tab: 'share' | 'track') => void;
  onOpenOfflineSheet: () => void;
  onStopShare: () => void;
}

const LAYER_OPTIONS: Array<{ id: MapLayerMode; label: string }> = [
  { id: 'standar', label: 'Standar' },
  { id: 'lalu_lintas', label: 'Lalu Lintas' },
  { id: 'minimal', label: 'Minimal' },
];

export function MainMapOverlay({
  isDark,
  themePref,
  mapLayer,
  dominantHand,
  selectedPlace,
  routes,
  activeRouteId,
  activeCategory,
  savedIds,
  activeShare,
  trackedFriend,
  nowMs,
  isOffline,
  queuedShareCount,
  downloadedCount,
  syncNotice,
  onOpenSearch,
  onClearCategory,
  onSelectShortcut,
  onClearDestination,
  onSelectRoute,
  onStartNavigation,
  onToggleSave,
  onRecenter,
  onFocusFriend,
  onRouteToFriend,
  onZoomIn,
  onZoomOut,
  onCycleTheme,
  onLayerChange,
  onOpenShareSheet,
  onOpenOfflineSheet,
  onStopShare,
}: MainMapOverlayProps) {
  const [sheetState, setSheetState] = useState<'compact' | 'default' | 'expanded'>('default');
  const [showLayerMenu, setShowLayerMenu] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const dragStartY = useRef<number | null>(null);
  const didDragRef = useRef(false);

  const activeRoute = routes.find((r) => r.id === activeRouteId) ?? routes[0] ?? null;
  const isSaved = selectedPlace ? savedIds.includes(selectedPlace.id) : false;

  const isRight = dominantHand === 'right';
  const sideAlign = isRight ? 'right-4 items-end' : 'left-4 items-start';

  const ThemeIcon = themePref === 'auto' ? SunMoon : isDark ? Moon : Sun;
  const themeLabel = themePref === 'auto' ? 'Auto' : isDark ? 'Gelap' : 'Terang';

  const handleSheetPointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartY.current = e.clientY;
    didDragRef.current = false;
  };

  const handleSheetPointerMove = (e: React.PointerEvent) => {
    if (dragStartY.current === null) return;
    const dy = e.clientY - dragStartY.current;
    if (Math.abs(dy) > 8) {
      didDragRef.current = true;
    }
    setDragOffset(Math.max(-90, Math.min(120, dy)));
  };

  const handleSheetPointerUp = () => {
    if (dragStartY.current === null) return;
    if (dragOffset < -45) {
      if (sheetState === 'compact') {
        setSheetState('default');
      } else {
        onOpenSearch(activeCategory, false);
      }
    } else if (dragOffset > 45) {
      setSheetState(sheetState === 'expanded' ? 'default' : 'compact');
    }
    dragStartY.current = null;
    setDragOffset(0);
  };

  const toggleSheetTap = () => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    setSheetState((prev) => (prev === 'compact' ? 'default' : 'compact'));
  };

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between">
      {/* TOP HARD-REACH ZONE: Read-only glance context + calm Offline strip */}
      <div className="px-4 pt-4 flex flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <div className="pointer-events-auto bg-white/90 dark:bg-[#171D25]/90 backdrop-blur-md px-3.5 py-2 rounded-2xl shadow-[0_2px_12px_rgba(15,23,42,0.08)] dark:shadow-[0_2px_14px_rgba(0,0,0,0.42)]">
            <p className="text-[15px] font-semibold tracking-tight text-[#111827] dark:text-[#F1F5F9] leading-tight">
              Senopati
            </p>
            <p className="text-[12.5px] text-[#526071] dark:text-[#94A3B8] tabular-nums mt-0.5">
              27°C · {mapLayer === 'lalu_lintas' ? 'Mode lalu lintas' : mapLayer === 'minimal' ? 'Tampilan tenang' : 'Arus lancar'}
            </p>
          </div>

          <div className="flex flex-col items-end gap-2">
            {isOffline && (
              <button
                type="button"
                onClick={onOpenOfflineSheet}
                className="pointer-events-auto min-h-[38px] px-3 rounded-2xl bg-[#7C2D12]/92 dark:bg-[#3A281A]/95 text-[#FFF7ED] text-[12px] font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap"
              >
                <WifiOff className="w-3.5 h-3.5" />
                <span>Mode Offline</span>
              </button>
            )}
            {!isOffline && syncNotice && (
              <div className="pointer-events-auto px-3 py-1.5 rounded-2xl bg-[#0F6A4F] text-white text-[12px] font-semibold shadow-sm whitespace-nowrap">
                {syncNotice}
              </div>
            )}
            {activeShare && activeShare.active && (
              <button
                type="button"
                onClick={() => onOpenShareSheet('share')}
                className="pointer-events-auto min-h-[40px] px-3 rounded-2xl bg-[#0F6A4F] dark:bg-[#145A45] text-white text-[12.5px] font-semibold flex items-center gap-1.5 shadow-md active:scale-[0.97] transition-transform cursor-pointer whitespace-nowrap"
              >
                <Users className="w-3.5 h-3.5" />
                <span className="tabular-nums">{activeShare.code}</span>
              </button>
            )}
            {activeCategory && !selectedPlace && (
              <button
                type="button"
                onClick={onClearCategory}
                className="pointer-events-auto min-h-[44px] px-3.5 rounded-2xl bg-[#111827] dark:bg-[#EDF2F7] text-white dark:text-[#0F172A] text-[13px] font-semibold flex items-center gap-2 shadow-md active:scale-[0.97] transition-transform cursor-pointer whitespace-nowrap"
              >
                <CategoryIcon category={activeCategory} className="w-4 h-4" />
                <span>{CATEGORY_META.find((c) => c.id === activeCategory)?.label}</span>
                <X className="w-4 h-4 opacity-80" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* BOTTOM 40% NATURAL THUMB ZONE: Floating map controls + Draggable bottom sheet */}
      <div className="flex flex-col">
        {/* Hand-adaptive floating controls right above the bottom sheet */}
        <div className={`px-4 pb-3 flex flex-col gap-2 ${sideAlign}`}>
          <div className={`flex items-end gap-2 ${isRight ? 'flex-row' : 'flex-row-reverse'}`}>
            {/* Inline Layer Picker anchored beside Layer button */}
            {showLayerMenu && (
              <div className="pointer-events-auto animate-sheet-up bg-white/96 dark:bg-[#171D25]/96 backdrop-blur-md rounded-2xl p-1.5 shadow-[0_6px_24px_rgba(15,23,42,0.16)] dark:shadow-[0_6px_26px_rgba(0,0,0,0.55)] flex flex-col gap-1 min-w-[132px]">
                {LAYER_OPTIONS.map((opt) => {
                  const isCurrent = mapLayer === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        onLayerChange(opt.id);
                        setShowLayerMenu(false);
                      }}
                      className={`min-h-[42px] px-3 rounded-xl text-left text-[13.5px] font-semibold transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-[#EEF4FF] text-[#165CE5] dark:bg-[#1C2E4A] dark:text-[#60A5FA]'
                          : 'text-[#1E293B] dark:text-[#E2E8F0] hover:bg-black/5 dark:hover:bg-white/10'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
                <div className="h-px mx-2 my-0.5 bg-[#E5E9F0] dark:bg-[#2A3544]" />
                <button
                  type="button"
                  onClick={() => {
                    setShowLayerMenu(false);
                    onOpenOfflineSheet();
                  }}
                  className="min-h-[42px] px-3 rounded-xl text-left text-[13.5px] font-semibold text-[#165CE5] dark:text-[#60A5FA] hover:bg-black/5 dark:hover:bg-white/10 flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>Peta Offline{downloadedCount > 0 ? ` (${downloadedCount})` : ''}</span>
                </button>
              </div>
            )}

            <div className="pointer-events-auto flex flex-col bg-white/94 dark:bg-[#171D25]/94 backdrop-blur-md rounded-2xl shadow-[0_4px_18px_rgba(15,23,42,0.12)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.5)] overflow-hidden">
              <button
                type="button"
                onClick={() => setShowLayerMenu((v) => !v)}
                aria-label="Pilih lapisan peta"
                title="Lapisan peta"
                className={`w-12 h-12 flex items-center justify-center transition-all cursor-pointer ${
                  showLayerMenu || mapLayer === 'lalu_lintas'
                    ? 'text-[#165CE5] dark:text-[#60A5FA] bg-[#EEF4FF]/80 dark:bg-[#1B2B45]'
                    : 'text-[#1E293B] dark:text-[#E2E8F0] hover:bg-black/5 dark:hover:bg-white/10'
                }`}
              >
                <Layers className="w-5 h-5" strokeWidth={2.1} />
              </button>
              <div className="h-px mx-2 bg-[#E5E9F0] dark:bg-[#26303D]" />
              <button
                type="button"
                onClick={onCycleTheme}
                title={`Mode tampilan: ${themeLabel}`}
                aria-label={`Ganti mode tampilan, saat ini ${themeLabel}`}
                className="w-12 h-12 flex items-center justify-center text-[#1E293B] dark:text-[#E2E8F0] hover:bg-black/5 dark:hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
              >
                <ThemeIcon className="w-5 h-5" strokeWidth={2} />
              </button>
              <div className="h-px mx-2 bg-[#E5E9F0] dark:bg-[#26303D]" />
              <button
                type="button"
                onClick={onZoomIn}
                aria-label="Perbesar peta"
                className="w-12 h-11 flex items-center justify-center text-[#1E293B] dark:text-[#E2E8F0] hover:bg-black/5 dark:hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
              >
                <Plus className="w-5 h-5" strokeWidth={2.2} />
              </button>
              <div className="h-px mx-2 bg-[#E5E9F0] dark:bg-[#26303D]" />
              <button
                type="button"
                onClick={onZoomOut}
                aria-label="Perkecil peta"
                className="w-12 h-11 flex items-center justify-center text-[#1E293B] dark:text-[#E2E8F0] hover:bg-black/5 dark:hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
              >
                <Minus className="w-5 h-5" strokeWidth={2.2} />
              </button>
            </div>
          </div>

          <div className={`flex items-center gap-2 ${isRight ? 'flex-row' : 'flex-row-reverse'}`}>
            {trackedFriend && trackedFriend.active && (
              <button
                type="button"
                onClick={onFocusFriend}
                aria-label="Fokus ke lokasi teman"
                title="Fokus ke teman"
                className="pointer-events-auto w-12 h-12 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] dark:bg-[#FB923C] text-white dark:text-[#1C1209] shadow-[0_4px_18px_rgba(234,88,12,0.28)] flex items-center justify-center active:scale-95 transition-all cursor-pointer"
              >
                <Navigation2 className="w-5 h-5" strokeWidth={2.3} />
              </button>
            )}
            <button
              type="button"
              onClick={onRecenter}
              aria-label="Pusatkan ke lokasi saya"
              title="Recenter"
              className="pointer-events-auto w-12 h-12 rounded-2xl bg-white/95 dark:bg-[#171D25]/95 backdrop-blur-md text-[#165CE5] dark:text-[#60A5FA] shadow-[0_4px_18px_rgba(15,23,42,0.14)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.5)] flex items-center justify-center hover:bg-white dark:hover:bg-[#1F2732] active:scale-95 transition-all cursor-pointer"
            >
              <LocateFixed className="w-[22px] h-[22px]" strokeWidth={2.2} />
            </button>
          </div>
        </div>

        {/* Route Preview Bottom Sheet OR Draggable Home Thumb Dock */}
        {selectedPlace && activeRoute ? (
          <div className="pointer-events-auto animate-sheet-up bg-white dark:bg-[#161C24] rounded-t-[28px] px-5 pt-3 pb-6 shadow-[0_-10px_32px_rgba(15,23,42,0.12)] dark:shadow-[0_-12px_36px_rgba(0,0,0,0.55)]">
            <div className="w-11 h-1.5 bg-[#CBD5E1] dark:bg-[#334155] rounded-full mx-auto mb-3.5" />

            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-display text-[24px] font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] leading-tight truncate">
                  {selectedPlace.name}
                </h2>
                <p className="text-[14.5px] text-[#526071] dark:text-[#94A3B8] mt-1 truncate">
                  {selectedPlace.address}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleSave(selectedPlace.id)}
                  aria-label={isSaved ? 'Hapus dari tersimpan' : 'Simpan lokasi'}
                  className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                    isSaved
                      ? 'bg-[#EEF4FF] text-[#165CE5] dark:bg-[#1E2E4A] dark:text-[#60A5FA]'
                      : 'text-[#526071] dark:text-[#94A3B8] hover:bg-[#F1F5F9] dark:hover:bg-[#232C38]'
                  }`}
                >
                  <Bookmark className="w-5 h-5" fill={isSaved ? 'currentColor' : 'none'} />
                </button>
                <button
                  type="button"
                  onClick={onClearDestination}
                  aria-label="Tutup pratinjau rute"
                  className="w-11 h-11 rounded-full flex items-center justify-center text-[#526071] dark:text-[#94A3B8] hover:bg-[#F1F5F9] dark:hover:bg-[#232C38] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Dominant ETA & Distance readout (>=20px–38px for glance legibility) */}
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mt-4 pb-4 border-b border-[#E8ECF2] dark:border-[#242E3B]">
              <span className="font-display text-[38px] font-bold tracking-tight text-[#0F6A4F] dark:text-[#4ADE80] tabular-nums leading-none">
                {activeRoute.durationMinutes} mnt
              </span>
              <span className="font-display text-[20px] font-semibold text-[#334155] dark:text-[#CBD5E1] tabular-nums">
                {formatKm(activeRoute.distanceKm)}
              </span>
              <span className="text-[15px] font-medium text-[#526071] dark:text-[#94A3B8] tabular-nums">
                · Tiba {formatArrivalClock(activeRoute.durationMinutes)}
              </span>
            </div>

            <p className="text-[14px] text-[#526071] dark:text-[#94A3B8] mt-3">
              {activeRoute.trafficStatus} · {activeRoute.trafficSummary} · {selectedPlace.openStatus}
            </p>

            {routes.length > 1 && (
              <div className="grid grid-cols-2 gap-2 mt-4">
                {routes.map((route) => {
                  const isActive = route.id === activeRoute.id;
                  return (
                    <button
                      key={route.id}
                      type="button"
                      onClick={() => onSelectRoute(route.id)}
                      className={`min-h-[56px] px-3.5 py-2.5 rounded-2xl text-left transition-all cursor-pointer border ${
                        isActive
                          ? 'bg-[#EEF4FF] border-[#165CE5] text-[#0F172A] dark:bg-[#192842] dark:border-[#5DA2FF] dark:text-[#F8FAFC]'
                          : 'bg-[#F8FAFC] border-transparent text-[#526071] dark:bg-[#1F2732] dark:text-[#94A3B8]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13.5px] font-semibold">{route.label}</span>
                        <span className="font-display text-[18px] font-bold tabular-nums">{route.durationMinutes} mnt</span>
                      </div>
                      <span className="text-[12.5px] opacity-80 block mt-0.5 truncate">
                        {route.trafficStatus} · {formatKm(route.distanceKm)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={onStartNavigation}
              className="w-full h-[60px] mt-5 rounded-2xl bg-[#165CE5] hover:bg-[#124DC2] dark:bg-[#4D9BFF] dark:hover:bg-[#3A8BFF] text-white dark:text-[#0B1220] font-display text-[20px] font-bold tracking-tight flex items-center justify-center gap-2.5 shadow-[0_8px_22px_rgba(22,92,229,0.28)] dark:shadow-[0_8px_24px_rgba(77,155,255,0.22)] active:scale-[0.985] transition-all cursor-pointer"
            >
              <Navigation className="w-5 h-5" strokeWidth={2.6} />
              <span>Mulai Navigasi</span>
            </button>
          </div>
        ) : (
          <div
            style={{
              transform: `translateY(${Math.max(0, dragOffset)}px)`,
              transition: dragStartY.current !== null ? 'none' : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            className="pointer-events-auto bg-white dark:bg-[#161C24] rounded-t-[28px] px-4 pt-1 pb-5 shadow-[0_-10px_32px_rgba(15,23,42,0.1)] dark:shadow-[0_-12px_36px_rgba(0,0,0,0.5)]"
          >
            {/* Interactive Draggable / Tappable Handle */}
            <div
              role="button"
              tabIndex={0}
              aria-label={sheetState === 'compact' ? 'Tarik naik panel bawah' : 'Tarik turun panel bawah'}
              onPointerDown={handleSheetPointerDown}
              onPointerMove={handleSheetPointerMove}
              onPointerUp={handleSheetPointerUp}
              onPointerCancel={handleSheetPointerUp}
              onClick={toggleSheetTap}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') toggleSheetTap();
              }}
              className="py-3 -mx-4 px-4 flex flex-col items-center cursor-ns-resize touch-none select-none"
            >
              <div className="w-11 h-1.5 bg-[#CBD5E1] dark:bg-[#3A4656] rounded-full" />
            </div>

            {/* Active Sharing / Tracking inside Thumb Zone */}
            {activeShare && activeShare.active ? (
              <div className="flex items-center gap-2 mb-3">
                <button
                  type="button"
                  onClick={() => onOpenShareSheet('share')}
                  className={`flex-1 min-h-[48px] px-3.5 rounded-2xl flex items-center justify-between gap-2 text-left cursor-pointer ${
                    isOffline
                      ? 'bg-[#FFF7ED] dark:bg-[#2A2016] text-[#9A3412] dark:text-[#FDBA74]'
                      : 'bg-[#ECFDF5] dark:bg-[#122922] text-[#065F46] dark:text-[#6EE7B7]'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Users className="w-4 h-4 shrink-0" />
                    <span className="text-[13px] font-semibold truncate tabular-nums">
                      {isOffline
                        ? `${activeShare.code} · ${queuedShareCount} antrean`
                        : `Berbagi aktif · ${activeShare.code}`}
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onStopShare}
                  className="min-h-[48px] px-3.5 rounded-2xl bg-[#B91C1C] hover:bg-[#991B1B] dark:bg-[#DC2626] text-white text-[13.5px] font-bold flex items-center gap-1.5 shrink-0 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                >
                  <Square className="w-3.5 h-3.5" fill="currentColor" />
                  <span>Hentikan</span>
                </button>
              </div>
            ) : trackedFriend && trackedFriend.active ? (
              <div className="flex items-center gap-2 mb-3">
                <button
                  type="button"
                  onClick={() => onOpenShareSheet('track')}
                  className="flex-1 min-h-[48px] px-3.5 rounded-2xl bg-[#FFF7ED] dark:bg-[#2A1F17] text-[#9A3412] dark:text-[#FDBA74] flex items-center gap-2.5 text-left min-w-0 cursor-pointer"
                >
                  <span className="w-6 h-6 rounded-full bg-[#EA580C] dark:bg-[#FB923C] text-white dark:text-[#1C1209] text-[12px] font-bold flex items-center justify-center shrink-0">
                    {trackedFriend.label.charAt(0).toUpperCase()}
                  </span>
                  <span className="text-[12.5px] font-semibold truncate tabular-nums">
                    {isOffline
                      ? `Menunggu sinyal · ${formatSecondsAgo(trackedFriend.updatedAt, nowMs).replace('Diperbarui ', '')}`
                      : `${trackedFriend.label} · ${formatSecondsAgo(trackedFriend.updatedAt, nowMs)}`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={isOffline ? onRouteToFriend : onFocusFriend}
                  className="min-h-[48px] px-3.5 rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] dark:bg-[#FB923C] text-white dark:text-[#1C1209] text-[13px] font-bold shrink-0 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                >
                  {isOffline ? 'Arahkan' : 'Fokus'}
                </button>
              </div>
            ) : null}

            {/* Saved Home & Work quick taps + Kode Lokasi + Peta Offline */}
            {sheetState !== 'compact' && (
              <div className="grid grid-cols-[1fr_1fr_auto_auto] gap-2 mb-3">
                {SAVED_SHORTCUTS.map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => onSelectShortcut(sc.placeId)}
                    className="min-h-[58px] px-2.5 py-2 rounded-2xl bg-[#F4F6F9] hover:bg-[#E9EDF3] dark:bg-[#1F2732] dark:hover:bg-[#27313F] flex items-center gap-2 text-left transition-colors active:scale-[0.98] cursor-pointer min-w-0"
                  >
                    <span className="w-8 h-8 rounded-xl bg-white dark:bg-[#2B3544] text-[#165CE5] dark:text-[#60A5FA] flex items-center justify-center shrink-0">
                      {sc.type === 'home' ? (
                        <Home className="w-4 h-4" strokeWidth={2.2} />
                      ) : (
                        <Briefcase className="w-4 h-4" strokeWidth={2.2} />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold text-[#111827] dark:text-[#F1F5F9] leading-tight truncate">
                        {sc.label}
                      </div>
                      <div className="text-[11.5px] font-medium text-[#526071] dark:text-[#94A3B8] tabular-nums leading-tight mt-0.5 truncate">
                        {sc.subtitle.split(' · ')[0]}
                      </div>
                    </div>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => onOpenShareSheet('share')}
                  aria-label="Berbagi atau lacak lokasi dengan kode"
                  className="min-h-[58px] px-2.5 rounded-2xl bg-[#EEF4FF] hover:bg-[#E0EBFF] dark:bg-[#1A2942] dark:hover:bg-[#233554] text-[#165CE5] dark:text-[#60A5FA] flex flex-col items-center justify-center gap-1 transition-colors active:scale-[0.97] cursor-pointer shrink-0"
                >
                  <Users className="w-[18px] h-[18px]" strokeWidth={2.2} />
                  <span className="text-[11px] font-semibold leading-none whitespace-nowrap">Kode</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenOfflineSheet}
                  aria-label="Kelola Peta Offline"
                  className={`min-h-[58px] px-2.5 rounded-2xl flex flex-col items-center justify-center gap-1 transition-colors active:scale-[0.97] cursor-pointer shrink-0 ${
                    isOffline
                      ? 'bg-[#FFF7ED] dark:bg-[#2A2016] text-[#9A3412] dark:text-[#FDBA74]'
                      : 'bg-[#F4F6F9] hover:bg-[#E9EDF3] dark:bg-[#1F2732] dark:hover:bg-[#27313F] text-[#334155] dark:text-[#CBD5E1]'
                  }`}
                >
                  {isOffline ? (
                    <WifiOff className="w-[18px] h-[18px]" strokeWidth={2.2} />
                  ) : (
                    <Download className="w-[18px] h-[18px]" strokeWidth={2.2} />
                  )}
                  <span className="text-[11px] font-semibold leading-none whitespace-nowrap">Offline</span>
                </button>
              </div>
            )}

            {/* 4 Quick Category Icon Buttons */}
            <div className="grid grid-cols-4 gap-2 mb-3">
              {CATEGORY_META.map((cat) => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onOpenSearch(cat.id, false)}
                    className={`min-h-[68px] py-2 px-1 rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-all active:scale-[0.96] cursor-pointer ${
                      isActive
                        ? getCategoryTintClasses(cat.id, true)
                        : 'bg-[#F4F6F9] hover:bg-[#E9EDF3] text-[#1E293B] dark:bg-[#1F2732] dark:hover:bg-[#27313F] dark:text-[#E2E8F0]'
                    }`}
                  >
                    <CategoryIcon category={cat.id} className="w-[22px] h-[22px]" />
                    <span className="text-[12.5px] font-semibold leading-none whitespace-nowrap">
                      {cat.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Bottom Search Trigger Bar — right at thumb edge */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenSearch(activeCategory, false)}
                className="flex-1 h-[58px] px-4 rounded-2xl bg-[#EEF2F7] hover:bg-[#E3E9F2] dark:bg-[#232C38] dark:hover:bg-[#2B3645] flex items-center gap-3 text-left transition-colors active:scale-[0.99] cursor-pointer"
              >
                <Search className="w-5 h-5 text-[#165CE5] dark:text-[#60A5FA] shrink-0" strokeWidth={2.5} />
                <span className="text-[18px] font-medium text-[#334155] dark:text-[#E2E8F0] truncate">
                  Mau ke mana hari ini?
                </span>
              </button>
              <button
                type="button"
                onClick={() => onOpenSearch(null, true)}
                aria-label="Cari dengan suara"
                className="w-[58px] h-[58px] rounded-2xl bg-[#165CE5] hover:bg-[#124DC2] dark:bg-[#4D9BFF] dark:hover:bg-[#3A8BFF] text-white dark:text-[#0B1220] flex items-center justify-center shrink-0 active:scale-95 transition-all cursor-pointer"
              >
                <Mic className="w-[23px] h-[23px]" strokeWidth={2.3} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
