import { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import {
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Image as ImageIcon,
  FileText,
  Pin,
  Pencil,
  Upload,
} from 'lucide-react';
import { AuthUser, NewsItem } from '../types/api';
import { ResilientImage } from './ResilientImage';

interface NewsSectionProps {
  news: NewsItem[];
  loading: boolean;
  currentUser: AuthUser | null;
  authToken: string | null;
  onRequireAuth: (message: string) => void;
  onNewsAdded: (item: NewsItem) => void;
  onNewsUpdated: (item: NewsItem) => void;
  onNewsDeleted: (id: string) => void;
}

type ImageMode = 'none' | 'upload' | 'url';

const GALLERY_PRESETS = [
  {
    label: 'NamDU Gidlar mashg‘uloti',
    url: '/src/assets/images/hero_namdu_guides_1796131998185.jpg',
  },
  {
    label: 'Axsikent Arxeologiyasi',
    url: '/src/assets/images/route_axsikent_archaeology_1796131998270.jpg',
  },
  {
    label: "Chodak Tog' Vodiysi",
    url: '/src/assets/images/route_chodak_mountains_1796131998888.jpg',
  },
  {
    label: 'Xalqaro Gullar Festivali',
    url: '/src/assets/images/route_gullar_festival_1796131998956.jpg',
  },
];

export function NewsSection({
  news,
  loading,
  currentUser,
  authToken,
  onRequireAuth,
  onNewsAdded,
  onNewsUpdated,
  onNewsDeleted,
}: NewsSectionProps) {
  const isAdmin = currentUser?.role === 'admin';
  const [expandedId, setExpandedId] = useState<string | null>(news[0]?.id || null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'Akademiya' | 'Turizm' | 'Tadbir' | "E'lon">(
    'Akademiya'
  );
  const [summary, setSummary] = useState('');
  const [body, setBody] = useState('');
  const [imageMode, setImageMode] = useState<ImageMode>('none');
  const [imageUrl, setImageUrl] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Automatically reveal or hide the rich news editor based on Admin role
  useEffect(() => {
    if (isAdmin) {
      if (!editingId) setShowAddForm(true);
    } else {
      setShowAddForm(false);
      setEditingId(null);
    }
  }, [isAdmin, editingId]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('Akademiya');
    setSummary('');
    setBody('');
    setImageMode('none');
    setImageUrl('');
    setIsPinned(false);
    setFormError(null);
  };

  const handleOpenAdd = () => {
    if (!isAdmin || !authToken) {
      return;
    }
    resetForm();
    setShowAddForm((prev) => !prev);
  };

  const handleStartEdit = (item: NewsItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setCategory(item.category);
    setSummary(item.summary);
    setBody(item.body);
    if (item.imageUrl) {
      setImageMode('url');
      setImageUrl(item.imageUrl);
    } else {
      setImageMode('none');
      setImageUrl('');
    }
    setIsPinned(Boolean(item.isPinned));
    setFormError(null);
    setShowAddForm(true);
    const el = document.getElementById('news-editor-box');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !authToken) return;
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
        reader.onerror = () => reject(new Error('Faylni o‘qishda xatolik'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/admin/upload-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          imageBase64: base64,
          mimeType: file.type,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Rasmni yuklashda xatolik yuz berdi.');
        return;
      }
      setImageUrl(data.imageUrl);
    } catch {
      setFormError("Rasmni serverga yuborib bo'lmadi.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmitNews = async (e: FormEvent) => {
    e.preventDefault();
    if (!authToken) {
      onRequireAuth("Davom etish uchun hisobingizga kiring.");
      return;
    }
    setFormError(null);
    setSubmitting(true);

    const finalImageUrl = imageMode === 'none' ? null : imageUrl.trim() || null;

    try {
      const isEdit = Boolean(editingId);
      const endpoint = isEdit ? `/api/news/${encodeURIComponent(editingId!)}` : '/api/news';
      const method = isEdit ? 'PATCH' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          title,
          category,
          summary,
          body,
          imageUrl: finalImageUrl,
          isPinned: isAdmin ? isPinned : false,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Yangilikni saqlashda xatolik yuz berdi.");
        return;
      }

      if (isEdit) {
        onNewsUpdated(data.item);
      } else {
        onNewsAdded(data.item);
      }

      const savedId = data.item.id;
      resetForm();
      if (!isAdmin) {
        setShowAddForm(false);
      }
      setExpandedId(savedId);
    } catch {
      setFormError("Server bilan aloqa o'rnatib bo'lmadi.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteNews = async (id: string) => {
    if (!authToken) return;
    try {
      const res = await fetch(`/api/news/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });
      if (res.ok) {
        onNewsDeleted(id);
      }
    } catch {
      // ignore transient errors
    }
  };

  return (
    <section
      id="yangiliklar"
      className="py-20 sm:py-24 border-t border-slate-200 dark:border-slate-800 bg-[#F8F9FA] dark:bg-slate-950 transition-colors"
    >
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-blue-800 dark:text-blue-400">
              Yangiliklar va E'lonlar
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-slate-100 tracking-tight [text-wrap:balance]">
              Akademiya hayoti va Namangan turizmidagi so'nggi xabarlar.
            </h2>
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={handleOpenAdd}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-md transition-colors whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Yangi maqola muharriri</span>
            </button>
          )}
        </div>

        {/* Rich News Editor (Strictly visible only for Admin) */}
        {isAdmin && showAddForm && (
          <form
            id="news-editor-box"
            onSubmit={handleSubmitNews}
            className="mt-8 p-6 sm:p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {editingId
                    ? 'Yangilikni tahrirlash'
                    : isAdmin
                      ? 'Admin Yangiliklar Muharriri (Rasm bilan yoki faqat matn)'
                      : "Yangi maqola yoki e'lon qo'shish"}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Muallif: {currentUser?.fullName} ({isAdmin ? 'Administrator' : 'Muallif'})
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setShowAddForm(false);
                }}
                className="text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                Yopish
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="md:col-span-2">
                <label
                  htmlFor="news-title"
                  className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  Yangilik sarlavhasi
                </label>
                <input
                  id="news-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Masalan: Axsikentda bahorgi ochiq amaliyot kuni"
                  required
                  className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>

              <div>
                <label
                  htmlFor="news-cat"
                  className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  Bo'lim
                </label>
                <select
                  id="news-cat"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as 'Akademiya' | 'Turizm' | 'Tadbir' | "E'lon")
                  }
                  className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                >
                  <option value="Akademiya">Akademiya</option>
                  <option value="Turizm">Turizm</option>
                  <option value="Tadbir">Tadbir</option>
                  <option value="E'lon">E'lon</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="news-summary"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                Qisqa annotatsiya
              </label>
              <input
                id="news-summary"
                type="text"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Yangilik mazmunini bir-ikki jumlada bayon qiling."
                required
                className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>

            <div>
              <label
                htmlFor="news-body"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                To'liq matn
              </label>
              <textarea
                id="news-body"
                rows={5}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Batafsil ma'lumot, sana, manzil va ishtirok etish tartibi..."
                required
                className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>

            {/* Image Selector (Optional: Text-only, Local Upload for Admin, or HTTPS / Gallery URL) */}
            <div className="p-4 bg-[#F8F9FA] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-md space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  Muqova rasmi (ixtiyoriy)
                </span>
                <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-md">
                  <button
                    type="button"
                    onClick={() => setImageMode('none')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-sm cursor-pointer ${
                      imageMode === 'none'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Faqat matn</span>
                  </button>

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => setImageMode('upload')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-sm cursor-pointer ${
                        imageMode === 'upload'
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Fayl yuklash</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setImageMode('url')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-sm cursor-pointer ${
                      imageMode === 'url'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Galereya / Havola</span>
                  </button>
                </div>
              </div>

              {imageMode === 'upload' && isAdmin && (
                <div className="space-y-3">
                  <label className="flex items-center justify-center gap-2 px-4 py-6 border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-md cursor-pointer hover:border-blue-700 transition-colors">
                    <Upload className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      {uploadingImage
                        ? 'Rasm yuklanmoqda...'
                        : 'Kompyuterdan JPG, PNG yoki WEBP rasm tanlang (max 3 MB)'}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
              )}

              {imageMode === 'url' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {GALLERY_PRESETS.map((preset) => (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() => setImageUrl(preset.url)}
                        className={`px-2.5 py-1 text-xs border rounded-md cursor-pointer ${
                          imageUrl === preset.url
                            ? 'bg-slate-900 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-600'
                            : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://... rasm havolasi yoki yuqoridan akademiya rasmini tanlang"
                    className="w-full px-3.5 py-2 text-xs bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>
              )}

              {imageMode !== 'none' && imageUrl && (
                <div className="aspect-[16/9] max-h-56 w-full overflow-hidden rounded-md border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
                  <ResilientImage
                    src={imageUrl}
                    alt={title || 'Yangilik muqova rasmi'}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>

            {isAdmin && (
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPinned}
                  onChange={(e) => setIsPinned(e.target.checked)}
                  className="rounded border-slate-300 dark:border-slate-600 text-blue-800 focus:ring-blue-700"
                />
                <span>Muhim e'lon sifatida yuqoriga mahkamlash</span>
              </label>
            )}

            {formError && (
              <div
                role="alert"
                className="flex items-center gap-2 p-3 text-sm text-red-800 dark:text-red-200 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-md"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-3">
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 rounded-md hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  Bekor qilish
                </button>
              )}
              <button
                type="submit"
                disabled={submitting || uploadingImage}
                className="px-5 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:bg-slate-400 dark:disabled:bg-slate-700 rounded-md transition-colors cursor-pointer"
              >
                {submitting
                  ? 'Saqlanmoqda...'
                  : editingId
                    ? "O'zgarishlarni saqlash"
                    : 'Yangilikni chop etish'}
              </button>
            </div>
          </form>
        )}

        {/* News Feed */}
        {loading ? (
          <div className="mt-10 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            Yangiliklar yuklanmoqda...
          </div>
        ) : (
          <div className="mt-10 divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg px-6 sm:px-8">
            {news.map((item) => {
              const isExpanded = expandedId === item.id;
              const canManage = isAdmin;

              return (
                <article key={item.id} className="py-6">
                  <div className="flex items-start justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : item.id)}
                      aria-expanded={isExpanded}
                      className="flex-1 text-left space-y-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded-sm"
                    >
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        {item.isPinned && (
                          <>
                            <span className="inline-flex items-center gap-1 font-semibold text-blue-800 dark:text-blue-400">
                              <Pin className="w-3 h-3" />
                              <span>Muhim</span>
                            </span>
                            <span aria-hidden="true">·</span>
                          </>
                        )}
                        <span>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{item.publishedAt}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.authorName}</span>
                      </div>

                      <div className="flex flex-col md:flex-row gap-5 items-start">
                        {item.imageUrl && (
                          <div className="w-full md:w-52 aspect-[16/10] rounded-md overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 shrink-0">
                            <ResilientImage
                              src={item.imageUrl}
                              alt={item.title}
                              title={item.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div className="space-y-1.5">
                          <h3 className="font-display text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-100">
                            {item.title}
                          </h3>
                          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-3xl">
                            {item.summary}
                          </p>
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0 mt-1">
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => handleStartEdit(item)}
                          aria-label="Yangilikni tahrirlash"
                          className="inline-flex items-center justify-center w-8 h-8 text-slate-600 dark:text-slate-400 hover:text-blue-800 dark:hover:text-blue-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                      )}
                      {canManage && (
                        <button
                          type="button"
                          onClick={() => handleDeleteNews(item.id)}
                          aria-label="Yangilikni o'chirish"
                          className="inline-flex items-center justify-center w-8 h-8 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-md transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : item.id)}
                        aria-label={isExpanded ? 'Yopish' : "To'liq o'qish"}
                        className="inline-flex items-center justify-center w-8 h-8 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-5 h-5" />
                        ) : (
                          <ChevronDown className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 max-w-3xl text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                      {item.body}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
