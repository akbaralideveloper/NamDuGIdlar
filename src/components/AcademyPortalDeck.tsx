import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  GraduationCap,
  Users,
  Compass,
  Map as MapIcon,
  Building2,
  HeartHandshake,
  Award,
  ShieldCheck,
} from 'lucide-react';
import { AppView } from '../types/api';
import { ResilientImage } from './ResilientImage';
import { HERO_ACADEMY_MEDIA } from '../data/academyData';
import { NAMANGAN_HOTELS } from '../data/namanganHotels';

interface AcademyPortalDeckProps {
  onNavigate: (view: AppView, anchorId?: string) => void;
  servicesCount: number;
  staffCount: number;
  savedRoutesCount: number;
  volunteerCount: number;
  practicumTotal: number;
  latestVolunteerPhoto?: string | null;
  isAdmin: boolean;
}

type PortalModuleId = Exclude<AppView, 'home' | 'admin'>;

interface PortalModuleConfig {
  id: PortalModuleId;
  index: string;
  title: string;
  shortSubtitle: string;
  metricText: string;
  summary: string;
  highlights: string[];
  imageUrl: string;
  imageAlt: string;
  ctaLabel: string;
  secondaryAction?: {
    label: string;
    anchorId: string;
  };
  icon: typeof GraduationCap;
}

