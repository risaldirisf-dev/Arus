import { Bookmark, ChevronRight, Clock, Mic, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORY_META, formatKm } from '../data/mapData';
import { PlaceItem, PoiCategory } from '../types/navigation';
import { CategoryIcon, getCategoryTintClasses } from './CategoryIcon';

interface QuickSearchSheetProps {
  places: PlaceItem[];
  activeCategory: PoiCategory | null;
  savedIds: string[];
  recentQueries: string[];
  initialVoiceMode?: boolean;
  isOffline?: boolean;
  onCategoryChange: (cat: PoiCategory | null) => void;
  onSelectPlace: (place: PlaceItem) => void;
  onToggleSave: (placeId: string) => void;
  onAddRecentQuery: (query: string) => void;
  onClose: () => void;
}

const VOICE_SUGGESTIONS: Array<{ label: string; query: string; category: PoiCategory }> = [
  { label: '“SPBU terdekat buka 24 jam”', query: 'SPBU', category: 'spbu' },
  { label: '“Parkir kosong sekitar SCBD”', query: 'SCBD', category: 'parkir' },
  { label: '“Tempat makan di Senopati”', query: 'Senopati', category: 'makan' },
  { label: '“Rumah sakit dengan UGD”', query: 'UGD', category: 'rumah_sakit' },
];

