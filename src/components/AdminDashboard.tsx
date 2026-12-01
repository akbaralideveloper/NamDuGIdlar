import { useState, useEffect, FormEvent } from 'react';
import {
  ShieldCheck,
  Trash2,
  CheckCircle2,
  KeyRound,
  AlertCircle,
  Check,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import {
  AuthUser,
  GuideServiceItem,
  NewsItem,
  SavedCustomRoute,
  AdminEnrollmentItem,
  AdminBookingItem,
  StaffMember,
  PublicStaffAssignment,
  AdminVolunteerSpotItem,
  VolunteerSpotItem,
  AdminHotelPracticumItem,
  HotelPracticumStatus,
} from '../types/api';
import { AdminStaffManager } from './AdminStaffManager';

interface AdminDashboardProps {
  authToken: string;
  currentUser: AuthUser;
  services: GuideServiceItem[];
  news: NewsItem[];
  savedRoutes: SavedCustomRoute[];
  onServiceUpdated: (service: GuideServiceItem) => void;
  onServiceDeleted: (id: string) => void;
  onRouteDeleted: (id: string) => void;
  onAdminUsernameChanged: (newUsername: string) => void;
  onPublicStaffSync: (nextPublicStaff: PublicStaffAssignment[]) => void;
  onPublicVolunteerSync: (nextSpots: VolunteerSpotItem[]) => void;
}

type AdminTab =
  | 'overview'
  | 'staff'
  | 'practicums'
  | 'volunteer'
  | 'enrollments'
  | 'bookings'
  | 'services'
  | 'users'
  | 'security';

export function AdminDashboard({
  authToken,
  currentUser,
  services,
  news,
  savedRoutes,
  onServiceUpdated,
  onServiceDeleted,
  onRouteDeleted,
  onAdminUsernameChanged,
  onPublicStaffSync,
  onPublicVolunteerSync,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [enrollments, setEnrollments] = useState<AdminEnrollmentItem[]>([]);
  const [bookings, setBookings] = useState<AdminBookingItem[]>([]);
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [volunteerSpots, setVolunteerSpots] = useState<AdminVolunteerSpotItem[]>([]);
  const [hotelPracticums, setHotelPracticums] = useState<AdminHotelPracticumItem[]>([]);
  const [envControlled, setEnvControlled] = useState(false);
  const [loading, setLoading] = useState(true);

  // Admin credentials update form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newUsername, setNewUsername] = useState(currentUser.email);
  const [newPassword, setNewPassword] = useState('');
  const [credError, setCredError] = useState<string | null>(null);
  const [credSuccess, setCredSuccess] = useState<string | null>(null);
  const [credSaving, setCredSaving] = useState(false);

  const toPublicList = (list: StaffMember[]): PublicStaffAssignment[] =>
    list.map((m) => ({
      id: m.id,
      fullName: m.fullName,
      position: m.position,
      languages: m.languages,
      status: m.status,
      assignedDestinationIds: m.assignedDestinationIds,
      assignedRouteIds: m.assignedRouteIds,
      assignedServiceIds: m.assignedServiceIds,
    }));

  const toPublicVolunteerList = (list: AdminVolunteerSpotItem[]): VolunteerSpotItem[] =>
    list.map(({ contactPhone: _omit, ...rest }) => rest);

  const loadOverview = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        const data = await res.json();
        setEnrollments(Array.isArray(data.enrollments) ? data.enrollments : []);
        setBookings(Array.isArray(data.bookings) ? data.bookings : []);
        setUsers(Array.isArray(data.users) ? data.users : []);
        const loadedStaff = Array.isArray(data.staff) ? data.staff : [];
        setStaff(loadedStaff);
        onPublicStaffSync(toPublicList(loadedStaff));
        const loadedSpots = Array.isArray(data.volunteerSpots) ? data.volunteerSpots : [];
        setVolunteerSpots(loadedSpots);
        onPublicVolunteerSync(toPublicVolunteerList(loadedSpots));
        setHotelPracticums(Array.isArray(data.hotelPracticums) ? data.hotelPracticums : []);
        setEnvControlled(Boolean(data.envControlled));
        if (typeof data.adminUsername === 'string') {
          setNewUsername(data.adminUsername);
        }
      }
    } catch {
      // ignore transient error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, [authToken]);

  const handleEnrollmentStatus = async (
    id: string,
    reviewStatus: AdminEnrollmentItem['reviewStatus']
  ) => {
    try {
      const res = await fetch(`/api/admin/enrollments/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ reviewStatus }),
      });
      if (res.ok) {
        const data = await res.json();
        setEnrollments((prev) => prev.map((e) => (e.id === id ? data.enrollment : e)));
      }
    } catch {
      // ignore
    }
  };

  const handleDeleteEnrollment = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/enrollments/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        setEnrollments((prev) => prev.filter((e) => e.id !== id));
      }
    } catch {
      // ignore
    }
  };

  const handleBookingStatus = async (
    id: string,
    bookingStatus: AdminBookingItem['bookingStatus']
  ) => {
    try {
      const res = await fetch(`/api/admin/bookings/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ bookingStatus }),
      });
      if (res.ok) {
        const data = await res.json();
        setBookings((prev) => prev.map((b) => (b.id === id ? data.booking : b)));
      }
    } catch {
      // ignore
    }
  };

  const handleDeleteBooking = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/bookings/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        setBookings((prev) => prev.filter((b) => b.id !== id));
      }
    } catch {
      // ignore
    }
  };

  const handleToggleVerifyService = async (srv: GuideServiceItem) => {
    try {
      const res = await fetch(`/api/services/${encodeURIComponent(srv.id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ verified: !srv.verified }),
      });
      if (res.ok) {
        const data = await res.json();
        onServiceUpdated(data.service);
      }
    } catch {
      // ignore
    }
  };

  const handleDeleteService = async (id: string) => {
    try {
      const res = await fetch(`/api/services/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        onServiceDeleted(id);
      }
    } catch {
      // ignore
    }
  };

  const handleToggleUserRole = async (u: AuthUser) => {
    const nextRole = u.role === 'guide' ? 'student' : 'guide';
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(u.id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ role: nextRole }),
      });
      if (res.ok) {
        const data = await res.json();
        setUsers((prev) => prev.map((item) => (item.id === u.id ? data.user : item)));
      }
    } catch {
      // ignore
    }
  };

  const handleDeleteUser = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        setUsers((prev) => prev.filter((u) => u.id !== id));
      }
    } catch {
      // ignore
    }
  };

  const handleDeleteRoute = async (id: string) => {
    try {
      const res = await fetch(`/api/custom-routes/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        onRouteDeleted(id);
      }
    } catch {
      // ignore
    }
  };

  const handleUpdateCredentials = async (e: FormEvent) => {
    e.preventDefault();
    setCredError(null);
    setCredSuccess(null);
    setCredSaving(true);

    try {
      const res = await fetch('/api/admin/credentials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          currentPassword,
          newUsername,
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCredError(data.error || "Ma'lumotlarni yangilab bo'lmadi.");
        return;
      }
      onAdminUsernameChanged(data.username);
      setCurrentPassword('');
      setNewPassword('');
      setCredSuccess(`Admin ma'lumotlari saqlandi (login: ${data.username}).`);
    } catch {
      setCredError("Server bilan bog'lanishda xatolik yuz berdi.");
    } finally {
      setCredSaving(false);
    }
  };

  const jumpToNewsEditor = () => {
    const el = document.getElementById('news-editor-box') || document.getElementById('yangiliklar');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleVolunteerStatus = async (
    id: string,
    reviewStatus: AdminVolunteerSpotItem['reviewStatus']
  ) => {
    try {
      const res = await fetch(`/api/admin/volunteer-spots/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ reviewStatus }),
      });
      if (res.ok) {
        const data = await res.json();
        const next = volunteerSpots.map((s) => (s.id === id ? data.spot : s));
        setVolunteerSpots(next);
        onPublicVolunteerSync(toPublicVolunteerList(next));
      }
    } catch {
      // ignore
    }
  };

  const handleDeleteVolunteerSpot = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/volunteer-spots/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        const next = volunteerSpots.filter((s) => s.id !== id);
        setVolunteerSpots(next);
        onPublicVolunteerSync(toPublicVolunteerList(next));
      }
    } catch {
      // ignore
    }
  };

  const handlePracticumStatus = async (id: string, status: HotelPracticumStatus) => {
    try {
      const res = await fetch(`/api/admin/hotel-practicums/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        const data = await res.json();
        setHotelPracticums((prev) => prev.map((p) => (p.id === id ? data.practicum : p)));
      }
    } catch {
      // ignore
    }
  };

  const handleDeletePracticum = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/hotel-practicums/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        setHotelPracticums((prev) => prev.filter((p) => p.id !== id));
      }
    } catch {
      // ignore
    }
  };

  const TABS: Array<{ key: AdminTab; label: string }> = [
    { key: 'overview', label: 'Umumiy' },
    { key: 'staff', label: `Xodimlar (${staff.length})` },
    { key: 'practicums', label: `Mehmonxona amaliyoti (${hotelPracticums.length})` },
    { key: 'volunteer', label: `Volontyorlik (${volunteerSpots.length})` },
    { key: 'enrollments', label: `Arizalar (${enrollments.length})` },
    { key: 'bookings', label: `Band qilishlar (${bookings.length})` },
    { key: 'services', label: `Gidlar (${services.length})` },
    { key: 'users', label: `Foydalanuvchilar (${users.length})` },
    { key: 'security', label: 'Sozlamalar' },
  ];

  return (
    <section
      id="admin-panel"
      className="py-10 border-b border-slate-200 dark:border-slate-800 bg-slate-900 text-slate-100"
    >
      <div className="max-w-[1200px] mx-auto px-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-blue-300">
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Boshqaruv Markazi · {currentUser.email}</span>
            </div>
            <h2 className="font-display text-2xl font-semibold text-white tracking-tight">
              NAMDU Gidlar Akademiyasi — Boshqaruv Paneli
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('staff')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-800 hover:bg-blue-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Xodim qo'shish va joylash</span>
            </button>
            <button
              type="button"
              onClick={jumpToNewsEditor}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-900 bg-white hover:bg-blue-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Yangilik qo'shish (rasm / matn)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Admin bo'limlari"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-800 rounded-md"
        >
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={activeTab === t.key}
              onClick={() => setActiveTab(t.key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === t.key
                  ? 'bg-white text-slate-900'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="bg-slate-800/70 border border-slate-700 rounded-lg p-6">
          {loading ? (
            <p className="text-sm text-slate-300">Ma'lumotlar yuklanmoqda...</p>
          ) : activeTab === 'overview' ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                <div className="p-4 bg-slate-900/80 border border-slate-700 rounded-md">
                  <p className="text-xs text-slate-400">Yangiliklar</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-white tabular-nums">
                    {news.length}
                  </p>
                </div>
                <div className="p-4 bg-slate-900/80 border border-slate-700 rounded-md">
                  <p className="text-xs text-slate-400">Gid xizmatlari</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-white tabular-nums">
                    {services.length}
                  </p>
                </div>
                <div className="p-4 bg-slate-900/80 border border-slate-700 rounded-md">
                  <p className="text-xs text-slate-400">Talaba arizalari</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-blue-300 tabular-nums">
                    {enrollments.length}
                  </p>
                </div>
                <div className="p-4 bg-slate-900/80 border border-slate-700 rounded-md">
                  <p className="text-xs text-slate-400">Gid band qilishlar</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-blue-300 tabular-nums">
                    {bookings.length}
                  </p>
                </div>
                <div className="p-4 bg-slate-900/80 border border-slate-700 rounded-md">
                  <p className="text-xs text-slate-400">A'zolar</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-white tabular-nums">
                    {users.length}
                  </p>
                </div>
                <div className="p-4 bg-slate-900/80 border border-slate-700 rounded-md">
                  <p className="text-xs text-slate-400">Xodimlar</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-blue-300 tabular-nums">
                    {staff.length}
                  </p>
                </div>
                <div className="p-4 bg-slate-900/80 border border-slate-700 rounded-md">
                  <p className="text-xs text-slate-400">Saqlangan marshrut</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-white tabular-nums">
                    {savedRoutes.length}
                  </p>
                </div>
                <div className="p-4 bg-slate-900/80 border border-slate-700 rounded-md">
                  <p className="text-xs text-slate-400">Volontyorlik joylari</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-blue-300 tabular-nums">
                    {volunteerSpots.length}
                  </p>
                </div>
                <div className="p-4 bg-slate-900/80 border border-slate-700 rounded-md">
                  <p className="text-xs text-slate-400">Mehmonxona amaliyoti</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-blue-300 tabular-nums">
                    {hotelPracticums.length}
                  </p>
                </div>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed max-w-3xl">
                Bosh sahifadagi <span className="font-semibold text-white">Yangiliklar</span>{' '}
                bo'limida siz uchun rasm yuklovchi muharrir mavjud. Ushbu panelda esa{' '}
                <span className="font-semibold text-white">Xodimlar</span>,{' '}
                <span className="font-semibold text-white">Mehmonxona amaliyoti</span> va{' '}
                <span className="font-semibold text-white">Volontyorlik</span> so'rovlarini
                to'liq boshqarishingiz mumkin.
              </p>
            </div>
          ) : activeTab === 'practicums' ? (
            <div className="space-y-4">
              <h3 className="font-display text-lg font-semibold text-white">
                Mehmonxonalarda amaliyot o'tash so'rovlari ({hotelPracticums.length})
              </h3>
              {hotelPracticums.length === 0 ? (
                <p className="text-sm text-slate-400">Hozircha amaliyot so'rovlari yo'q.</p>
              ) : (
                <div className="divide-y divide-slate-700">
                  {hotelPracticums.map((item) => (
                    <div
                      key={item.id}
                      className="py-4 flex flex-col md:flex-row md:items-start justify-between gap-4"
                    >
                      <div className="space-y-1 max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                          <span className="font-mono text-blue-300 tabular-nums">{item.id}</span>
                          <span>·</span>
                          <span className="font-semibold text-white">{item.hotelName}</span>
                          <span>·</span>
                          <span>{item.preferredRole}</span>
                        </div>
                        <p className="text-sm font-semibold text-white">{item.fullName}</p>
                        <p className="text-xs text-slate-300">
                          {item.studyGroup} · {item.phone} · {item.email}
                        </p>
                        <p className="text-xs text-slate-400 font-mono tabular-nums">
                          Boshlanishi: {item.startDate} · Muddat: {item.durationWeeks} hafta ·
                          Tillar: {item.languages.join(', ')}
                        </p>
                        {item.notes && <p className="text-xs text-slate-400 italic">{item.notes}</p>}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          value={item.status}
                          onChange={(e) =>
                            handlePracticumStatus(
                              item.id,
                              e.target.value as HotelPracticumStatus
                            )
                          }
                          aria-label="Amaliyot holati"
                          className="px-2.5 py-1.5 text-xs bg-slate-900 text-white border border-slate-600 rounded-md"
                        >
                          <option value="Yangi">Yangi</option>
                          <option value="Yo'llanma berildi">Yo'llanma berildi</option>
                          <option value="Amaliyotda">Amaliyotda</option>
                          <option value="Yakunlandi">Yakunlandi</option>
                          <option value="Rad etildi">Rad etildi</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleDeletePracticum(item.id)}
                          aria-label="Amaliyot so'rovini o'chirish"
                          className="p-2 text-red-400 hover:bg-slate-900 rounded-md cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : activeTab === 'staff' ? (
            <AdminStaffManager
              authToken={authToken}
              staff={staff}
              services={services}
              savedRoutes={savedRoutes}
              onStaffCreated={(member) => {
                const next = [member, ...staff];
                setStaff(next);
                onPublicStaffSync(toPublicList(next));
              }}
              onStaffUpdated={(member) => {
                const next = staff.map((s) => (s.id === member.id ? member : s));
                setStaff(next);
                onPublicStaffSync(toPublicList(next));
              }}
              onStaffDeleted={(id) => {
                const next = staff.filter((s) => s.id !== id);
                setStaff(next);
                onPublicStaffSync(toPublicList(next));
              }}
            />
          ) : activeTab === 'volunteer' ? (
            <div className="space-y-4">
              <h3 className="font-display text-lg font-semibold text-white">
                Volontyorlar yuborgan turistik joylar ({volunteerSpots.length})
              </h3>
              {volunteerSpots.length === 0 ? (
                <p className="text-sm text-slate-400">Hozircha takliflar yo'q.</p>
              ) : (
                <div className="divide-y divide-slate-700">
                  {volunteerSpots.map((spot) => (
                    <div
                      key={spot.id}
                      className="py-4 flex flex-col md:flex-row md:items-start justify-between gap-4"
                    >
                      <div className="space-y-1.5 max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                          <span className="font-semibold text-blue-300">{spot.region}</span>
                          <span>·</span>
                          <span>{spot.district}</span>
                          <span>·</span>
                          <span>{spot.developmentNeed}</span>
                        </div>
                        <p className="text-sm font-semibold text-white">{spot.placeName}</p>
                        <p className="text-xs text-slate-300 leading-relaxed">{spot.description}</p>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 pt-1">
                          <span>
                            Muallif: {spot.authorName}
                            {spot.contactPhone ? ` (${spot.contactPhone})` : ''}
                          </span>
                          {spot.latitude !== null && spot.longitude !== null && (
                            <span className="font-mono tabular-nums">
                              {spot.latitude}, {spot.longitude}
                            </span>
                          )}
                          {spot.mapUrl && spot.mapUrl.startsWith('https://') && (
                            <a
                              href={spot.mapUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-blue-300 hover:underline"
                            >
                              <span>Xaritada ko'rish</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          value={spot.reviewStatus}
                          onChange={(e) =>
                            handleVolunteerStatus(
                              spot.id,
                              e.target.value as AdminVolunteerSpotItem['reviewStatus']
                            )
                          }
                          aria-label="Volontyorlik joyi holati"
                          className="px-2.5 py-1.5 text-xs bg-slate-900 text-white border border-slate-600 rounded-md"
                        >
                          <option value="Yangi">Yangi</option>
                          <option value="Ko'rib chiqilmoqda">Ko'rib chiqilmoqda</option>
                          <option value="Marshrutga olindi">Marshrutga olindi</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleDeleteVolunteerSpot(spot.id)}
                          aria-label="Joyni o'chirish"
                          className="p-2 text-red-400 hover:bg-slate-900 rounded-md cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : activeTab === 'enrollments' ? (
            <div className="space-y-4">
              <h3 className="font-display text-lg font-semibold text-white">
                Akademiyaga kelib tushgan arizalar
              </h3>
              {enrollments.length === 0 ? (
                <p className="text-sm text-slate-400">Hozircha yangi arizalar yo'q.</p>
              ) : (
                <div className="divide-y divide-slate-700">
                  {enrollments.map((item) => (
                    <div
                      key={item.id}
                      className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                          <span className="font-mono text-blue-300 tabular-nums">{item.id}</span>
                          <span>·</span>
                          <span>{item.track}</span>
                          <span>·</span>
                          <span>{item.language}</span>
                          <span>·</span>
                          <span>{item.status}</span>
                        </div>
                        <p className="text-sm font-semibold text-white">
                          {item.fullName} — <span className="font-mono">{item.phone}</span> ·{' '}
                          {item.email}
                        </p>
                        {item.goal && <p className="text-xs text-slate-300">{item.goal}</p>}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          value={item.reviewStatus}
                          onChange={(e) =>
                            handleEnrollmentStatus(
                              item.id,
                              e.target.value as AdminEnrollmentItem['reviewStatus']
                            )
                          }
                          aria-label="Ariza holati"
                          className="px-2.5 py-1.5 text-xs bg-slate-900 text-white border border-slate-600 rounded-md"
                        >
                          <option value="Yangi">Yangi</option>
                          <option value="Suhbatga chaqirildi">Suhbatga chaqirildi</option>
                          <option value="Qabul qilindi">Qabul qilindi</option>
                          <option value="Rad etildi">Rad etildi</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleDeleteEnrollment(item.id)}
                          aria-label="Arizani o'chirish"
                          className="p-2 text-red-400 hover:bg-slate-900 rounded-md cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : activeTab === 'bookings' ? (
            <div className="space-y-4">
              <h3 className="font-display text-lg font-semibold text-white">
                Gid xizmati va marshrut buyurtmalari
              </h3>
              {bookings.length === 0 ? (
                <p className="text-sm text-slate-400">Hozircha buyurtmalar yo'q.</p>
              ) : (
                <div className="divide-y divide-slate-700">
                  {bookings.map((b) => (
                    <div
                      key={b.id}
                      className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                          <span className="font-mono text-blue-300 tabular-nums">{b.id}</span>
                          <span>·</span>
                          <span className="font-mono tabular-nums">Sana: {b.tourDate}</span>
                          <span>·</span>
                          <span className="font-mono tabular-nums">{b.groupSize} kishi</span>
                        </div>
                        <p className="text-sm font-semibold text-white">
                          {b.clientName} (<span className="font-mono">{b.clientPhone}</span>) →{' '}
                          {b.serviceTitle}
                        </p>
                        {b.customRouteStops && b.customRouteStops.length > 0 && (
                          <p className="text-xs text-blue-200">
                            Bekatlar: {b.customRouteStops.join(' → ')}
                          </p>
                        )}
                        {b.notes && <p className="text-xs text-slate-300">{b.notes}</p>}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          value={b.bookingStatus}
                          onChange={(e) =>
                            handleBookingStatus(
                              b.id,
                              e.target.value as AdminBookingItem['bookingStatus']
                            )
                          }
                          aria-label="Buyurtma holati"
                          className="px-2.5 py-1.5 text-xs bg-slate-900 text-white border border-slate-600 rounded-md"
                        >
                          <option value="Kutilmoqda">Kutilmoqda</option>
                          <option value="Tasdiqlandi">Tasdiqlandi</option>
                          <option value="Yakunlandi">Yakunlandi</option>
                          <option value="Bekor qilindi">Bekor qilindi</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleDeleteBooking(b.id)}
                          aria-label="Buyurtmani o'chirish"
                          className="p-2 text-red-400 hover:bg-slate-900 rounded-md cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : activeTab === 'services' ? (
            <div className="space-y-4">
              <h3 className="font-display text-lg font-semibold text-white">
                Gid xizmatlarini tasdiqlash va moderatsiya
              </h3>
              <div className="divide-y divide-slate-700">
                {services.map((srv) => (
                  <div
                    key={srv.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                        <span>{srv.guideName}</span>
                        <span>·</span>
                        <span>{srv.specialty}</span>
                        <span>·</span>
                        <span className="font-mono tabular-nums">
                          {srv.dailyRateUzs.toLocaleString()} so'm/kun
                        </span>
                      </div>
                      <p className="text-sm font-medium text-white">{srv.title}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleVerifyService(srv)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                          srv.verified
                            ? 'bg-emerald-950/60 text-emerald-300 border-emerald-700'
                            : 'bg-slate-900 text-slate-300 border-slate-600'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{srv.verified ? 'Tasdiqlangan' : 'Tasdiqlash'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteService(srv.id)}
                        aria-label="Xizmatni o'chirish"
                        className="p-2 text-red-400 hover:bg-slate-900 rounded-md cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : activeTab === 'users' ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-3">
                <h3 className="font-display text-lg font-semibold text-white">
                  Ro'yxatdan o'tgan foydalanuvchilar ({users.length})
                </h3>
                {users.length === 0 ? (
                  <p className="text-sm text-slate-400">Hozircha ro'yxatdan o'tganlar yo'q.</p>
                ) : (
                  <div className="divide-y divide-slate-700">
                    {users.map((u) => (
                      <div key={u.id} className="py-3 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-white">{u.fullName}</p>
                          <p className="text-xs text-slate-400">
                            {u.email} · {u.role === 'guide' ? 'Gid' : 'Talaba'}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleUserRole(u)}
                            className="px-2.5 py-1 text-xs text-slate-200 bg-slate-900 border border-slate-600 rounded-md hover:border-white cursor-pointer"
                          >
                            Rolni almashtirish
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u.id)}
                            aria-label="Foydalanuvchini o'chirish"
                            className="p-1.5 text-red-400 hover:bg-slate-900 rounded-md cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <h3 className="font-display text-lg font-semibold text-white">
                  Saqlangan mualliflik marshrutlari ({savedRoutes.length})
                </h3>
                {savedRoutes.length === 0 ? (
                  <p className="text-sm text-slate-400">Hozircha saqlangan marshrutlar yo'q.</p>
                ) : (
                  <div className="divide-y divide-slate-700">
                    {savedRoutes.map((rt) => (
                      <div key={rt.id} className="py-3 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-white">{rt.title}</p>
                          <p className="text-xs text-slate-400">
                            {rt.authorName} · {rt.stopIds.length} bekat · ~{rt.estimatedKm} km
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteRoute(rt.id)}
                          aria-label="Marshrutni o'chirish"
                          className="p-1.5 text-red-400 hover:bg-slate-900 rounded-md cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="max-w-md space-y-4">
              <div className="flex items-center gap-2 text-white">
                <KeyRound className="w-5 h-5 text-blue-300" />
                <h3 className="font-display text-lg font-semibold">
                  Admin Login va Parolini O'zgartirish
                </h3>
              </div>

              {envControlled ? (
                <p className="text-sm text-slate-300">
                  Admin login va paroli muhit o'zgaruvchilari (Settings → Secrets) orqali
                  boshqarilmoqda. O'zgartirish uchun o'sha bo'limdan foydalaning.
                </p>
              ) : (
                <form onSubmit={handleUpdateCredentials} className="space-y-4">
                  <div>
                    <label htmlFor="adm-cur" className="block text-xs font-medium text-slate-300">
                      Joriy parol
                    </label>
                    <input
                      id="adm-cur"
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      required
                      className="mt-1 w-full px-3 py-2 text-sm bg-slate-900 text-white border border-slate-600 rounded-md"
                    />
                  </div>
                  <div>
                    <label htmlFor="adm-new-user" className="block text-xs font-medium text-slate-300">
                      Admin logini
                    </label>
                    <input
                      id="adm-new-user"
                      type="text"
                      value={newUsername}
                      onChange={(e) => setNewUsername(e.target.value)}
                      required
                      className="mt-1 w-full px-3 py-2 text-sm font-mono bg-slate-900 text-white border border-slate-600 rounded-md"
                    />
                  </div>
                  <div>
                    <label htmlFor="adm-new-pass" className="block text-xs font-medium text-slate-300">
                      Yangi parol (o'zgartirmaslik uchun bo'sh qoldiring)
                    </label>
                    <input
                      id="adm-new-pass"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Kamida 8 ta belgi"
                      className="mt-1 w-full px-3 py-2 text-sm bg-slate-900 text-white border border-slate-600 rounded-md"
                    />
                  </div>

                  {credError && (
                    <div className="flex items-center gap-2 p-2.5 text-xs text-red-200 bg-red-950/60 border border-red-800 rounded-md">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{credError}</span>
                    </div>
                  )}

                  {credSuccess && (
                    <div className="flex items-center gap-2 p-2.5 text-xs text-emerald-200 bg-emerald-950/60 border border-emerald-800 rounded-md">
                      <Check className="w-4 h-4 shrink-0" />
                      <span>{credSuccess}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={credSaving}
                    className="px-5 py-2 text-sm font-medium text-slate-900 bg-white hover:bg-blue-50 rounded-md cursor-pointer"
                  >
                    {credSaving ? 'Saqlanmoqda...' : 'Saqlash'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
