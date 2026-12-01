import { useState, FormEvent, ChangeEvent } from 'react';
import {
  MapPin,
  Upload,
  LocateFixed,
  ExternalLink,
  Plus,
  Trash2,
  AlertCircle,
  Check,
  Image as ImageIcon,
} from 'lucide-react';
import { AuthUser, VolunteerSpotItem } from '../types/api';
import { ResilientImage } from './ResilientImage';

interface VolunteerSectionProps {
  spots: VolunteerSpotItem[];
  loading: boolean;
  currentUser: AuthUser | null;
  authToken: string | null;
  onSpotAdded: (spot: VolunteerSpotItem) => void;
  onSpotDeleted: (id: string) => void;
}

const REGION_FILTERS: Array<'Barchasi' | 'Namangan' | "Farg'ona" | 'Andijon'> = [
  'Barchasi',
  'Namangan',
  "Farg'ona",
  'Andijon',
];

const DEVELOPMENT_NEEDS = [
  "Yo'l ko'rsatkich va ekoturizm yo'lagi",
  'Tozalash va ekologik obodonlashtirish',
  "Tarixiy yodgorlikni o'rganish va targ'ibot",
  'Dam olish maskani va suratga tushish maydoni',
  'Yangi gid marshrutiga kiritish',
];

export function VolunteerSection({
  spots,
  loading,
  currentUser,
  authToken,
  onSpotAdded,
  onSpotDeleted,
}: VolunteerSectionProps) {
  const [regionFilter, setRegionFilter] = useState<'Barchasi' | 'Namangan' | "Farg'ona" | 'Andijon'>(
    'Barchasi'
  );
  const [showForm, setShowForm] = useState(false);

  // Submission form state (available for any ordinary user or visitor)
  const [authorName, setAuthorName] = useState(currentUser?.fullName || '');
  const [contactPhone, setContactPhone] = useState('');
  const [placeName, setPlaceName] = useState('');
  const [region, setRegion] = useState<'Namangan' | "Farg'ona" | 'Andijon'>('Namangan');
  const [district, setDistrict] = useState('');
  const [developmentNeed, setDevelopmentNeed] = useState(DEVELOPMENT_NEEDS[0]);
  const [description, setDescription] = useState('');

  // Photo state
  const [imageMode, setImageMode] = useState<'upload' | 'url'>('upload');
  const [imageUrl, setImageUrl] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  // Geolocation state
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [locationLabel, setLocationLabel] = useState('');
  const [mapUrl, setMapUrl] = useState('');
  const [locatingGps, setLocatingGps] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const visibleSpots =
    regionFilter === 'Barchasi' ? spots : spots.filter((s) => s.region === regionFilter);

  const handleUploadImage = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError(null);

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setFormError('Faqat JPG, PNG yoki WEBP formatidagi rasmlarni yuklash mumkin.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setFormError('Rasm hajmi 3 MB dan oshmasligi kerak.');
      return;
    }

    setUploadingImage(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error("Faylni o'qishda xatolik"));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/volunteer-spots/upload-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64, mimeType: file.type }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Rasmni yuklab bo'lmadi.");
        return;
      }
      setImageUrl(data.imageUrl);
    } catch {
      setFormError("Rasmni serverga yuborishda xatolik yuz berdi.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleCaptureGps = () => {
    setFormError(null);
    setGpsStatus(null);
    if (!navigator.geolocation) {
      setFormError(
        "Brauzeringiz GPS joylashuvni qo'llab-quvvatlamaydi. Koordinatalar yoki xarita havolasini qo'lda kiriting."
      );
      return;
    }

    setLocatingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        setLatitude(lat);
        setLongitude(lng);
        setMapUrl(`https://maps.google.com/?q=${lat},${lng}`);
        setGpsStatus(`GPS koordinata olindi: ${lat}, ${lng}`);
        setLocatingGps(false);
      },
      () => {
        setFormError(
          "Joylashuvni olishga ruxsat berilmadi yoki signal topilmadi. Xarita havolasi yoki koordinatalarni qo'lda yozing."
        );
        setLocatingGps(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmitSpot = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);
    setSubmitting(true);

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const res = await fetch('/api/volunteer-spots', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          authorName: currentUser ? currentUser.fullName : authorName,
          contactPhone,
          placeName,
          region,
          district,
          developmentNeed,
          description,
          imageUrl: imageUrl.trim() || null,
          latitude: latitude.trim() || null,
          longitude: longitude.trim() || null,
          locationLabel,
          mapUrl: mapUrl.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Taklifni yuborishda xatolik yuz berdi.");
        return;
      }

      onSpotAdded(data.spot);
      setPlaceName('');
      setDistrict('');
      setDescription('');
      setImageUrl('');
      setLatitude('');
      setLongitude('');
      setLocationLabel('');
      setMapUrl('');
      setGpsStatus(null);
      setShowForm(false);
      setFormSuccess(
        `"${data.spot.placeName}" joyi Volontyorlik xaritasiga qo'shildi. Akademiya jamoasi ko'rib chiqadi.`
      );
    } catch {
      setFormError("Server bilan bog'lanishda xatolik yuz berdi.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSpot = async (id: string) => {
    if (!authToken) return;
    try {
      const res = await fetch(`/api/volunteer-spots/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        onSpotDeleted(id);
      }
    } catch {
      // ignore transient error
    }
  };

  return (
    <section id="volontyorlik" className="py-20 sm:py-24 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-blue-800 dark:text-blue-400">
              Volontyorlik Harakati · “Unutilgan maskanlar — yangi kashfiyotlar”
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight [text-wrap:balance]">
              Hududingizdagi rivojlanishga muhtoj turistik joylarni kashf eting va ulashing.
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Har bir foydalanuvchi o'zi bilgan go'zal, tarixiy yoki e'tibordan chetda qolgan tabiat
              maskanining rasmini, tanishtiruv matnini va geolokatsiyasini joylashi mumkin.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowForm((prev) => !prev);
              setFormError(null);
              setFormSuccess(null);
            }}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-medium text-white bg-slate-900 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-md transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{showForm ? 'Formani yopish' : 'Yangi joy taklif qilish'}</span>
          </button>
        </div>

        {formSuccess && (
          <div className="mt-6 flex items-center gap-2 p-4 text-sm text-emerald-900 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-md">
            <Check className="w-4 h-4 shrink-0" />
            <span>{formSuccess}</span>
          </div>
        )}

        {/* Public Volunteer Submission Form */}
        {showForm && (
          <form
            onSubmit={handleSubmitSpot}
            className="mt-8 p-6 sm:p-8 bg-[#F8F9FA] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg space-y-6"
          >
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Turistik joyni taklif qilish (Rasm · Tanishtiruv · Geolokatsiya)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Barcha oddiy foydalanuvchilar uchun ochiq — ro'yxatdan o'tish shart emas.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                Bekor qilish
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {!currentUser && (
                <div>
                  <label htmlFor="vol-author" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                    Ismingiz
                  </label>
                  <input
                    id="vol-author"
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Sardor Olimov"
                    required
                    className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>
              )}

              <div className={currentUser ? 'md:col-span-2' : ''}>
                <label htmlFor="vol-place" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                  Turistik joy nomi
                </label>
                <input
                  id="vol-place"
                  type="text"
                  value={placeName}
                  onChange={(e) => setPlaceName(e.target.value)}
                  placeholder="Masalan: G'ova qishlog'idagi ko'hna g'or va buloq"
                  required
                  className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>

              <div>
                <label htmlFor="vol-region" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                  Viloyat
                </label>
                <select
                  id="vol-region"
                  value={region}
                  onChange={(e) =>
                    setRegion(e.target.value as 'Namangan' | "Farg'ona" | 'Andijon')
                  }
                  className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                >
                  <option value="Namangan">Namangan</option>
                  <option value="Farg'ona">Farg'ona</option>
                  <option value="Andijon">Andijon</option>
                </select>
              </div>

              <div>
                <label htmlFor="vol-district" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                  Tuman / Qishloq
                </label>
                <input
                  id="vol-district"
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="Masalan: Chust tumani, G'ova"
                  required
                  className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="vol-need" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                  Rivojlantirish uchun nima zarur?
                </label>
                <select
                  id="vol-need"
                  value={developmentNeed}
                  onChange={(e) => setDevelopmentNeed(e.target.value)}
                  className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                >
                  {DEVELOPMENT_NEEDS.map((need) => (
                    <option key={need} value={need}>
                      {need}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="vol-phone" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                  Telefon raqam (ixtiyoriy — faqat akademiya bog'lanishi uchun)
                </label>
                <input
                  id="vol-phone"
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+998 90 ..."
                  className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>
            </div>

            <div>
              <label htmlFor="vol-desc" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                Joy haqida tanishtiruv matni
              </label>
              <textarea
                id="vol-desc"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Bu joyning tarixiy yoki tabiiy jozibasi nimada, qaysi faslda borish qulay va volontyorlar yoki gidlar u yerda qanday ishlarni amalga oshirishi mumkin?"
                required
                className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>

            {/* Photo + Geolocation Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Photo Upload Box */}
              <div className="p-4 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-200">Joy rasmi</span>
                  <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-md">
                    <button
                      type="button"
                      onClick={() => setImageMode('upload')}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-sm cursor-pointer ${
                        imageMode === 'upload'
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Fayl yuklash</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageMode('url')}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-sm cursor-pointer ${
                        imageMode === 'url'
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>Rasm havolasi</span>
                    </button>
                  </div>
                </div>

                {imageMode === 'upload' ? (
                  <label className="flex flex-col items-center justify-center gap-2 px-4 py-6 border border-dashed border-slate-300 dark:border-slate-700 bg-[#F8F9FA] dark:bg-slate-900 rounded-md cursor-pointer hover:border-blue-700 dark:hover:border-blue-500 transition-colors text-center">
                    <Upload className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      {uploadingImage
                        ? 'Rasm yuklanmoqda...'
                        : 'Telefondan yoki kompyuterdan rasm yuklang (JPG, PNG, WEBP · max 3 MB)'}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleUploadImage}
                      className="sr-only"
                    />
                  </label>
                ) : (
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://... joy rasmining havolasi"
                    className="w-full px-3.5 py-2 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                )}

                {imageUrl && (
                  <div className="aspect-[16/9] max-h-48 w-full overflow-hidden rounded-md border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
                    <ResilientImage
                      src={imageUrl}
                      alt={placeName || 'Taklif etilayotgan joy rasmi'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              {/* Geolocation Box */}
              <div className="p-4 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    Geolokatsiya (Xarita nuqtasi)
                  </span>
                  <button
                    type="button"
                    onClick={handleCaptureGps}
                    disabled={locatingGps}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-900 dark:text-blue-200 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 rounded-md transition-colors cursor-pointer"
                  >
                    <LocateFixed className="w-3.5 h-3.5" />
                    <span>{locatingGps ? 'Aniqlanmoqda...' : 'GPS joylashuvni olish'}</span>
                  </button>
                </div>

                {gpsStatus && (
                  <p className="text-xs font-mono text-emerald-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-3 py-1.5 rounded-md tabular-nums">
                    {gpsStatus}
                  </p>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="vol-lat" className="block text-xs text-slate-600 dark:text-slate-300">
                      Kenglik (Latitude)
                    </label>
                    <input
                      id="vol-lat"
                      type="text"
                      value={latitude}
                      onChange={(e) => setLatitude(e.target.value)}
                      placeholder="41.005200"
                      className="mt-1 w-full px-3 py-2 text-xs font-mono bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md tabular-nums"
                    />
                  </div>
                  <div>
                    <label htmlFor="vol-lng" className="block text-xs text-slate-600 dark:text-slate-300">
                      Uzunlik (Longitude)
                    </label>
                    <input
                      id="vol-lng"
                      type="text"
                      value={longitude}
                      onChange={(e) => setLongitude(e.target.value)}
                      placeholder="71.672500"
                      className="mt-1 w-full px-3 py-2 text-xs font-mono bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="vol-mapurl" className="block text-xs text-slate-600 dark:text-slate-300">
                    Yoki Google Maps / Yandex / OpenStreetMap havolasi
                  </label>
                  <input
                    id="vol-mapurl"
                    type="url"
                    value={mapUrl}
                    onChange={(e) => setMapUrl(e.target.value)}
                    placeholder="https://maps.google.com/?q=..."
                    className="mt-1 w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md"
                  />
                </div>

                <div>
                  <label htmlFor="vol-loclabel" className="block text-xs text-slate-600 dark:text-slate-300">
                    Aniq mo'ljal (qishloq, yo'l, masofa)
                  </label>
                  <input
                    id="vol-loclabel"
                    type="text"
                    value={locationLabel}
                    onChange={(e) => setLocationLabel(e.target.value)}
                    placeholder="Masalan: G'ova markazidan 4 km shimolga, soy bo'yida"
                    className="mt-1 w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md"
                  />
                </div>
              </div>
            </div>

            {formError && (
              <div
                role="alert"
                className="flex items-center gap-2 p-3 text-sm text-red-800 dark:text-red-200 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-md"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting || uploadingImage}
                className="px-6 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:bg-slate-400 dark:disabled:bg-slate-700 rounded-md transition-colors cursor-pointer"
              >
                {submitting ? 'Yuborilmoqda...' : 'Volontyorlik joyini chop etish'}
              </button>
            </div>
          </form>
        )}

        {/* Filter Bar */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Volontyorlik joylarini viloyat bo'yicha saralash"
            className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-md"
          >
            {REGION_FILTERS.map((reg) => (
              <button
                key={reg}
                type="button"
                role="tab"
                aria-selected={regionFilter === reg}
                onClick={() => setRegionFilter(reg)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  regionFilter === reg
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {reg}
              </button>
            ))}
          </div>

          <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Taklif etilgan joylar: {visibleSpots.length} ta
          </span>
        </div>

        {/* Discovered Spots Grid */}
        {loading ? (
          <div className="mt-8 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            Volontyorlik joylari yuklanmoqda...
          </div>
        ) : visibleSpots.length === 0 ? (
          <div className="mt-8 p-10 text-center bg-[#F8F9FA] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm text-slate-600 dark:text-slate-300">
            Tanlangan viloyat bo'yicha hali takliflar yo'q. Birinchi bo'lib yangi turistik joyni
            ulashing!
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {visibleSpots.map((spot) => {
              const canDelete =
                currentUser?.role === 'admin' ||
                Boolean(currentUser && spot.ownerId === currentUser.id);
              const safeExternalMap =
                spot.mapUrl && spot.mapUrl.startsWith('https://') ? spot.mapUrl : null;

              return (
                <article
                  key={spot.id}
                  className="flex flex-col justify-between bg-[#F8F9FA] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden"
                >
                  <div>
                    {spot.imageUrl && (
                      <div className="aspect-[16/9] w-full overflow-hidden bg-slate-200 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-800">
                        <ResilientImage
                          src={spot.imageUrl}
                          alt={spot.placeName}
                          title={spot.placeName}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div className="p-6 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-slate-800 dark:text-slate-200">{spot.region}</span>
                          <span aria-hidden="true">·</span>
                          <span>{spot.district}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{spot.createdAt}</span>
                        </div>
                        <span className="font-medium text-blue-800 dark:text-blue-400">{spot.reviewStatus}</span>
                      </div>

                      <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                        {spot.placeName}
                      </h3>

                      <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        Rivojlantirish ehtiyoji: {spot.developmentNeed}
                      </p>

                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{spot.description}</p>
                    </div>
                  </div>

                  <div className="px-6 py-4 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="space-y-1 text-slate-600 dark:text-slate-300">
                      <div className="flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-blue-800 dark:text-blue-400 shrink-0 mt-0.5" />
                        <span>
                          {spot.locationLabel ||
                            (spot.latitude !== null && spot.longitude !== null
                              ? `${spot.latitude}, ${spot.longitude}`
                              : spot.district)}
                        </span>
                      </div>
                      {spot.latitude !== null && spot.longitude !== null && (
                        <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 pl-5 tabular-nums">
                          {spot.latitude}, {spot.longitude} · Muallif: {spot.authorName}
                        </p>
                      )}
                      {(spot.latitude === null || spot.longitude === null) && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 pl-5">
                          Muallif: {spot.authorName}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {safeExternalMap && (
                        <a
                          href={safeExternalMap}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-900 dark:text-blue-200 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 rounded-md transition-colors whitespace-nowrap"
                        >
                          <span>Xaritada ochish</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => handleDeleteSpot(spot.id)}
                          aria-label="Taklifni o'chirish"
                          className="p-1.5 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-md cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
