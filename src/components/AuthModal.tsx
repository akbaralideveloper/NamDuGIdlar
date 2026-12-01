import { useState, useEffect, FormEvent } from 'react';
import { X, AlertCircle, LogOut, UserCheck, ShieldCheck } from 'lucide-react';
import { AuthUser } from '../types/api';

interface AuthModalProps {
  isOpen: boolean;
  initialTab?: 'login' | 'register' | 'admin';
  contextMessage?: string | null;
  currentUser: AuthUser | null;
  onClose: () => void;
  onAuthSuccess: (token: string, user: AuthUser) => void;
  onLogout: () => void;
  onOpenAdminDashboard?: () => void;
}

export function AuthModal({
  isOpen,
  initialTab = 'login',
  contextMessage,
  currentUser,
  onClose,
  onAuthSuccess,
  onLogout,
  onOpenAdminDashboard,
}: AuthModalProps) {
  const [tab, setTab] = useState<'login' | 'register' | 'admin'>(initialTab);
  const [fullName, setFullName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'guide' | 'student'>('guide');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Admin status (for first-run claim vs standard login)
  const [adminConfigured, setAdminConfigured] = useState<boolean>(true);
  const [adminUsername, setAdminUsername] = useState('akbarali');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');

  useEffect(() => {
    setTab(initialTab);
    setError(null);
  }, [initialTab, isOpen]);

  useEffect(() => {
    if (!isOpen || currentUser) return;
    let active = true;
    fetch('/api/admin/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) {
          setAdminConfigured(Boolean(data.adminConfigured));
          if (typeof data.adminUsernameHint === 'string' && data.adminUsernameHint) {
            setAdminUsername(data.adminUsernameHint);
          }
        }
      })
      .catch(() => {
        // ignore
      });
    return () => {
      active = false;
    };
  }, [isOpen, currentUser]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleUserSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (tab === 'register') {
      if (fullName.trim().length < 2) {
        setError("To'liq ism-sharif kamida 2 ta belgidan iborat bo'lsin.");
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier.trim())) {
        setError("Ro'yxatdan o'tish uchun to'g'ri elektron pochta manzilini kiriting.");
        return;
      }
      if (password.length < 8) {
        setError("Parol kamida 8 ta belgidan iborat bo'lishi kerak.");
        return;
      }
    } else {
      if (identifier.trim().length < 3) {
        setError('Login yoki elektron pochtani kiriting.');
        return;
      }
      if (password.length === 0) {
        setError('Parolni kiriting.');
        return;
      }
    }

    setLoading(true);
    try {
      const endpoint = tab === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        tab === 'login'
          ? { identifier: identifier.trim(), password }
          : { fullName: fullName.trim(), email: identifier.trim(), password, role };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "So'rovni bajarishda xatolik yuz berdi.");
        return;
      }
      onAuthSuccess(data.token, data.user);
      setPassword('');
    } catch {
      setError("Server bilan bog'lanishda xatolik yuz berdi.");
    } finally {
      setLoading(false);
    }
  };

  const handleAdminSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (adminUsername.trim().length < 3) {
      setError("Admin logini kamida 3 ta belgidan iborat bo'lishi kerak.");
      return;
    }

    if (!adminConfigured) {
      if (adminPassword.length < 8) {
        setError("Admin paroli kamida 8 ta belgidan iborat bo'lishi kerak.");
        return;
      }
      if (adminPassword !== adminConfirmPassword) {
        setError('Parollar bir-biriga mos kelmadi.');
        return;
      }
    } else if (adminPassword.length === 0) {
      setError('Admin parolini kiriting.');
      return;
    }

    setLoading(true);
    try {
      const endpoint = adminConfigured ? '/api/auth/login' : '/api/admin/bootstrap';
      const payload = adminConfigured
        ? { identifier: adminUsername.trim(), password: adminPassword }
        : { username: adminUsername.trim(), password: adminPassword };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Admin kirishida xatolik yuz berdi.');
        return;
      }
      onAuthSuccess(data.token, data.user);
      setAdminPassword('');
      setAdminConfirmPassword('');
    } catch {
      setError("Server bilan bog'lanishda xatolik yuz berdi.");
    } finally {
      setLoading(false);
    }
  };

  const roleLabel =
    currentUser?.role === 'admin'
      ? 'Administrator (To‘liq boshqaruv)'
      : currentUser?.role === 'guide'
        ? 'Gid / Mutaxassis'
        : 'NamDU Talabasi';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-[#F8F9FA] dark:bg-slate-800/60">
          <h2 id="auth-modal-title" className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            {currentUser ? 'Shaxsiy Kabinet' : 'Akademiya Hisobi va Admin'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Oynani yopish"
            className="inline-flex items-center justify-center w-9 h-9 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-700/70 rounded-md transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {currentUser ? (
          <div className="p-6 space-y-5">
            <div className="p-4 bg-[#F8F9FA] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-md space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                {currentUser.role === 'admin' ? (
                  <ShieldCheck className="w-4 h-4" />
                ) : (
                  <UserCheck className="w-4 h-4" />
                )}
                <span>Tizimga kirilgan</span>
              </div>
              <p className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
                {currentUser.fullName}
              </p>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                <span>{currentUser.email}</span>
                <span aria-hidden="true">·</span>
                <span>{roleLabel}</span>
              </div>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {currentUser.role === 'admin'
                ? "Administrator sifatida siz rasmli yoki matnli yangiliklar qo'shishingiz, xodimlar qo'shib joylashtirishingiz, talaba arizalarini, gid band qilishlarini va foydalanuvchilarni boshqarishingiz mumkin."
                : "Siz Gid xizmati bo'limiga o'z xizmat e'loningizni va Marshrut konstruktoriga shaxsiy yo'nalishlarni saqlashingiz mumkin."}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-md hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  Yopish
                </button>
                {currentUser.role === 'admin' && onOpenAdminDashboard && (
                  <button
                    type="button"
                    onClick={onOpenAdminDashboard}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-md transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Admin kabineti</span>
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 hover:bg-red-100 dark:hover:bg-red-900/50 border border-red-200 dark:border-red-800 rounded-md transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Chiqish</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 space-y-5">
            {contextMessage && (
              <p className="p-3 text-xs text-blue-900 dark:text-blue-200 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 rounded-md">
                {contextMessage}
              </p>
            )}

            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-md">
              <button
                type="button"
                onClick={() => {
                  setTab('login');
                  setError(null);
                }}
                className={`py-2 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                  tab === 'login' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Kirish
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('register');
                  setError(null);
                }}
                className={`py-2 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                  tab === 'register' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Ro'yxat
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('admin');
                  setError(null);
                }}
                className={`py-2 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                  tab === 'admin' ? 'bg-white dark:bg-slate-900 text-blue-900 dark:text-blue-300 shadow-xs' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Admin
              </button>
            </div>

            {tab === 'admin' ? (
              <form onSubmit={handleAdminSubmit} noValidate className="space-y-4">
                <div className="p-3 bg-[#F8F9FA] dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-md text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {adminConfigured ? (
                    <span>
                      Admin boshqaruv paneliga kirish uchun{' '}
                      <span className="font-mono font-medium text-slate-900 dark:text-slate-100">
                        {adminUsername}
                      </span>{' '}
                      logini va parolingizni kiriting.
                    </span>
                  ) : (
                    <span>
                      Birinchi marta admin hisobini faollashtirish: standart login{' '}
                      <span className="font-mono font-medium text-slate-900 dark:text-slate-100">
                        {adminUsername}
                      </span>{' '}
                      uchun parolingizni o'rnating (keyinchalik paneldan o'zgartirish mumkin).
                    </span>
                  )}
                </div>

                <div>
                  <label htmlFor="admin-user" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                    Admin logini
                  </label>
                  <input
                    id="admin-user"
                    type="text"
                    value={adminUsername}
                    onChange={(e) => setAdminUsername(e.target.value)}
                    placeholder="akbarali"
                    required
                    className="mt-1 w-full px-3.5 py-2 text-sm font-mono bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>

                <div>
                  <label htmlFor="admin-pass" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                    {adminConfigured ? 'Admin paroli' : 'Yangi admin parolini kiriting'}
                  </label>
                  <input
                    id="admin-pass"
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Kamida 8 ta belgi"
                    required
                    className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>

                {!adminConfigured && (
                  <div>
                    <label
                      htmlFor="admin-pass-confirm"
                      className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                    >
                      Parolni tasdiqlang
                    </label>
                    <input
                      id="admin-pass-confirm"
                      type="password"
                      value={adminConfirmPassword}
                      onChange={(e) => setAdminConfirmPassword(e.target.value)}
                      placeholder="Parolni qayta kiriting"
                      required
                      className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                    />
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 p-3 text-xs text-red-800 dark:text-red-200 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-md"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 text-sm font-medium text-white bg-slate-900 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:bg-slate-400 dark:disabled:bg-slate-700 rounded-md transition-colors cursor-pointer"
                >
                  {loading
                    ? 'Tekshirilmoqda...'
                    : adminConfigured
                      ? 'Admin sifatida kirish'
                      : 'Admin hisobini faollashtirish'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleUserSubmit} noValidate className="space-y-4">
                {tab === 'register' && (
                  <>
                    <div>
                      <label
                        htmlFor="auth-name"
                        className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                      >
                        To'liq Ism-Sharif
                      </label>
                      <input
                        id="auth-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Madina Karimova"
                        required
                        className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                      />
                    </div>

                    <div>
                      <span className="block text-sm font-medium text-slate-800 dark:text-slate-200">Hisob turi</span>
                      <div className="mt-1 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setRole('guide')}
                          className={`py-2 px-3 text-xs font-medium border rounded-md transition-colors cursor-pointer ${
                            role === 'guide'
                              ? 'border-slate-900 dark:border-blue-500 bg-slate-900 dark:bg-blue-600 text-white'
                              : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          Gid / Mutaxassis
                        </button>
                        <button
                          type="button"
                          onClick={() => setRole('student')}
                          className={`py-2 px-3 text-xs font-medium border rounded-md transition-colors cursor-pointer ${
                            role === 'student'
                              ? 'border-slate-900 dark:border-blue-500 bg-slate-900 dark:bg-blue-600 text-white'
                              : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          NamDU Talabasi
                        </button>
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label htmlFor="auth-email" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                    {tab === 'login' ? 'Elektron pochta yoki Admin logini' : 'Elektron pochta'}
                  </label>
                  <input
                    id="auth-email"
                    type={tab === 'login' ? 'text' : 'email'}
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={tab === 'login' ? 'akbarali yoki ism@namdu.uz' : 'ism@namdu.uz'}
                    required
                    className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                  >
                    Parol
                  </label>
                  <input
                    id="auth-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      tab === 'register' ? 'Kamida 8 ta belgi' : 'Parolingizni kiriting'
                    }
                    required
                    className="mt-1 w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 p-3 text-xs text-red-800 dark:text-red-200 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-md"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 text-sm font-medium text-white bg-slate-900 hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:bg-slate-400 dark:disabled:bg-slate-700 rounded-md transition-colors cursor-pointer"
                >
                  {loading
                    ? 'Bajarilmoqda...'
                    : tab === 'login'
                      ? 'Tizimga kirish'
                      : "Ro'yxatdan o'tish"}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
