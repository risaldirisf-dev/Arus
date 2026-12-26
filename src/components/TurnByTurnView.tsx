import {
  ArrowUp,
  CornerUpLeft,
  CornerUpRight,
  Flag,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { CATEGORY_META, formatArrivalClock, formatDistance, formatKm } from '../data/mapData';
import { DominantHand, ManeuverType, PlaceItem, PoiCategory, RouteOption, RouteStep } from '../types/navigation';
import { CategoryIcon, getCategoryTintClasses } from './CategoryIcon';

interface TurnByTurnViewProps {
  destination: PlaceItem;
  route: RouteOption;
  progress: number;
  currentStep: RouteStep;
  nextStep: RouteStep | null;
  distanceToTurnMeters: number;
  remainingMinutes: number;
  remainingKm: number;
  speedKmh: number;
  isSimulating: boolean;
  isMuted: boolean;
  dominantHand: DominantHand;
  activeShareCode?: string | null;
  isOffline?: boolean;
  isOffRoute?: boolean;
  onToggleOffRoute?: () => void;
  onToggleSimulate: () => void;
  onRestartSimulation: () => void;
  onToggleMute: () => void;
  onQuickStop: (category: PoiCategory) => void;
  onStopShare?: () => void;
  onEndNavigation: () => void;
}

function ManeuverGlyph({ type, className = 'w-12 h-12' }: { type: ManeuverType; className?: string }) {
  switch (type) {
    case 'right':
    case 'slight-right':
      return <CornerUpRight className={className} strokeWidth={2.8} />;
    case 'left':
    case 'slight-left':
      return <CornerUpLeft className={className} strokeWidth={2.8} />;
    case 'arrive':
      return <Flag className={className} strokeWidth={2.4} />;
    case 'straight':
    default:
      return <ArrowUp className={className} strokeWidth={2.8} />;
  }
}

export function TurnByTurnView({
  destination,
  route,
  progress,
  currentStep,
  nextStep,
  distanceToTurnMeters,
  remainingMinutes,
  remainingKm,
  speedKmh,
  isSimulating,
  isMuted,
  dominantHand,
  activeShareCode,
  isOffline = false,
  isOffRoute = false,
  onToggleOffRoute,
  onToggleSimulate,
  onRestartSimulation,
  onToggleMute,
  onQuickStop,
  onStopShare,
  onEndNavigation,
}: TurnByTurnViewProps) {
  const [showStopPicker, setShowStopPicker] = useState(false);
  const arrived = progress >= 0.985;

  const speedSide = dominantHand === 'right' ? 'left-4' : 'right-4';

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between">
      {/* TOP GLANCE BANNER: Ultra-large typography, high eye-friendly contrast, zero buttons */}
      <div className="px-3.5 pt-3.5 flex flex-col gap-2">
        {isOffline && (
          <div className="self-center px-3 py-1 rounded-full bg-[#3A281A]/90 text-[#FED7AA] text-[12px] font-semibold flex items-center gap-1.5">
            <WifiOff className="w-3.5 h-3.5" />
            <span>Mode Offline · Rute lokal aktif</span>
          </div>
        )}
        <div
          className={`pointer-events-auto rounded-[26px] overflow-hidden shadow-[0_12px_30px_rgba(15,23,42,0.22)] dark:shadow-[0_14px_34px_rgba(0,0,0,0.55)] ${
            arrived
              ? 'bg-[#165CE5] dark:bg-[#1E40AF] text-white'
              : isOffRoute
                ? 'bg-[#B45309] dark:bg-[#92400E] text-white'
                : 'bg-[#0F6A4F] dark:bg-[#125541] text-white'
          }`}
        >
          <div className="px-5 py-4 flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/14 flex items-center justify-center shrink-0">
              <ManeuverGlyph
                type={arrived ? 'arrive' : isOffRoute ? 'right' : currentStep.maneuver}
                className="w-10 h-10 text-white"
              />
            </div>

            <div className="min-w-0 flex-1">
              {arrived ? (
                <>
                  <div className="font-display text-[32px] font-bold tracking-tight leading-none">
                    Tiba di tujuan
                  </div>
                  <p className="text-[16px] text-white/90 font-medium mt-1.5 truncate">
                    {destination.name}
                  </p>
                </>
              ) : isOffRoute ? (
                <>
                  <div className="font-display text-[38px] font-bold tracking-tight leading-none tabular-nums">
                    120 m
                  </div>
                  <p className="text-[18px] font-semibold text-white leading-snug mt-1">
                    Kembali ke garis rute terdekat
                  </p>
                </>
              ) : (
                <>
                  <div className="font-display text-[42px] font-bold tracking-tight leading-none tabular-nums">
                    {formatDistance(distanceToTurnMeters)}
                  </div>
                  <p className="text-[18px] font-semibold text-white leading-snug mt-1">
                    {currentStep.instruction}
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Secondary glance strip: Lane guidance + upcoming maneuver */}
          {!arrived && (currentStep.lanes || nextStep) && (
            <div className="px-5 py-2.5 bg-black/18 flex items-center justify-between gap-3">
              {currentStep.lanes ? (
                <div className="flex items-center gap-2.5" aria-label="Panduan lajur">
                  {currentStep.lanes.map((lane, idx) => (
                    <span
                      key={idx}
                      className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                        lane.active ? 'bg-white/22 text-white' : 'text-white/35'
                      }`}
                    >
                      {lane.direction === 'left' ? (
                        <CornerUpLeft className="w-4 h-4" strokeWidth={2.5} />
                      ) : lane.direction === 'right' ? (
                        <CornerUpRight className="w-4 h-4" strokeWidth={2.5} />
                      ) : (
                        <ArrowUp className="w-4 h-4" strokeWidth={2.5} />
                      )}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-[13px] text-white/80">Lajur bebas</span>
              )}

              {nextStep && nextStep.maneuver !== 'arrive' ? (
                <div className="flex items-center gap-1.5 text-[13.5px] font-medium text-white/90 truncate">
                  <span className="opacity-75">Lalu</span>
                  <ManeuverGlyph type={nextStep.maneuver} className="w-4 h-4 shrink-0" />
                  <span className="truncate">{nextStep.nextRoad}</span>
                </div>
              ) : (
                <div className="text-[13px] font-medium text-white/90 truncate">
                  {currentStep.nextRoad}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* BOTTOM DRIVING AREA: Speed badge + Quick Stop Drawer + Thumb Action Bar */}
      <div className="flex flex-col">
        {/* Live Speed Readout + compact offline off-route test trigger */}
        {!arrived && !showStopPicker && (
          <div className={`relative px-4 pb-3 flex items-end justify-between gap-3 ${speedSide === 'left-4' ? 'flex-row' : 'flex-row-reverse'}`}>
            <div className="pointer-events-auto w-[72px] h-[72px] rounded-2xl bg-white/94 dark:bg-[#171D25]/94 backdrop-blur-md shadow-[0_6px_18px_rgba(15,23,42,0.14)] dark:shadow-[0_6px_20px_rgba(0,0,0,0.5)] flex flex-col items-center justify-center">
              <span className="font-display text-[28px] font-bold text-[#0F172A] dark:text-[#F8FAFC] leading-none tabular-nums">
                {speedKmh}
              </span>
              <span className="text-[11px] font-semibold text-[#526071] dark:text-[#94A3B8] mt-1">
                km/j
              </span>
            </div>
            {onToggleOffRoute && (isOffline || isOffRoute) && (
              <button
                type="button"
                onClick={onToggleOffRoute}
                className={`pointer-events-auto min-h-[42px] px-3.5 rounded-2xl text-[12.5px] font-semibold shadow-sm cursor-pointer transition-colors ${
                  isOffRoute
                    ? 'bg-[#0F6A4F] text-white'
                    : 'bg-white/92 dark:bg-[#171D25]/92 text-[#B45309] dark:text-[#FBBF24]'
                }`}
              >
                {isOffRoute ? 'Kembali ke rute' : 'Uji keluar jalur'}
              </button>
            )}
          </div>
        )}

        {/* Quick Stop 4-Category Drawer while driving (zero typing required) */}
        {showStopPicker && !arrived && (
          <div className="pointer-events-auto animate-sheet-up mx-3.5 mb-2.5 p-4 rounded-[24px] bg-white dark:bg-[#161C24] shadow-[0_8px_28px_rgba(15,23,42,0.18)] dark:shadow-[0_10px_32px_rgba(0,0,0,0.55)]">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[15px] font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                Cari tempat singgah di rute
              </p>
              <button
                type="button"
                onClick={() => setShowStopPicker(false)}
                aria-label="Tutup pilihan singgah"
                className="w-9 h-9 rounded-full bg-[#F1F5F9] dark:bg-[#232C38] flex items-center justify-center text-[#475569] dark:text-[#CBD5E1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {CATEGORY_META.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setShowStopPicker(false);
                    onQuickStop(cat.id);
                  }}
                  className={`min-h-[68px] py-2 px-1 rounded-2xl flex flex-col items-center justify-center gap-1.5 active:scale-95 transition-transform cursor-pointer ${getCategoryTintClasses(
                    cat.id
                  )}`}
                >
                  <CategoryIcon category={cat.id} className="w-[22px] h-[22px]" />
                  <span className="text-[12px] font-semibold whitespace-nowrap">{cat.shortLabel}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Primary Bottom Thumb-Zone Navigation Dock */}
        <div className="pointer-events-auto bg-white dark:bg-[#161C24] rounded-t-[28px] px-5 pt-4 pb-6 shadow-[0_-10px_32px_rgba(15,23,42,0.14)] dark:shadow-[0_-12px_36px_rgba(0,0,0,0.58)]">
          {arrived ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-display text-[22px] font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    Perjalanan selesai
                  </p>
                  <p className="text-[14px] text-[#526071] dark:text-[#94A3B8] tabular-nums mt-0.5">
                    {formatKm(route.distanceKm)} ditempuh · {destination.district}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onRestartSimulation}
                  className="min-h-[46px] px-4 rounded-2xl bg-[#F1F5F9] hover:bg-[#E2E8F0] dark:bg-[#232C38] dark:hover:bg-[#2C3746] text-[#1E293B] dark:text-[#E2E8F0] text-[14px] font-semibold flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Ulangi</span>
                </button>
              </div>
              <button
                type="button"
                onClick={onEndNavigation}
                className="w-full h-[58px] rounded-2xl bg-[#165CE5] hover:bg-[#124DC2] dark:bg-[#4D9BFF] text-white dark:text-[#0B1220] font-display text-[19px] font-bold active:scale-[0.985] transition-transform cursor-pointer"
              >
                Selesai
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3.5">
              {/* Dominant ETA readout row (>=20px–40px for glance legibility) */}
              <div className="flex items-end justify-between gap-3">
                <div>
                  <div className="font-display text-[40px] font-bold tracking-tight text-[#0F6A4F] dark:text-[#4ADE80] leading-none tabular-nums">
                    {Math.max(1, remainingMinutes)} mnt
                  </div>
                  <p className="font-display text-[18px] font-semibold text-[#334155] dark:text-[#CBD5E1] tabular-nums mt-1">
                    {formatKm(remainingKm)} · Tiba {formatArrivalClock(remainingMinutes)}
                  </p>
                </div>

                {/* Progress bar + active share privacy indicator */}
                <div className="flex flex-col items-end gap-1.5 min-w-[84px]">
                  {activeShareCode && (
                    <button
                      type="button"
                      onClick={onStopShare}
                      aria-label="Hentikan berbagi lokasi"
                      className="text-[11.5px] font-semibold text-[#0F6A4F] dark:text-[#4ADE80] underline underline-offset-2 cursor-pointer whitespace-nowrap"
                    >
                      Berbagi · {activeShareCode}
                    </button>
                  )}
                  <span className="text-[12.5px] font-medium text-[#64748B] dark:text-[#94A3B8] truncate max-w-[120px]">
                    {route.trafficStatus}
                  </span>
                  <div className="w-20 h-1.5 rounded-full bg-[#E6EBF1] dark:bg-[#25303E] overflow-hidden">
                    <div
                      className="h-full bg-[#0F6A4F] dark:bg-[#4ADE80] transition-all duration-300"
                      style={{ width: `${Math.max(6, Math.round(progress * 100))}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Oversized Thumb Controls with prominent 'Akhiri' button */}
              <div className="grid grid-cols-[1fr_1fr_1fr_1.65fr] gap-2">
                <button
                  type="button"
                  onClick={onToggleMute}
                  aria-label={isMuted ? 'Aktifkan suara panduan' : 'Bisukan suara panduan'}
                  className={`h-[58px] rounded-2xl flex flex-col items-center justify-center gap-0.5 transition-colors active:scale-95 cursor-pointer ${
                    isMuted
                      ? 'bg-[#FEF2F2] text-[#B91C1C] dark:bg-[#311A1D] dark:text-[#FCA5A5]'
                      : 'bg-[#F4F6F9] text-[#1E293B] dark:bg-[#212A36] dark:text-[#E2E8F0]'
                  }`}
                >
                  {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                  <span className="text-[11px] font-semibold">{isMuted ? 'Bisu' : 'Suara'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowStopPicker((prev) => !prev)}
                  aria-label="Tambah pemberhentian"
                  className={`h-[58px] rounded-2xl flex flex-col items-center justify-center gap-0.5 transition-colors active:scale-95 cursor-pointer ${
                    showStopPicker
                      ? 'bg-[#165CE5] text-white dark:bg-[#4D9BFF] dark:text-[#0B1220]'
                      : 'bg-[#F4F6F9] text-[#1E293B] dark:bg-[#212A36] dark:text-[#E2E8F0]'
                  }`}
                >
                  <Plus className="w-5 h-5" strokeWidth={2.4} />
                  <span className="text-[11px] font-semibold">Singgah</span>
                </button>

                <button
                  type="button"
                  onClick={onToggleSimulate}
                  aria-label={isSimulating ? 'Jeda simulasi' : 'Lanjutkan simulasi'}
                  className="h-[58px] rounded-2xl bg-[#F4F6F9] hover:bg-[#E8EDF3] text-[#1E293B] dark:bg-[#212A36] dark:hover:bg-[#2A3544] dark:text-[#E2E8F0] flex flex-col items-center justify-center gap-0.5 transition-colors active:scale-95 cursor-pointer"
                >
                  {isSimulating ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                  <span className="text-[11px] font-semibold">{isSimulating ? 'Jeda' : 'Jalan'}</span>
                </button>

                <button
                  type="button"
                  onClick={onEndNavigation}
                  aria-label="Akhiri navigasi"
                  className="h-[58px] rounded-2xl bg-[#B91C1C] hover:bg-[#991B1B] dark:bg-[#DC2626] dark:hover:bg-[#B91C1C] text-white font-display text-[19px] font-bold flex items-center justify-center gap-1.5 transition-colors active:scale-95 cursor-pointer whitespace-nowrap"
                >
                  <X className="w-5 h-5 shrink-0" strokeWidth={2.8} />
                  <span>Akhiri</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
