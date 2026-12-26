import { Download, Eye, Hand, Moon, Sun, SunMoon, Wifi, WifiOff } from 'lucide-react';
import { AppScreen, DominantHand, ThemePreference } from '../types/navigation';

interface DesignInspectorProps {
  screen: AppScreen;
  themePref: ThemePreference;
  isDark: boolean;
  showThumbZone: boolean;
  dominantHand: DominantHand;
  shareActive: boolean;
  trackingActive: boolean;
  isOffline: boolean;
  downloadedCount: number;
  queuedShareCount: number;
  onSelectScreen: (screen: AppScreen) => void;
  onOpenShareSheet: (tab: 'share' | 'track') => void;
  onOpenOfflineSheet: () => void;
  onToggleOffline: () => void;
  onThemeChange: (pref: ThemePreference) => void;
  onToggleThumbZone: () => void;
  onHandChange: (hand: DominantHand) => void;
}

const SCREEN_NOTES: Record<
  AppScreen,
  { title: string; summary: string; points: string[] }
> = {
  map: {
    title: 'Layar Utama Peta',
    summary:
      'Semua kontrol aktif—pencarian, suara, kategori cepat, pintasan Rumah/Kantor, kode berbagi lokasi, dan tombol pusatkan—berkumpul di area bawah layar.',
    points: [
      'Bagian atas hanya menampilkan konteks pasif (wilayah, cuaca, & status berbagi aktif) agar jempol tidak perlu meregang.',
      'Tombol utilitas peta (layer, tema, zoom, recenter) berpindah otomatis ke sisi tangan dominan.',
      'Palet siang lembut dan malam matte menjaga kontras tanpa menyilaukan mata.',
    ],
  },
  search: {
    title: 'Pencarian Cepat Satu Tangan',
    summary:
      'Kolom ketik dan 4 kategori utama (Makan, SPBU, Parkir, Rumah Sakit) dibalik ke posisi bawah agar langsung terjangkau saat memegang HP.',
    points: [
      'Sisa peta tetap terlihat di atas sehingga pengguna tidak kehilangan konteks posisi.',
      'Tinggi tiap baris hasil minimal 68px dengan angka ETA & jarak rata kanan (tabular-nums).',
      'Mode perintah suara mengurangi interaksi mengetik sebelum atau saat perjalanan.',
    ],
  },
  navigate: {
    title: 'Navigasi Turn-by-Turn Bebas Gangguan',
    summary:
      'Seluruh elemen sekunder disingkirkan. Mata hanya fokus pada jarak belokan berikutnya, panah lajur, dan garis rute utama.',
    points: [
      'Tipografi manuver 42px (Outfit Bold) terbaca kurang dari 1 detik saat berkendara.',
      'Banner hijau tua memberi kontras tinggi baik siang terik maupun malam hari.',
      'Tombol Singgah membuka 4 kategori cepat tanpa memunculkan keyboard di jalan.',
    ],
  },
};