export function AcademyPortalDeck({
  onNavigate,
  servicesCount,
  staffCount,
  savedRoutesCount,
  volunteerCount,
  practicumTotal,
  latestVolunteerPhoto,
  isAdmin,
}: AcademyPortalDeckProps) {
  const [previewId, setPreviewId] = useState<PortalModuleId>('programs');

  const modules: PortalModuleConfig[] = [
    {
      id: 'programs',
      index: '01',
      title: "Ta'lim Dasturlari",
      shortSubtitle: '10–16 haftalik sertifikat tayyorlov modullari',
      metricText: '4 ta dastur · Krems (Avstriya) hamkorligi',
      summary:
        "Namangan davlat universitetining Turizm qo'mitasi standartlari va Avstriyaning Krems universiteti tajribasi asosida tuzilgan gid, tarjimon-gid hamda ekoturizm yo'riqchisi o'quv dasturlari.",
      highlights: [
        '2026-yilgi Yagona ekskursiya matnlari moduli',
        'B2–C1 xorijiy tillar sinxron tarjima amaliyoti',
        'Davlat attestatsiyasi va ID-reyestrga tayyorlov',
      ],
      imageUrl: HERO_ACADEMY_MEDIA.imageUrl,
      imageAlt: HERO_ACADEMY_MEDIA.imageAlt,
      ctaLabel: "Dasturlarni ko'rish",
      icon: GraduationCap,
    },
    {
      id: 'guides',
      index: '02',
      title: 'Gid Xizmati va Xodimlar',
      shortSubtitle: "Yo'nalishlar bo'yicha gid buyurtma va xodim qo'shish",
      metricText: `${servicesCount} ta gid xizmati · ${staffCount} ta biriktirilgan xodim`,
      summary:
        "Namangan shahri va tumanlari bo'ylab sertifikatlangan gid va tarjimon-gid xizmatlarini band qiling, kunlik narxlarni solishtiring hamda xizmatlarga biriktirilgan akademiya xodimlari bilan tanishing.",
      highlights: [
        'Tarjimon-gid, madaniy va ekoturizm xizmatlari',
        "To'g'ridan-to'g'ri sana va guruh bo'yicha band qilish",
        "Ro'yxatdan o'tgan gidlar uchun yangi xizmat e'lon qilish",
      ],
      imageUrl: '/src/assets/images/route_gullar_festival_1796131998956.jpg',
      imageAlt: 'Namangan shahar ekskursiyasi va Xalqaro gullar festivali gid xizmati',
      ctaLabel: 'Gid xizmatlariga kirish',
      icon: Users,
    },
    {
      id: 'routes',
      index: '03',
      title: 'Amaliyot Marshrutlari',
      shortSubtitle: "Axsikentdan Chodakkacha jonli o'quv pasportlari",
      metricText: '6 ta asosiy dala marshruti · Toifalar kesimida',
      summary:
        "Har bir dala o'quv maydonchasining tarixiy ma'lumoti, ekskursiya bekatlari, guruh xavfsizlik yo'riqnomasi va ustoz-gid tavsiyalarini o'z ichiga olgan interaktiv marshrut pasportlari.",
      highlights: [
        'Axsikent Arxeologiya Parki va Sirdaryo sektori',
        "Chodak tog' darasi va oilaviy mehmon uylari",
        'Xalqaro Gullar Festivali va Chust hunarmandchiligi',
      ],
      imageUrl: '/src/assets/images/route_axsikent_archaeology_1796131998270.jpg',
      imageAlt: "Sirdaryo bo'yidagi qadimiy Axsikent arxeologik qal'asi",
      ctaLabel: 'Marshrutlarni ochish',
      icon: Compass,
    },
    {
      id: 'atlas',
      index: '04',
      title: '44 Maskan Atlasi va Konstruktor',
      shortSubtitle: "Vodiy bo'ylab 44 ta nuqta va shaxsiy marshrut tuzish",
      metricText: `44 ta turistik maskan · ${savedRoutesCount} ta saqlangan marshrut`,
      summary:
        "Namangan asosiy markaz sifatida hamda butun Farg'ona vodiysi bo'ylab 44 ta saralangan turistik obyektni ko'rib chiqing va o'zingizga mos ko'p bekatli shaxsiy gid marshrutini yig'ing.",
      highlights: [
        'Namangan, Pop, Chust, Kosonsoy va vodiy maskanlari',
        'Masofa, davomiylik va gid narxini avtomatik hisoblash',
        'Tuzilgan marshrutni saqlash va gidga band yuborish',
      ],
      imageUrl: '/src/assets/images/route_chodak_mountains_1796131998888.jpg',
      imageAlt: "Chodak tog' vodiysi va ekoturizm yo'nalishi",
      ctaLabel: 'Atlas va konstruktorga kirish',
      icon: MapIcon,
    },
    {
      id: 'hotels',
      index: '05',
      title: 'Mehmonxonalar va Amaliyot',
      shortSubtitle: "Namangandagi 34 ta mehmonxona va amaliyotga ariza qoldirish",
      metricText: `${NAMANGAN_HOTELS.length} ta mehmonxona · ${practicumTotal} ta amaliyot so'rovi`,
      summary:
        "Leore, Reikartz Namangan, Grand Sherdor, Akhsikent, Shedevr Plaza, Oydin Plaza, Shahand Sanatorium va oilaviy mehmon uylari haqida boshlang'ich ma'lumotlar hamda talabalar amaliyoti uchun ariza qoldirish bo'limi.",
      highlights: [
        'Namangan shahri va tumanlaridagi 34 ta joylashtirish maskani',
        'Front Office, bronlash, F&B va gid-konsyerj amaliyoti',
        "Har bir mehmonxona bo'yicha to'g'ridan-to'g'ri ariza yuborish",
      ],
      imageUrl: '/src/assets/images/route_gullar_festival_1796131998956.jpg',
      imageAlt: 'Namangan shahri mehmondo‘stlik va mehmonxona xizmatlari',
      ctaLabel: "Mehmonxonalarni ko'rish",
      icon: Building2,
    },
    {
      id: 'volunteer',
      index: '06',
      title: 'Volontyorlik Tashabbusi',
      shortSubtitle: "Yangi maskan rasmi, ta'rifi va GPS joylashuvini ulashing",
      metricText: `${volunteerCount} ta foydalanuvchi taklifi · Barcha uchun ochiq`,
      summary:
        "Sizning mahallangiz yoki tumaningizda e'tibordan chetda qolgan go'zal maskan bormi? Ro'yxatdan o'tmasdan turib ham uning rasmini, tavsifini va aniq GPS geolokatsiyasini yuboring.",
      highlights: [
        "Qurilma GPS'i orqali bir bosishda koordinata olish",
        'Rasm yuklash va rivojlantirish ehtiyojini belgilash',
        'Eng yaxshi maskanlarni akademiya marshrutlariga kiritish',
      ],
      imageUrl:
        latestVolunteerPhoto || '/src/assets/images/route_chodak_mountains_1796131998888.jpg',
      imageAlt: 'Volontyorlar tomonidan kashf etilgan turistik maskan',
      ctaLabel: "Volontyorlik bo'limiga kirish",
      icon: HeartHandshake,
    },
    {
      id: 'admission',
      index: '07',
      title: 'Sertifikat Sinovi va Ariza',
      shortSubtitle: "Tezkor imtihon testi, to'lov kalkulyatori va qabul",
      metricText: 'Onlayn test sinovi · NamDU talabalari uchun 40% imtiyoz',
      summary:
        "Davlat sertifikatiga tayyorgarlik darajangizni interaktiv testda sinab ko'ring, o'qish muddati va chegirmalarni hisoblang hamda Akademiyaga rasmiy qabul arizasini topshiring.",
      highlights: [
        'Hududiy gidlar taqsimoti va malaka sinovi simulyatori',
        "Yo'nalish va til bo'yicha o'quv to'lovi kalkulyatori",
        'Ariza topshirish va ro‘yxatga olish raqamini olish',
      ],
      imageUrl: HERO_ACADEMY_MEDIA.imageUrl,
      imageAlt: 'NAMDU Gidlar Akademiyasi tinglovchilari',
      ctaLabel: 'Sinov va arizaga kirish',
      secondaryAction: {
        label: "To'g'ridan-to'g'ri ariza",
        anchorId: 'ariza',
      },
      icon: Award,
    },
  ];

  const activePreview = modules.find((m) => m.id === previewId) || modules[0];

  return (
    <section
      aria-label="Akademiya bo'limlari portali"
      className="py-10 sm:py-12 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 transition-colors"
    >
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <p className="text-sm font-medium text-blue-800 dark:text-blue-400">
              Interaktiv Bo'limlar Portali
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight [text-wrap:balance]">
              Kerakli yo'nalishni tanlang va tugma orqali bo'limga kiring.
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs">
            Tugma ustiga olib borsangiz qisqacha ma'lumot ko'rinadi, bossangiz to'liq ishchi bo'lim
            ochiladi.
          </p>
        </div>

        {/* Two-Panel Expedition Index + Live Dossier Preview */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden bg-[#F8F9FA] dark:bg-slate-900">
          {/* Left Index Column: 7 Architectural Action Buttons */}
          <div className="lg:col-span-5 divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900 lg:border-r border-slate-200 dark:border-slate-800">
            {modules.map((mod) => {
              const Icon = mod.icon;
              const isSelected = previewId === mod.id;

              return (
                <button
                  key={mod.id}
                  type="button"
                  onMouseEnter={() => setPreviewId(mod.id)}
                  onFocus={() => setPreviewId(mod.id)}
                  onClick={() => onNavigate(mod.id)}
                  className={`w-full text-left px-5 py-3.5 flex items-center justify-between gap-4 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-700 ${
                    isSelected
                      ? 'bg-slate-900 dark:bg-blue-600 text-white'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/70 text-slate-900 dark:text-slate-100'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <span
                      className={`font-mono text-xs pt-0.5 tabular-nums shrink-0 ${
                        isSelected ? 'text-amber-300' : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {mod.index}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isSelected ? 'text-amber-300' : 'text-blue-800 dark:text-blue-400'
                          }`}
                        />
                        <span className="font-display text-sm sm:text-base font-semibold truncate">
                          {mod.title}
                        </span>
                      </div>
                      <p
                        className={`mt-0.5 text-xs truncate ${
                          isSelected
                            ? 'text-slate-300 dark:text-blue-100'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {mod.shortSubtitle}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                      isSelected ? 'text-white' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <span className="hidden sm:inline">Kirish</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </button>
              );
            })}

            {isAdmin && (
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="w-full text-left px-5 py-3.5 flex items-center justify-between gap-4 bg-blue-50/70 dark:bg-blue-950/60 hover:bg-blue-100/70 dark:hover:bg-blue-900/60 text-blue-950 dark:text-blue-200 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-700"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <ShieldCheck className="w-4 h-4 text-blue-800 dark:text-blue-400 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-display text-sm font-semibold truncate">
                      Admin Boshqaruv Kabineti
                    </p>
                    <p className="text-xs text-blue-800/80 dark:text-blue-300/80 truncate">
                      Xodimlar, mehmonxona amaliyoti, volontyorlik va arizalar
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-blue-800 dark:text-blue-300 shrink-0" />
              </button>
            )}
          </div>

          {/* Right Live Preview Stage (Desktop & Tablet) */}
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between bg-[#F8F9FA] dark:bg-slate-900/70">
            <div className="space-y-5">
              <div className="aspect-[16/9] max-h-60 w-full overflow-hidden rounded-md border border-slate-200 dark:border-slate-800 bg-slate-200 dark:bg-slate-800">
                <ResilientImage
                  src={activePreview.imageUrl}
                  alt={activePreview.imageAlt}
                  title={activePreview.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  <span className="font-semibold text-blue-800 dark:text-blue-400">
                    Bo'lim {activePreview.index}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activePreview.metricText}</span>
                </div>

                <h3 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-100">
                  {activePreview.title}
                </h3>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activePreview.summary}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3">
                {activePreview.highlights.map((item, idx) => (
                  <div
                    key={item}
                    className="text-xs text-slate-700 dark:text-slate-300 leading-snug"
                  >
                    <span className="font-mono text-slate-400 dark:text-slate-500 mr-1.5 tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onNavigate(activePreview.id)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-700"
              >
                <span>{activePreview.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {activePreview.secondaryAction && (
                <button
                  type="button"
                  onClick={() =>
                    onNavigate(activePreview.id, activePreview.secondaryAction!.anchorId)
                  }
                  className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {activePreview.secondaryAction.label}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
