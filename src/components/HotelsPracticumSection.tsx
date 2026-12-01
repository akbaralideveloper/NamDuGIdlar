import { useState, useEffect, FormEvent } from 'react';
import {
  Building2,
  MapPin,
  Search,
  Briefcase,
  Check,
  AlertCircle,
  X,
  ArrowRight,
} from 'lucide-react';
import { AuthUser } from '../types/api';
import { HotelCategory, NAMANGAN_HOTELS, NamanganHotel } from '../data/namanganHotels';

interface HotelsPracticumSectionProps {
  currentUser: AuthUser | null;
  authToken: string | null;
  practicumCounts: Record<string, number>;
  totalPracticums: number;
  onPracticumSubmitted: (hotelId: string) => void;
}

type FilterCategory = 'Barchasi' | HotelCategory;

const CATEGORIES: FilterCategory[] = [
  'Barchasi',
  'Biznes va 4★',
  'Butik va Plaza',
  'Shahar mehmonxonasi',
  'Sanatoriya va Dam olish',
  'Mehmon uyi',
];

const LANGUAGE_CHOICES = ["O'zbek", 'Ingliz', 'Rus', 'Nemis', 'Koreys', 'Xitoy', 'Arab'];

export function HotelsPracticumSection({
  currentUser,
  authToken,
  practicumCounts,
  totalPracticums,
  onPracticumSubmitted,
}: HotelsPracticumSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('Barchasi');
  const [selectedHotel, setSelectedHotel] = useState<NamanganHotel | null>(null);

  // Practicum Application Form state
  const [hotelId, setHotelId] = useState(NAMANGAN_HOTELS[0].id);
  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(currentUser?.email.includes('@') ? currentUser.email : '');
  const [studyGroup, setStudyGroup] = useState("NamDU · Turizm va mehmondo'stlik, 3-kurs");
  const [preferredRole, setPreferredRole] = useState(NAMANGAN_HOTELS[0].practicumRoles[0]);
  const [startDate, setStartDate] = useState('');
  const [durationWeeks, setDurationWeeks] = useState('4');
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(["O'zbek", 'Ingliz']);
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    applicationId: string;
    hotelName: string;
    preferredRole: string;
    createdAt: string;
  } | null>(null);

  useEffect(() => {
    if (currentUser?.fullName && !fullName) {
      setFullName(currentUser.fullName);
    }
    if (currentUser?.email.includes('@') && !email) {
      setEmail(currentUser.email);
    }
  }, [currentUser, fullName, email]);

  const activeHotelForForm =
    NAMANGAN_HOTELS.find((h) => h.id === hotelId) || NAMANGAN_HOTELS[0];

  const openPracticumModal = (hotel: NamanganHotel) => {
    setSelectedHotel(hotel);
    setHotelId(hotel.id);
    setPreferredRole(hotel.practicumRoles[0] || 'Front Office (Resepshn)');
    setFormError(null);
    setReceipt(null);
  };

  const handleSelectHotelInForm = (nextId: string) => {
    setHotelId(nextId);
    const found = NAMANGAN_HOTELS.find((h) => h.id === nextId);
    if (found && found.practicumRoles.length > 0) {
      setPreferredRole(found.practicumRoles[0]);
    }
  };

  const toggleLanguage = (lang: string) => {
    setSelectedLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const res = await fetch('/api/hotel-practicums', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          hotelId: activeHotelForForm.id,
          hotelName: activeHotelForForm.name,
          fullName,
          phone,
          email,
          studyGroup,
          preferredRole,
          startDate,
          durationWeeks: Number(durationWeeks),
          languages: selectedLanguages.length > 0 ? selectedLanguages : ["O'zbek"],
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Ma'lumotni saqlashda xatolik yuz berdi.");
        return;
      }

      setReceipt({
        applicationId: data.applicationId,
        hotelName: data.hotelName,
        preferredRole: data.preferredRole,
        createdAt: data.createdAt,
      });
      onPracticumSubmitted(activeHotelForForm.id);
      setNotes('');
    } catch {
      setFormError("Server bilan bog'lanishda xatolik yuz berdi.");
    } finally {
      setSubmitting(false);
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleHotels = NAMANGAN_HOTELS.filter((hotel) => {
    const matchesCat = selectedCategory === 'Barchasi' || hotel.category === selectedCategory;
    if (!matchesCat) return false;
    if (!normalizedQuery) return true;
    return (
      hotel.name.toLowerCase().includes(normalizedQuery) ||
      hotel.district.toLowerCase().includes(normalizedQuery) ||
      hotel.address.toLowerCase().includes(normalizedQuery) ||
      hotel.summary.toLowerCase().includes(normalizedQuery)
    );
  });

  return (
    <section
      id="mehmonxonalar"
      className="py-14 sm:py-16 bg-white dark:bg-slate-950 transition-colors"
    >
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-blue-800 dark:text-blue-400">
              Mehmonxona Xizmati va Amaliyot Bazasi
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight [text-wrap:balance]">
              Namangan mehmonxonalari, sanatoriylari va oilaviy mehmon uylari katalogi.
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Sayyohlar uchun Namangan shahri va tumanlaridagi 34 ta asosiy joylashtirish maskani
              haqida boshlang‘ich ma’lumotlar hamda talabalar uchun bevosita mehmonxonada amaliyot
              o‘tashga ariza qoldirish tizimi.
            </p>
          </div>

          <button
            type="button"
            onClick={() => openPracticumModal(NAMANGAN_HOTELS[0])}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-md transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto cursor-pointer"
          >
            <Briefcase className="w-4 h-4" />
            <span>Amaliyot uchun ma’lumot qoldirish</span>
          </button>
        </div>

        {/* Summary Metrics Strip */}
        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-6">
          <div>
            <p className="font-mono text-xl font-medium text-slate-900 dark:text-slate-100 tabular-nums">
              {NAMANGAN_HOTELS.length} ta
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Namangandagi mehmonxona va mehmon uylari
            </p>
          </div>
          <div>
            <p className="font-mono text-xl font-medium text-slate-900 dark:text-slate-100 tabular-nums">
              5 toifa
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              4★ biznes, butik, shahar, sanatoriya va guest house
            </p>
          </div>
          <div>
            <p className="font-mono text-xl font-medium text-slate-900 dark:text-slate-100 tabular-nums">
              {totalPracticums} ta
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Yuborilgan amaliyot so‘rovlari
            </p>
          </div>
          <div>
            <p className="font-mono text-xl font-medium text-slate-900 dark:text-slate-100 tabular-nums">
              Front Desk · Gid
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Resepshn, bronlash, F&B va gid-konsyerj yo‘nalishlari
            </p>
          </div>
        </div>

        {/* Search & Category Controls */}
        <div className="mt-8 p-4 sm:p-5 bg-[#F8F9FA] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative w-full lg:max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Mehmonxona nomi, ko‘cha yoki tuman bo‘yicha qidirish..."
              aria-label="Mehmonxonalar bo'yicha qidirish"
              className="w-full pl-9 pr-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
            />
          </div>

          <div
            role="tablist"
            aria-label="Mehmonxona toifalari"
            className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-md"
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Result Count */}
        <p className="mt-5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
          Ko‘rsatilmoqda: {visibleHotels.length} / {NAMANGAN_HOTELS.length} ta maskan
        </p>

        {/* Hotels Grid */}
        {visibleHotels.length === 0 ? (
          <div className="mt-6 p-10 bg-[#F8F9FA] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-center space-y-2">
            <p className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Qidiruv bo‘yicha mehmonxona topilmadi
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Boshqa nom kiriting yoki toifa filtrini &ldquo;Barchasi&rdquo; holatiga qaytaring.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleHotels.map((hotel, index) => {
              const appliedCount = practicumCounts[hotel.id] || 0;
              return (
                <article
                  key={hotel.id}
                  className="bg-[#F8F9FA] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 flex flex-col justify-between gap-5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-slate-400 dark:text-slate-500 tabular-nums">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-blue-800 dark:text-blue-400">
                          {hotel.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{hotel.district}</span>
                      </div>
                      {appliedCount > 0 && (
                        <span className="font-mono text-emerald-800 dark:text-emerald-400 tabular-nums">
                          {appliedCount} ta ariza
                        </span>
                      )}
                    </div>

                    <div className="flex items-start gap-2.5">
                      <Building2 className="w-4 h-4 text-slate-700 dark:text-slate-300 shrink-0 mt-1" />
                      <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                        {hotel.name}
                      </h3>
                    </div>

                    <p className="flex items-start gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <span>{hotel.address}</span>
                    </p>

                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {hotel.summary}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                    <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
                      <p>
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          Amaliyot:
                        </span>{' '}
                        {hotel.practicumRoles.join(' · ')}
                      </p>
                      <p>
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          Tillar:
                        </span>{' '}
                        {hotel.languagesFocus.join(', ')}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => openPracticumModal(hotel)}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-md transition-colors cursor-pointer"
                    >
                      <span>Amaliyot uchun ma’lumot qoldirish</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Practicum Application Modal */}
      {selectedHotel && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="practicum-modal-title"
          onClick={() => setSelectedHotel(null)}
        >
          <div
            className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden shadow-xl my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-[#F8F9FA] dark:bg-slate-800/70">
              <div>
                <p className="text-xs font-medium text-blue-800 dark:text-blue-400">
                  Mehmonxonada amaliyot o‘tash so‘rovi
                </p>
                <h3
                  id="practicum-modal-title"
                  className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100"
                >
                  {activeHotelForForm.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedHotel(null)}
                aria-label="Oynani yopish"
                className="inline-flex items-center justify-center w-9 h-9 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {receipt ? (
              <div className="p-6 sm:p-8 space-y-5">
                <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-semibold text-base">
                  <Check className="w-5 h-5" />
                  <span>Amaliyot ma’lumotingiz muvaffaqiyatli qabul qilindi</span>
                </div>

                <div className="p-5 bg-[#F8F9FA] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md space-y-2 text-sm text-slate-700 dark:text-slate-300">
                  <p>
                    Ariza raqami:{' '}
                    <span className="font-mono font-semibold text-slate-900 dark:text-white">
                      {receipt.applicationId}
                    </span>
                  </p>
                  <p>
                    Mehmonxona: <span className="font-medium">{receipt.hotelName}</span>
                  </p>
                  <p>
                    Yo‘nalish: <span className="font-medium">{receipt.preferredRole}</span>
                  </p>
                  <p>
                    Sana: <span className="font-mono text-xs">{receipt.createdAt}</span>
                  </p>
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Ma’lumotlaringiz Akademiya ma’muriyatiga yuborildi. Koordinatorlarimiz mehmonxona
                  bilan kelishilgan holda sizga amaliyot yo‘llanmasi bo‘yicha aloqaga chiqadilar.
                </p>

                <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setReceipt(null)}
                    className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 rounded-md hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    Yana ariza qoldirish
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedHotel(null)}
                    className="px-5 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-md cursor-pointer"
                  >
                    Yopish
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="prac-hotel"
                      className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                    >
                      Tanlangan mehmonxona
                    </label>
                    <select
                      id="prac-hotel"
                      value={hotelId}
                      onChange={(e) => handleSelectHotelInForm(e.target.value)}
                      className="mt-1 w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                    >
                      {NAMANGAN_HOTELS.map((h) => (
                        <option key={h.id} value={h.id}>
                          {h.name} ({h.district})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="prac-role"
                      className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                    >
                      Amaliyot yo‘nalishi
                    </label>
                    <select
                      id="prac-role"
                      value={preferredRole}
                      onChange={(e) => setPreferredRole(e.target.value)}
                      className="mt-1 w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                    >
                      {activeHotelForForm.practicumRoles.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                      <option value="Umumiy mehmonxona amaliyoti">
                        Umumiy mehmonxona amaliyoti
                      </option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="prac-name"
                      className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                    >
                      To‘liq ism-sharifingiz
                    </label>
                    <input
                      id="prac-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Masalan: Jasurbek Abdullayev"
                      required
                      className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="prac-phone"
                      className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                    >
                      Telefon raqam
                    </label>
                    <input
                      id="prac-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+998 90 123 45 67"
                      required
                      className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="prac-email"
                      className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                    >
                      Elektron pochta
                    </label>
                    <input
                      id="prac-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ism@namdu.uz"
                      required
                      className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="prac-group"
                      className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                    >
                      O‘qish joyi / Kurs / Guruh
                    </label>
                    <input
                      id="prac-group"
                      type="text"
                      value={studyGroup}
                      onChange={(e) => setStudyGroup(e.target.value)}
                      placeholder="NamDU · Turizm, 3-kurs"
                      required
                      className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="prac-date"
                      className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                    >
                      Boshlanish sanasi
                    </label>
                    <input
                      id="prac-date"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      required
                      className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="prac-weeks"
                      className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                    >
                      Amaliyot muddati (hafta)
                    </label>
                    <select
                      id="prac-weeks"
                      value={durationWeeks}
                      onChange={(e) => setDurationWeeks(e.target.value)}
                      className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                    >
                      <option value="2">2 hafta (tanishuv amaliyoti)</option>
                      <option value="4">4 hafta (asosiy ishlab chiqarish amaliyoti)</option>
                      <option value="8">8 hafta (diplom oldi amaliyoti)</option>
                      <option value="12">12 hafta (mavsumiy stajirovka)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <span className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5">
                    Biladigan tillaringiz
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {LANGUAGE_CHOICES.map((lang) => {
                      const active = selectedLanguages.includes(lang);
                      return (
                        <button
                          key={lang}
                          type="button"
                          onClick={() => toggleLanguage(lang)}
                          className={`px-2.5 py-1 text-xs rounded-md border transition-colors cursor-pointer ${
                            active
                              ? 'bg-slate-900 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-600'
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
                  <label
                    htmlFor="prac-notes"
                    className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                  >
                    Qo‘shimcha ma’lumot va ko‘nikmalar (ixtiyoriy)
                  </label>
                  <textarea
                    id="prac-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Masalan: IELTS 6.5 sertifikatim bor, resepshn dasturlari bilan ishlaganman..."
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

                <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setSelectedHotel(null)}
                    className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 rounded-md hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    Bekor qilish
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:bg-slate-400 dark:disabled:bg-slate-700 rounded-md transition-colors cursor-pointer"
                  >
                    {submitting ? 'Yuborilmoqda...' : 'Ma’lumotni yuborish'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
