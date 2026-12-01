import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { AppView } from '../types/api';

interface ModuleSwitcherBarProps {
  activeView: Exclude<AppView, 'home'>;
  isAdmin: boolean;
  onNavigate: (view: AppView, anchorId?: string) => void;
}

const VIEW_TABS: Array<{ id: Exclude<AppView, 'home' | 'admin'>; label: string }> = [
  { id: 'programs', label: '01. Dasturlar' },
  { id: 'guides', label: '02. Gid xizmati' },
  { id: 'routes', label: '03. Marshrutlar' },
  { id: 'atlas', label: '04. 44 Maskan' },
  { id: 'hotels', label: '05. Mehmonxonalar' },
  { id: 'volunteer', label: '06. Volontyorlik' },
  { id: 'admission', label: '07. Sertifikat va Ariza' },
];

export function ModuleSwitcherBar({ activeView, isAdmin, onNavigate }: ModuleSwitcherBarProps) {
  return (
    <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-colors">
      <div className="max-w-[1200px] mx-auto px-6 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white bg-[#F8F9FA] dark:bg-slate-800 hover:bg-slate-200/70 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Bosh sahifa</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('home', 'yangiliklar')}
            className="px-3 py-1.5 text-xs font-medium text-blue-800 dark:text-blue-300 hover:text-blue-950 dark:hover:text-blue-200 hover:bg-blue-50 dark:hover:bg-blue-950/60 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Yangiliklar
          </button>
        </div>

        <nav
          aria-label="Bo'limlar almashtirgichi"
          className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0"
        >
          {VIEW_TABS.map((tab) => {
            const isActive = activeView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onNavigate(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 dark:bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            );
          })}

          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === 'admin'
                  ? 'bg-blue-900 dark:bg-blue-600 text-white'
                  : 'text-blue-800 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Kabineti</span>
            </button>
          )}
        </nav>
      </div>
    </div>
  );
}
