import { useEffect } from 'react';
import { X, ArrowUpRight, MapPin } from 'lucide-react';
import { FieldRoute } from '../data/academyData';
import { ResilientImage } from './ResilientImage';

interface RouteDossierModalProps {
  route: FieldRoute | null;
  onClose: () => void;
  onApplyWithRoute: (routeTitle: string) => void;
}

export function RouteDossierModal({
  route,
  onClose,
  onApplyWithRoute,
}: RouteDossierModalProps) {
  useEffect(() => {
    if (!route) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [route, onClose]);

  if (!route) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="route-dossier-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden shadow-xl my-auto max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-[#F8F9FA] dark:bg-slate-800/60">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{route.category}</span>
            <span aria-hidden="true">·</span>
            <span>{route.district}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">NamDUdan {route.distanceFromNamDU}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Marshrut pasportini yopish"
            className="inline-flex items-center justify-center w-9 h-9 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-700/70 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {route.imageUrl ? (
          <div className="aspect-[16/9] w-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <ResilientImage
              src={route.imageUrl}
              alt={route.imageAlt || route.title}
              title={route.title}
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="px-6 sm:px-8 py-8 bg-slate-900 dark:bg-slate-950 text-white">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <MapPin className="w-4 h-4" />
              <span>Amaliy ekspeditsiya pasporti · {route.district}</span>
            </div>
            <p className="mt-2 font-display text-xl font-medium text-slate-100">
              {route.title}
            </p>
          </div>
        )}

        <div className="p-6 sm:p-8 space-y-6">
          <div>
            <h2
              id="route-dossier-title"
              className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight"
            >
              {route.title}
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">{route.summary}</p>
          </div>

          <div className="grid grid-cols-3 gap-4 py-4 border-y border-slate-200 dark:border-slate-800">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Hudud</p>
              <p className="mt-1 text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100">
                {route.district}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">NamDUdan masofa</p>
              <p className="mt-1 font-mono text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100 tabular-nums">
                {route.distanceFromNamDU}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Amaliyot davomiyligi</p>
              <p className="mt-1 font-mono text-sm sm:text-base font-medium text-blue-800 dark:text-blue-400 tabular-nums">
                {route.durationHours}
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Tarixiy va turistik asos (2026 Yagona matnlar moduli)
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {route.historicalContext}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Asosiy bekatlar</h3>
              <ul className="mt-2 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                {route.excursionStops.map((stop, idx) => (
                  <li key={stop} className="flex items-start gap-2">
                    <span className="font-mono text-xs text-slate-400 dark:text-slate-500 mt-0.5 tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span>{stop}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Gid tayyorgarlik ro'yxati</h3>
              <ul className="mt-2 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                {route.guideChecklist.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-slate-400 dark:text-slate-500" aria-hidden="true">
                      —
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="p-5 bg-[#F8F9FA] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-md">
            <blockquote className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              &ldquo;{route.mentorNote.text}&rdquo;
            </blockquote>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-900 dark:text-slate-100">{route.mentorNote.author}</span>
              <span aria-hidden="true">·</span>
              <span>{route.mentorNote.role}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white border border-slate-300 dark:border-slate-700 rounded-md transition-colors cursor-pointer"
            >
              Yopish
            </button>
            <button
              type="button"
              onClick={() => onApplyWithRoute(route.title)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Shu yo'nalishda amaliyotga yozilish</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
