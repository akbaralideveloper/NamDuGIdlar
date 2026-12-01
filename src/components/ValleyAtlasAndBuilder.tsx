import { useState, FormEvent } from 'react';
import {
  Plus,
  Check,
  ArrowUp,
  ArrowDown,
  X,
  Search,
  BookmarkCheck,
  Calendar,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import {
  VALLEY_DESTINATIONS,
  CURATED_MARSHRUTS,
  ValleyRegion,
  DestinationCategory,
  ValleyDestination,
} from '../data/valleyDestinations';
import { AuthUser, GuideServiceItem, PublicStaffAssignment, SavedCustomRoute } from '../types/api';

interface ValleyAtlasAndBuilderProps {
  services: GuideServiceItem[];
  savedRoutes: SavedCustomRoute[];
  publicStaff?: PublicStaffAssignment[];
  currentUser: AuthUser | null;
  authToken: string | null;
  onRequireAuth: (message: string) => void;
  onRouteSaved: (route: SavedCustomRoute) => void;
  onRouteDeleted: (id: string) => void;
}

const REGION_TABS: Array<{ key: 'Barchasi' | ValleyRegion; label: string }> = [
  { key: 'Barchasi', label: `Barchasi (${VALLEY_DESTINATIONS.length})` },
  {
    key: 'Namangan',
    label: `Namangan (${VALLEY_DESTINATIONS.filter((d) => d.region === 'Namangan').length})`,
  },
  {
    key: "Farg'ona",
    label: `Farg'ona (${VALLEY_DESTINATIONS.filter((d) => d.region === "Farg'ona").length})`,
  },
  {
    key: 'Andijon',
    label: `Andijon (${VALLEY_DESTINATIONS.filter((d) => d.region === 'Andijon').length})`,
  },
];

const CATEGORY_OPTIONS: Array<'Barchasi' | DestinationCategory> = [
  'Barchasi',
  'Arxeologiya',
  'Ziyoratgoh',
  'Ekoturizm',
  'Hunarmandchilik',
  'Shahar va Madaniyat',
];

export function ValleyAtlasAndBuilder({
  services,
  savedRoutes,
  publicStaff = [],
  currentUser,
  authToken,
  onRequireAuth,
  onRouteSaved,
  onRouteDeleted,
}: ValleyAtlasAndBuilderProps) {
  const [regionFilter, setRegionFilter] = useState<'Barchasi' | ValleyRegion>('Namangan');
  const [categoryFilter, setCategoryFilter] = useState<'Barchasi' | DestinationCategory>('Barchasi');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllFiltered, setShowAllFiltered] = useState(false);

  // Route constructor state (preloaded with Namangan Oltin Halqasi stops)
  const [routeTitle, setRouteTitle] = useState('Namangan Oltin Halqasi: Tarix va Hunarmandchilik');
  const [selectedStopIds, setSelectedStopIds] = useState<string[]>([
    'nam-mulla-qirgiz',
    'nam-xoja-amin',
    'nam-ibrat',
    'nam-axsikent',
    'nam-chust-pichoq',
  ]);
  const [selectedLanguage, setSelectedLanguage] = useState("O'zbek / Ingliz");
  const [selectedServiceId, setSelectedServiceId] = useState<string>(services[0]?.id || '');

  // Save route feedback
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);
  const [savingRoute, setSavingRoute] = useState(false);

  // Quick booking for custom route
  const [showBookingBox, setShowBookingBox] = useState(false);
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [tourDate, setTourDate] = useState('');
  const [groupSize, setGroupSize] = useState('5');
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingCode, setBookingCode] = useState<string | null>(null);
  const [bookingSubmitting, setBookingSubmitting] = useState(false);

  const destinationMap = new Map<string, ValleyDestination>(
    VALLEY_DESTINATIONS.map((d) => [d.id, d])
  );

  const selectedStops = selectedStopIds
    .map((id) => destinationMap.get(id))
    .filter((d): d is ValleyDestination => Boolean(d));

  const activeService =
    services.find((s) => s.id === selectedServiceId) || services[0] || null;

  // Estimate total distance & hours across stops
  const maxBaseKm = selectedStops.reduce(
    (max, stop) => (stop.distanceFromNamDUKm > max ? stop.distanceFromNamDUKm : max),
    0
  );
  const estimatedKm =
    selectedStops.length === 0 ? 0 : Math.round(maxBaseKm * 1.45 + selectedStops.length * 14);
  const totalVisitMinutes = selectedStops.reduce((sum, s) => sum + s.visitMinutes, 0);
  const estimatedHours =
    selectedStops.length === 0
      ? 0
      : Number(((totalVisitMinutes + estimatedKm * 0.9) / 60).toFixed(1));
  const daysCount = Math.max(1, Math.ceil(estimatedHours / 8));
  const estimatedCostUzs = activeService ? activeService.dailyRateUzs * daysCount : 650000 * daysCount;

  const filteredDestinations = VALLEY_DESTINATIONS.filter((dest) => {
    const matchesRegion = regionFilter === 'Barchasi' || dest.region === regionFilter;
    const matchesCat = categoryFilter === 'Barchasi' || dest.category === categoryFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      q.length === 0 ||
      dest.name.toLowerCase().includes(q) ||
      dest.district.toLowerCase().includes(q) ||
      dest.description.toLowerCase().includes(q);
    return matchesRegion && matchesCat && matchesQuery;
  });

  const displayedDestinations = showAllFiltered
    ? filteredDestinations
    : filteredDestinations.slice(0, 10);

  const toggleStop = (id: string) => {
    setSaveSuccessMsg(null);
    setSaveError(null);
    setSelectedStopIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const moveStop = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= selectedStopIds.length) return;
    const copy = [...selectedStopIds];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setSelectedStopIds(copy);
  };

  const applyPreset = (presetId: string) => {
    const preset = CURATED_MARSHRUTS.find((p) => p.id === presetId);
    if (!preset) return;
    setRouteTitle(preset.title);
    setSelectedStopIds(preset.stopIds);
    const matchingGuide = services.find((s) => s.specialty === preset.recommendedSpecialty);
    if (matchingGuide) {
      setSelectedServiceId(matchingGuide.id);
    }
    setSaveSuccessMsg(null);
    setSaveError(null);
  };

  const handleSaveCustomRoute = async () => {
    setSaveError(null);
    setSaveSuccessMsg(null);

    if (!currentUser || !authToken) {
      onRequireAuth(
        "Tuzilgan marshrutni shaxsiy hisobingizga saqlash uchun tizimga kiring yoki ro'yxatdan o'ting."
      );
      return;
    }
    if (selectedStops.length < 2) {
      setSaveError('Marshrut saqlash uchun kamida 2 ta turistik manzil tanlang.');
      return;
    }

    setSavingRoute(true);
    try {
      const res = await fetch('/api/custom-routes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          title: routeTitle.trim() || "Namangan va Vodiy bo'ylab marshrut",
          stopIds: selectedStops.map((s) => s.id),
          stopNames: selectedStops.map((s) => s.name),
          language: selectedLanguage,
          guideServiceId: activeService?.id || null,
          guideTitle: activeService ? `${activeService.guideName} — ${activeService.title}` : null,
          estimatedKm,
          estimatedHours,
          estimatedCostUzs,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveError(data.error || "Marshrutni saqlashda xatolik yuz berdi.");
        return;
      }
      onRouteSaved(data.route);
      setSaveSuccessMsg("Marshrut muvaffaqiyatli saqlandi va quyidagi ro'yxatga qo'shildi.");
    } catch {
      setSaveError("Server bilan bog'lanishda xatolik yuz berdi.");
    } finally {
      setSavingRoute(false);
    }
  };

  const handleBookCustomRoute = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeService) {
      setBookingError('Avval gid xizmatini tanlang.');
      return;
    }
    setBookingError(null);
    setBookingSubmitting(true);

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId: activeService.id,
          clientName,
          clientPhone,
          tourDate,
          groupSize: Number(groupSize),
          notes: `Maxsus marshrut: ${routeTitle} (${selectedLanguage})`,
          customRouteStops: selectedStops.map((s) => s.name),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBookingError(data.error || "Band qilishda xatolik yuz berdi.");
        return;
      }
      setBookingCode(data.booking.id);
    } catch {
      setBookingError("Server bilan aloqa o'rnatib bo'lmadi.");
    } finally {
      setBookingSubmitting(false);
    }
  };

  const handleDeleteSavedRoute = async (id: string) => {
    if (!authToken) return;
    try {
      const res = await fetch(`/api/custom-routes/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        onRouteDeleted(id);
      }
    } catch {
      // ignore transient error
    }
  };

  return (
    <section
      id="vodiy-atlasi"
      className="py-20 sm:py-24 border-t border-slate-200 dark:border-slate-800 bg-[#F8F9FA] dark:bg-slate-950"
    >
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-blue-800 dark:text-blue-400">
              Namangan va Vodiy Turizm Katalogi · Marshrut Konstruktori
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight [text-wrap:balance]">
              Namangandagi 24 ta asosiy obyekt va vodiydagi 44 ta manzil bo'yicha marshrut tuzing.
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Namanganning 24 ta va Farg'ona–Andijonning 20 ta tarixiy, ziyorat, hunarmandchilik
              hamda tog' obyektlari orasidan bekatlarni tanlang, ularga mos sertifikatlangan gidni
              biriktiring va tayyor marshrutni saqlang.
            </p>
          </div>
        </div>

        {/* Ready-made Curated Presets */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CURATED_MARSHRUTS.map((preset) => {
            const assignedStaff = publicStaff.filter((st) =>
              st.assignedRouteIds.includes(preset.id)
            );
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className="text-left p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-700 dark:hover:border-blue-500 rounded-lg transition-colors flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div>
                  <p className="font-mono text-xs text-blue-800 dark:text-blue-400 tabular-nums">
                    {preset.durationLabel} · {preset.stopIds.length} ta bekat
                  </p>
                  <h3 className="mt-1.5 font-display text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                    {preset.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{preset.regionFocus}</p>
                  {assignedStaff.length > 0 && (
                    <p className="mt-2 text-[11px] font-medium text-blue-800 dark:text-blue-400">
                      Biriktirilgan xodim: {assignedStaff.map((s) => s.fullName).join(', ')}
                    </p>
                  )}
                </div>
                <span className="text-xs font-medium text-slate-800 dark:text-slate-200 underline underline-offset-4">
                  Konstruktorga yuklash
                </span>
              </button>
            );
          })}
        </div>

        {/* Two-Zone Workspace: 44-Destination Atlas + Custom Route & Guide Builder */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 cols: 44 Destinations Explorer */}
          <div className="lg:col-span-7 space-y-5">
            <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  role="tablist"
                  aria-label="Viloyatlar bo'yicha saralash"
                  className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-md"
                >
                  {REGION_TABS.map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={regionFilter === tab.key}
                      onClick={() => {
                        setRegionFilter(tab.key);
                        setShowAllFiltered(false);
                      }}
                      className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        regionFilter === tab.key
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  Topildi: {filteredDestinations.length} ta joy
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-7 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Qidirish: Axsikent, Chodak, Rishton, Mingtepa..."
                    aria-label="Turistik manzillarni qidirish"
                    className="w-full pl-9 pr-3 py-2 text-sm bg-[#F8F9FA] dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>
                <div className="sm:col-span-5">
                  <select
                    value={categoryFilter}
                    onChange={(e) =>
                      setCategoryFilter(e.target.value as 'Barchasi' | DestinationCategory)
                    }
                    aria-label="Yo'nalish turi"
                    className="w-full px-3 py-2 text-sm bg-[#F8F9FA] dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                  >
                    {CATEGORY_OPTIONS.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat === 'Barchasi' ? 'Barcha turlar' : cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {displayedDestinations.length === 0 ? (
              <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm text-slate-600 dark:text-slate-300">
                Qidiruv shartiga mos joy topilmadi. Filtrlarni tozalab qayta urinib ko'ring.
              </div>
            ) : (
              <div className="space-y-3">
                {displayedDestinations.map((dest) => {
                  const isAdded = selectedStopIds.includes(dest.id);
                  return (
                    <article
                      key={dest.id}
                      className={`p-5 bg-white dark:bg-slate-900 border rounded-lg transition-colors ${
                        isAdded ? 'border-blue-700 dark:border-blue-500' : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <span className="font-semibold text-slate-800 dark:text-slate-200">{dest.region}</span>
                            <span aria-hidden="true">·</span>
                            <span>{dest.district}</span>
                            <span aria-hidden="true">·</span>
                            <span>{dest.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              NamDUdan {dest.distanceFromNamDUKm} km
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{dest.visitMinutes} daq</span>
                          </div>
                          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                            {dest.name}
                          </h3>
                          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            {dest.description}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                            <span className="font-medium text-slate-700 dark:text-slate-300">Gid eslatmasi:</span>{' '}
                            {dest.guideTip}
                          </p>
                          {publicStaff.some((st) => st.assignedDestinationIds.includes(dest.id)) && (
                            <p className="text-xs text-blue-800 dark:text-blue-400 pt-0.5">
                              <span className="font-medium">Mas'ul xodim:</span>{' '}
                              {publicStaff
                                .filter((st) => st.assignedDestinationIds.includes(dest.id))
                                .map((st) => `${st.fullName} (${st.position})`)
                                .join(' · ')}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleStop(dest.id)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 self-start cursor-pointer ${
                            isAdded
                              ? 'bg-blue-800 dark:bg-blue-600 text-white hover:bg-blue-900 dark:hover:bg-blue-500'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Tanlandi</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              <span>Marshrutga qo'shish</span>
                            </>
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })}

                {filteredDestinations.length > 10 && (
                  <div className="pt-2 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setShowAllFiltered((prev) => !prev)}
                      className="px-5 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-slate-900 dark:hover:border-slate-400 rounded-md transition-colors cursor-pointer"
                    >
                      {showAllFiltered
                        ? "Ro'yxatni ixchamlashtirish"
                        : `Barcha ${filteredDestinations.length} ta manzilni ko'rsatish`}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right 5 cols: Sticky Route & Guide Service Constructor */}
          <div className="lg:col-span-5 lg:sticky lg:top-20 space-y-6">
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg space-y-5">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                    Marshrut Konstruktori
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Bekatlar tartibini sozlang va gid biriktiring
                  </p>
                </div>
                {selectedStops.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedStopIds([])}
                    className="text-xs text-slate-500 dark:text-slate-400 hover:text-red-700 dark:hover:text-red-400 cursor-pointer"
                  >
                    Tozalash
                  </button>
                )}
              </div>

              <div>
                <label htmlFor="rt-title" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Marshrut nomi
                </label>
                <input
                  id="rt-title"
                  type="text"
                  value={routeTitle}
                  onChange={(e) => setRouteTitle(e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>

              {/* Ordered Stops */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Tanlangan bekatlar ({selectedStops.length})</span>
                  <span className="font-mono tabular-nums">NamDU → Halqa</span>
                </div>

                {selectedStops.length === 0 ? (
                  <p className="p-4 text-xs text-slate-500 dark:text-slate-400 bg-[#F8F9FA] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-md">
                    Chap tarafdagi 44 ta manzil ichidan «Marshrutga qo'shish» tugmasini bosib
                    bekatlarni tanlang.
                  </p>
                ) : (
                  <ol className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-md max-h-64 overflow-y-auto">
                    {selectedStops.map((stop, idx) => (
                      <li
                        key={stop.id}
                        className="px-3 py-2 flex items-center justify-between gap-2 text-xs bg-white dark:bg-slate-950"
                      >
                        <div className="min-w-0">
                          <span className="font-mono text-slate-400 dark:text-slate-500 mr-2 tabular-nums">
                            {String(idx + 1).padStart(2, '0')}.
                          </span>
                          <span className="font-medium text-slate-800 dark:text-slate-200 truncate">{stop.name}</span>
                          <span className="block text-[11px] text-slate-500 dark:text-slate-400 pl-6">
                            {stop.region} · {stop.visitMinutes} daq
                          </span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => moveStop(idx, -1)}
                            disabled={idx === 0}
                            aria-label="Yuqoriga surish"
                            className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveStop(idx, 1)}
                            disabled={idx === selectedStops.length - 1}
                            aria-label="Pastga surish"
                            className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleStop(stop.id)}
                            aria-label="Bekatni olib tashlash"
                            className="p-1 text-slate-400 dark:text-slate-500 hover:text-red-700 dark:hover:text-red-400 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </div>

              {/* Attach Guide Service & Language */}
              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label htmlFor="rt-guide" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Biriktiriladigan gid xizmati
                  </label>
                  <select
                    id="rt-guide"
                    value={activeService?.id || ''}
                    onChange={(e) => setSelectedServiceId(e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-xs bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                  >
                    {services.map((srv) => (
                      <option key={srv.id} value={srv.id}>
                        {srv.guideName} — {srv.specialty} ({srv.dailyRateUzs.toLocaleString()}{' '}
                        so'm/kun)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="rt-lang" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Ekskursiya tili
                  </label>
                  <select
                    id="rt-lang"
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-xs bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                  >
                    <option value="O'zbek / Ingliz">O'zbek / Ingliz</option>
                    <option value="Ingliz tili">Ingliz tili</option>
                    <option value="Rus tili">Rus tili</option>
                    <option value="Nemis tili">Nemis tili</option>
                    <option value="Koreys tili">Koreys tili</option>
                    <option value="Xitoy tili">Xitoy tili</option>
                    <option value="Arab tili">Arab tili</option>
                  </select>
                </div>
              </div>

              {/* Auto-Calculated Route Metrics */}
              <div className="grid grid-cols-3 gap-3 py-3 border-y border-slate-200 dark:border-slate-800">
                <div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Masofa</p>
                  <p className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                    ~{estimatedKm} km
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Vaqt ({daysCount} kun)</p>
                  <p className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                    ~{estimatedHours} soat
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Gid xizmati</p>
                  <p className="font-mono text-sm font-semibold text-blue-800 dark:text-blue-400 tabular-nums">
                    {estimatedCostUzs.toLocaleString()}
                  </p>
                </div>
              </div>

              {saveError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 p-2.5 text-xs text-red-800 dark:text-red-200 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-md"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{saveError}</span>
                </div>
              )}

              {saveSuccessMsg && (
                <div className="flex items-center gap-2 p-2.5 text-xs text-emerald-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-md">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{saveSuccessMsg}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleSaveCustomRoute}
                  disabled={savingRoute}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:border-slate-900 dark:hover:border-slate-400 rounded-md transition-colors cursor-pointer"
                >
                  <BookmarkCheck className="w-4 h-4" />
                  <span>{savingRoute ? 'Saqlanmoqda...' : 'Marshrutni saqlash'}</span>
                </button>

                <button
                  type="button"
                  disabled={selectedStops.length === 0}
                  onClick={() => {
                    setShowBookingBox((prev) => !prev);
                    setBookingCode(null);
                    setBookingError(null);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium text-white bg-slate-900 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:bg-slate-400 dark:disabled:bg-slate-700 rounded-md transition-colors cursor-pointer"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Gid bilan band qilish</span>
                </button>
              </div>

              {/* Inline Custom Route Guide Booking */}
              {showBookingBox && (
                <form
                  onSubmit={handleBookCustomRoute}
                  className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3"
                >
                  {bookingCode ? (
                    <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-md text-xs text-emerald-900 dark:text-emerald-200 space-y-1">
                      <p className="font-semibold">
                        Maxsus marshrut uchun gid band qilindi ({bookingCode})
                      </p>
                      <p>
                        {activeService?.guideName} ({activeService?.phone}) tez orada bog'lanadi.
                      </p>
                    </div>
                  ) : (
                    <>
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        Tanlangan {selectedStops.length} ta bekat bo'yicha gid chaqirish
                      </p>
                      <input
                        type="text"
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder="Ism-sharifingiz"
                        required
                        className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="tel"
                          value={clientPhone}
                          onChange={(e) => setClientPhone(e.target.value)}
                          placeholder="+998 90 ..."
                          required
                          className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md"
                        />
                        <input
                          type="date"
                          value={tourDate}
                          onChange={(e) => setTourDate(e.target.value)}
                          required
                          className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <label htmlFor="rt-size" className="text-xs text-slate-600 dark:text-slate-300 shrink-0">
                          Sayyohlar soni:
                        </label>
                        <input
                          id="rt-size"
                          type="number"
                          min={1}
                          max={60}
                          value={groupSize}
                          onChange={(e) => setGroupSize(e.target.value)}
                          className="w-20 px-2.5 py-1.5 text-xs font-mono bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md tabular-nums"
                        />
                      </div>
                      {bookingError && <p className="text-xs text-red-700 dark:text-red-300">{bookingError}</p>}
                      <button
                        type="submit"
                        disabled={bookingSubmitting}
                        className="w-full py-2 text-xs font-medium text-white bg-blue-800 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-md cursor-pointer"
                      >
                        {bookingSubmitting ? 'Yuborilmoqda...' : 'Buyurtmani tasdiqlash'}
                      </button>
                    </>
                  )}
                </form>
              )}
            </div>

            {/* Saved User Routes List */}
            {savedRoutes.length > 0 && (
              <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg space-y-3">
                <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Saqlangan mualliflik marshrutlari ({savedRoutes.length})
                </h4>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {savedRoutes.map((rt) => {
                    const isOwner = Boolean(currentUser && rt.ownerId === currentUser.id);
                    return (
                      <div key={rt.id} className="py-3 flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">{rt.title}</p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {rt.authorName} · {rt.stopIds.length} ta bekat ·{' '}
                            <span className="font-mono tabular-nums">~{rt.estimatedKm} km</span> ·{' '}
                            {rt.language}
                          </p>
                          {publicStaff.some((st) => st.assignedRouteIds.includes(rt.id)) && (
                            <p className="text-[11px] font-medium text-blue-800 dark:text-blue-400">
                              Mas'ul xodim:{' '}
                              {publicStaff
                                .filter((st) => st.assignedRouteIds.includes(rt.id))
                                .map((st) => st.fullName)
                                .join(', ')}
                            </p>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setRouteTitle(rt.title);
                              setSelectedStopIds(rt.stopIds);
                              if (rt.guideServiceId) setSelectedServiceId(rt.guideServiceId);
                            }}
                            className="text-[11px] font-medium text-blue-800 dark:text-blue-400 hover:underline cursor-pointer"
                          >
                            Konstruktorda ochish
                          </button>
                        </div>
                        {isOwner && (
                          <button
                            type="button"
                            onClick={() => handleDeleteSavedRoute(rt.id)}
                            aria-label="Marshrutni o'chirish"
                            className="p-1.5 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-md cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
