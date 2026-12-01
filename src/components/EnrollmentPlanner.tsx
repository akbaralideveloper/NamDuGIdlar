import { useState, useEffect, FormEvent } from 'react';
import { Check, ArrowRight, AlertCircle } from 'lucide-react';

interface EnrollmentPlannerProps {
  preselectedNote?: string;
}

type TrackKey = 'Gid (Ekskursiya yetakchisi)' | 'Tarjimon-gid' | "Yo'riqchi-yo'lboshchi";
type StudentCategory = 'NamDU Talabasi' | 'Tashqi Tinglovchi' | 'Turizm Xodimi';
type LanguageChoice = 'Ingliz tili' | 'Nemis tili' | 'Koreys tili' | 'Xitoy tili' | 'Rus / Arab tili';

const TRACK_DETAILS: Record<
  TrackKey,
  { weeks: number; fieldHours: number; baseFeeMillions: number }
> = {
  'Gid (Ekskursiya yetakchisi)': { weeks: 12, fieldHours: 48, baseFeeMillions: 2.4 },
  'Tarjimon-gid': { weeks: 16, fieldHours: 64, baseFeeMillions: 3.1 },
  "Yo'riqchi-yo'lboshchi": { weeks: 10, fieldHours: 56, baseFeeMillions: 2.2 },
};

const LANGUAGES: LanguageChoice[] = [
  'Ingliz tili',
  'Nemis tili',
  'Koreys tili',
  'Xitoy tili',
  'Rus / Arab tili',
];

