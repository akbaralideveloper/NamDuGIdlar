import { useState, FormEvent } from 'react';
import { Plus, Trash2, Check, X, AlertCircle, Calendar } from 'lucide-react';
import { AuthUser, GuideServiceItem, PublicStaffAssignment } from '../types/api';

interface GuideServicesSectionProps {
  services: GuideServiceItem[];
  publicStaff?: PublicStaffAssignment[];
  loading: boolean;
  currentUser: AuthUser | null;
  authToken: string | null;
  onRequireAuth: (message: string) => void;
  onServiceAdded: (service: GuideServiceItem) => void;
  onServiceDeleted: (id: string) => void;
}

type SpecialtyFilter = 'Barchasi' | 'Madaniy va tarixiy' | 'Tarjimon-gid' | 'Ekoturizm';

const SPECIALTY_FILTERS: SpecialtyFilter[] = [
  'Barchasi',
  'Tarjimon-gid',
  'Madaniy va tarixiy',
  'Ekoturizm',
];

const LANGUAGE_OPTIONS = ["O'zbek", 'Ingliz', 'Rus', 'Nemis', 'Koreys', 'Xitoy', 'Arab'];

export function GuideServicesSection({
  services,
  publicStaff = [],
  loading,
  currentUser,
  authToken,
  onRequireAuth,
  onServiceAdded,
  onServiceDeleted,
}: GuideServicesSectionProps) {
  const [filter, setFilter] = useState<SpecialtyFilter>('Barchasi');
  const [showAddForm, setShowAddForm] = useState(false);

  // Add service form state
  const [title, setTitle] = useState('');
  const [specialty, setSpecialty] = useState<'Madaniy va tarixiy' | 'Tarjimon-gid' | 'Ekoturizm'>(
    'Tarjimon-gid'
  );
  const [selectedLangs, setSelectedLangs] = useState<string[]>(["O'zbek", 'Ingliz']);
  const [district, setDistrict] = useState('Namangan shahri · Axsikent');
  const [dailyRateUzs, setDailyRateUzs] = useState('650000');
  const [phone, setPhone] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Booking modal state
  const [bookingService, setBookingService] = useState<GuideServiceItem | null>(null);
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [tourDate, setTourDate] = useState('');
  const [groupSize, setGroupSize] = useState('4');
  const [notes, setNotes] = useState('');
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingSuccessId, setBookingSuccessId] = useState<string | null>(null);
  const [bookingSubmitting, setBookingSubmitting] = useState(false);

  const visibleServices =
    filter === 'Barchasi' ? services : services.filter((s) => s.specialty === filter);

  const handleOpenAdd = () => {
    if (!currentUser || !authToken) {
      onRequireAuth("Yangi gid xizmati qo'shish uchun avval tizimga kiring yoki ro'yxatdan o'ting.");
      return;
    }
    setShowAddForm((prev) => !prev);
    setFormError(null);
  };

  const toggleLanguage = (lang: string) => {
    setSelectedLangs((prev) =>
      prev.includes(lang) ? prev.filter((item) => item !== lang) : [...prev, lang]
    );
  };

  const handleCreateService = async (e: FormEvent) => {
    e.preventDefault();
    if (!authToken) {
      onRequireAuth("Davom etish uchun hisobingizga kiring.");
      return;
    }
    setFormError(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/services', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          title,
          specialty,
          languages: selectedLangs,
          district,
          dailyRateUzs: Number(dailyRateUzs),
          phone,
          description,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Xizmatni saqlashda xatolik yuz berdi.");
        return;
      }
      onServiceAdded(data.service);
      setTitle('');
      setPhone('');
      setDescription('');
      setShowAddForm(false);
    } catch {
      setFormError("Server bilan aloqa o'rnatib bo'lmadi.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteService = async (id: string) => {
    if (!authToken) return;
    try {
      const res = await fetch(`/api/services/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });
      if (res.ok) {
        onServiceDeleted(id);
      }
    } catch {
      // ignore transient network errors
    }
  };

  const handleSubmitBooking = async (e: FormEvent) => {
    e.preventDefault();
    if (!bookingService) return;
    setBookingError(null);
    setBookingSubmitting(true);

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId: bookingService.id,
          clientName,
          clientPhone,
          tourDate,
          groupSize: Number(groupSize),
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBookingError(data.error || "Buyurtmani yuborishda xatolik yuz berdi.");
        return;
      }
      setBookingSuccessId(data.booking.id);
    } catch {
      setBookingError("Server bilan bog'lanishda xatolik yuz berdi.");
    } finally {
      setBookingSubmitting(false);
    }
  };

  return (
    <section id="gid-xizmati" className="py-20 sm:py-24 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-blue-800 dark:text-blue-400">Gid Xizmati va Buyurtma</p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight [text-wrap:balance]">
              Namangan va qo'shni hududlar bo'yicha sertifikatlangan gidlar.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="tablist"
              aria-label="Gid xizmatlarini saralash"
              className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-md overflow-x-auto max-w-full"
            >
              {SPECIALTY_FILTERS.map((item) => (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={filter === item}
                  onClick={() => setFilter(item)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filter === item
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleOpenAdd}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Gid xizmati qo'shish</span>
            </button>
          </div>
        </div>

        {/* Inline Add Guide Service Form (Authenticated Users) */}
        {showAddForm && (
          <form
            onSubmit={handleCreateService}
            className="mt-8 p-6 sm:p-8 bg-[#F8F9FA] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg space-y-5"
          >
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Yangi gid xizmati e'lonini joylash
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Muallif: {currentUser?.fullName} ({currentUser?.email})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                Bekor qilish
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label htmlFor="srv-title" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                  Xizmat sarlavhasi
                </label>
                <input
                  id="srv-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Masalan: Axsikent va Chust bo'yicha ingliz tilli gid"
                  required
                  className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>

              <div>
                <label htmlFor="srv-specialty" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                  Yo'nalish toifasi
                </label>
                <select
                  id="srv-specialty"
                  value={specialty}
                  onChange={(e) =>
                    setSpecialty(
                      e.target.value as 'Madaniy va tarixiy' | 'Tarjimon-gid' | 'Ekoturizm'
                    )
                  }
                  className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                >
                  <option value="Tarjimon-gid">Tarjimon-gid</option>
                  <option value="Madaniy va tarixiy">Madaniy va tarixiy</option>
                  <option value="Ekoturizm">Ekoturizm</option>
                </select>
              </div>

              <div>
                <label htmlFor="srv-district" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                  Hudud / Marshrut
                </label>
                <input
                  id="srv-district"
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="Namangan shahri · Chodak"
                  required
                  className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="srv-rate" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                    Kunlik narx (so'm)
                  </label>
                  <input
                    id="srv-rate"
                    type="number"
                    min={100000}
                    step={50000}
                    value={dailyRateUzs}
                    onChange={(e) => setDailyRateUzs(e.target.value)}
                    required
                    className="mt-1 w-full px-3.5 py-2 text-sm font-mono bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700 tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="srv-phone" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                    Telefon raqam
                  </label>
                  <input
                    id="srv-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+998 90 123 45 67"
                    required
                    className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>
              </div>
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-2">
                Ekskursiya tillari
              </span>
              <div className="flex flex-wrap gap-2">
                {LANGUAGE_OPTIONS.map((lang) => {
                  const active = selectedLangs.includes(lang);
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => toggleLanguage(lang)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        active
                          ? 'bg-slate-900 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-500'
                          : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="srv-desc" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                Tajriba va xizmat tafsiloti
              </label>
              <textarea
                id="srv-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Sertifikat raqami, qaysi obyektlarda ishlashingiz va guruhlar hajmi haqida qisqacha yozing."
                required
                className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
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
                disabled={submitting}
                className="px-5 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:bg-slate-400 dark:disabled:bg-slate-700 rounded-md transition-colors cursor-pointer"
              >
                {submitting ? 'Saqlanmoqda...' : "Xizmatni e'lon qilish"}
              </button>
            </div>
          </form>
        )}

        {/* Guide Services List */}
        {loading ? (
          <div className="mt-10 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            Gid xizmatlari yuklanmoqda...
          </div>
        ) : visibleServices.length === 0 ? (
          <div className="mt-10 p-10 text-center bg-[#F8F9FA] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm text-slate-600 dark:text-slate-300">
            Tanlangan toifa bo'yicha hozircha e'lonlar mavjud emas.
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleServices.map((service) => {
              const canDelete =
                currentUser?.role === 'admin' ||
                Boolean(currentUser && service.ownerId === currentUser.id);
              return (
                <article
                  key={service.id}
                  className="flex flex-col justify-between p-6 bg-[#F8F9FA] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg space-y-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>
                        {service.specialty}
                        {service.verified ? ' · Tasdiqlangan' : ''}
                      </span>
                      <span className="font-mono font-semibold text-blue-800 dark:text-blue-400 tabular-nums">
                        {service.dailyRateUzs.toLocaleString()} so'm/kun
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                      {service.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                      <span className="font-medium text-slate-800 dark:text-slate-200">{service.guideName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{service.district}</span>
                    </div>

                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{service.description}</p>
                    {publicStaff.some((st) => st.assignedServiceIds.includes(service.id)) && (
                      <p className="text-xs text-blue-800 dark:text-blue-400">
                        Mas'ul xodim:{' '}
                        <span className="font-medium">
                          {publicStaff
                            .filter((st) => st.assignedServiceIds.includes(service.id))
                            .map((st) => `${st.fullName} (${st.position})`)
                            .join(', ')}
                        </span>
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>Tillar: {service.languages.join(' · ')}</span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setBookingService(service);
                          setBookingSuccessId(null);
                          setBookingError(null);
                        }}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Gidni band qilish</span>
                      </button>

                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => handleDeleteService(service.id)}
                          aria-label="Xizmatni o'chirish"
                          className="inline-flex items-center justify-center p-2 text-red-700 dark:text-red-300 bg-white dark:bg-slate-800 border border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-950/60 rounded-md transition-colors cursor-pointer"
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

      {/* Quick Guide Booking Modal */}
      {bookingService && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setBookingService(null)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-[#F8F9FA] dark:bg-slate-800/60">
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Gid xizmatini band qilish
              </h3>
              <button
                type="button"
                onClick={() => setBookingService(null)}
                className="inline-flex items-center justify-center w-9 h-9 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {bookingSuccessId ? (
              <div className="p-6 space-y-4">
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                  <Check className="w-5 h-5" />
                  <span>Buyurtma qabul qilindi</span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Gid <span className="font-medium text-slate-900 dark:text-slate-100">{bookingService.guideName}</span>{' '}
                  (<span className="font-mono">{bookingService.phone}</span>) sizning{' '}
                  <span className="font-mono">{tourDate}</span> sanasidagi so'rovingiz bo'yicha tez
                  orada bog'lanadi.
                </p>
                <div className="p-3 bg-[#F8F9FA] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-md text-xs text-slate-700 dark:text-slate-300">
                  Buyurtma kodi:{' '}
                  <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">{bookingSuccessId}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setBookingService(null)}
                  className="w-full py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-md cursor-pointer"
                >
                  Yopish
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitBooking} className="p-6 space-y-4">
                <div className="p-3 bg-[#F8F9FA] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-md text-xs text-slate-700 dark:text-slate-300">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">{bookingService.guideName}</p>
                  <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                    {bookingService.title} · {bookingService.dailyRateUzs.toLocaleString()} so'm/kun
                  </p>
                </div>

                <div>
                  <label htmlFor="bk-name" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                    Buyurtmachi ismi
                  </label>
                  <input
                    id="bk-name"
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    required
                    placeholder="Akmaljon Rustamov"
                    className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="bk-phone" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                      Telefon
                    </label>
                    <input
                      id="bk-phone"
                      type="tel"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      required
                      placeholder="+998 90 ..."
                      className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                    />
                  </div>
                  <div>
                    <label htmlFor="bk-date" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                      Sana
                    </label>
                    <input
                      id="bk-date"
                      type="date"
                      value={tourDate}
                      onChange={(e) => setTourDate(e.target.value)}
                      required
                      className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="bk-size" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                    Sayyohlar soni
                  </label>
                  <input
                    id="bk-size"
                    type="number"
                    min={1}
                    max={60}
                    value={groupSize}
                    onChange={(e) => setGroupSize(e.target.value)}
                    required
                    className="mt-1 w-full px-3.5 py-2 text-sm font-mono bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700 tabular-nums"
                  />
                </div>

                <div>
                  <label htmlFor="bk-notes" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                    Izoh (ixtiyoriy)
                  </label>
                  <textarea
                    id="bk-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Til talabi yoki boshlanish manzili"
                    className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>

                {bookingError && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 p-3 text-xs text-red-800 dark:text-red-200 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-md"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{bookingError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={bookingSubmitting}
                  className="w-full py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:bg-slate-400 dark:disabled:bg-slate-700 rounded-md cursor-pointer"
                >
                  {bookingSubmitting ? 'Yuborilmoqda...' : 'Band qilishni tasdiqlash'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
