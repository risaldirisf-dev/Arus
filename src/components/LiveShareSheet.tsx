import {
  Check,
  Copy,
  LocateFixed,
  Navigation2,
  ShieldAlert,
  Square,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { formatKm } from '../data/mapData';
import { MapPoint, ShareDuration, ShareSession, TrackedFriend } from '../types/navigation';
import {
  DEMO_FRIEND_CODE,
  estimateDistanceKm,
  formatDurationLabel,
  formatRemainingTime,
  formatSecondsAgo,
  normalizeShareCode,
} from '../utils/shareCode';

export type ShareSheetTab = 'share' | 'track';

interface LiveShareSheetProps {
  initialTab: ShareSheetTab;
  nowMs: number;
  driverPosition: MapPoint;
  activeShare: ShareSession | null;
  trackedFriend: TrackedFriend | null;
  trackError: string | null;
  isOffline: boolean;
  queuedShareCount: number;
  onCreateShare: (duration: ShareDuration) => void;
  onStopShare: () => void;
  onJoinCode: (code: string) => void;
  onStopTracking: () => void;
  onFocusFriend: () => void;
  onRouteToFriend: () => void;
  onFocusSelf: () => void;
  onClearError: () => void;
  onClose: () => void;
}

const DURATION_OPTIONS: Array<{ id: ShareDuration; label: string }> = [
  { id: '15m', label: '15 mnt' },
  { id: '1h', label: '1 jam' },
  { id: '4h', label: '4 jam' },
  { id: 'manual', label: 'Manual' },
];

export function LiveShareSheet({
  initialTab,
  nowMs,
  driverPosition,
  activeShare,
  trackedFriend,
  trackError,
  isOffline,
  queuedShareCount,
  onCreateShare,
  onStopShare,
  onJoinCode,
  onStopTracking,
  onFocusFriend,
  onRouteToFriend,
  onFocusSelf,
  onClearError,
  onClose,
}: LiveShareSheetProps) {
  const [tab, setTab] = useState<ShareSheetTab>(initialTab);
  const [duration, setDuration] = useState<ShareDuration>('1h');
  const [codeInput, setCodeInput] = useState('');
  const [copied, setCopied] = useState(false);

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = code;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } catch {
        // ignore fallback failure
      }
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleSubmitJoin = () => {
    onJoinCode(codeInput);
  };

  return (
    <div className="absolute inset-0 z-30 flex flex-col justify-end">
      {/* Live map peek area above sheet */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Kembali ke peta"
        className="w-full flex-1 min-h-[120px] bg-[#0F172A]/20 dark:bg-black/45 backdrop-blur-[1px] cursor-pointer flex items-end justify-center pb-2.5"
      >
        <span className="text-[12px] font-medium text-white bg-[#0F172A]/62 px-3 py-1 rounded-full">
          Ketuk peta untuk kembali
        </span>
      </button>

      {/* Thumb-Zone Bottom Sheet */}
      <div className="animate-sheet-up bg-white dark:bg-[#161C24] rounded-t-[28px] shadow-[0_-12px_40px_rgba(15,23,42,0.16)] dark:shadow-[0_-12px_42px_rgba(0,0,0,0.62)] px-5 pt-3 pb-6 flex flex-col gap-4 max-h-[78%] overflow-y-auto arus-scroll">
        <div className="w-11 h-1.5 bg-[#CBD5E1] dark:bg-[#334155] rounded-full mx-auto shrink-0" />

        {/* Sheet Header */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-[22px] font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] leading-tight">
              Kode Lokasi Langsung
            </h2>
            <p className="text-[13px] text-[#526071] dark:text-[#94A3B8] mt-0.5">
              Bagikan atau lacak posisi teman secara aman
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel kode lokasi"
            className="w-11 h-11 rounded-full bg-[#F1F5F9] dark:bg-[#232C38] text-[#334155] dark:text-[#CBD5E1] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 2-Tab Segmented Switch */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-[#F1F4F8] dark:bg-[#1E2631] shrink-0">
          <button
            type="button"
            onClick={() => setTab('share')}
            className={`min-h-[46px] rounded-xl text-[14.5px] font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              tab === 'share'
                ? 'bg-white dark:bg-[#2A3442] text-[#0F172A] dark:text-[#F8FAFC] shadow-sm'
                : 'text-[#526071] dark:text-[#94A3B8]'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Buat Kode</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('track')}
            className={`min-h-[46px] rounded-xl text-[14.5px] font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              tab === 'track'
                ? 'bg-white dark:bg-[#2A3442] text-[#0F172A] dark:text-[#F8FAFC] shadow-sm'
                : 'text-[#526071] dark:text-[#94A3B8]'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Lacak Kode</span>
          </button>
        </div>

        {/* TAB 1: BUAT KODE LOKASI */}
        {tab === 'share' && (
          <>
            {activeShare && activeShare.active ? (
              <div className="flex flex-col gap-3.5">
                {/* Active Share Code Card */}
                <div className={`rounded-2xl p-4 text-center ${isOffline ? 'bg-[#FFF7ED] dark:bg-[#2A2016]' : 'bg-[#ECFDF5] dark:bg-[#122922]'}`}>
                  <div className={`text-[13px] font-semibold ${isOffline ? 'text-[#9A3412] dark:text-[#FDBA74]' : 'text-[#065F46] dark:text-[#6EE7B7]'}`}>
                    {isOffline ? 'Sinyal terputus · Antrean lokal aktif' : 'Lokasi sedang dibagikan'}
                  </div>
                  <div className={`font-display text-[36px] font-bold tracking-[0.1em] tabular-nums leading-tight mt-1.5 select-all ${isOffline ? 'text-[#7C2D12] dark:text-[#FED7AA]' : 'text-[#064E3B] dark:text-[#A7F3D0]'}`}>
                    {activeShare.code}
                  </div>
                  <div className={`text-[13.5px] font-medium tabular-nums mt-1.5 ${isOffline ? 'text-[#9A3412] dark:text-[#FDBA74]' : 'text-[#047857] dark:text-[#6EE7B7]'}`}>
                    {isOffline
                      ? `${queuedShareCount} titik di antrean · kirim otomatis saat online`
                      : formatRemainingTime(activeShare.expiresAt, nowMs)}
                  </div>
                </div>

                {/* Copy & Hint */}
                <button
                  type="button"
                  onClick={() => handleCopy(activeShare.code)}
                  className="w-full h-[56px] rounded-2xl bg-[#EEF4FF] hover:bg-[#E1ECFF] dark:bg-[#1B2B45] dark:hover:bg-[#233759] text-[#165CE5] dark:text-[#60A5FA] font-display text-[18px] font-bold flex items-center justify-center gap-2.5 active:scale-[0.985] transition-all cursor-pointer"
                >
                  {copied ? <Check className="w-5 h-5" strokeWidth={2.6} /> : <Copy className="w-5 h-5" />}
                  <span>{copied ? 'Kode tersalin' : 'Salin Kode'}</span>
                </button>

                <p className="text-[13px] text-[#526071] dark:text-[#94A3B8] text-center leading-relaxed">
                  Berikan kode kepada orang tepercaya. Anda juga bisa membuka tab browser lain dan melacak kode ini secara langsung.
                </p>

                {/* One-tap Stop Sharing / Revoke Access */}
                <button
                  type="button"
                  onClick={onStopShare}
                  className="w-full h-[58px] rounded-2xl bg-[#B91C1C] hover:bg-[#991B1B] dark:bg-[#DC2626] dark:hover:bg-[#B91C1C] text-white font-display text-[19px] font-bold flex items-center justify-center gap-2.5 active:scale-[0.985] transition-all cursor-pointer"
                >
                  <Square className="w-4 h-4" fill="currentColor" />
                  <span>Hentikan Berbagi</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {/* Privacy notice before generating code */}
                <div className="rounded-2xl bg-[#FFF7ED] dark:bg-[#2A2016] px-4 py-3.5 flex items-start gap-3">
                  <ShieldAlert className="w-5 h-5 text-[#C2410C] dark:text-[#FB923C] shrink-0 mt-0.5" />
                  <p className="text-[13.5px] leading-snug text-[#7C2D12] dark:text-[#FED7AA]">
                    Siapa pun yang memegang kode dapat melihat lokasi Anda selama sesi aktif. Anda dapat mencabut akses kapan saja dengan satu ketuk.
                  </p>
                </div>

                {/* Duration selector */}
                <div>
                  <p className="text-[13px] font-semibold text-[#526071] dark:text-[#94A3B8] mb-2">
                    Durasi aktif · {formatDurationLabel(duration)}
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {DURATION_OPTIONS.map((opt) => {
                      const selected = duration === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setDuration(opt.id)}
                          className={`min-h-[50px] rounded-2xl text-[14px] font-semibold transition-all cursor-pointer active:scale-95 ${
                            selected
                              ? 'bg-[#165CE5] text-white dark:bg-[#4D9BFF] dark:text-[#0B1220]'
                              : 'bg-[#F4F6F9] text-[#1E293B] hover:bg-[#E9EDF3] dark:bg-[#1F2732] dark:text-[#E2E8F0]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Primary Create Button */}
                <button
                  type="button"
                  onClick={() => onCreateShare(duration)}
                  className="w-full h-[58px] rounded-2xl bg-[#165CE5] hover:bg-[#124DC2] dark:bg-[#4D9BFF] dark:hover:bg-[#3A8BFF] text-white dark:text-[#0B1220] font-display text-[19px] font-bold flex items-center justify-center gap-2.5 active:scale-[0.985] transition-all cursor-pointer"
                >
                  <Users className="w-5 h-5" strokeWidth={2.4} />
                  <span>Buat Kode Lokasi</span>
                </button>
              </div>
            )}
          </>
        )}

        {/* TAB 2: GABUNG / LACAK DENGAN KODE */}
        {tab === 'track' && (
          <>
            {trackedFriend && trackedFriend.active ? (
              <div className="flex flex-col gap-3.5">
                {/* Active Friend Status Card */}
                <div className="rounded-2xl bg-[#FFF7ED] dark:bg-[#2A1F17] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-12 h-12 rounded-2xl bg-[#EA580C] dark:bg-[#FB923C] text-white dark:text-[#1A120A] font-display text-[20px] font-bold flex items-center justify-center shrink-0">
                        {trackedFriend.label.charAt(0).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <div className="font-display text-[20px] font-bold text-[#0F172A] dark:text-[#F8FAFC] leading-tight truncate">
                          {trackedFriend.label}
                        </div>
                        <div className="text-[13.5px] font-medium text-[#9A3412] dark:text-[#FDBA74] mt-0.5 tabular-nums">
                          {isOffline
                            ? `Menunggu sinyal · Lokasi terakhir ${formatSecondsAgo(trackedFriend.updatedAt, nowMs).replace('Diperbarui ', '')}`
                            : `${trackedFriend.code} · ${formatSecondsAgo(trackedFriend.updatedAt, nowMs)}`}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-baseline gap-2 mt-3 pt-3 border-t border-[#FED7AA]/70 dark:border-[#4B3423]">
                    <span className="font-display text-[22px] font-bold text-[#0F172A] dark:text-[#F8FAFC] tabular-nums">
                      {formatKm(estimateDistanceKm(driverPosition, trackedFriend.position))}
                    </span>
                    <span className="text-[14px] text-[#7C2D12] dark:text-[#FED7AA] truncate">
                      dari Anda · {trackedFriend.roadName}
                    </span>
                  </div>
                </div>

                {/* Focus Friend / Return to Self / Route to Last Known */}
                {isOffline ? (
                  <button
                    type="button"
                    onClick={() => {
                      onRouteToFriend();
                      onClose();
                    }}
                    className="w-full h-[56px] rounded-2xl bg-[#EA580C] hover:bg-[#C2410C] dark:bg-[#FB923C] text-white dark:text-[#1C1209] font-display text-[17.5px] font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer"
                  >
                    <Navigation2 className="w-5 h-5" />
                    <span>Arahkan ke titik terakhir</span>
                  </button>
                ) : null}

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      onFocusFriend();
                      onClose();
                    }}
                    className="h-[54px] rounded-2xl bg-[#FFF7ED] hover:bg-[#FFEDD5] dark:bg-[#332419] text-[#9A3412] dark:text-[#FDBA74] font-display text-[16.5px] font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer"
                  >
                    <Navigation2 className="w-4 h-4" />
                    <span>Pin Teman</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onFocusSelf();
                      onClose();
                    }}
                    className="h-[54px] rounded-2xl bg-[#EEF4FF] hover:bg-[#DFEAFE] dark:bg-[#1B2B45] text-[#165CE5] dark:text-[#60A5FA] font-display text-[16.5px] font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer"
                  >
                    <LocateFixed className="w-4 h-4" />
                    <span>Posisi Saya</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onStopTracking}
                  className="w-full h-[50px] rounded-2xl bg-[#F4F6F9] hover:bg-[#E7ECF3] dark:bg-[#222B37] dark:hover:bg-[#2A3544] text-[#334155] dark:text-[#E2E8F0] text-[15px] font-semibold cursor-pointer"
                >
                  Berhenti Melacak
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3.5">
                <div>
                  <label
                    htmlFor="share-code-input"
                    className="block text-[13px] font-semibold text-[#526071] dark:text-[#94A3B8] mb-2"
                  >
                    Masukkan 6 karakter kode teman
                  </label>
                  <input
                    id="share-code-input"
                    type="text"
                    value={codeInput}
                    onChange={(e) => {
                      onClearError();
                      setCodeInput(normalizeShareCode(e.target.value));
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSubmitJoin();
                    }}
                    placeholder="Contoh: MAP-7K9"
                    autoCapitalize="characters"
                    autoCorrect="off"
                    spellCheck={false}
                    className="w-full h-[62px] px-4 rounded-2xl bg-[#F4F6F9] dark:bg-[#1F2732] ring-1 ring-[#D8E0EA] dark:ring-[#2E3A4A] focus:ring-2 focus:ring-[#165CE5] dark:focus:ring-[#5DA2FF] focus:outline-none text-center font-display text-[26px] font-bold tracking-[0.14em] text-[#0F172A] dark:text-[#F8FAFC] placeholder:tracking-normal placeholder:font-medium placeholder:text-[18px] placeholder:text-[#64748B]"
                  />
                  {trackError && (
                    <p className="text-[13.5px] font-medium text-[#B91C1C] dark:text-[#FCA5A5] mt-2 text-center">
                      {trackError}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleSubmitJoin}
                  className="w-full h-[58px] rounded-2xl bg-[#165CE5] hover:bg-[#124DC2] dark:bg-[#4D9BFF] dark:hover:bg-[#3A8BFF] text-white dark:text-[#0B1220] font-display text-[19px] font-bold flex items-center justify-center gap-2 active:scale-[0.985] transition-all cursor-pointer"
                >
                  <UserCheck className="w-5 h-5" strokeWidth={2.4} />
                  <span>Mulai Lacak</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClearError();
                    setCodeInput(DEMO_FRIEND_CODE);
                    onJoinCode(DEMO_FRIEND_CODE);
                  }}
                  className="w-full min-h-[48px] px-4 rounded-2xl bg-[#FFF7ED] hover:bg-[#FFEDD5] dark:bg-[#2A1F17] dark:hover:bg-[#36271C] text-[#9A3412] dark:text-[#FDBA74] text-[14.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Coba kode simulasi:</span>
                  <span className="font-display font-bold tracking-wider tabular-nums">{DEMO_FRIEND_CODE}</span>
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
