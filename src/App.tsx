import { useState, useEffect, useCallback } from 'react';
import { ArrowRight, ArrowUpRight, MapPin, Phone, Mail, Globe, ShieldCheck, ExternalLink } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { ResilientImage } from './components/ResilientImage';
import { RouteDossierModal } from './components/RouteDossierModal';
import { CertificationSimulator } from './components/CertificationSimulator';
import { EnrollmentPlanner } from './components/EnrollmentPlanner';
import { GuideServicesSection } from './components/GuideServicesSection';
import { NewsSection } from './components/NewsSection';
import { ValleyAtlasAndBuilder } from './components/ValleyAtlasAndBuilder';
import { AuthModal } from './components/AuthModal';
import { AdminDashboard } from './components/AdminDashboard';
import { VolunteerSection } from './components/VolunteerSection';
import { HotelsPracticumSection } from './components/HotelsPracticumSection';
import { AcademyPortalDeck } from './components/AcademyPortalDeck';
import { ModuleSwitcherBar } from './components/ModuleSwitcherBar';
import { FeaturedVideoSection } from './components/FeaturedVideoSection';
import {
  AppView,
  AuthUser,
  GuideServiceItem,
  NewsItem,
  PublicStaffAssignment,
  SavedCustomRoute,
  VolunteerSpotItem,
} from './types/api';
import {
  HERO_ACADEMY_MEDIA,
  NATIONAL_METRICS,
  TRAINING_PROGRAMS,
  FIELD_ROUTES,
  SECONDARY_ROUTES,
  RouteCategory,
  FieldRoute,
} from './data/academyData';

const ROUTE_FILTERS: RouteCategory[] = ['Barchasi', 'Arxeologiya', 'Ekoturizm', 'Madaniy'];