export function DesignInspector({
  screen,
  themePref,
  isDark,
  showThumbZone,
  dominantHand,
  shareActive,
  trackingActive,
  isOffline,
  downloadedCount,
  queuedShareCount,
  onSelectScreen,
  onOpenShareSheet,
  onOpenOfflineSheet,
  onToggleOffline,
  onThemeChange,
  onToggleThumbZone,
  onHandChange,
}: DesignInspectorProps) {
  const note = SCREEN_NOTES[screen];

  const swatches = isDark
    ? [
        { name: 'Peta Malam', hex: '#12161C' },
        { name: 'Panel', hex: '#161C24' },
        { name: 'Rute', hex: '#5DA2FF' },
        { name: 'Teman', hex: '#FB923C' },
      ]
    : [
        { name: 'Peta Siang', hex: '#ECEFF3' },
        { name: 'Panel', hex: '#FFFFFF' },
        { name: 'Rute', hex: '#165CE5' },
        { name: 'Teman', hex: '#EA580C' },
      ];

  return (
    <aside className="hidden lg:flex w-[380px] xl:w-[420px] shrink-0 h-full bg-white dark:bg-[#131820] border-l border-[#E2E7EE] dark:border-[#222B37] flex-col overflow-y-auto arus-scroll">
      <div className="px-7 py-7 flex flex-col gap-7">
        {/* Brand Intro */}
        <div>
          <h1 className="font-display text-[32px] font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] leading-none">
            Arus
          </h1>
          <p className="text-[14.5px] leading-relaxed text-[#526071] dark:text-[#94A3B8] mt-2.5">
            Konsep antarmuka peta dan navigasi satu tangan dengan tipografi besar ramah berkendara, mode gelap otomatis, dan berbagi lokasi berbasis kode.
          </p>
        </div>

        {/* 1. Screen Switcher */}
        <section className="pt-6 border-t border-[#ECEFF4] dark:border-[#202834]">
          <h2 className="text-[12.5px] font-semibold text-[#64748B] dark:text-[#94A3B8] mb-3">
            Layar Interaktif
          </h2>
          <div className="grid grid-cols-1 gap-2">
            {(
              [
                { id: 'map', label: 'Peta Utama', desc: 'Thumb dock, pintasan & pratinjau rute' },
                { id: 'search', label: 'Pencarian Cepat', desc: 'Makan, SPBU, Parkir, Rumah Sakit' },
                { id: 'navigate', label: 'Navigasi Turn-by-Turn', desc: 'Simulasi berkendara bebas gangguan' },
              ] as Array<{ id: AppScreen; label: string; desc: string }>
            ).map((item) => {
              const active = screen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectScreen(item.id)}
                  className={`w-full px-4 py-3 rounded-2xl text-left transition-all cursor-pointer border ${
                    active
                      ? 'bg-[#EEF4FF] border-[#165CE5]/35 dark:bg-[#192842] dark:border-[#5DA2FF]/40'
                      : 'bg-[#F7F9FB] border-transparent hover:bg-[#EFF2F6] dark:bg-[#1A212B] dark:hover:bg-[#222B37]'
                  }`}
                >
                  <div
                    className={`text-[15px] font-semibold ${
                      active ? 'text-[#165CE5] dark:text-[#60A5FA]' : 'text-[#0F172A] dark:text-[#F1F5F9]'
                    }`}
                  >
                    {item.label}
                  </div>
                  <div className="text-[12.5px] text-[#526071] dark:text-[#94A3B8] mt-0.5">
                    {item.desc}
                  </div>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => onOpenShareSheet(trackingActive ? 'track' : 'share')}
              className="w-full px-4 py-3 rounded-2xl text-left transition-all cursor-pointer border bg-[#F7F9FB] border-transparent hover:bg-[#EFF2F6] dark:bg-[#1A212B] dark:hover:bg-[#222B37]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[15px] font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  Berbagi Lokasi Kode
                </span>
                {(shareActive || trackingActive) && (
                  <span className="text-[12px] font-semibold text-[#0F6A4F] dark:text-[#4ADE80]">
                    {shareActive ? 'Berbagi aktif' : 'Melacak'}
                  </span>
                )}
              </div>
              <div className="text-[12.5px] text-[#526071] dark:text-[#94A3B8] mt-0.5">
                Buat kode sesi 6 karakter &amp; lacak pin teman
              </div>
            </button>

            <button
              type="button"
              onClick={onOpenOfflineSheet}
              className="w-full px-4 py-3 rounded-2xl text-left transition-all cursor-pointer border bg-[#F7F9FB] border-transparent hover:bg-[#EFF2F6] dark:bg-[#1A212B] dark:hover:bg-[#222B37]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-[15px] font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  <Download className="w-4 h-4 text-[#165CE5] dark:text-[#60A5FA]" />
                  Peta Offline
                </span>
                <span className="text-[12px] font-semibold text-[#526071] dark:text-[#94A3B8] tabular-nums">
                  {downloadedCount} area
                </span>
              </div>
              <div className="text-[12.5px] text-[#526071] dark:text-[#94A3B8] mt-0.5">
                Cache Service Worker &amp; IndexedDB lokal
              </div>
            </button>
          </div>
        </section>

        {/* Simulasi Koneksi Online / Offline */}
        <section className="pt-6 border-t border-[#ECEFF4] dark:border-[#202834]">
          <h2 className="text-[12.5px] font-semibold text-[#64748B] dark:text-[#94A3B8] mb-2.5">
            Simulasi Koneksi
          </h2>
          <button
            type="button"
            onClick={onToggleOffline}
            className={`w-full min-h-[50px] px-4 rounded-xl flex items-center justify-between gap-3 transition-colors cursor-pointer ${
              isOffline
                ? 'bg-[#FFF7ED] text-[#9A3412] dark:bg-[#2A2016] dark:text-[#FDBA74]'
                : 'bg-[#ECFDF5] text-[#065F46] dark:bg-[#122922] dark:text-[#6EE7B7]'
            }`}
          >
            <span className="flex items-center gap-2.5 text-[14px] font-semibold">
              {isOffline ? <WifiOff className="w-4 h-4" /> : <Wifi className="w-4 h-4" />}
              <span>{isOffline ? 'Mode Offline' : 'Online'}</span>
            </span>
            <span className="text-[12px] font-semibold tabular-nums">
              {isOffline
                ? queuedShareCount > 0
                  ? `${queuedShareCount} antrean`
                  : 'Ubah ke Online'
                : 'Uji Offline'}
            </span>
          </button>
        </section>

        {/* 2. Theme & One-Handed Controls */}
        <section className="pt-6 border-t border-[#ECEFF4] dark:border-[#202834] space-y-5">
          <div>
            <h2 className="text-[12.5px] font-semibold text-[#64748B] dark:text-[#94A3B8] mb-2.5">
              Mode Tampilan
            </h2>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F1F4F8] dark:bg-[#1C242F]">
              {(
                [
                  { id: 'auto', label: 'Otomatis', icon: SunMoon },
                  { id: 'light', label: 'Terang', icon: Sun },
                  { id: 'dark', label: 'Gelap', icon: Moon },
                ] as const
              ).map((opt) => {
                const Icon = opt.icon;
                const active = themePref === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onThemeChange(opt.id)}
                    className={`min-h-[40px] px-2 rounded-lg text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white dark:bg-[#2A3442] text-[#0F172A] dark:text-[#F8FAFC] shadow-sm'
                        : 'text-[#526071] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-[12px] text-[#64748B] dark:text-[#8B98A8] mt-1.5">
              {themePref === 'auto'
                ? `Mengikuti tema perangkat · saat ini ${isDark ? 'gelap' : 'terang'}.`
                : `Mode ${isDark ? 'gelap ramah malam' : 'terang ramah siang'} dikunci.`}
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-[12.5px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
              Ergonomi Satu Tangan
            </h2>

            <button
              type="button"
              onClick={onToggleThumbZone}
              className={`w-full min-h-[48px] px-3.5 rounded-xl flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                showThumbZone
                  ? 'bg-[#ECFDF5] text-[#065F46] dark:bg-[#132C25] dark:text-[#6EE7B7]'
                  : 'bg-[#F4F6F9] text-[#1E293B] hover:bg-[#E9EDF3] dark:bg-[#1C242F] dark:text-[#E2E8F0]'
              }`}
            >
              <span className="flex items-center gap-2.5 text-[14px] font-medium">
                <Eye className="w-4 h-4" />
                Hamparan zona jempol
              </span>
              <span className="text-[12px] font-semibold">
                {showThumbZone ? 'Aktif' : 'Nonaktif'}
              </span>
            </button>

            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-[13.5px] text-[#526071] dark:text-[#94A3B8]">
                <Hand className="w-4 h-4" />
                Tangan dominan
              </span>
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F1F4F8] dark:bg-[#1C242F]">
                {(
                  [
                    { id: 'left', label: 'Kiri' },
                    { id: 'right', label: 'Kanan' },
                  ] as const
                ).map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => onHandChange(h.id)}
                    className={`min-h-[34px] px-3.5 rounded-lg text-[13px] font-semibold transition-all cursor-pointer ${
                      dominantHand === h.id
                        ? 'bg-white dark:bg-[#2A3442] text-[#0F172A] dark:text-[#F8FAFC] shadow-sm'
                        : 'text-[#526071] dark:text-[#94A3B8]'
                    }`}
                  >
                    {h.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 3. Contextual UX Rationale */}
        <section className="pt-6 border-t border-[#ECEFF4] dark:border-[#202834]">
          <h2 className="text-[12.5px] font-semibold text-[#64748B] dark:text-[#94A3B8] mb-2">
            Catatan Desain · {note.title}
          </h2>
          <p className="text-[14px] leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
            {note.summary}
          </p>
          <ul className="mt-3.5 space-y-2.5 text-[13.5px] leading-relaxed text-[#526071] dark:text-[#94A3B8]">
            {note.points.map((pt, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="text-[#165CE5] dark:text-[#60A5FA] font-bold shrink-0 tabular-nums">
                  {idx + 1}.
                </span>
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* 4. Color & Typography Swatch Strip */}
        <section className="pt-6 border-t border-[#ECEFF4] dark:border-[#202834]">
          <h2 className="text-[12.5px] font-semibold text-[#64748B] dark:text-[#94A3B8] mb-3">
            Palet Aktif ({isDark ? 'Malam' : 'Siang'})
          </h2>
          <div className="grid grid-cols-4 gap-2.5">
            {swatches.map((sw) => (
              <div key={sw.name}>
                <div
                  className="h-10 rounded-xl border border-black/10 dark:border-white/10"
                  style={{ backgroundColor: sw.hex }}
                />
                <div className="text-[11.5px] font-medium text-[#1E293B] dark:text-[#E2E8F0] mt-1.5 leading-tight">
                  {sw.name}
                </div>
                <div className="text-[11px] text-[#64748B] dark:text-[#8B98A8] tabular-nums">
                  {sw.hex}
                </div>
              </div>
            ))}
          </div>
          <p className="text-[12.5px] text-[#64748B] dark:text-[#8B98A8] mt-4 leading-relaxed">
            Tipografi: <span className="font-semibold text-[#1E293B] dark:text-[#E2E8F0]">Outfit</span> untuk angka jarak &amp; ETA (38–42px) dipadukan dengan{' '}
            <span className="font-semibold text-[#1E293B] dark:text-[#E2E8F0]">Plus Jakarta Sans</span> untuk nama jalan &amp; tombol sentuh (≥44–58px).
          </p>
        </section>
      </div>
    </aside>
  );
}