export function QuickSearchSheet({
  places,
  activeCategory,
  savedIds,
  recentQueries,
  initialVoiceMode = false,
  isOffline = false,
  onCategoryChange,
  onSelectPlace,
  onToggleSave,
  onAddRecentQuery,
  onClose,
}: QuickSearchSheetProps) {
  const [query, setQuery] = useState('');
  const [isVoiceActive, setIsVoiceActive] = useState(initialVoiceMode);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setIsVoiceActive(initialVoiceMode);
  }, [initialVoiceMode]);

  const searchablePlaces = useMemo(() => places.filter((p) => !p.shortcutType), [places]);

  const filteredPlaces = useMemo(() => {
    const q = query.trim().toLowerCase();
    return searchablePlaces
      .filter((place) => {
        if (activeCategory && place.category !== activeCategory) return false;
        if (!q) return true;
        return (
          place.name.toLowerCase().includes(q) ||
          place.address.toLowerCase().includes(q) ||
          place.district.toLowerCase().includes(q) ||
          place.openStatus.toLowerCase().includes(q) ||
          place.category.replace('_', ' ').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [searchablePlaces, activeCategory, query]);

  const activeCategoryMeta = CATEGORY_META.find((c) => c.id === activeCategory) ?? null;

  const handleChoosePlace = (place: PlaceItem) => {
    if (query.trim()) {
      onAddRecentQuery(query.trim());
    }
    onSelectPlace(place);
  };

  const handleVoicePick = (item: { query: string; category: PoiCategory }) => {
    setIsVoiceActive(false);
    setQuery(item.query);
    onCategoryChange(item.category);
    onAddRecentQuery(item.query);
  };

  return (
    <div className="absolute inset-0 z-30 flex flex-col justify-end">
      {/* Tap-to-dismiss live map peek strip at top */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Kembali ke peta utama"
        className="w-full h-[18%] min-h-[112px] bg-[#0F172A]/22 dark:bg-black/45 backdrop-blur-[1.5px] shrink-0 cursor-pointer flex items-end justify-center pb-2.5"
      >
        <span className="text-[12px] font-medium text-white bg-[#0F172A]/60 px-3 py-1 rounded-full">
          Ketuk peta untuk kembali
        </span>
      </button>

      {/* Bottom-Anchored One-Handed Search Sheet */}
      <div className="animate-sheet-up flex-1 min-h-0 bg-white dark:bg-[#161C24] rounded-t-[28px] shadow-[0_-12px_40px_rgba(15,23,42,0.16)] dark:shadow-[0_-12px_42px_rgba(0,0,0,0.6)] flex flex-col overflow-hidden">
        {/* Grab handle & concise header */}
        <div className="px-5 pt-3 pb-3 border-b border-[#E8ECF2] dark:border-[#242E3B] shrink-0">
          <div className="w-10 h-1 bg-[#CBD5E1] dark:bg-[#334155] rounded-full mx-auto mb-3" />
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-[22px] font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] leading-tight">
                {activeCategoryMeta ? activeCategoryMeta.label : 'Pencarian Cepat'}
              </h2>
              <p className="text-[13px] text-[#526071] dark:text-[#94A3B8] mt-0.5 tabular-nums">
                {isOffline
                  ? `Mode offline · ${filteredPlaces.length} lokasi dari cache lokal`
                  : activeCategoryMeta
                    ? `${filteredPlaces.length} lokasi terdekat · ${activeCategoryMeta.subtitle}`
                    : 'Pilih kategori atau ketik tujuan di bawah'}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pencarian"
              className="w-11 h-11 rounded-full bg-[#F1F5F9] dark:bg-[#232C38] text-[#334155] dark:text-[#CBD5E1] flex items-center justify-center shrink-0 active:scale-95 transition-transform cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable results area (Middle stretch zone) */}
        <div className="flex-1 min-h-0 overflow-y-auto arus-scroll px-4 py-3">
          {isVoiceActive ? (
            <div className="py-5 px-2 flex flex-col items-center text-center">
              <div className="h-14 flex items-center gap-1.5 mb-4" aria-hidden="true">
                {[0, 120, 240, 80, 180].map((delay, i) => (
                  <span
                    key={i}
                    style={{ animationDelay: `${delay}ms` }}
                    className="w-2 h-11 rounded-full bg-[#165CE5] dark:bg-[#5DA2FF] animate-voice-bar"
                  />
                ))}
              </div>
              <p className="font-display text-[22px] font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                Mendengarkan…
              </p>
              <p className="text-[14px] text-[#526071] dark:text-[#94A3B8] mt-1 mb-5">
                Ucapkan tujuan atau pilih perintah cepat di bawah
              </p>
              <div className="w-full space-y-2">
                {VOICE_SUGGESTIONS.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleVoicePick(item)}
                    className="w-full min-h-[52px] px-4 rounded-2xl bg-[#F4F6F9] hover:bg-[#E7ECF3] dark:bg-[#1F2732] dark:hover:bg-[#27313F] flex items-center justify-between text-left transition-colors cursor-pointer"
                  >
                    <span className="text-[15px] font-medium text-[#111827] dark:text-[#F1F5F9]">
                      {item.label}
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* Recent queries when no filter active */}
              {!activeCategory && !query.trim() && recentQueries.length > 0 && (
                <div className="mb-4">
                  <p className="text-[12.5px] font-semibold text-[#64748B] dark:text-[#94A3B8] px-1 mb-1.5">
                    Riwayat pencarian
                  </p>
                  <div className="divide-y divide-[#EEF2F6] dark:divide-[#222B37]">
                    {recentQueries.slice(0, 4).map((recent) => (
                      <button
                        key={recent}
                        type="button"
                        onClick={() => setQuery(recent)}
                        className="w-full min-h-[48px] px-1.5 flex items-center justify-between gap-3 text-left hover:bg-[#F6F8FB] dark:hover:bg-[#1E2530] rounded-xl transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <span className="w-8 h-8 rounded-full bg-[#F1F5F9] dark:bg-[#232C38] flex items-center justify-center text-[#64748B] dark:text-[#94A3B8] shrink-0">
                            <Clock className="w-4 h-4" />
                          </span>
                          <span className="text-[15.5px] font-medium text-[#0F172A] dark:text-[#F1F5F9] truncate">
                            {recent}
                          </span>
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#94A3B8] shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Results list */}
              {filteredPlaces.length === 0 ? (
                <div className="py-12 text-center px-4">
                  <p className="font-display text-[19px] font-semibold text-[#111827] dark:text-[#F1F5F9]">
                    Lokasi tidak ditemukan
                  </p>
                  <p className="text-[14px] text-[#526071] dark:text-[#94A3B8] mt-1">
                    Coba kata kunci lain atau ubah kategori di bawah.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      onCategoryChange(null);
                    }}
                    className="mt-4 min-h-[44px] px-5 rounded-xl bg-[#165CE5] text-white text-[14px] font-semibold cursor-pointer"
                  >
                    Tampilkan semua
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-[#EEF2F6] dark:divide-[#222B37]">
                  {filteredPlaces.map((place) => {
                    const isSaved = savedIds.includes(place.id);
                    return (
                      <div
                        key={place.id}
                        className="flex items-center gap-2 py-1"
                      >
                        <button
                          type="button"
                          onClick={() => handleChoosePlace(place)}
                          className="flex-1 min-w-0 min-h-[70px] py-2.5 px-1.5 rounded-2xl hover:bg-[#F6F8FB] dark:hover:bg-[#1E2530] flex items-center gap-3.5 text-left transition-colors active:scale-[0.99] cursor-pointer"
                        >
                          <span
                            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${getCategoryTintClasses(
                              place.category
                            )}`}
                          >
                            <CategoryIcon category={place.category} className="w-[22px] h-[22px]" />
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="text-[16.5px] font-semibold text-[#0F172A] dark:text-[#F8FAFC] leading-snug truncate">
                              {place.name}
                            </div>
                            <div className="text-[13px] text-[#526071] dark:text-[#94A3B8] truncate mt-0.5">
                              {place.openStatus} · {place.district}
                            </div>
                          </div>
                          <div className="text-right shrink-0 pl-1">
                            <div className="font-display text-[19px] font-bold text-[#0F6A4F] dark:text-[#4ADE80] tabular-nums leading-tight">
                              {place.etaMinutes} mnt
                            </div>
                            <div className="text-[13px] font-medium text-[#64748B] dark:text-[#94A3B8] tabular-nums mt-0.5">
                              {formatKm(place.distanceKm)}
                            </div>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleSave(place.id)}
                          aria-label={isSaved ? 'Hapus simpanan' : 'Simpan lokasi'}
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                            isSaved
                              ? 'text-[#165CE5] dark:text-[#60A5FA]'
                              : 'text-[#94A3B8] hover:text-[#475569] dark:hover:text-[#CBD5E1]'
                          }`}
                        >
                          <Bookmark className="w-[18px] h-[18px]" fill={isSaved ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>

        {/* THUMB-ZONE BOTTOM ANCHOR: 4 Category Icon Buttons + Bottom Search Input */}
        <div className="px-4 pt-3 pb-5 bg-[#FAFBFD] dark:bg-[#12171E] border-t border-[#E8ECF2] dark:border-[#242E3B] shrink-0">
          <div className="grid grid-cols-4 gap-2 mb-3">
            {CATEGORY_META.map((cat) => {
              const isSelected = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setIsVoiceActive(false);
                    onCategoryChange(isSelected ? null : cat.id);
                  }}
                  className={`min-h-[66px] py-2 px-1 rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-all active:scale-[0.96] cursor-pointer ${
                    isSelected
                      ? getCategoryTintClasses(cat.id, true)
                      : 'bg-white dark:bg-[#1E2631] text-[#1E293B] dark:text-[#E2E8F0] shadow-[0_1px_4px_rgba(15,23,42,0.06)] dark:shadow-none'
                  }`}
                >
                  <CategoryIcon category={cat.id} className="w-[22px] h-[22px]" />
                  <span className="text-[12px] font-semibold leading-none whitespace-nowrap">
                    {cat.id === 'rumah_sakit' ? 'Rumah Sakit' : cat.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <div className="flex-1 h-[56px] px-4 rounded-2xl bg-white dark:bg-[#1E2631] ring-1 ring-[#D8E0EA] dark:ring-[#2E3A4A] focus-within:ring-2 focus-within:ring-[#165CE5] dark:focus-within:ring-[#5DA2FF] flex items-center gap-3">
              <Search className="w-5 h-5 text-[#165CE5] dark:text-[#60A5FA] shrink-0" strokeWidth={2.3} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setIsVoiceActive(false);
                  setQuery(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && filteredPlaces.length > 0) {
                    handleChoosePlace(filteredPlaces[0]);
                  }
                }}
                placeholder="Ketik nama tempat atau jalan…"
                aria-label="Cari lokasi tujuan"
                className="flex-1 min-w-0 bg-transparent text-[16px] text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#64748B] dark:placeholder:text-[#8B98A8] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Hapus teks pencarian"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#2A3441] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setIsVoiceActive((prev) => !prev)}
              aria-label={isVoiceActive ? 'Hentikan suara' : 'Cari dengan suara'}
              className={`w-[56px] h-[56px] rounded-2xl flex items-center justify-center shrink-0 active:scale-95 transition-all cursor-pointer ${
                isVoiceActive
                  ? 'bg-[#B91C1C] text-white'
                  : 'bg-[#165CE5] hover:bg-[#124DC2] dark:bg-[#4D9BFF] text-white dark:text-[#0B1220]'
              }`}
            >
              <Mic className="w-[22px] h-[22px]" strokeWidth={2.3} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
