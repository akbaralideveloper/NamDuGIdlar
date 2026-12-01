import { useState, FormEvent } from 'react';
import {
  UserPlus,
  MapPin,
  Route,
  Pencil,
  Trash2,
  Search,
  Check,
  AlertCircle,
  X,
} from 'lucide-react';
import {
  GuideServiceItem,
  PublicStaffAssignment,
  SavedCustomRoute,
  StaffMember,
  StaffStatus,
} from '../types/api';
import {
  VALLEY_DESTINATIONS,
  CURATED_MARSHRUTS,
  ValleyRegion,
} from '../data/valleyDestinations';
import { FIELD_ROUTES, SECONDARY_ROUTES } from '../data/academyData';

interface AdminStaffManagerProps {
  authToken: string;
  staff: StaffMember[];
  services: GuideServiceItem[];
  savedRoutes: SavedCustomRoute[];
  onStaffCreated: (member: StaffMember, publicMember: PublicStaffAssignment) => void;
  onStaffUpdated: (member: StaffMember, publicMember: PublicStaffAssignment) => void;
  onStaffDeleted: (id: string) => void;
}

const POSITION_PRESETS = [
  'Katta tarjimon-gid',
  'Tarixiy-madaniy gid',
  "Ekoturizm yo'riqchisi",
  'Ziyorat turizmi mutaxassisi',
  'Dala amaliyoti kuratori',
  'Gid-koordinator',
];

const LANGUAGE_OPTIONS = ["O'zbek", 'Ingliz', 'Rus', 'Nemis', 'Koreys', 'Xitoy', 'Arab'];
const STATUS_OPTIONS: StaffStatus[] = ['Faol', 'Amaliyotda', 'Safarda', "Ta'tilda"];

const ALL_ACADEMY_ROUTES = [
  ...FIELD_ROUTES.map((r) => ({
    id: r.id,
    title: r.title,
    meta: `${r.district} · ${r.durationHours}`,
    group: 'Amaliyot marshrutlari',
  })),
  ...SECONDARY_ROUTES.map((r) => ({
    id: r.id,
    title: r.title,
    meta: `${r.district} · ${r.durationHours}`,
    group: 'Amaliyot marshrutlari',
  })),
  ...CURATED_MARSHRUTS.map((r) => ({
    id: r.id,
    title: r.title,
    meta: `${r.regionFocus} · ${r.durationLabel}`,
    group: 'Tayyor vodiy halqalari',
  })),
];

