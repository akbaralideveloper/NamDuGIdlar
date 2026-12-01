import { ExternalLink, PlayCircle } from 'lucide-react';

const YOUTUBE_VIDEO_ID = 'IVhUy6aW9fo';
const YOUTUBE_WATCH_URL = 'https://youtu.be/IVhUy6aW9fo?si=5511VqaksnCJZaX5';
const YOUTUBE_EMBED_URL = `https://www.youtube.com/embed/${YOUTUBE_VIDEO_ID}?rel=0`;

export function FeaturedVideoSection() {
  return (
    <section
      id="videolavha"
      className="py-10 sm:py-12 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 transition-colors"
    >
      <div className="max-w-[1200px] mx-auto px-6 space-y-5">
        {/* Title directly above the video player */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-3xl space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-blue-800 dark:text-blue-400">
              <PlayCircle className="w-4 h-4" />
              <span>Maxsus Videolavha · Sivilizatsiya va Turizm</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight [text-wrap:balance]">
              Turizm uchun katta yutuq: Sivilizatsiya markazi
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Yurtimizning boy ilmiy-madaniy merosini dunyoga namoyon etuvchi yirik sivilizatsiya
              markazi — xalqaro turizm va professional gidlar faoliyati uchun yangi imkoniyatlar
              maydoni.
            </p>
          </div>

          <a
            href={YOUTUBE_WATCH_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-[#F8F9FA] dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-slate-900 dark:hover:border-slate-400 rounded-md transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            <span>YouTube&apos;da ochish</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Embedded YouTube Player (plays directly inside the site) */}
        <div className="max-w-4xl mx-auto overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-950 shadow-xs">
          <div className="aspect-video w-full">
            <iframe
              src={YOUTUBE_EMBED_URL}
              title="Turizm uchun katta yutuq: Sivilizatsiya markazi"
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
