import {
  CheckCircle2,
  Download,
  HardDrive,
  RefreshCw,
  Trash2,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import {
  DownloadedOfflineRegion,
  OFFLINE_REGION_CATALOG,
  OfflineDetailTier,
  OfflineRegionCatalogItem,
} from '../utils/offlineDb';

interface OfflineMapsSheetProps {
  isOffline: boolean;
  simulatedOffline: boolean;
  detailTier: OfflineDetailTier;
  autoUpdateWifi: boolean;
  downloadedRegions: DownloadedOfflineRegion[];
  downloadingMap: Record<string, number>;
  queuedShareCount: number;
  storageUsage: { usedMb: number | null; quotaMb: number | null };
  onToggleSimulatedOffline: () => void;
  onTierChange: (tier: OfflineDetailTier) => void;
  onToggleAutoUpdate: () => void;
  onDownloadRegion: (item: OfflineRegionCatalogItem) => void;
  onDeleteRegion: (regionId: string) => void;
  onClearAllMaps: () => void;
  onClose: () => void;
}

export function OfflineMapsSheet({
  isOffline,
  simulatedOffline,
  detailTier,
  autoUpdateWifi,
  downloadedRegions,
  downloadingMap,
  queuedShareCount,
  storageUsage,
  onToggleSimulatedOffline,
  onTierChange,
  onToggleAutoUpdate,
  onDownloadRegion,
  onDeleteRegion,
  onClearAllMaps,
  onClose,
}: OfflineMapsSheetProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  const totalDownloadedMb = downloadedRegions.reduce((sum, r) => sum + r.sizeMb, 0);

  return (
    <div className="absolute inset-0 z-30 flex flex-col justify-end">
      {/* Tap-to-dismiss map peek strip */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Kembali ke peta"
        className="w-full h-[14%] min-h-[84px] bg-[#0F172A]/22 dark:bg-black/45 backdrop-blur-[1px] shrink-0 cursor-pointer flex items-end justify-center pb-2"
      >
        <span className="text-[12px] font-medium text-white bg-[#0F172A]/62 px-3 py-1 rounded-full">
          Ketuk peta untuk kembali
        </span>
      </button>

      {/* Bottom-Anchored Offline Maps Sheet */}
      <div className="animate-sheet-up flex-1 min-h-0 bg-white dark:bg-[#161C24] rounded-t-[28px] shadow-[0_-12px_40px_rgba(15,23,42,0.16)] dark:shadow-[0_-12px_42px_rgba(0,0,0,0.62)] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 pt-3 pb-3 border-b border-[#E8ECF2] dark:border-[#242E3B] shrink-0">
          <div className="w-11 h-1.5 bg-[#CBD5E1] dark:bg-[#334155] rounded-full mx-auto mb-3" />
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-[22px] font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] leading-tight">
                Peta Offline
              </h2>
              <p className="text-[13px] text-[#526071] dark:text-[#94A3B8] tabular-nums mt-0.5">
                {downloadedRegions.length} area · {totalDownloadedMb} MB di perangkat
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Peta Offline"
              className="w-11 h-11 rounded-full bg-[#F1F5F9] dark:bg-[#232C38] text-[#334155] dark:text-[#CBD5E1] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 min-h-0 overflow-y-auto arus-scroll px-5 py-4 flex flex-col gap-4">
          {/* Online / Offline Quick Test Toggle */}
          <button
            type="button"
            onClick={onToggleSimulatedOffline}
            className={`w-full min-h-[54px] px-4 rounded-2xl flex items-center justify-between gap-3 transition-colors cursor-pointer ${
              isOffline
                ? 'bg-[#FFF7ED] text-[#9A3412] dark:bg-[#2A2016] dark:text-[#FDBA74]'
                : 'bg-[#ECFDF5] text-[#065F46] dark:bg-[#122922] dark:text-[#6EE7B7]'
            }`}
          >
            <span className="flex items-center gap-2.5 text-[14.5px] font-semibold">
              {isOffline ? <WifiOff className="w-5 h-5" /> : <Wifi className="w-5 h-5" />}
              <span>
                {isOffline ? 'Mode Offline aktif' : 'Koneksi Online'}
                {simulatedOffline ? ' (simulasi)' : ''}
              </span>
            </span>
            <span className="text-[13px] font-bold underline underline-offset-2 whitespace-nowrap">
              {isOffline ? 'Aktifkan Online' : 'Uji Offline'}
            </span>
          </button>

          {/* Offline share queue note */}
          {queuedShareCount > 0 && (
            <div className="rounded-2xl bg-[#EEF4FF] dark:bg-[#192842] px-4 py-3 text-[13px] text-[#1E3A8A] dark:text-[#BFDBFE] tabular-nums">
              {queuedShareCount} pembaruan lokasi tersimpan di antrean lokal dan akan dikirim otomatis saat kembali online.
            </div>
          )}

          {/* Cache Detail Tier (Battery & Storage Optimization) */}
          <div>
            <p className="text-[12.5px] font-semibold text-[#64748B] dark:text-[#94A3B8] mb-2">
              Kualitas cache berlapis
            </p>
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#F1F4F8] dark:bg-[#1E2631]">
              <button
                type="button"
                onClick={() => onTierChange('hemat')}
                className={`min-h-[48px] px-3 py-1.5 rounded-xl text-center transition-all cursor-pointer ${
                  detailTier === 'hemat'
                    ? 'bg-white dark:bg-[#2A3442] text-[#0F172A] dark:text-[#F8FAFC] shadow-sm'
                    : 'text-[#526071] dark:text-[#94A3B8]'
                }`}
              >
                <div className="text-[14px] font-semibold leading-tight">Hemat Memori</div>
                <div className="text-[11.5px] opacity-80 leading-tight mt-0.5">Jalan utama saja</div>
              </button>
              <button
                type="button"
                onClick={() => onTierChange('lengkap')}
                className={`min-h-[48px] px-3 py-1.5 rounded-xl text-center transition-all cursor-pointer ${
                  detailTier === 'lengkap'
                    ? 'bg-white dark:bg-[#2A3442] text-[#0F172A] dark:text-[#F8FAFC] shadow-sm'
                    : 'text-[#526071] dark:text-[#94A3B8]'
                }`}
              >
                <div className="text-[14px] font-semibold leading-tight">Lengkap</div>
                <div className="text-[11.5px] opacity-80 leading-tight mt-0.5">Jalan &amp; semua titik</div>
              </button>
            </div>
          </div>

          {/* Region Catalog List */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-[12.5px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                Pilih area peta
              </p>
              {downloadedRegions.length > 0 && (
                <button
                  type="button"
                  onClick={onClearAllMaps}
                  className="text-[12.5px] font-semibold text-[#B91C1C] dark:text-[#FCA5A5] cursor-pointer"
                >
                  Hapus semua
                </button>
              )}
            </div>

            <div className="divide-y divide-[#EEF2F6] dark:divide-[#222B37]">
              {OFFLINE_REGION_CATALOG.map((item) => {
                const downloaded = downloadedRegions.find((r) => r.id === item.id);
                const progress = downloadingMap[item.id];
                const isDownloading = progress !== undefined;
                const displaySizeMb = detailTier === 'hemat' ? item.sizeLiteMb : item.sizeFullMb;

                return (
                  <div key={item.id} className="py-3 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[15.5px] font-semibold text-[#0F172A] dark:text-[#F8FAFC] leading-snug truncate">
                            {item.name}
                          </span>
                        </div>
                        <p className="text-[12.5px] text-[#526071] dark:text-[#94A3B8] truncate mt-0.5 tabular-nums">
                          {downloaded
                            ? `Tersimpan · ${downloaded.sizeMb} MB · ${downloaded.tier === 'hemat' ? 'Jalan utama' : 'Lengkap'}`
                            : `${displaySizeMb} MB · ${item.subtitle}`}
                        </p>
                      </div>

                      {downloaded ? (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <CheckCircle2 className="w-5 h-5 text-[#0F6A4F] dark:text-[#4ADE80]" />
                          <button
                            type="button"
                            onClick={() => onDeleteRegion(item.id)}
                            aria-label={`Hapus peta ${item.name}`}
                            className="w-10 h-10 rounded-xl bg-[#FEF2F2] hover:bg-[#FEE2E2] dark:bg-[#301A1D] text-[#B91C1C] dark:text-[#FCA5A5] flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ) : isDownloading ? (
                        <span className="font-display text-[15px] font-bold text-[#165CE5] dark:text-[#60A5FA] tabular-nums shrink-0">
                          {progress}%
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onDownloadRegion(item)}
                          disabled={isOffline}
                          className={`min-h-[42px] px-3.5 rounded-xl text-[13.5px] font-semibold flex items-center gap-1.5 shrink-0 transition-all cursor-pointer ${
                            isOffline
                              ? 'bg-[#EEF2F6] text-[#94A3B8] dark:bg-[#222B37] dark:text-[#64748B] cursor-not-allowed'
                              : 'bg-[#EEF4FF] hover:bg-[#DFEAFE] text-[#165CE5] dark:bg-[#1B2B45] dark:text-[#60A5FA] active:scale-95'
                          }`}
                        >
                          <Download className="w-4 h-4" />
                          <span>Unduh</span>
                        </button>
                      )}
                    </div>

                    {/* Lightweight download progress bar */}
                    {isDownloading && (
                      <div className="w-full h-1.5 rounded-full bg-[#E6EBF1] dark:bg-[#25303E] overflow-hidden">
                        <div
                          className="h-full bg-[#165CE5] dark:bg-[#5DA2FF] transition-all duration-150"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Auto-update on Wi-Fi toggle */}
          <button
            type="button"
            onClick={onToggleAutoUpdate}
            className="w-full min-h-[54px] px-4 rounded-2xl bg-[#F4F6F9] hover:bg-[#E9EDF3] dark:bg-[#1F2732] dark:hover:bg-[#27313F] flex items-center justify-between gap-3 cursor-pointer"
          >
            <span className="flex items-center gap-2.5 text-left min-w-0">
              <RefreshCw className="w-4 h-4 text-[#165CE5] dark:text-[#60A5FA] shrink-0" />
              <span>
                <span className="block text-[14.5px] font-semibold text-[#0F172A] dark:text-[#F8FAFC] leading-tight">
                  Auto-update saat Wi-Fi
                </span>
                <span className="block text-[12px] text-[#526071] dark:text-[#94A3B8] mt-0.5">
                  Perbarui data jalan tanpa kuota seluler
                </span>
              </span>
            </span>
            <span
              className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                autoUpdateWifi ? 'bg-[#0F6A4F] justify-end' : 'bg-[#CBD5E1] dark:bg-[#3A4656] justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
            </span>
          </button>

          {/* Storage footprint & optional PWA Install */}
          <div className="pt-2 border-t border-[#ECEFF4] dark:border-[#242E3B] flex items-center justify-between gap-3 text-[12.5px] text-[#526071] dark:text-[#94A3B8]">
            <span className="flex items-center gap-1.5 tabular-nums">
              <HardDrive className="w-3.5 h-3.5 shrink-0" />
              {storageUsage.usedMb !== null
                ? `Cache browser ${storageUsage.usedMb} MB${storageUsage.quotaMb ? ` / ${Math.round(storageUsage.quotaMb / 1024)} GB` : ''}`
                : 'IndexedDB & Cache API aktif'}
            </span>

            {!isInstalled && isInstallable && (
              <button
                type="button"
                onClick={install}
                className="text-[12.5px] font-semibold text-[#165CE5] dark:text-[#60A5FA] cursor-pointer whitespace-nowrap"
              >
                Pasang aplikasi
              </button>
            )}
            {!isInstalled && !isInstallable && isIOS && (
              <button
                type="button"
                onClick={() => setShowIOSGuide((s) => !s)}
                className="text-[12.5px] font-semibold text-[#165CE5] dark:text-[#60A5FA] cursor-pointer whitespace-nowrap"
              >
                Pasang di iOS
              </button>
            )}
          </div>

          {showIOSGuide && (
            <p className="text-[12.5px] text-[#526071] dark:text-[#94A3B8] bg-[#F4F6F9] dark:bg-[#1F2732] rounded-xl px-3.5 py-2.5">
              Ketuk ikon <strong>Bagikan</strong> di Safari, lalu pilih <strong>Tambahkan ke Layar Utama</strong> agar peta offline dapat dibuka tanpa internet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
