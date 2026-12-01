import { useState } from 'react';
import { Menu, X, Sun, Moon } from 'lucide-react';
import { AppView, AuthUser } from '../types/api';

interface NavbarProps {
  activeView: AppView;
  currentUser: AuthUser | null;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSelectView: (view: AppView, anchorId?: string) => void;
  onAuthClick: () => void;
}

const NAV_LINKS: Array<{ label: string; view: AppView }> = [
  { label: 'Bosh sahifa', view: 'home' },
  { label: 'Gid xizmati', view: 'guides' },
  { label: 'Marshrutlar', view: 'routes' },
  { label: 'Mehmonxonalar', view: 'hotels' },
  { label: 'Volontyorlik', view: 'volunteer' },
];

export function Navbar({
  activeView,
  currentUser,
  theme,
  onToggleTheme,
  onSelectView,
  onAuthClick,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (view: AppView) => {
    setMobileOpen(false);
    onSelectView(view);
  };

  const actionLabel = currentUser
    ? currentUser.fullName.split(' ')[0] || 'Kabinet'
    : "Kirish / Ro'yxat";

  const isDark = theme === 'dark';

  return (
    <header className="sticky top-0 z-40 bg-[#F8F9FA]/95 dark:bg-slate-950/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-6">
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="inline-flex items-center gap-3 font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded-sm"
        >
          <span className="w-10 h-10 rounded-full overflow-hidden border border-amber-500/50 bg-[#04132C] shrink-0 shadow-xs">
            <img
              src="/assets/aistudio/photo_2026-12-01_19-20-13_c0cabe2f.jpg"
              alt="Yosh Gidlar Akademiyasi — NamDU rasmiy logotipi"
              className="w-full h-full object-cover scale-[1.03]"
            />
          </span>
          <span>NAMDU Gidlar Akademiyasi</span>
        </button>

        <nav aria-label="Asosiy navigatsiya" className="hidden lg:flex items-center gap-7">
          {NAV_LINKS.map((link) => {
            const isActive = activeView === link.view;
            return (
              <button
                key={link.view}
                type="button"
                onClick={() => handleNavClick(link.view)}
                className={`text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer underline-offset-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded-sm ${
                  isActive
                    ? 'text-slate-900 dark:text-white underline decoration-2 decoration-blue-800 dark:decoration-blue-400'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:underline'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onAuthClick}
            className="hidden lg:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 transition-colors duration-150 rounded-md whitespace-nowrap shrink-0 max-w-[160px] truncate cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-700"
          >
            {actionLabel}
          </button>

          {/* Icon-only Light / Night Mode Switch */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? "Kunduzgi rejimga o'tish" : "Tungi rejimga o'tish"}
            title={isDark ? 'Kunduzgi rejim' : 'Tungi rejim'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-amber-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-150 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Menyuni yopish' : 'Menyuni ochish'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-slate-800 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-4 space-y-2">
          {NAV_LINKS.map((link) => {
            const isActive = activeView === link.view;
            return (
              <button
                key={link.view}
                type="button"
                onClick={() => handleNavClick(link.view)}
                className={`w-full text-left py-2.5 text-sm font-medium border-b border-slate-100 dark:border-slate-800 cursor-pointer ${
                  isActive
                    ? 'text-blue-800 dark:text-blue-400 font-semibold'
                    : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {link.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleNavClick('programs')}
            className={`w-full text-left py-2.5 text-sm font-medium border-b border-slate-100 dark:border-slate-800 cursor-pointer ${
              activeView === 'programs'
                ? 'text-blue-800 dark:text-blue-400 font-semibold'
                : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Ta&apos;lim Dasturlari
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('atlas')}
            className={`w-full text-left py-2.5 text-sm font-medium border-b border-slate-100 dark:border-slate-800 cursor-pointer ${
              activeView === 'atlas'
                ? 'text-blue-800 dark:text-blue-400 font-semibold'
                : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            44 Maskan Atlasi
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('admission')}
            className={`w-full text-left py-2.5 text-sm font-medium border-b border-slate-100 dark:border-slate-800 cursor-pointer ${
              activeView === 'admission'
                ? 'text-blue-800 dark:text-blue-400 font-semibold'
                : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Sertifikat va Ariza
          </button>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onAuthClick();
              }}
              className="w-full py-2.5 px-4 text-sm font-medium text-white bg-slate-900 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-md transition-colors cursor-pointer"
            >
              {actionLabel}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