export function AdminStaffManager({
  authToken,
  staff,
  services,
  savedRoutes,
  onStaffCreated,
  onStaffUpdated,
  onStaffDeleted,
}: AdminStaffManagerProps) {
  const [showForm, setShowForm] = useState(staff.length === 0);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [position, setPosition] = useState(POSITION_PRESETS[0]);
  const [phone, setPhone] = useState('');
  const [status, setStatus] = useState<StaffStatus>('Faol');
  const [languages, setLanguages] = useState<string[]>(["O'zbek", 'Ingliz']);
  const [notes, setNotes] = useState('');

  // Assignments
  const [assignedDestinationIds, setAssignedDestinationIds] = useState<string[]>([]);
  const [assignedRouteIds, setAssignedRouteIds] = useState<string[]>([]);
  const [assignedServiceIds, setAssignedServiceIds] = useState<string[]>([]);

  // Destination picker filters
  const [destRegionFilter, setDestRegionFilter] = useState<'Barchasi' | ValleyRegion>('Namangan');
  const [destSearch, setDestSearch] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const destinationMap = new Map(VALLEY_DESTINATIONS.map((d) => [d.id, d]));
  const routeTitleMap = new Map<string, string>([
    ...ALL_ACADEMY_ROUTES.map((r): [string, string] => [r.id, r.title]),
    ...savedRoutes.map((r): [string, string] => [r.id, r.title]),
  ]);
  const serviceTitleMap = new Map(services.map((s) => [s.id, s.title]));

  const resetForm = () => {
    setEditingId(null);
    setFullName('');
    setPosition(POSITION_PRESETS[0]);
    setPhone('');
    setStatus('Faol');
    setLanguages(["O'zbek", 'Ingliz']);
    setNotes('');
    setAssignedDestinationIds([]);
    setAssignedRouteIds([]);
    setAssignedServiceIds([]);
    setFormError(null);
  };

  const handleStartCreate = () => {
    resetForm();
    setFormSuccess(null);
    setShowForm(true);
  };

  const handleStartEdit = (member: StaffMember) => {
    setEditingId(member.id);
    setFullName(member.fullName);
    setPosition(member.position);
    setPhone(member.phone);
    setStatus(member.status);
    setLanguages(member.languages.length > 0 ? member.languages : ["O'zbek"]);
    setNotes(member.notes || '');
    setAssignedDestinationIds(member.assignedDestinationIds || []);
    setAssignedRouteIds(member.assignedRouteIds || []);
    setAssignedServiceIds(member.assignedServiceIds || []);
    setFormError(null);
    setFormSuccess(null);
    setShowForm(true);
  };

  const toggleLanguage = (lang: string) => {
    setLanguages((prev) =>
      prev.includes(lang) ? (prev.length > 1 ? prev.filter((l) => l !== lang) : prev) : [...prev, lang]
    );
  };

  const toggleSelection = (id: string, list: string[], setter: (next: string[]) => void) => {
    setter(list.includes(id) ? list.filter((item) => item !== id) : [...list, id]);
  };

  const filteredDestinations = VALLEY_DESTINATIONS.filter((d) => {
    const matchesRegion = destRegionFilter === 'Barchasi' || d.region === destRegionFilter;
    const q = destSearch.trim().toLowerCase();
    const matchesSearch =
      q.length === 0 ||
      d.name.toLowerCase().includes(q) ||
      d.district.toLowerCase().includes(q);
    return matchesRegion && matchesSearch;
  });

  const handleSaveStaff = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);
    setSubmitting(true);

    try {
      const isEdit = Boolean(editingId);
      const url = isEdit
        ? `/api/admin/staff/${encodeURIComponent(editingId!)}`
        : '/api/admin/staff';
      const method = isEdit ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          fullName,
          position,
          phone,
          languages,
          status,
          assignedDestinationIds,
          assignedRouteIds,
          assignedServiceIds,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Xodim ma'lumotlarini saqlab bo'lmadi.");
        return;
      }

      if (isEdit) {
        onStaffUpdated(data.staffMember, data.publicStaff);
        setFormSuccess(`${data.staffMember.fullName} ma'lumotlari va joylashuvi yangilandi.`);
      } else {
        onStaffCreated(data.staffMember, data.publicStaff);
        setFormSuccess(`${data.staffMember.fullName} hodimlar ro'yxatiga qo'shildi.`);
      }

      resetForm();
      setShowForm(false);
    } catch {
      setFormError("Server bilan aloqa o'rnatib bo'lmadi.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickStatusChange = async (member: StaffMember, nextStatus: StaffStatus) => {
    try {
      const res = await fetch(`/api/admin/staff/${encodeURIComponent(member.id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        const data = await res.json();
        onStaffUpdated(data.staffMember, data.publicStaff);
      }
    } catch {
      // ignore transient error
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/staff/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        onStaffDeleted(id);
        if (editingId === id) {
          resetForm();
        }
      }
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-white">
            Akademiya xodimlarini boshqarish va joylashtirish ({staff.length})
          </h3>
          <p className="text-xs text-slate-300 mt-0.5">
            Yangi gid yoki hodimlarni qo'shing hamda ularni qaysi turistik joylarga va gid
            marshrutlariga mas'ul bo'lishini belgilang.
          </p>
        </div>

        <button
          type="button"
          onClick={() => (showForm && !editingId ? setShowForm(false) : handleStartCreate())}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-900 bg-white hover:bg-blue-50 rounded-md transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>{showForm && !editingId ? 'Formani yopish' : "Yangi xodim qo'shish"}</span>
        </button>
      </div>

      {formSuccess && (
        <div className="flex items-center gap-2 p-3 text-xs text-emerald-200 bg-emerald-950/60 border border-emerald-800 rounded-md">
          <Check className="w-4 h-4 shrink-0" />
          <span>{formSuccess}</span>
        </div>
      )}

      {/* Add / Edit Staff + Assignments Form */}
      {showForm && (
        <form
          onSubmit={handleSaveStaff}
          className="p-5 sm:p-6 bg-slate-900 border border-slate-700 rounded-lg space-y-6"
        >
          <div className="flex items-center justify-between gap-3 border-b border-slate-700 pb-3">
            <h4 className="font-display text-base font-semibold text-white">
              {editingId ? 'Xodim ma’lumotlari va biriktirilgan joylarni tahrirlash' : "Yangi xodim qo'shish va joylash"}
            </h4>
            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowForm(false);
              }}
              aria-label="Formani yopish"
              className="p-1.5 text-slate-400 hover:text-white rounded-md cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="stf-name" className="block text-xs font-medium text-slate-300">
                Ism-sharif
              </label>
              <input
                id="stf-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Masalan: Azizbek Abdullayev"
                required
                className="mt-1 w-full px-3 py-2 text-sm bg-slate-800 text-white border border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label htmlFor="stf-pos" className="block text-xs font-medium text-slate-300">
                Lavozim / Mutaxassislik
              </label>
              <input
                id="stf-pos"
                type="text"
                list="staff-position-presets"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                required
                className="mt-1 w-full px-3 py-2 text-sm bg-slate-800 text-white border border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <datalist id="staff-position-presets">
                {POSITION_PRESETS.map((p) => (
                  <option key={p} value={p} />
                ))}
              </datalist>
            </div>

            <div>
              <label htmlFor="stf-phone" className="block text-xs font-medium text-slate-300">
                Telefon raqami
              </label>
              <input
                id="stf-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+998 91 234 56 78"
                required
                className="mt-1 w-full px-3 py-2 text-sm font-mono bg-slate-800 text-white border border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label htmlFor="stf-status" className="block text-xs font-medium text-slate-300">
                Ish holati
              </label>
              <select
                id="stf-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as StaffStatus)}
                className="mt-1 w-full px-3 py-2 text-sm bg-slate-800 text-white border border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <span className="block text-xs font-medium text-slate-300 mb-2">
                Ishchi tillari
              </span>
              <div className="flex flex-wrap gap-1.5">
                {LANGUAGE_OPTIONS.map((lang) => {
                  const active = languages.includes(lang);
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => toggleLanguage(lang)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        active
                          ? 'bg-white text-slate-900 border-white'
                          : 'bg-slate-800 text-slate-300 border-slate-600 hover:border-slate-400'
                      }`}
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="stf-notes" className="block text-xs font-medium text-slate-300">
                Vazifa va izoh (ixtiyoriy)
              </label>
              <input
                id="stf-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Masalan: Xorijiy delegatsiyalar va Axsikent qazishmalari bo'yicha javobgar"
                className="mt-1 w-full px-3 py-2 text-sm bg-slate-800 text-white border border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Two-column Assignment Picker: Destinations vs Guide Routes */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2 border-t border-slate-800">
            {/* 1. Assign to Destinations (44 ta turizm joyi) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <MapPin className="w-4 h-4 text-blue-300" />
                  <span>
                    Qaysi joylarga joylash ({assignedDestinationIds.length} ta tanlandi)
                  </span>
                </div>
                {assignedDestinationIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setAssignedDestinationIds([])}
                    className="text-xs text-slate-400 hover:text-white cursor-pointer"
                  >
                    Tozalash
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(['Barchasi', 'Namangan', "Farg'ona", 'Andijon'] as const).map((reg) => (
                  <button
                    key={reg}
                    type="button"
                    onClick={() => setDestRegionFilter(reg)}
                    className={`px-2.5 py-1 text-xs rounded-sm border cursor-pointer ${
                      destRegionFilter === reg
                        ? 'bg-blue-700 text-white border-blue-600'
                        : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    {reg}
                  </button>
                ))}
                <div className="relative flex-1 min-w-[160px]">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={destSearch}
                    onChange={(e) => setDestSearch(e.target.value)}
                    placeholder="Joy nomi..."
                    className="w-full pl-8 pr-2.5 py-1 text-xs bg-slate-800 text-white border border-slate-700 rounded-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="max-h-64 overflow-y-auto divide-y divide-slate-800 border border-slate-700 rounded-md bg-slate-950/50">
                {filteredDestinations.map((dest) => {
                  const checked = assignedDestinationIds.includes(dest.id);
                  return (
                    <label
                      key={dest.id}
                      className={`flex items-start gap-2.5 px-3 py-2 text-xs cursor-pointer transition-colors ${
                        checked ? 'bg-blue-950/40 text-white' : 'text-slate-300 hover:bg-slate-800/60'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          toggleSelection(
                            dest.id,
                            assignedDestinationIds,
                            setAssignedDestinationIds
                          )
                        }
                        className="mt-0.5 rounded border-slate-600 bg-slate-800 text-blue-600"
                      />
                      <span className="min-w-0">
                        <span className="font-medium block">{dest.name}</span>
                        <span className="text-[11px] text-slate-400">
                          {dest.region} · {dest.district} · {dest.category}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* 2. Assign to Guide Routes & Guide Services */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Route className="w-4 h-4 text-blue-300" />
                  <span>
                    Qaysi gid marshrutlariga joylash (
                    {assignedRouteIds.length + assignedServiceIds.length} ta tanlandi)
                  </span>
                </div>
                {(assignedRouteIds.length > 0 || assignedServiceIds.length > 0) && (
                  <button
                    type="button"
                    onClick={() => {
                      setAssignedRouteIds([]);
                      setAssignedServiceIds([]);
                    }}
                    className="text-xs text-slate-400 hover:text-white cursor-pointer"
                  >
                    Tozalash
                  </button>
                )}
              </div>

              <div className="max-h-72 overflow-y-auto space-y-3 pr-1">
                {/* Academy & Curated Routes */}
                <div className="border border-slate-700 rounded-md bg-slate-950/50 divide-y divide-slate-800">
                  <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400 bg-slate-900">
                    Akademiya amaliyot va halqa marshrutlari
                  </div>
                  {ALL_ACADEMY_ROUTES.map((rt) => {
                    const checked = assignedRouteIds.includes(rt.id);
                    return (
                      <label
                        key={rt.id}
                        className={`flex items-start gap-2.5 px-3 py-2 text-xs cursor-pointer ${
                          checked
                            ? 'bg-blue-950/40 text-white'
                            : 'text-slate-300 hover:bg-slate-800/60'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            toggleSelection(rt.id, assignedRouteIds, setAssignedRouteIds)
                          }
                          className="mt-0.5 rounded border-slate-600 bg-slate-800 text-blue-600"
                        />
                        <span>
                          <span className="font-medium block">{rt.title}</span>
                          <span className="text-[11px] text-slate-400">
                            {rt.group} · {rt.meta}
                          </span>
                        </span>
                      </label>
                    );
                  })}

                  {savedRoutes.length > 0 && (
                    <>
                      <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400 bg-slate-900">
                        Saqlangan mualliflik marshrutlari
                      </div>
                      {savedRoutes.map((rt) => {
                        const checked = assignedRouteIds.includes(rt.id);
                        return (
                          <label
                            key={rt.id}
                            className={`flex items-start gap-2.5 px-3 py-2 text-xs cursor-pointer ${
                              checked
                                ? 'bg-blue-950/40 text-white'
                                : 'text-slate-300 hover:bg-slate-800/60'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                toggleSelection(rt.id, assignedRouteIds, setAssignedRouteIds)
                              }
                              className="mt-0.5 rounded border-slate-600 bg-slate-800 text-blue-600"
                            />
                            <span>
                              <span className="font-medium block">{rt.title}</span>
                              <span className="text-[11px] text-slate-400">
                                {rt.authorName} · {rt.stopIds.length} ta bekat
                              </span>
                            </span>
                          </label>
                        );
                      })}
                    </>
                  )}

                  {/* Guide Service Packages */}
                  <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400 bg-slate-900">
                    Gid xizmati yo'nalishlari
                  </div>
                  {services.map((srv) => {
                    const checked = assignedServiceIds.includes(srv.id);
                    return (
                      <label
                        key={srv.id}
                        className={`flex items-start gap-2.5 px-3 py-2 text-xs cursor-pointer ${
                          checked
                            ? 'bg-blue-950/40 text-white'
                            : 'text-slate-300 hover:bg-slate-800/60'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            toggleSelection(srv.id, assignedServiceIds, setAssignedServiceIds)
                          }
                          className="mt-0.5 rounded border-slate-600 bg-slate-800 text-blue-600"
                        />
                        <span>
                          <span className="font-medium block">{srv.title}</span>
                          <span className="text-[11px] text-slate-400">
                            {srv.guideName} · {srv.specialty} · {srv.district}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {formError && (
            <div
              role="alert"
              className="flex items-center gap-2 p-3 text-xs text-red-200 bg-red-950/60 border border-red-800 rounded-md"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowForm(false);
              }}
              className="px-4 py-2 text-xs font-medium text-slate-300 border border-slate-600 hover:text-white rounded-md cursor-pointer"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-xs font-medium text-slate-900 bg-white hover:bg-blue-50 disabled:bg-slate-500 rounded-md cursor-pointer"
            >
              {submitting
                ? 'Saqlanmoqda...'
                : editingId
                  ? "O'zgarishlarni saqlash"
                  : 'Xodimni saqlash va joylash'}
            </button>
          </div>
        </form>
      )}

      {/* Staff Roster & Assignments List */}
      {staff.length === 0 ? (
        <div className="p-6 bg-slate-900/60 border border-slate-700 rounded-md text-sm text-slate-300">
          Hozircha akademiya xodimlari qo'shilmagan. Yuqoridagi forma orqali o'zingizning gid va
          hodimlaringizni qo'shib, kerakli joylar va marshrutlarga biriktiring.
        </div>
      ) : (
        <div className="divide-y divide-slate-700 border border-slate-700 rounded-md bg-slate-900/50">
          {staff.map((member) => {
            const placeNames = member.assignedDestinationIds
              .map((id) => destinationMap.get(id)?.name)
              .filter((n): n is string => Boolean(n));

            const routeNames = member.assignedRouteIds
              .map((id) => routeTitleMap.get(id))
              .filter((n): n is string => Boolean(n));

            const srvNames = member.assignedServiceIds
              .map((id) => serviceTitleMap.get(id))
              .filter((n): n is string => Boolean(n));

            return (
              <div key={member.id} className="p-4 sm:p-5 space-y-3">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="font-semibold text-blue-300">{member.position}</span>
                      <span>·</span>
                      <span className="font-mono">{member.phone}</span>
                      <span>·</span>
                      <span>Tillar: {member.languages.join(', ')}</span>
                    </div>
                    <h4 className="font-display text-base font-semibold text-white">
                      {member.fullName}
                    </h4>
                    {member.notes && <p className="text-xs text-slate-300">{member.notes}</p>}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      value={member.status}
                      onChange={(e) =>
                        handleQuickStatusChange(member, e.target.value as StaffStatus)
                      }
                      aria-label="Xodim holati"
                      className="px-2.5 py-1.5 text-xs bg-slate-900 text-white border border-slate-600 rounded-md"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => handleStartEdit(member)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-100 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-md cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Joylash / Tahrirlash</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(member.id)}
                      aria-label="Xodimni o'chirish"
                      className="p-1.5 text-red-400 hover:bg-slate-800 rounded-md cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Assigned Places & Routes Summary */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-800 text-xs">
                  <div className="space-y-1">
                    <p className="text-slate-400 font-medium">
                      Biriktirilgan joylar ({placeNames.length}):
                    </p>
                    {placeNames.length === 0 ? (
                      <p className="text-slate-500">Hali joy tanlanmagan</p>
                    ) : (
                      <p className="text-slate-200 leading-relaxed">{placeNames.join(' · ')}</p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <p className="text-slate-400 font-medium">
                      Gid marshrutlari va xizmatlar ({routeNames.length + srvNames.length}):
                    </p>
                    {routeNames.length + srvNames.length === 0 ? (
                      <p className="text-slate-500">Hali marshrut tanlanmagan</p>
                    ) : (
                      <p className="text-slate-200 leading-relaxed">
                        {[...routeNames, ...srvNames].join(' · ')}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