function resolveViewFromHash(hash: string): { view: AppView; anchorId?: string } {
  const clean = hash.replace(/^#/, '').toLowerCase();
  if (clean === 'dasturlar') return { view: 'programs' };
  if (clean === 'gid-xizmati') return { view: 'guides' };
  if (clean === 'marshrutlar') return { view: 'routes' };
  if (clean === 'atlas' || clean === 'atlas-va-konstruktor') return { view: 'atlas' };
  if (clean === 'mehmonxonalar') return { view: 'hotels' };
  if (clean === 'volontyorlik') return { view: 'volunteer' };
  if (clean === 'sertifikatlash') return { view: 'admission', anchorId: 'sertifikatlash' };
  if (clean === 'ariza') return { view: 'admission', anchorId: 'ariza' };
  if (clean === 'admin' || clean === 'admin-panel') return { view: 'admin' };
  if (clean === 'yangiliklar') return { view: 'home', anchorId: 'yangiliklar' };
  return { view: 'home' };
}

const VIEW_HASH_MAP: Record<AppView, string> = {
  home: '',
  programs: 'dasturlar',
  guides: 'gid-xizmati',
  routes: 'marshrutlar',
  atlas: 'atlas',
  hotels: 'mehmonxonalar',
  volunteer: 'volontyorlik',
  admission: 'ariza',
  admin: 'admin',
};

export default function App() {
  const [activeView, setActiveView] = useState<AppView>(() => {
    if (typeof window !== 'undefined') {
      const parsed = resolveViewFromHash(window.location.hash);
      return parsed.view === 'admin' ? 'home' : parsed.view;
    }
    return 'home';
  });

  const [selectedCategory, setSelectedCategory] = useState<RouteCategory>('Barchasi');
  const [activeRoute, setActiveRoute] = useState<FieldRoute | null>(null);
  const [preselectedNote, setPreselectedNote] = useState<string | undefined>(undefined);

  // Server-backed Auth (token held strictly in React memory)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register'>('login');
  const [authContextMsg, setAuthContextMsg] = useState<string | null>(null);

  // Server-backed Guide Services, News & Custom Routes
  const [services, setServices] = useState<GuideServiceItem[]>([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [savedRoutes, setSavedRoutes] = useState<SavedCustomRoute[]>([]);
  const [publicStaff, setPublicStaff] = useState<PublicStaffAssignment[]>([]);
  const [volunteerSpots, setVolunteerSpots] = useState<VolunteerSpotItem[]>([]);
  const [volunteerLoading, setVolunteerLoading] = useState(true);
  const [practicumCounts, setPracticumCounts] = useState<Record<string, number>>({});
  const [practicumTotal, setPracticumTotal] = useState(0);

  // Theme state (Light / Night mode)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const navigateTo = useCallback((view: AppView, anchorId?: string) => {
    setActiveView(view);
    const nextHash = anchorId || VIEW_HASH_MAP[view];
    if (typeof window !== 'undefined') {
      const targetUrl = nextHash ? `#${nextHash}` : window.location.pathname;
      window.history.replaceState(null, '', targetUrl);
      if (anchorId) {
        setTimeout(() => {
          document.getElementById(anchorId)?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = resolveViewFromHash(window.location.hash);
      if (parsed.view === 'admin' && currentUser?.role !== 'admin') {
        setActiveView('home');
        return;
      }
      setActiveView(parsed.view);
      if (parsed.anchorId) {
        setTimeout(() => {
          document.getElementById(parsed.anchorId!)?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [currentUser]);

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      try {
        const [srvRes, newsRes, routesRes, staffRes, volRes, pracRes] = await Promise.all([
          fetch('/api/services'),
          fetch('/api/news'),
          fetch('/api/custom-routes'),
          fetch('/api/staff'),
          fetch('/api/volunteer-spots'),
          fetch('/api/hotel-practicums/summary'),
        ]);
        if (active && srvRes.ok) {
          const srvData = await srvRes.json();
          setServices(Array.isArray(srvData.services) ? srvData.services : []);
        }
        if (active && newsRes.ok) {
          const newsData = await newsRes.json();
          setNews(Array.isArray(newsData.news) ? newsData.news : []);
        }
        if (active && routesRes.ok) {
          const routesData = await routesRes.json();
          setSavedRoutes(Array.isArray(routesData.routes) ? routesData.routes : []);
        }
        if (active && staffRes.ok) {
          const staffData = await staffRes.json();
          setPublicStaff(Array.isArray(staffData.staff) ? staffData.staff : []);
        }
        if (active && volRes.ok) {
          const volData = await volRes.json();
          setVolunteerSpots(Array.isArray(volData.spots) ? volData.spots : []);
        }
        if (active && pracRes.ok) {
          const pracData = await pracRes.json();
          setPracticumCounts(pracData.counts && typeof pracData.counts === 'object' ? pracData.counts : {});
          setPracticumTotal(Number(pracData.total) || 0);
        }
      } catch {
        // fallback leaves lists empty gracefully
      } finally {
        if (active) {
          setServicesLoading(false);
          setNewsLoading(false);
          setVolunteerLoading(false);
        }
      }
    };
    loadData();
    return () => {
      active = false;
    };
  }, []);

  const filteredPhotoRoutes =
    selectedCategory === 'Barchasi'
      ? FIELD_ROUTES
      : FIELD_ROUTES.filter((route) => route.category === selectedCategory);

  const filteredSecondaryRoutes =
    selectedCategory === 'Barchasi'
      ? SECONDARY_ROUTES
      : SECONDARY_ROUTES.filter((route) => route.category === selectedCategory);

  const handleApplyWithRoute = (routeTitle: string) => {
    setActiveRoute(null);
    setPreselectedNote(routeTitle);
    navigateTo('admission', 'ariza');
  };

  const handleRequireAuth = (message: string) => {
    setAuthContextMsg(message);
    setAuthModalTab('login');
    setAuthModalOpen(true);
  };

  const handleAuthSuccess = (token: string, user: AuthUser) => {
    setAuthToken(token);
    setCurrentUser(user);
    setAuthContextMsg(null);
    setAuthModalOpen(false);
    if (user.role === 'admin') {
      navigateTo('admin');
    }
  };

  const handleLogout = async () => {
    if (authToken) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${authToken}` },
        });
      } catch {
        // ignore network errors during logout
      }
    }
    setAuthToken(null);
    setCurrentUser(null);
    setAuthModalOpen(false);
    if (activeView === 'admin') {
      navigateTo('home');
    }
  };

  const isAdmin = currentUser?.role === 'admin';
  const latestVolunteerPhoto = volunteerSpots.find((s) => Boolean(s.imageUrl))?.imageUrl || null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar
        activeView={activeView}
        currentUser={currentUser}
        theme={theme}
        onToggleTheme={toggleTheme}
        onSelectView={navigateTo}
        onAuthClick={() => {
          setAuthContextMsg(null);
          setAuthModalTab('login');
          setAuthModalOpen(true);
        }}
      />

      <main className="flex-1">
        {activeView !== 'home' && (
          <ModuleSwitcherBar
            activeView={activeView}
            isAdmin={isAdmin}
            onNavigate={navigateTo}
          />
        )}

        {/* HOME VIEW: Short Academy Intro + Interactive Portal Deck + Live News */}
        {activeView === 'home' && (
          <>
            <section className="pt-8 pb-10 sm:pt-10 sm:pb-12">
              <div className="max-w-[1200px] mx-auto px-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                  <div className="lg:col-span-7 space-y-5">
                    <div className="flex items-center gap-3.5">
                      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden border border-amber-500/50 ring-2 ring-white dark:ring-slate-800 bg-[#04132C] shadow-sm shrink-0">
                        <img
                          src="/assets/aistudio/photo_2026-12-01_19-20-13_c0cabe2f.jpg"
                          alt="Yosh Gidlar Akademiyasi — Namangan davlat universiteti logotipi"
                          className="w-full h-full object-cover scale-[1.03]"
                        />
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300">
                          Namangan davlat universiteti · Turizm va mehmondo'stlik yo'nalishi qoshida
                        </p>
                        <p className="text-xs italic text-slate-500 dark:text-slate-400">
                          “Unutilgan maskanlar — yangi kashfiyotlar” · Yosh Gidlar Akademiyasi
                        </p>
                      </div>
                    </div>

                    <h1
                      className="font-display font-semibold tracking-tight text-slate-900 dark:text-slate-100 leading-[1.08] [text-wrap:balance]"
                      style={{ fontSize: 'clamp(2rem, 3.4vw, 3.15rem)' }}
                    >
                      Namanganning qadimiy Axsikentidan Chodak tog'larigacha — professional gidlar
                      maktabi.
                    </h1>

                    <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                      Namangan turizmini xalqaro darajaga olib chiquvchi davlat sertifikatiga
                      tayyorlov, xorijiy tillar amaliyoti, gid xizmatlari va volontyorlik
                      tashabbuslari portali.
                    </p>

                    <div className="flex flex-wrap items-center gap-4 pt-1">
                      <button
                        type="button"
                        onClick={() => navigateTo('admission', 'ariza')}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-700"
                      >
                        <span>Akademiyaga yozilish</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigateTo('home', 'yangiliklar')}
                        className="text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Yangiliklarni o'qish
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => navigateTo('admin')}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-blue-900 dark:text-blue-200 bg-blue-50 dark:bg-blue-950/70 hover:bg-blue-100 dark:hover:bg-blue-900/70 border border-blue-200 dark:border-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Admin kabineti</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="lg:col-span-5">
                    <div className="aspect-[16/10] w-full overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-200 dark:bg-slate-800">
                      <ResilientImage
                        src={HERO_ACADEMY_MEDIA.imageUrl}
                        alt={HERO_ACADEMY_MEDIA.imageAlt}
                        title="NAMDU Gidlar Akademiyasi"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>NamDU Turizm kafedrasi amaliyoti</span>
                      <a
                        href="https://maps.app.goo.gl/bvAqjGyZrrx7dkgc7"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white underline underline-offset-4"
                      >
                        <span>NamDU bosh binosi · Google Xarita</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>

                {/* Compact 4-Column Metrics Strip */}
                <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {NATIONAL_METRICS.map((metric) => (
                    <div key={metric.value}>
                      <p className="font-mono text-xl font-medium text-slate-900 dark:text-slate-100 tabular-nums">
                        {metric.value}
                      </p>
                      <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-snug">
                        {metric.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Unusual Interactive Two-Panel Expedition Portal Deck */}
            <AcademyPortalDeck
              onNavigate={navigateTo}
              servicesCount={services.length}
              staffCount={publicStaff.length}
              savedRoutesCount={savedRoutes.length}
              volunteerCount={volunteerSpots.length}
              practicumTotal={practicumTotal}
              latestVolunteerPhoto={latestVolunteerPhoto}
              isAdmin={isAdmin}
            />

            {/* Featured Embedded YouTube Showcase */}
            <FeaturedVideoSection />

            {/* Home News Feed + Admin Editor */}
            <NewsSection
              news={news}
              loading={newsLoading}
              currentUser={currentUser}
              authToken={authToken}
              onRequireAuth={handleRequireAuth}
              onNewsAdded={(item) =>
                setNews((prev) =>
                  [item, ...prev].sort((a, b) => {
                    if (Boolean(a.isPinned) !== Boolean(b.isPinned)) return a.isPinned ? -1 : 1;
                    return b.publishedAt.localeCompare(a.publishedAt);
                  })
                )
              }
              onNewsUpdated={(updated) =>
                setNews((prev) =>
                  prev
                    .map((n) => (n.id === updated.id ? updated : n))
                    .sort((a, b) => {
                      if (Boolean(a.isPinned) !== Boolean(b.isPinned)) return a.isPinned ? -1 : 1;
                      return b.publishedAt.localeCompare(a.publishedAt);
                    })
                )
              }
              onNewsDeleted={(id) => setNews((prev) => prev.filter((item) => item.id !== id))}
            />
          </>
        )}

        {/* VIEW 01: TRAINING PROGRAMS */}
        {activeView === 'programs' && (
          <section id="dasturlar" className="py-14 sm:py-16 bg-white dark:bg-slate-950">
            <div className="max-w-[1200px] mx-auto px-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                <div className="lg:col-span-4 space-y-6">
                  <div>
                    <p className="text-sm font-medium text-blue-800 dark:text-blue-400">
                      Ta'lim Dasturlari
                    </p>
                    <h2 className="mt-2 font-display text-3xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight [text-wrap:balance]">
                      Nazariy bilimdan davlat sertifikati va real guruhlargacha.
                    </h2>
                    <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                      Dasturlar Turizm qo'mitasi huzuridagi sertifikatlash markazi talablari hamda
                      NamDUning Krems universiteti (Avstriya) bilan yo'lga qo'ygan xalqaro
                      tajribasi asosida tuzilgan.
                    </p>
                  </div>

                  <div className="p-6 bg-[#F8F9FA] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg space-y-3">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Akademik Afzallik
                    </p>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      Har bir tinglovchi 2026-yil standartlariga mos{' '}
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        Yagona ekskursiya matnlari
                      </span>{' '}
                      bo'yicha amaliy sinovdan o'tadi va Namangandagi turistik agentliklarga
                      tavsiya etiladi.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigateTo('admission', 'ariza')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-md transition-colors cursor-pointer"
                  >
                    <span>Dasturga ariza topshirish</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="lg:col-span-8 divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
                  {TRAINING_PROGRAMS.map((program) => (
                    <div
                      key={program.number}
                      className="py-7 grid grid-cols-1 sm:grid-cols-12 gap-4"
                    >
                      <div className="sm:col-span-5">
                        <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                          <span className="font-mono text-sm text-slate-500 dark:text-slate-400 mr-2 tabular-nums">
                            {program.number}
                          </span>
                          {program.title}
                        </h3>
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-blue-800 dark:text-blue-400 font-mono tabular-nums">
                          <span>{program.duration}</span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {program.certificateType}
                        </p>
                      </div>
                      <div className="sm:col-span-7 space-y-2">
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {program.description}
                        </p>
                        <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1">
                          <p>
                            Modullar:{' '}
                            <span className="text-slate-700 dark:text-slate-200">
                              {program.modules}
                            </span>
                          </p>
                          <p>
                            Til yo'nalishi:{' '}
                            <span className="text-slate-700 dark:text-slate-200">
                              {program.languageFocus}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* VIEW 02: GUIDE SERVICES */}
        {activeView === 'guides' && (
          <GuideServicesSection
            services={services}
            publicStaff={publicStaff}
            loading={servicesLoading}
            currentUser={currentUser}
            authToken={authToken}
            onRequireAuth={handleRequireAuth}
            onServiceAdded={(srv) => setServices((prev) => [srv, ...prev])}
            onServiceDeleted={(id) =>
              setServices((prev) => prev.filter((item) => item.id !== id))
            }
          />
        )}

        {/* VIEW 03: FIELD ROUTES */}
        {activeView === 'routes' && (
          <section id="marshrutlar" className="py-14 sm:py-16 bg-white dark:bg-slate-950">
            <div className="max-w-[1200px] mx-auto px-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="max-w-xl">
                  <p className="text-sm font-medium text-blue-800 dark:text-blue-400">
                    Amaliyot Marshrutlari
                  </p>
                  <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight [text-wrap:balance]">
                    Namangan viloyati bo'ylab jonli ekskursiya va dala o'quv maydonchalari.
                  </h2>
                </div>

                <div
                  role="tablist"
                  aria-label="Marshrutlarni toifa bo'yicha saralash"
                  className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-md self-start md:self-auto"
                >
                  {ROUTE_FILTERS.map((category) => (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={selectedCategory === category}
                      onClick={() => setSelectedCategory(category)}
                      className={`px-3.5 py-1.5 text-xs font-medium rounded-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                        selectedCategory === category
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>

              {filteredPhotoRoutes.length > 0 && (
                <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
                  {filteredPhotoRoutes.map((route, idx) => {
                    const isHeroCard = idx === 0 && selectedCategory === 'Barchasi';
                    return (
                      <article
                        key={route.id}
                        className={`group flex flex-col bg-[#F8F9FA] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden ${
                          isHeroCard ? 'md:col-span-2' : ''
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setActiveRoute(route)}
                          className="text-left w-full flex-1 flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                        >
                          <div
                            className={`w-full overflow-hidden bg-slate-100 dark:bg-slate-800 ${
                              isHeroCard ? 'aspect-[16/9]' : 'aspect-[4/3]'
                            }`}
                          >
                            <ResilientImage
                              src={route.imageUrl!}
                              alt={route.imageAlt!}
                              title={route.title}
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                            />
                          </div>

                          <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                            <div>
                              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                <span>{route.category}</span>
                                <span aria-hidden="true">·</span>
                                <span>{route.district}</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">
                                  NamDUdan {route.distanceFromNamDU}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">
                                  {route.durationHours}
                                </span>
                              </div>

                              <div className="mt-2 flex items-baseline justify-between gap-4">
                                <h3 className="font-display text-xl sm:text-2xl font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-900 dark:group-hover:text-blue-400 transition-colors">
                                  {route.title}
                                </h3>
                                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-400 group-hover:text-blue-800 dark:group-hover:text-blue-300 whitespace-nowrap shrink-0">
                                  <span>Pasportni ochish</span>
                                  <ArrowUpRight className="w-3.5 h-3.5" />
                                </span>
                              </div>

                              <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                                {route.summary}
                              </p>
                              {publicStaff.some((st) => st.assignedRouteIds.includes(route.id)) && (
                                <p className="mt-2 text-xs font-medium text-blue-800 dark:text-blue-400">
                                  Biriktirilgan akademiya xodimlari:{' '}
                                  {publicStaff
                                    .filter((st) => st.assignedRouteIds.includes(route.id))
                                    .map((st) => `${st.fullName} (${st.position})`)
                                    .join(' · ')}
                                </p>
                              )}
                            </div>
                          </div>
                        </button>
                      </article>
                    );
                  })}
                </div>
              )}

              {filteredSecondaryRoutes.length > 0 && (
                <div className="mt-10 bg-[#F8F9FA] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg divide-y divide-slate-200 dark:divide-slate-800">
                  {filteredSecondaryRoutes.map((route) => (
                    <div
                      key={route.id}
                      className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white dark:hover:bg-slate-800/60 transition-colors"
                    >
                      <div className="space-y-1 max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span>{route.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{route.district}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{route.distanceFromNamDU}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{route.durationHours}</span>
                        </div>
                        <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                          {route.title}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300">{route.summary}</p>
                        {publicStaff.some((st) => st.assignedRouteIds.includes(route.id)) && (
                          <p className="text-xs font-medium text-blue-800 dark:text-blue-400 pt-1">
                            Biriktirilgan akademiya xodimlari:{' '}
                            {publicStaff
                              .filter((st) => st.assignedRouteIds.includes(route.id))
                              .map((st) => `${st.fullName} (${st.position})`)
                              .join(' · ')}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveRoute(route)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
                      >
                        <span>Marshrut tafsiloti</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* VIEW 04: 44 DESTINATIONS ATLAS & CUSTOM BUILDER */}
        {activeView === 'atlas' && (
          <ValleyAtlasAndBuilder
            services={services}
            savedRoutes={savedRoutes}
            publicStaff={publicStaff}
            currentUser={currentUser}
            authToken={authToken}
            onRequireAuth={handleRequireAuth}
            onRouteSaved={(route) => setSavedRoutes((prev) => [route, ...prev])}
            onRouteDeleted={(id) =>
              setSavedRoutes((prev) => prev.filter((item) => item.id !== id))
            }
          />
        )}

        {/* VIEW 05: NAMANGAN HOTELS & STUDENT PRACTICUM */}
        {activeView === 'hotels' && (
          <HotelsPracticumSection
            currentUser={currentUser}
            authToken={authToken}
            practicumCounts={practicumCounts}
            totalPracticums={practicumTotal}
            onPracticumSubmitted={(submittedHotelId) => {
              setPracticumCounts((prev) => ({
                ...prev,
                [submittedHotelId]: (prev[submittedHotelId] || 0) + 1,
              }));
              setPracticumTotal((prev) => prev + 1);
            }}
          />
        )}

        {/* VIEW 06: VOLUNTEER DISCOVERY */}
        {activeView === 'volunteer' && (
          <VolunteerSection
            spots={volunteerSpots}
            loading={volunteerLoading}
            currentUser={currentUser}
            authToken={authToken}
            onSpotAdded={(spot) => setVolunteerSpots((prev) => [spot, ...prev])}
            onSpotDeleted={(id) => setVolunteerSpots((prev) => prev.filter((s) => s.id !== id))}
          />
        )}

        {/* VIEW 06: CERTIFICATION EXAM SIMULATOR & ENROLLMENT PLANNER */}
        {activeView === 'admission' && (
          <>
            <CertificationSimulator />
            <EnrollmentPlanner preselectedNote={preselectedNote} />
          </>
        )}

        {/* VIEW ADMIN: ADMIN CONTROL CENTER */}
        {activeView === 'admin' && (
          isAdmin && authToken ? (
            <AdminDashboard
              authToken={authToken}
              currentUser={currentUser}
              services={services}
              news={news}
              savedRoutes={savedRoutes}
              onServiceUpdated={(updated) =>
                setServices((prev) => prev.map((s) => (s.id === updated.id ? updated : s)))
              }
              onServiceDeleted={(id) =>
                setServices((prev) => prev.filter((item) => item.id !== id))
              }
              onRouteDeleted={(id) =>
                setSavedRoutes((prev) => prev.filter((item) => item.id !== id))
              }
              onAdminUsernameChanged={(newUsername) =>
                setCurrentUser((prev) => (prev ? { ...prev, email: newUsername } : prev))
              }
              onPublicStaffSync={setPublicStaff}
              onPublicVolunteerSync={setVolunteerSpots}
            />
          ) : (
            <section className="py-16 bg-white dark:bg-slate-950">
              <div className="max-w-lg mx-auto px-6 text-center space-y-4">
                <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-100">
                  Admin boshqaruv kabineti
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Ushbu bo'limga kirish uchun administrator hisobi bilan tizimga kiring.
                </p>
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => handleRequireAuth('Administrator hisobi bilan kiring.')}
                    className="px-5 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-md cursor-pointer"
                  >
                    Tizimga kirish
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo('home')}
                    className="px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 rounded-md cursor-pointer"
                  >
                    Bosh sahifa
                  </button>
                </div>
              </div>
            </section>
          )
        )}
      </main>

      {/* Quiet Official Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-[#F8F9FA] dark:bg-slate-950 py-10 transition-colors">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-slate-200 dark:border-slate-800">
            <div className="md:col-span-5 flex items-start gap-4">
              <div className="w-14 h-14 rounded-full overflow-hidden border border-amber-500/50 bg-[#04132C] shadow-xs shrink-0 mt-0.5">
                <img
                  src="/assets/aistudio/photo_2026-12-01_19-20-13_c0cabe2f.jpg"
                  alt="Yosh Gidlar Akademiyasi logotipi"
                  className="w-full h-full object-cover scale-[1.03]"
                />
              </div>
              <div className="space-y-2">
                <p className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                  NAMDU Gidlar Akademiyasi
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm leading-relaxed">
                  Namangan davlat universiteti Turizm va mehmondo'stlik yo'nalishi qoshidagi
                  sertifikatlangan gidlar, tarjimon-gidlar va ekoturizm yo'riqchilarini tayyorlash
                  markazi.
                </p>
              </div>
            </div>

            <div className="md:col-span-4 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                Universitet Bosh Binosi
              </p>
              <a
                href="https://maps.app.goo.gl/bvAqjGyZrrx7dkgc7"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2 hover:text-slate-900 dark:hover:text-white transition-colors group"
              >
                <MapPin className="w-4 h-4 text-blue-800 dark:text-blue-400 shrink-0 mt-0.5" />
                <span className="space-y-0.5">
                  <span className="block group-hover:underline underline-offset-4">
                    Namangan shahri, B. Mashrab ko&apos;chasi (Obi Hayot MFY, 160136)
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-blue-800 dark:text-blue-400 tabular-nums">
                    <span>41.004284, 71.670641 · Google Xaritada ochish</span>
                    <ExternalLink className="w-3 h-3" />
                  </span>
                </span>
              </a>
              <div className="flex items-center gap-2 font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>+998 69 210-01-35 · +998 69 228-85-25</span>
              </div>
            </div>

            <div className="md:col-span-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <p className="font-semibold text-slate-900 dark:text-slate-100">Rasmiy Manbalar</p>
              <div className="flex items-center gap-2 font-mono text-xs">
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>info@namdu.uz</span>
              </div>
              <div className="flex items-center gap-2 font-mono text-xs">
                <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <a
                  href="https://www.namdu.uz"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-slate-900 dark:hover:text-white underline underline-offset-4"
                >
                  namdu.uz
                </a>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
            <p>
              © {new Date().getFullYear()} Namangan davlat universiteti — NAMDU Gidlar Akademiyasi.
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => navigateTo('home')}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                Bosh sahifa
              </button>
              <button
                type="button"
                onClick={() => navigateTo('programs')}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                Dasturlar
              </button>
              <button
                type="button"
                onClick={() => navigateTo('guides')}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                Gid xizmati
              </button>
              <button
                type="button"
                onClick={() => navigateTo('home', 'yangiliklar')}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                Yangiliklar
              </button>
              <button
                type="button"
                onClick={() => navigateTo('routes')}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                Marshrutlar
              </button>
              <button
                type="button"
                onClick={() => navigateTo('atlas')}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                44 Maskan
              </button>
              <button
                type="button"
                onClick={() => navigateTo('hotels')}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                Mehmonxonalar
              </button>
              <button
                type="button"
                onClick={() => navigateTo('volunteer')}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                Volontyorlik
              </button>
              <button
                type="button"
                onClick={() => navigateTo('admission')}
                className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                Ariza
              </button>
            </div>
          </div>
        </div>
      </footer>

      <RouteDossierModal
        route={activeRoute}
        onClose={() => setActiveRoute(null)}
        onApplyWithRoute={handleApplyWithRoute}
      />

      <AuthModal
        isOpen={authModalOpen}
        initialTab={authModalTab}
        contextMessage={authContextMsg}
        currentUser={currentUser}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        onLogout={handleLogout}
        onOpenAdminDashboard={() => {
          setAuthModalOpen(false);
          navigateTo('admin');
        }}
      />
    </div>
  );
}