export function EnrollmentPlanner({ preselectedNote }: EnrollmentPlannerProps) {
  const [track, setTrack] = useState<TrackKey>('Tarjimon-gid');
  const [status, setStatus] = useState<StudentCategory>('NamDU Talabasi');
  const [language, setLanguage] = useState<LanguageChoice>('Ingliz tili');

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [goal, setGoal] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedApp, setSubmittedApp] = useState<{
    applicationId: string;
    fullName: string;
    track: TrackKey;
    language: LanguageChoice;
    phone: string;
  } | null>(null);

  useEffect(() => {
    if (preselectedNote) {
      setGoal(`Amaliyot yo'nalishi qiziqishi: ${preselectedNote}. `);
    }
  }, [preselectedNote]);

  const details = TRACK_DETAILS[track];
  const discountRate = status === 'NamDU Talabasi' ? 0.6 : status === 'Turizm Xodimi' ? 0.85 : 1;
  const finalFee = (details.baseFeeMillions * discountRate).toFixed(2);

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = fullName.trim();
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 3) {
      setFormError("Iltimos, to'liq ism-sharifingizni kiriting.");
      return;
    }

    const digitsOnly = trimmedPhone.replace(/\D/g, '');
    if (digitsOnly.length < 9) {
      setFormError("Iltimos, amaldagi telefon raqamingizni kiriting (masalan: +998 90 123 45 67).");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setFormError("Iltimos, to'g'ri elektron pochta manzilini kiriting.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: trimmedName,
          phone: trimmedPhone,
          email: trimmedEmail,
          track,
          language,
          status,
          goal,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Arizani saqlashda xatolik yuz berdi.");
        return;
      }

      setSubmittedApp({
        applicationId: data.enrollment.id,
        fullName: trimmedName,
        track,
        language,
        phone: trimmedPhone,
      });
    } catch {
      setFormError("Server bilan bog'lanishda xatolik yuz berdi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="ariza" className="py-20 sm:py-24 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-blue-800 dark:text-blue-400">Qabul va Maslahat</p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight [text-wrap:balance]">
            O'quv yo'nalishini hisoblang va akademiyaga ariza topshiring.
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            NamDU Turizm va mehmondo'stlik yo'nalishi talabalari uchun 40% imtiyozli grant o'rinlari
            ajratilgan. Yo'nalishingizni tanlab, darhol dastlabki ro'yxatdan o'ting.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Interactive Track & Scholarship Estimator */}
          <div className="lg:col-span-5 p-6 sm:p-8 bg-[#F8F9FA] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg space-y-6">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Ta'lim Kalkulyatori
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Tanlangan yo'nalish va maqomga ko'ra dastur ko'rsatkichlari.
              </p>
            </div>

            <div className="space-y-2">
              <span className="block text-sm font-medium text-slate-800 dark:text-slate-200">Sertifikat Toifasi</span>
              <div className="grid grid-cols-1 gap-1.5 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-md">
                {(Object.keys(TRACK_DETAILS) as TrackKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTrack(key)}
                    className={`px-3 py-2 text-left text-xs font-medium rounded-sm transition-colors duration-150 cursor-pointer ${
                      track === key
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {key}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-sm font-medium text-slate-800 dark:text-slate-200">Tinglovchi Maqomi</span>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-md">
                {(['NamDU Talabasi', 'Tashqi Tinglovchi', 'Turizm Xodimi'] as StudentCategory[]).map(
                  (cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setStatus(cat)}
                      className={`px-2 py-2 text-xs font-medium rounded-sm transition-colors duration-150 truncate cursor-pointer ${
                        status === cat
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {cat === 'NamDU Talabasi'
                        ? 'NamDU'
                        : cat === 'Tashqi Tinglovchi'
                          ? 'Tashqi'
                          : 'Soha xodimi'}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="language-select" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                Asosiy Ekskursiya Tili
              </label>
              <select
                id="language-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageChoice)}
                className="w-full px-3 py-2 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-3">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Muddat</p>
                <p className="mt-1 font-mono text-base font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {details.weeks} hafta
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Dala amaliyoti</p>
                <p className="mt-1 font-mono text-base font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {details.fieldHours} soat
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">To'lov (grant bilan)</p>
                <p className="mt-1 font-mono text-base font-semibold text-blue-800 dark:text-blue-400 tabular-nums">
                  {finalFee} mln
                </p>
              </div>
            </div>
          </div>

          {/* Validated Application Form */}
          <div className="lg:col-span-7 p-6 sm:p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
            {submittedApp ? (
              <div className="py-8 space-y-5">
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                  <Check className="w-5 h-5" />
                  <span>Arizangiz qabul qilindi</span>
                </div>
                <h3 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-100">
                  Tabriklaymiz, {submittedApp.fullName}!
                </h3>
                <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                  Siz <span className="font-medium text-slate-900 dark:text-slate-100">{submittedApp.track}</span> (
                  {submittedApp.language}) guruhi uchun dastlabki ro'yxatdan o'tdingiz. Akademiya
                  koordinatori <span className="font-mono text-slate-900 dark:text-slate-100">{submittedApp.phone}</span>{' '}
                  raqami orqali suhbat va guruh jadvalini ma'lum qiladi.
                </p>
                <div className="p-4 bg-[#F8F9FA] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-md flex flex-wrap items-center justify-between gap-4 text-sm">
                  <div>
                    <span className="text-slate-500 dark:text-slate-400">Ariza raqami: </span>
                    <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                      {submittedApp.applicationId}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedApp(null);
                      setFullName('');
                      setPhone('');
                      setEmail('');
                      setGoal('');
                    }}
                    className="text-sm font-medium text-blue-800 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    Yangi ariza topshirish
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="applicant-name" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                      To'liq Ism-Sharif (F.I.Sh.)
                    </label>
                    <input
                      id="applicant-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Azizbek Mamajonov"
                      required
                      className="mt-1.5 w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-blue-700"
                    />
                  </div>
                  <div>
                    <label htmlFor="applicant-phone" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                      Telefon Raqam
                    </label>
                    <input
                      id="applicant-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+998 90 123 45 67"
                      required
                      className="mt-1.5 w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-blue-700"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="applicant-email" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                    Elektron Pochta
                  </label>
                  <input
                    id="applicant-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="talaba@namdu.uz"
                    required
                    className="mt-1.5 w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-blue-700"
                  />
                </div>

                <div>
                  <label htmlFor="applicant-goal" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                    Til darajangiz va qiziqqan marshrutlaringiz
                  </label>
                  <textarea
                    id="applicant-goal"
                    rows={4}
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    placeholder="Masalan: NamDU 2-kurs talabasiman, ingliz tili B2 darajada, Axsikent va Chodak yo'nalishlarida ishlashni xohlayman."
                    className="mt-1.5 w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700 focus:border-blue-700"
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

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Tanlangan paket: {track} · {language} · {finalFee} mln so'm
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:bg-slate-400 dark:disabled:bg-slate-700 rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-700"
                  >
                    <span>{submitting ? 'Yuborilmoqda...' : 'Arizani yuborish'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
