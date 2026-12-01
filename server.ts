import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const DATA_DIR = path.resolve(process.cwd(), 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const DB_FILE = path.resolve(DATA_DIR, 'academy_db.json');

if (!DB_FILE.startsWith(DATA_DIR + path.sep) || !UPLOADS_DIR.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid storage path configuration');
}

type UserRole = 'admin' | 'guide' | 'student';

interface StoredAdminConfig {
  username: string;
  salt: string;
  passwordHash: string;
  updatedAt: string;
}

interface StoredUser {
  id: string;
  fullName: string;
  email: string;
  role: 'guide' | 'student';
  salt: string;
  passwordHash: string;
  createdAt: string;
}

interface StoredGuideService {
  id: string;
  ownerId: string | null;
  guideName: string;
  title: string;
  specialty: 'Madaniy va tarixiy' | 'Tarjimon-gid' | 'Ekoturizm';
  languages: string[];
  district: string;
  dailyRateUzs: number;
  phone: string;
  description: string;
  verified?: boolean;
  createdAt: string;
}

interface StoredNewsItem {
  id: string;
  ownerId: string | null;
  authorName: string;
  title: string;
  category: 'Akademiya' | 'Turizm' | 'Tadbir' | "E'lon";
  summary: string;
  body: string;
  imageUrl?: string | null;
  isPinned?: boolean;
  publishedAt: string;
}

interface StoredBooking {
  id: string;
  serviceId: string;
  serviceTitle: string;
  clientName: string;
  clientPhone: string;
  tourDate: string;
  groupSize: number;
  notes: string;
  customRouteStops?: string[];
  bookingStatus: 'Kutilmoqda' | 'Tasdiqlandi' | 'Yakunlandi' | 'Bekor qilindi';
  createdAt: string;
}

interface StoredEnrollment {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  track: string;
  language: string;
  status: string;
  reviewStatus: 'Yangi' | 'Suhbatga chaqirildi' | 'Qabul qilindi' | 'Rad etildi';
  goal: string;
  createdAt: string;
}

interface StoredCustomRoute {
  id: string;
  ownerId: string | null;
  authorName: string;
  title: string;
  stopIds: string[];
  stopNames: string[];
  language: string;
  guideServiceId: string | null;
  guideTitle: string | null;
  estimatedKm: number;
  estimatedHours: number;
  estimatedCostUzs: number;
  createdAt: string;
}

type StaffStatus = 'Faol' | 'Amaliyotda' | 'Safarda' | "Ta'tilda";

interface StoredStaffMember {
  id: string;
  fullName: string;
  position: string;
  phone: string;
  languages: string[];
  status: StaffStatus;
  assignedDestinationIds: string[];
  assignedRouteIds: string[];
  assignedServiceIds: string[];
  notes: string;
  createdAt: string;
  updatedAt: string;
}

type VolunteerReviewStatus = 'Yangi' | "Ko'rib chiqilmoqda" | 'Marshrutga olindi';

interface StoredVolunteerSpot {
  id: string;
  ownerId: string | null;
  authorName: string;
  contactPhone: string;
  placeName: string;
  region: 'Namangan' | "Farg'ona" | 'Andijon';
  district: string;
  developmentNeed: string;
  description: string;
  imageUrl: string | null;
  latitude: number | null;
  longitude: number | null;
  locationLabel: string;
  mapUrl: string | null;
  reviewStatus: VolunteerReviewStatus;
  createdAt: string;
}

type HotelPracticumStatus =
  | 'Yangi'
  | "Yo'llanma berildi"
  | 'Amaliyotda'
  | 'Yakunlandi'
  | 'Rad etildi';

interface StoredHotelPracticum {
  id: string;
  ownerId: string | null;
  hotelId: string;
  hotelName: string;
  fullName: string;
  phone: string;
  email: string;
  studyGroup: string;
  preferredRole: string;
  startDate: string;
  durationWeeks: number;
  languages: string[];
  notes: string;
  status: HotelPracticumStatus;
  createdAt: string;
}

interface AcademyDatabase {
  adminConfig: StoredAdminConfig | null;
  users: StoredUser[];
  services: StoredGuideService[];
  news: StoredNewsItem[];
  bookings: StoredBooking[];
  enrollments: StoredEnrollment[];
  customRoutes: StoredCustomRoute[];
  staff: StoredStaffMember[];
  volunteerSpots: StoredVolunteerSpot[];
  hotelPracticums: StoredHotelPracticum[];
}

const DEFAULT_SERVICES: StoredGuideService[] = [
  {
    id: 'srv-axsikent-01',
    ownerId: null,
    guideName: 'Sardorbek Tursunov',
    title: "Axsikent, Ibrat muzeyi va Namangan tarixiy obidalari gid-tarjimoni",
    specialty: 'Tarjimon-gid',
    languages: ["O'zbek", 'Ingliz', 'Rus'],
    district: "Namangan shahri · To'raqo'rg'on · Axsikent",
    dailyRateUzs: 750000,
    phone: '+998 91 345 12 88',
    verified: true,
    description:
      "Sertifikatlangan gid-tarjimon. Buyuk Ipak yo'li arxeologiyasi, Mulla Qirg'iz madrasasi, Xo'ja Amin maqbarasi va Axsikent qazishmalari bo'yicha 6 yillik tajriba.",
    createdAt: '2026-11-10T09:00:00.000Z',
  },
  {
    id: 'srv-chodak-02',
    ownerId: null,
    guideName: 'Malika Raxmonova',
    title: "Chodak, Arashan ko'llari va Nanay ekoturizm yo'riqchisi",
    specialty: 'Ekoturizm',
    languages: ["O'zbek", 'Ingliz', 'Nemis'],
    district: "Pop (Chodak, Arashan) · Yangiqo'rg'on (Nanay)",
    dailyRateUzs: 680000,
    phone: '+998 93 412 77 19',
    verified: true,
    description:
      "Tog' marshrutlari, Yig'lamoqchi buloq, Arashan termal manbalari va oilaviy mehmon uylari bilan xavfsiz trekking dasturlari bo'yicha sertifikatlangan yo'riqchi.",
    createdAt: '2026-11-14T11:30:00.000Z',
  },
  {
    id: 'srv-chust-03',
    ownerId: null,
    guideName: 'Dilshodjon Karimov',
    title: "Chust pichoqchiligi, Kosonsoy va Gullar festivali bo'yicha gid",
    specialty: 'Madaniy va tarixiy',
    languages: ["O'zbek", 'Rus', 'Koreys'],
    district: 'Chust · Kosonsoy · Namangan shahri',
    dailyRateUzs: 620000,
    phone: '+998 90 218 40 55',
    verified: true,
    description:
      "Chust temirchilik va do'ppido'zlik ustaxonalari, O'n bir Ahmad ziyoratgohi, Bobur bog'i hamda Xalqaro gullar festivali pavilyonlari bo'yicha mualliflik turlari.",
    createdAt: '2026-11-20T08:15:00.000Z',
  },
  {
    id: 'srv-chortoq-04',
    ownerId: null,
    guideName: 'Nargiza Olimova',
    title: "Sulton Uvays Qaroniy va Chortoq–Mingbuloq ziyorat va tabiat gidi",
    specialty: 'Madaniy va tarixiy',
    languages: ["O'zbek", 'Arab', 'Rus'],
    district: 'Chortoq · Mingbuloq · Uchqo‘rg‘on',
    dailyRateUzs: 590000,
    phone: '+998 94 501 66 32',
    verified: true,
    description:
      "Ziyorat turizmi va tibbiy-kurort marshrutlari bo'yicha mutaxassis. Chortoq mineral buloqlari, Chir-Chir momo va Aqqum barxanlari bo'ylab ekskursiyalar.",
    createdAt: '2026-11-22T10:00:00.000Z',
  },
  {
    id: 'srv-fergana-05',
    ownerId: null,
    guideName: 'Javohirbek Sobirov',
    title: "Qo'qon, Marg'ilon (Yodgorlik) va Rishton kulolchilik tarjimon-gidi",
    specialty: 'Tarjimon-gid',
    languages: ["O'zbek", 'Ingliz', 'Xitoy'],
    district: "Qo'qon · Marg'ilon · Rishton · Shohimardon",
    dailyRateUzs: 820000,
    phone: '+998 99 714 23 10',
    verified: true,
    description:
      "Xudoyorxon saroyi, Marg'ilon ipak fabrikasi va Rishton usta kulollari ustaxonalari bo'yicha xitoy va ingliz tillarida professional ekskursiyalar.",
    createdAt: '2026-11-25T14:20:00.000Z',
  },
  {
    id: 'srv-andijan-06',
    ownerId: null,
    guideName: 'Bekzod Mirzayev',
    title: "Andijon, Mingtepa (Ershi) va Xonobod–Vodiy grand-tur gidi",
    specialty: 'Tarjimon-gid',
    languages: ["O'zbek", 'Ingliz', 'Rus'],
    district: 'Andijon · Marhamat · Xonobod',
    dailyRateUzs: 740000,
    phone: '+998 97 330 89 44',
    verified: true,
    description:
      "Bobur Bog'ishamol majmuasi, Dovon davlati poytaxti Mingtepa, Yunusali ota dorbozlari va Xonobod tog' maskanlari bo'yicha vodiy gidi.",
    createdAt: '2026-11-27T09:40:00.000Z',
  },
];

const DEFAULT_DB: AcademyDatabase = {
  adminConfig: null,
  users: [],
  services: DEFAULT_SERVICES,
  news: [
    {
      id: 'news-2026-01',
      ownerId: null,
      authorName: 'NAMDU Turizm kafedrasi',
      title: "NamDUda 2026-yilgi Yagona ekskursiya matnlari bo'yicha o'quv seminari o'tkazildi",
      category: 'Akademiya',
      summary:
        "Akademiya tinglovchilari O'zbekiston Turizm qo'mitasi joriy etgan yangi standart matnlar va elektron ID-reyestr talablari bilan tanishdilar.",
      body: "Namangan davlat universiteti Turizm va mehmondo'stlik yo'nalishi qoshidagi Gidlar Akademiyasida navbatdagi amaliy seminar bo'lib o'tdi. Mashg'ulot davomida Axsikent, Mulla Qirg'iz madrasasi va Xo'ja Amin maqbarasi bo'yicha yangilangan yagona tarixiy ma'lumotlar bazasi tahlil qilindi hamda bitiruvchilarning elektron reyestrga kirish tartibi ko'rib chiqildi.",
      imageUrl: '/src/assets/images/hero_namdu_guides_1796131998185.jpg',
      isPinned: true,
      publishedAt: '2026-11-24',
    },
    {
      id: 'news-2026-02',
      ownerId: null,
      authorName: 'Xalqaro hamkorlik bo‘limi',
      title: "Namangan viloyatiga xorijiy sayyohlar oqimi 1,5 milliondan oshdi",
      category: 'Turizm',
      summary:
        "Xalqaro gullar festivali, Chodak ekoturizm klasteri va Axsikent arxeologiya parki hisobiga hududda malakali tarjimon-gidlarga talab keskin oshdi.",
      body: "Viloyat turizm boshqarmasi ma'lumotlariga ko'ra, Namangan yiliga 1,5 milliondan ortiq xorijiy va 5 milliondan ziyod mahalliy sayyohlarni qabul qilmoqda. Turizm xizmatlari eksporti 224 million AQSH dollaridan oshgan sharoitda NamDU Gidlar Akademiyasi ingliz, nemis, koreys va xitoy tillarida so'zlashuvchi mahalliy mutaxassislarni tayyorlash ko'lamini kengaytirmoqda.",
      imageUrl: '/src/assets/images/route_gullar_festival_1796131998956.jpg',
      isPinned: false,
      publishedAt: '2026-11-18',
    },
    {
      id: 'news-2026-03',
      ownerId: null,
      authorName: 'Akademiya ma’muriyati',
      title: "Qishki qabul: NamDU talabalari uchun 40% imtiyozli grant guruhlari ochildi",
      category: "E'lon",
      summary:
        "Turizm va mehmondo'stlik hamda xorijiy tillar fakultetlari talabalari bahorgi turistik mavsum oldidan davlat sertifikatiga tayyorlov kurslariga qabul qilinmoqda.",
      body: "Bahorgi mavsum va yaqinlashib kelayotgan 65-Xalqaro gullar festivaliga qadar sertifikatlangan yosh gidlar tarkibini shakllantirish maqsadida NamDU talabalari uchun maxsus 12 va 16 haftalik amaliy guruhlar ochildi. Mashg'ulotlar Boburshoh ko'chasi 161-uydagi asosiy o'quv binosi hamda bevosita Axsikent va Chodak dala maydonlarida olib boriladi.",
      imageUrl: null,
      isPinned: false,
      publishedAt: '2026-11-12',
    },
  ],
  bookings: [],
  enrollments: [],
  customRoutes: [],
  staff: [],
  volunteerSpots: [
    {
      id: 'vol-nanay-01',
      ownerId: null,
      authorName: 'Otabek Turg‘unov (Volontyor)',
      contactPhone: '',
      placeName: "Podshootasoy bo'yidagi qadimiy suv tegirmoni va sharshara",
      region: 'Namangan',
      district: "Yangiqo'rg'on tumani · Nanay",
      developmentNeed: "Yo'l ko'rsatkich va ekoturizm yo'lagi",
      description:
        "Nanay qishlog'idan 3 km ichkarida joylashgan sokin darada XIX asrdan qolgan eski suv tegirmoni va salqin buloq bor. Hududga yog'och ko'rsatkichlar va chiqindi qutilari o'rnatilsa, Namangan ekoturizm marshrutiga ajoyib yangi bekat qo'shiladi.",
      imageUrl: '/src/assets/images/route_chodak_mountains_1796131998888.jpg',
      latitude: 41.5124,
      longitude: 71.6308,
      locationLabel: "Nanay markazidan shimolga, Podshootasoy ko'prigidan o'ngda",
      mapUrl: 'https://maps.google.com/?q=41.5124,71.6308',
      reviewStatus: "Ko'rib chiqilmoqda",
      createdAt: '2026-11-28',
    },
  ],
  hotelPracticums: [],
};

function ensureDb(): AcademyDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2), 'utf8');
    return structuredClone(DEFAULT_DB);
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<AcademyDatabase>;

    const existingServices = Array.isArray(parsed.services) ? parsed.services : DEFAULT_SERVICES;
    const existingIds = new Set(existingServices.map((s) => s.id));
    const mergedServices = [
      ...existingServices,
      ...DEFAULT_SERVICES.filter((d) => !existingIds.has(d.id) && existingServices.length <= 3),
    ];

    const bookings = (Array.isArray(parsed.bookings) ? parsed.bookings : []).map((b) => ({
      ...b,
      bookingStatus: b.bookingStatus || ('Kutilmoqda' as const),
    }));

    const enrollments = (Array.isArray(parsed.enrollments) ? parsed.enrollments : []).map((e) => ({
      ...e,
      reviewStatus: e.reviewStatus || ('Yangi' as const),
    }));

    return {
      adminConfig: parsed.adminConfig || null,
      users: Array.isArray(parsed.users) ? parsed.users : [],
      services: mergedServices,
      news: Array.isArray(parsed.news) ? parsed.news : DEFAULT_DB.news,
      bookings,
      enrollments,
      customRoutes: Array.isArray(parsed.customRoutes) ? parsed.customRoutes : [],
      staff: Array.isArray(parsed.staff) ? parsed.staff : [],
      volunteerSpots: Array.isArray(parsed.volunteerSpots)
        ? parsed.volunteerSpots
        : DEFAULT_DB.volunteerSpots,
      hotelPracticums: Array.isArray(parsed.hotelPracticums) ? parsed.hotelPracticums : [],
    };
  } catch {
    return structuredClone(DEFAULT_DB);
  }
}

function saveDb(db: AcademyDatabase): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = path.resolve(DATA_DIR, `academy_db.${process.pid}.tmp.json`);
  if (!tmpPath.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid temp database path');
  }
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_FILE);
}

function hashPassword(password: string, salt?: string): { salt: string; passwordHash: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { salt: actualSalt, passwordHash: derived };
}

function verifyPassword(password: string, salt: string, storedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(storedHash, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function safeEqualStrings(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const digestB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

interface TokenPayload {
  sub: string;
  role: UserRole;
  jti: string;
  exp: number;
}

const revokedTokenIds = new Set<string>();

function signToken(userId: string, role: UserRole): string {
  const payload: TokenPayload = {
    sub: userId,
    role,
    jti: crypto.randomBytes(12).toString('hex'),
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${signature}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, signature] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(signature, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (!payload.sub || !payload.jti || typeof payload.exp !== 'number') return null;
    if (Date.now() > payload.exp) return null;
    if (revokedTokenIds.has(payload.jti)) return null;
    return payload;
  } catch {
    return null;
  }
}

interface AuthPrincipal {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

function sanitizeUser(user: StoredUser): AuthPrincipal {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

interface AuthenticatedRequest extends Request {
  authUser?: AuthPrincipal;
  tokenJti?: string;
}

function getEnvAdminCredentials(): { login: string; password: string } | null {
  const envPass = process.env.ADMIN_PASSWORD?.trim() || '';
  if (!envPass) return null;
  const envLogin = (process.env.ADMIN_LOGIN?.trim() || 'akbarali').toLowerCase();
  return { login: envLogin, password: envPass };
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: "Avval tizimga kiring (avtorizatsiya talab qilinadi)." });
    return;
  }

  const token = authHeader.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: "Sessiya muddati tugagan yoki token yaroqsiz." });
    return;
  }

  const db = ensureDb();

  if (payload.role === 'admin' && payload.sub === 'admin-root') {
    const envAdmin = getEnvAdminCredentials();
    const adminUsername = envAdmin?.login || db.adminConfig?.username || 'akbarali';
    if (!envAdmin && !db.adminConfig) {
      res.status(401).json({ error: 'Admin hisobi faollashtirilmagan.' });
      return;
    }
    req.authUser = {
      id: 'admin-root',
      fullName: 'Akademiya Administratori',
      email: adminUsername,
      role: 'admin',
      createdAt: db.adminConfig?.updatedAt || new Date().toISOString(),
    };
    req.tokenJti = payload.jti;
    next();
    return;
  }

  const user = db.users.find((u) => u.id === payload.sub);
  if (!user) {
    res.status(401).json({ error: "Foydalanuvchi topilmadi." });
    return;
  }

  req.authUser = sanitizeUser(user);
  req.tokenJti = payload.jti;
  next();
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  requireAuth(req, res, () => {
    if (req.authUser?.role !== 'admin') {
      res.status(403).json({ error: "Bu amal faqat Administrator uchun ruxsat etilgan." });
      return;
    }
    next();
  });
}

function isNonEmptyString(val: unknown, min = 1, max = 4000): val is string {
  return typeof val === 'string' && val.trim().length >= min && val.trim().length <= max;
}

function sanitizeIdArray(raw: unknown, maxItems = 60): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim();
    if (!/^[a-zA-Z0-9_-]{2,80}$/.test(trimmed)) continue;
    if (!seen.has(trimmed)) {
      seen.add(trimmed);
      result.push(trimmed);
      if (result.length >= maxItems) break;
    }
  }
  return result;
}

function sanitizePublicStaff(member: StoredStaffMember) {
  return {
    id: member.id,
    fullName: member.fullName,
    position: member.position,
    languages: member.languages,
    status: member.status,
    assignedDestinationIds: member.assignedDestinationIds,
    assignedRouteIds: member.assignedRouteIds,
    assignedServiceIds: member.assignedServiceIds,
  };
}

function validateSafeImageUrl(rawUrl: unknown): string | null {
  if (rawUrl === null || rawUrl === undefined || rawUrl === '') return null;
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/src/assets/images/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function validateSafeMapUrl(rawUrl: unknown): string | null {
  if (rawUrl === null || rawUrl === undefined || rawUrl === '') return null;
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function sanitizePublicVolunteerSpot(spot: StoredVolunteerSpot) {
  return {
    id: spot.id,
    ownerId: spot.ownerId,
    authorName: spot.authorName,
    placeName: spot.placeName,
    region: spot.region,
    district: spot.district,
    developmentNeed: spot.developmentNeed,
    description: spot.description,
    imageUrl: spot.imageUrl,
    latitude: spot.latitude,
    longitude: spot.longitude,
    locationLabel: spot.locationLabel,
    mapUrl: spot.mapUrl,
    reviewStatus: spot.reviewStatus,
    createdAt: spot.createdAt,
  };
}

function getOptionalAuthUser(req: Request): AuthPrincipal | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload) return null;
  const db = ensureDb();
  if (payload.role === 'admin' && payload.sub === 'admin-root') {
    const envAdmin = getEnvAdminCredentials();
    const adminUsername = envAdmin?.login || db.adminConfig?.username || 'akbarali';
    return {
      id: 'admin-root',
      fullName: 'Akademiya Administratori',
      email: adminUsername,
      role: 'admin',
      createdAt: db.adminConfig?.updatedAt || new Date().toISOString(),
    };
  }
  const user = db.users.find((u) => u.id === payload.sub);
  return user ? sanitizeUser(user) : null;
}

const publicRateBuckets = new Map<string, number[]>();

function checkPublicRateLimit(key: string, maxRequests = 12, windowMs = 10 * 60 * 1000): boolean {
  const now = Date.now();
  const existing = publicRateBuckets.get(key) || [];
  const recent = existing.filter((ts) => now - ts < windowMs);
  if (recent.length >= maxRequests) {
    publicRateBuckets.set(key, recent);
    return false;
  }
  recent.push(now);
  publicRateBuckets.set(key, recent);
  return true;
}

function saveValidatedImageUpload(
  imageBase64: unknown,
  mimeType: unknown
): { imageUrl?: string; error?: string } {
  if (typeof imageBase64 !== 'string' || typeof mimeType !== 'string') {
    return { error: "Rasm ma'lumotlari noto'g'ri." };
  }
  const mimeMap: Record<string, 'jpg' | 'png' | 'webp'> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  };
  const ext = mimeMap[mimeType];
  if (!ext) {
    return { error: 'Faqat JPG, PNG yoki WEBP rasmlar qabul qilinadi.' };
  }
  const cleanBase64 = imageBase64.replace(/^data:image\/[a-z]+;base64,/, '');
  const buffer = Buffer.from(cleanBase64, 'base64');
  if (buffer.length < 64 || buffer.length > 3 * 1024 * 1024) {
    return { error: 'Rasm hajmi 3 MB dan oshmasligi kerak.' };
  }
  const isJpg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPng =
    buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  const isWebp =
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP';

  if ((ext === 'jpg' && !isJpg) || (ext === 'png' && !isPng) || (ext === 'webp' && !isWebp)) {
    return { error: 'Yuklangan fayl haqiqiy rasm formatiga mos kelmadi.' };
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  const filename = `${crypto.randomUUID()}.${ext}`;
  const destPath = path.resolve(UPLOADS_DIR, filename);
  if (!destPath.startsWith(UPLOADS_DIR + path.sep)) {
    return { error: "Fayl yo'li xavfsizlik tekshiruvidan o'tmadi." };
  }
  fs.writeFileSync(destPath, buffer);
  return { imageUrl: `/uploads/${filename}` };
}

async function startServer() {
  ensureDb();
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '6mb' }));

  // Serve uploaded images safely
  app.get('/uploads/:filename', (req: Request, res: Response) => {
    const filename = String(req.params.filename || '');
    if (!/^[a-f0-9-]+\.(jpg|png|webp)$/i.test(filename)) {
      res.status(400).send('Invalid filename');
      return;
    }
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(targetPath)) {
      res.status(404).send('Not found');
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(targetPath);
  });

  // Admin status & first-run bootstrap routes
  app.get('/api/admin/status', (_req: Request, res: Response) => {
    const db = ensureDb();
    const envAdmin = getEnvAdminCredentials();
    const adminConfigured = Boolean(envAdmin || db.adminConfig);
    const adminUsernameHint = envAdmin?.login || db.adminConfig?.username || 'akbarali';
    res.json({
      adminConfigured,
      envControlled: Boolean(envAdmin),
      adminUsernameHint,
    });
  });

  app.post('/api/admin/bootstrap', (req: Request, res: Response) => {
    const envAdmin = getEnvAdminCredentials();
    const db = ensureDb();

    if (envAdmin || db.adminConfig) {
      res.status(409).json({
        error: "Admin hisobi allaqachon sozlangan. Iltimos, oddiy kirish oynasidan kiring.",
      });
      return;
    }

    const { username, password } = req.body ?? {};
    const cleanUsername =
      typeof username === 'string' && username.trim().length >= 3
        ? username.trim().toLowerCase()
        : 'akbarali';

    if (!/^[a-z0-9_.-]{3,40}$/.test(cleanUsername)) {
      res.status(400).json({
        error: "Admin logini 3–40 ta lotin harfi yoki raqamdan iborat bo'lishi kerak.",
      });
      return;
    }
    if (!isNonEmptyString(password, 8, 128)) {
      res.status(400).json({ error: "Parol kamida 8 ta belgidan iborat bo'lishi kerak." });
      return;
    }

    const { salt, passwordHash } = hashPassword(password);
    db.adminConfig = {
      username: cleanUsername,
      salt,
      passwordHash,
      updatedAt: new Date().toISOString(),
    };
    saveDb(db);

    const token = signToken('admin-root', 'admin');
    res.status(201).json({
      token,
      user: {
        id: 'admin-root',
        fullName: 'Akademiya Administratori',
        email: cleanUsername,
        role: 'admin' as const,
        createdAt: db.adminConfig.updatedAt,
      },
    });
  });

  app.post('/api/admin/credentials', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const envAdmin = getEnvAdminCredentials();
    if (envAdmin) {
      res.status(400).json({
        error:
          "Admin ma'lumotlari server muhit o'zgaruvchilari (Secrets) orqali boshqarilmoqda.",
      });
      return;
    }

    const { currentPassword, newUsername, newPassword } = req.body ?? {};
    const db = ensureDb();
    if (!db.adminConfig) {
      res.status(400).json({ error: 'Admin sozlamalari topilmadi.' });
      return;
    }
    if (
      !isNonEmptyString(currentPassword, 1, 128) ||
      !verifyPassword(currentPassword, db.adminConfig.salt, db.adminConfig.passwordHash)
    ) {
      res.status(401).json({ error: "Joriy parol noto'g'ri." });
      return;
    }

    const updatedUsername = isNonEmptyString(newUsername, 3, 40)
      ? newUsername.trim().toLowerCase()
      : db.adminConfig.username;

    if (!/^[a-z0-9_.-]{3,40}$/.test(updatedUsername)) {
      res.status(400).json({ error: "Yangi login formati noto'g'ri." });
      return;
    }

    let nextSalt = db.adminConfig.salt;
    let nextHash = db.adminConfig.passwordHash;
    if (typeof newPassword === 'string' && newPassword.length > 0) {
      if (newPassword.length < 8) {
        res.status(400).json({ error: "Yangi parol kamida 8 ta belgidan iborat bo'lsin." });
        return;
      }
      const hashed = hashPassword(newPassword);
      nextSalt = hashed.salt;
      nextHash = hashed.passwordHash;
    }

    db.adminConfig = {
      username: updatedUsername,
      salt: nextSalt,
      passwordHash: nextHash,
      updatedAt: new Date().toISOString(),
    };
    saveDb(db);

    res.json({
      ok: true,
      username: updatedUsername,
    });
  });

  // Upload image for news (Admin only, magic-byte verified)
  app.post('/api/admin/upload-image', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const { imageBase64, mimeType } = req.body ?? {};
    const result = saveValidatedImageUpload(imageBase64, mimeType);
    if (result.error || !result.imageUrl) {
      res.status(400).json({ error: result.error || "Rasmni yuklab bo'lmadi." });
      return;
    }
    res.status(201).json({ imageUrl: result.imageUrl });
  });

  // Upload image for Volunteer discovery spots (Open to regular users, rate-limited & magic-byte verified)
  app.post('/api/volunteer-spots/upload-image', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkPublicRateLimit(`vol-img:${clientIp}`, 12, 10 * 60 * 1000)) {
      res
        .status(429)
        .json({ error: "Juda ko'p so'rov yuborildi. Iltimos, birozdan so'ng qayta urinib ko'ring." });
      return;
    }
    const { imageBase64, mimeType } = req.body ?? {};
    const result = saveValidatedImageUpload(imageBase64, mimeType);
    if (result.error || !result.imageUrl) {
      res.status(400).json({ error: result.error || "Rasmni yuklab bo'lmadi." });
      return;
    }
    res.status(201).json({ imageUrl: result.imageUrl });
  });

  // Auth routes
  app.post('/api/auth/register', (req: Request, res: Response) => {
    const { fullName, email, password, role } = req.body ?? {};
    if (!isNonEmptyString(fullName, 2, 100)) {
      res.status(400).json({ error: "Ism-sharif kamida 2 ta belgidan iborat bo'lishi kerak." });
      return;
    }
    if (!isNonEmptyString(email, 5, 140) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      res.status(400).json({ error: "To'g'ri elektron pochta manzilini kiriting." });
      return;
    }
    if (!isNonEmptyString(password, 8, 128)) {
      res.status(400).json({ error: "Parol kamida 8 ta belgidan iborat bo'lishi kerak." });
      return;
    }

    const normalizedRole: 'guide' | 'student' = role === 'guide' ? 'guide' : 'student';
    const normalizedEmail = email.trim().toLowerCase();

    const db = ensureDb();
    if (db.users.some((u) => u.email === normalizedEmail)) {
      res.status(409).json({ error: "Bu elektron pochta allaqachon ro'yxatdan o'tgan." });
      return;
    }

    const { salt, passwordHash } = hashPassword(password);
    const newUser: StoredUser = {
      id: `usr-${crypto.randomUUID()}`,
      fullName: fullName.trim(),
      email: normalizedEmail,
      role: normalizedRole,
      salt,
      passwordHash,
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    saveDb(db);

    const token = signToken(newUser.id, newUser.role);
    res.status(201).json({
      token,
      user: sanitizeUser(newUser),
    });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email, identifier, password } = req.body ?? {};
    const loginKey = typeof identifier === 'string' ? identifier : email;

    if (!isNonEmptyString(loginKey, 3, 140) || !isNonEmptyString(password, 1, 128)) {
      res.status(400).json({ error: 'Login (yoki pochta) va parolni kiriting.' });
      return;
    }

    const normalizedKey = loginKey.trim().toLowerCase();
    const db = ensureDb();

    // Check Admin login (env overrides claimed db.adminConfig)
    const envAdmin = getEnvAdminCredentials();
    if (envAdmin && normalizedKey === envAdmin.login) {
      if (safeEqualStrings(password, envAdmin.password)) {
        const token = signToken('admin-root', 'admin');
        res.json({
          token,
          user: {
            id: 'admin-root',
            fullName: 'Akademiya Administratori',
            email: envAdmin.login,
            role: 'admin' as const,
            createdAt: new Date().toISOString(),
          },
        });
        return;
      }
      res.status(401).json({ error: "Admin login yoki paroli noto'g'ri." });
      return;
    }

    if (!envAdmin && db.adminConfig && normalizedKey === db.adminConfig.username) {
      if (verifyPassword(password, db.adminConfig.salt, db.adminConfig.passwordHash)) {
        const token = signToken('admin-root', 'admin');
        res.json({
          token,
          user: {
            id: 'admin-root',
            fullName: 'Akademiya Administratori',
            email: db.adminConfig.username,
            role: 'admin' as const,
            createdAt: db.adminConfig.updatedAt,
          },
        });
        return;
      }
      res.status(401).json({ error: "Admin login yoki paroli noto'g'ri." });
      return;
    }

    // Standard user login
    const user = db.users.find((u) => u.email === normalizedKey);
    if (!user || !verifyPassword(password, user.salt, user.passwordHash)) {
      res.status(401).json({ error: "Login, pochta yoki parol noto'g'ri." });
      return;
    }

    const token = signToken(user.id, user.role);
    res.json({
      token,
      user: sanitizeUser(user),
    });
  });

  app.post('/api/auth/logout', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    if (req.tokenJti) {
      revokedTokenIds.add(req.tokenJti);
    }
    res.json({ ok: true });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    res.json({ user: req.authUser });
  });

  // Guide services routes
  app.get('/api/services', (_req: Request, res: Response) => {
    const db = ensureDb();
    const sorted = [...db.services].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    res.json({ services: sorted });
  });

  app.post('/api/services', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const { title, specialty, languages, district, dailyRateUzs, phone, description, guideName } =
      req.body ?? {};

    if (!isNonEmptyString(title, 5, 140)) {
      res.status(400).json({ error: "Xizmat sarlavhasi kamida 5 ta belgidan iborat bo'lsin." });
      return;
    }
    const allowedSpecialties = ['Madaniy va tarixiy', 'Tarjimon-gid', 'Ekoturizm'] as const;
    if (!allowedSpecialties.includes(specialty)) {
      res.status(400).json({ error: "Gid yo'nalishini to'g'ri tanlang." });
      return;
    }
    if (!Array.isArray(languages) || languages.length === 0) {
      res.status(400).json({ error: "Kamida bitta ekskursiya tilini tanlang." });
      return;
    }
    const cleanLanguages = languages
      .filter((l): l is string => typeof l === 'string' && l.trim().length > 0)
      .map((l) => l.trim().slice(0, 32))
      .slice(0, 6);

    if (cleanLanguages.length === 0) {
      res.status(400).json({ error: "Til ro'yxati bo'sh bo'lmasligi kerak." });
      return;
    }
    if (!isNonEmptyString(district, 2, 100)) {
      res.status(400).json({ error: "Hudud yoki marshrut nomini kiriting." });
      return;
    }
    const rateNumber = Number(dailyRateUzs);
    if (!Number.isFinite(rateNumber) || rateNumber < 100000 || rateNumber > 15000000) {
      res
        .status(400)
        .json({ error: "Kunlik xizmat haqi 100 000 dan 15 000 000 so'mgacha bo'lishi kerak." });
      return;
    }
    if (!isNonEmptyString(phone, 7, 30)) {
      res.status(400).json({ error: "Bog'lanish uchun telefon raqamini kiriting." });
      return;
    }
    if (!isNonEmptyString(description, 15, 800)) {
      res.status(400).json({ error: "Xizmat tavsifi kamida 15 ta belgidan iborat bo'lsin." });
      return;
    }

    const isAdmin = req.authUser!.role === 'admin';
    const resolvedGuideName =
      isAdmin && isNonEmptyString(guideName, 2, 80)
        ? guideName.trim()
        : req.authUser!.fullName;

    const db = ensureDb();
    const created: StoredGuideService = {
      id: `srv-${crypto.randomUUID().slice(0, 8)}`,
      ownerId: req.authUser!.id,
      guideName: resolvedGuideName,
      title: title.trim(),
      specialty,
      languages: cleanLanguages,
      district: district.trim(),
      dailyRateUzs: Math.round(rateNumber),
      phone: phone.trim(),
      description: description.trim(),
      verified: isAdmin,
      createdAt: new Date().toISOString(),
    };

    db.services.unshift(created);
    saveDb(db);
    res.status(201).json({ service: created });
  });

  app.patch('/api/services/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const db = ensureDb();
    const idx = db.services.findIndex((s) => s.id === id);
    if (idx === -1) {
      res.status(404).json({ error: "Xizmat e'loni topilmadi." });
      return;
    }
    const current = db.services[idx];
    const { verified, dailyRateUzs, title } = req.body ?? {};
    const updated: StoredGuideService = {
      ...current,
      verified: typeof verified === 'boolean' ? verified : current.verified,
      dailyRateUzs:
        typeof dailyRateUzs === 'number' && dailyRateUzs >= 100000 && dailyRateUzs <= 15000000
          ? Math.round(dailyRateUzs)
          : current.dailyRateUzs,
      title: isNonEmptyString(title, 5, 140) ? title.trim() : current.title,
    };
    db.services[idx] = updated;
    saveDb(db);
    res.json({ service: updated });
  });

  app.delete('/api/services/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const db = ensureDb();
    const target = db.services.find((s) => s.id === id);
    if (!target) {
      res.status(404).json({ error: "Xizmat e'loni topilmadi." });
      return;
    }
    const isAdmin = req.authUser!.role === 'admin';
    if (!isAdmin && (!target.ownerId || target.ownerId !== req.authUser!.id)) {
      res.status(403).json({ error: "Siz faqat o'zingiz qo'shgan xizmatni o'chira olasiz." });
      return;
    }

    db.services = db.services.filter((s) => s.id !== id);
    saveDb(db);
    res.json({ ok: true });
  });

  // Custom routes
  app.get('/api/custom-routes', (_req: Request, res: Response) => {
    const db = ensureDb();
    const sorted = [...db.customRoutes].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    res.json({ routes: sorted });
  });

  app.post('/api/custom-routes', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const {
      title,
      stopIds,
      stopNames,
      language,
      guideServiceId,
      guideTitle,
      estimatedKm,
      estimatedHours,
      estimatedCostUzs,
    } = req.body ?? {};

    if (!isNonEmptyString(title, 4, 140)) {
      res.status(400).json({ error: "Marshrut nomi kamida 4 ta belgidan iborat bo'lsin." });
      return;
    }
    if (!Array.isArray(stopIds) || stopIds.length < 2 || stopIds.length > 20) {
      res.status(400).json({ error: "Marshrutda kamida 2 ta va ko'pi bilan 20 ta manzil bo'lsin." });
      return;
    }

    const cleanIds = stopIds.filter((s): s is string => typeof s === 'string').slice(0, 20);
    const cleanNames = Array.isArray(stopNames)
      ? stopNames.filter((s): s is string => typeof s === 'string').slice(0, 20)
      : cleanIds;

    const db = ensureDb();
    const created: StoredCustomRoute = {
      id: `rt-${crypto.randomUUID().slice(0, 8)}`,
      ownerId: req.authUser!.id,
      authorName: req.authUser!.fullName,
      title: title.trim(),
      stopIds: cleanIds,
      stopNames: cleanNames,
      language: typeof language === 'string' ? language.slice(0, 40) : "O'zbek",
      guideServiceId: typeof guideServiceId === 'string' ? guideServiceId.slice(0, 60) : null,
      guideTitle: typeof guideTitle === 'string' ? guideTitle.slice(0, 140) : null,
      estimatedKm: Math.max(0, Math.round(Number(estimatedKm) || 0)),
      estimatedHours: Math.max(1, Number(estimatedHours) || 1),
      estimatedCostUzs: Math.max(0, Math.round(Number(estimatedCostUzs) || 0)),
      createdAt: new Date().toISOString(),
    };

    db.customRoutes.unshift(created);
    saveDb(db);
    res.status(201).json({ route: created });
  });

  app.delete('/api/custom-routes/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const db = ensureDb();
    const target = db.customRoutes.find((r) => r.id === id);
    if (!target) {
      res.status(404).json({ error: 'Saqlangan marshrut topilmadi.' });
      return;
    }
    const isAdmin = req.authUser!.role === 'admin';
    if (!isAdmin && (!target.ownerId || target.ownerId !== req.authUser!.id)) {
      res.status(403).json({ error: "Siz faqat o'zingiz tuzgan marshrutni o'chira olasiz." });
      return;
    }

    db.customRoutes = db.customRoutes.filter((r) => r.id !== id);
    saveDb(db);
    res.json({ ok: true });
  });

  // News routes (Pinned first, then newest)
  app.get('/api/news', (_req: Request, res: Response) => {
    const db = ensureDb();
    const sorted = [...db.news].sort((a, b) => {
      if (Boolean(a.isPinned) !== Boolean(b.isPinned)) {
        return a.isPinned ? -1 : 1;
      }
      return b.publishedAt.localeCompare(a.publishedAt);
    });
    res.json({ news: sorted });
  });

  app.post('/api/news', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const { title, category, summary, body, imageUrl, isPinned, authorName } = req.body ?? {};
    if (!isNonEmptyString(title, 6, 160)) {
      res.status(400).json({ error: "Yangilik sarlavhasi kamida 6 ta belgidan iborat bo'lsin." });
      return;
    }
    const allowedCategories = ['Akademiya', 'Turizm', 'Tadbir', "E'lon"] as const;
    if (!allowedCategories.includes(category)) {
      res.status(400).json({ error: "Yangilik toifasini to'g'ri tanlang." });
      return;
    }
    if (!isNonEmptyString(summary, 15, 320)) {
      res.status(400).json({ error: "Qisqa annotatsiya kamida 15 ta belgidan iborat bo'lsin." });
      return;
    }
    if (!isNonEmptyString(body, 25, 6000)) {
      res.status(400).json({ error: "Yangilik matni kamida 25 ta belgidan iborat bo'lsin." });
      return;
    }

    const safeImage = validateSafeImageUrl(imageUrl);
    if (imageUrl && !safeImage) {
      res.status(400).json({
        error: "Rasm manzili faqat https:// havola yoki yuklangan fayl bo'lishi kerak.",
      });
      return;
    }

    const resolvedAuthor = isNonEmptyString(authorName, 2, 80)
      ? authorName.trim()
      : req.authUser!.fullName;

    const db = ensureDb();
    const created: StoredNewsItem = {
      id: `news-${crypto.randomUUID().slice(0, 8)}`,
      ownerId: req.authUser!.id,
      authorName: resolvedAuthor,
      title: title.trim(),
      category,
      summary: summary.trim(),
      body: body.trim(),
      imageUrl: safeImage,
      isPinned: Boolean(isPinned),
      publishedAt: new Date().toISOString().slice(0, 10),
    };

    db.news.unshift(created);
    saveDb(db);
    res.status(201).json({ item: created });
  });

  app.patch('/api/news/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const db = ensureDb();
    const idx = db.news.findIndex((n) => n.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Yangilik topilmadi.' });
      return;
    }
    const current = db.news[idx];
    const { title, category, summary, body, imageUrl, isPinned } = req.body ?? {};
    const allowedCategories = ['Akademiya', 'Turizm', 'Tadbir', "E'lon"] as const;

    let nextImageUrl = current.imageUrl;
    if (imageUrl === null || imageUrl === '') {
      nextImageUrl = null;
    } else if (typeof imageUrl === 'string') {
      const validated = validateSafeImageUrl(imageUrl);
      if (!validated) {
        res.status(400).json({ error: "Rasm havolasi noto'g'ri." });
        return;
      }
      nextImageUrl = validated;
    }

    const updated: StoredNewsItem = {
      ...current,
      title: isNonEmptyString(title, 6, 160) ? title.trim() : current.title,
      category: allowedCategories.includes(category) ? category : current.category,
      summary: isNonEmptyString(summary, 15, 320) ? summary.trim() : current.summary,
      body: isNonEmptyString(body, 25, 6000) ? body.trim() : current.body,
      imageUrl: nextImageUrl,
      isPinned: typeof isPinned === 'boolean' ? isPinned : current.isPinned,
    };

    db.news[idx] = updated;
    saveDb(db);
    res.json({ item: updated });
  });

  app.delete('/api/news/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const db = ensureDb();
    const target = db.news.find((n) => n.id === id);
    if (!target) {
      res.status(404).json({ error: 'Yangilik topilmadi.' });
      return;
    }

    db.news = db.news.filter((n) => n.id !== id);
    saveDb(db);
    res.json({ ok: true });
  });

  // Public booking & enrollment submission
  app.post('/api/bookings', (req: Request, res: Response) => {
    const { serviceId, clientName, clientPhone, tourDate, groupSize, notes, customRouteStops } =
      req.body ?? {};
    if (!isNonEmptyString(serviceId, 3, 60)) {
      res.status(400).json({ error: "Gid xizmati identifikatori noto'g'ri." });
      return;
    }
    if (!isNonEmptyString(clientName, 2, 100)) {
      res.status(400).json({ error: 'Ism-sharifingizni kiriting.' });
      return;
    }
    if (!isNonEmptyString(clientPhone, 7, 30)) {
      res.status(400).json({ error: 'Telefon raqamingizni kiriting.' });
      return;
    }
    if (!isNonEmptyString(tourDate, 4, 30)) {
      res.status(400).json({ error: 'Sayohat sanasini tanlang.' });
      return;
    }
    const size = Number(groupSize);
    if (!Number.isFinite(size) || size < 1 || size > 60) {
      res.status(400).json({ error: "Guruh a'zolari soni 1 dan 60 nafargacha bo'lishi kerak." });
      return;
    }

    const db = ensureDb();
    const service = db.services.find((s) => s.id === serviceId);
    if (!service) {
      res.status(404).json({ error: 'Tanlangan gid xizmati topilmadi.' });
      return;
    }

    const cleanStops = Array.isArray(customRouteStops)
      ? customRouteStops.filter((s): s is string => typeof s === 'string').slice(0, 20)
      : undefined;

    const booking: StoredBooking = {
      id: `BOOK-${new Date().getFullYear()}-${crypto.randomInt(1000, 9999)}`,
      serviceId: service.id,
      serviceTitle: service.title,
      clientName: clientName.trim(),
      clientPhone: clientPhone.trim(),
      tourDate: tourDate.trim(),
      groupSize: Math.round(size),
      notes: typeof notes === 'string' ? notes.trim().slice(0, 500) : '',
      customRouteStops: cleanStops,
      bookingStatus: 'Kutilmoqda',
      createdAt: new Date().toISOString(),
    };

    db.bookings.unshift(booking);
    saveDb(db);
    res.status(201).json({ booking });
  });

  app.post('/api/enrollments', (req: Request, res: Response) => {
    const { fullName, phone, email, track, language, status, goal } = req.body ?? {};
    if (!isNonEmptyString(fullName, 3, 100)) {
      res.status(400).json({ error: "To'liq ism-sharifingizni kiriting." });
      return;
    }
    if (!isNonEmptyString(phone, 7, 30)) {
      res.status(400).json({ error: 'Amaldagi telefon raqamingizni kiriting.' });
      return;
    }
    if (!isNonEmptyString(email, 5, 140) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      res.status(400).json({ error: "To'g'ri elektron pochta manzilini kiriting." });
      return;
    }

    const db = ensureDb();
    const enrollment: StoredEnrollment = {
      id: `NAMDU-GID-${new Date().getFullYear()}-${crypto.randomInt(1000, 9999)}`,
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim().toLowerCase(),
      track: typeof track === 'string' ? track.slice(0, 80) : 'Tarjimon-gid',
      language: typeof language === 'string' ? language.slice(0, 40) : 'Ingliz tili',
      status: typeof status === 'string' ? status.slice(0, 40) : 'NamDU Talabasi',
      reviewStatus: 'Yangi',
      goal: typeof goal === 'string' ? goal.trim().slice(0, 600) : '',
      createdAt: new Date().toISOString(),
    };

    db.enrollments.unshift(enrollment);
    saveDb(db);
    res.status(201).json({ enrollment });
  });

  // Public staff assignment summary (excludes internal phone & admin notes)
  app.get('/api/staff', (_req: Request, res: Response) => {
    const db = ensureDb();
    res.json({ staff: db.staff.map(sanitizePublicStaff) });
  });

  // Volunteer tourist spots (open for regular users to discover & suggest places with photo + geolocation)
  app.get('/api/volunteer-spots', (_req: Request, res: Response) => {
    const db = ensureDb();
    const sorted = [...db.volunteerSpots]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(sanitizePublicVolunteerSpot);
    res.json({ spots: sorted });
  });

  app.post('/api/volunteer-spots', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkPublicRateLimit(`vol-post:${clientIp}`, 12, 10 * 60 * 1000)) {
      res
        .status(429)
        .json({ error: "Juda ko'p taklif yuborildi. Iltimos, birozdan so'ng qayta urinib ko'ring." });
      return;
    }

    const optionalUser = getOptionalAuthUser(req);
    const {
      authorName,
      contactPhone,
      placeName,
      region,
      district,
      developmentNeed,
      description,
      imageUrl,
      latitude,
      longitude,
      locationLabel,
      mapUrl,
    } = req.body ?? {};

    const resolvedAuthor = optionalUser
      ? optionalUser.fullName
      : isNonEmptyString(authorName, 2, 80)
        ? authorName.trim()
        : '';

    if (!resolvedAuthor) {
      res.status(400).json({ error: "Ism-sharifingizni kiriting (kamida 2 ta belgi)." });
      return;
    }
    if (!isNonEmptyString(placeName, 4, 140)) {
      res.status(400).json({ error: "Turistik joy nomini kiriting (kamida 4 ta belgi)." });
      return;
    }
    const allowedRegions = ['Namangan', "Farg'ona", 'Andijon'] as const;
    if (!allowedRegions.includes(region)) {
      res.status(400).json({ error: "Viloyatni to'g'ri tanlang." });
      return;
    }
    if (!isNonEmptyString(district, 2, 100)) {
      res.status(400).json({ error: 'Tuman yoki hududni kiriting.' });
      return;
    }
    if (!isNonEmptyString(developmentNeed, 3, 140)) {
      res.status(400).json({ error: 'Joyni qanday rivojlantirish kerakligini belgilang.' });
      return;
    }
    if (!isNonEmptyString(description, 20, 3000)) {
      res.status(400).json({
        error: "Tanishtiruv matni kamida 20 ta belgidan iborat bo'lishi kerak.",
      });
      return;
    }

    const safeImage = validateSafeImageUrl(imageUrl);
    if (imageUrl && !safeImage) {
      res.status(400).json({
        error: "Rasm havolasi faqat https:// yoki yuklangan rasm bo'lishi kerak.",
      });
      return;
    }

    let parsedLat: number | null = null;
    let parsedLng: number | null = null;
    if (
      latitude !== null &&
      latitude !== undefined &&
      latitude !== '' &&
      longitude !== null &&
      longitude !== undefined &&
      longitude !== ''
    ) {
      const latNum = Number(latitude);
      const lngNum = Number(longitude);
      if (
        !Number.isFinite(latNum) ||
        !Number.isFinite(lngNum) ||
        latNum < -90 ||
        latNum > 90 ||
        lngNum < -180 ||
        lngNum > 180
      ) {
        res.status(400).json({ error: "Geolokatsiya koordinatalari noto'g'ri." });
        return;
      }
      parsedLat = Number(latNum.toFixed(6));
      parsedLng = Number(lngNum.toFixed(6));
    }

    let safeMapUrl = validateSafeMapUrl(mapUrl);
    if (mapUrl && !safeMapUrl) {
      res.status(400).json({
        error: "Xarita havolasi https:// bilan boshlanuvchi to'g'ri manzil bo'lishi kerak.",
      });
      return;
    }
    if (!safeMapUrl && parsedLat !== null && parsedLng !== null) {
      safeMapUrl = `https://maps.google.com/?q=${parsedLat},${parsedLng}`;
    }

    const cleanLocationLabel =
      typeof locationLabel === 'string' ? locationLabel.trim().slice(0, 200) : '';

    if (parsedLat === null && !safeMapUrl && cleanLocationLabel.length < 4) {
      res.status(400).json({
        error:
          "Joyning geolokatsiyasini (GPS tugmasi, koordinata, xarita havolasi yoki aniq mo'ljal) kiriting.",
      });
      return;
    }

    const db = ensureDb();
    const created: StoredVolunteerSpot = {
      id: `vol-${crypto.randomUUID().slice(0, 8)}`,
      ownerId: optionalUser ? optionalUser.id : null,
      authorName: resolvedAuthor,
      contactPhone: typeof contactPhone === 'string' ? contactPhone.trim().slice(0, 30) : '',
      placeName: placeName.trim(),
      region,
      district: district.trim(),
      developmentNeed: developmentNeed.trim(),
      description: description.trim(),
      imageUrl: safeImage,
      latitude: parsedLat,
      longitude: parsedLng,
      locationLabel: cleanLocationLabel,
      mapUrl: safeMapUrl,
      reviewStatus: 'Yangi',
      createdAt: new Date().toISOString().slice(0, 10),
    };

    db.volunteerSpots.unshift(created);
    saveDb(db);
    res.status(201).json({ spot: sanitizePublicVolunteerSpot(created) });
  });

  app.delete(
    '/api/volunteer-spots/:id',
    requireAuth,
    (req: AuthenticatedRequest, res: Response) => {
      const { id } = req.params;
      const db = ensureDb();
      const target = db.volunteerSpots.find((s) => s.id === id);
      if (!target) {
        res.status(404).json({ error: 'Taklif etilgan joy topilmadi.' });
        return;
      }
      const isAdmin = req.authUser!.role === 'admin';
      if (!isAdmin && (!target.ownerId || target.ownerId !== req.authUser!.id)) {
        res.status(403).json({ error: "Siz faqat o'zingiz qo'shgan joyni o'chira olasiz." });
        return;
      }
      db.volunteerSpots = db.volunteerSpots.filter((s) => s.id !== id);
      saveDb(db);
      res.json({ ok: true });
    }
  );

  // Hotel Practicum Routes (Namangan hospitality practicum placements)
  app.get('/api/hotel-practicums/summary', (_req: Request, res: Response) => {
    const db = ensureDb();
    const counts: Record<string, number> = {};
    for (const item of db.hotelPracticums) {
      counts[item.hotelId] = (counts[item.hotelId] || 0) + 1;
    }
    res.json({
      counts,
      total: db.hotelPracticums.length,
    });
  });

  app.post('/api/hotel-practicums', (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkPublicRateLimit(`hotel:${clientIp}`, 12, 15 * 60 * 1000)) {
      res.status(429).json({
        error: "Juda ko'p so'rov yuborildi. Iltimos, birozdan keyin qayta urinib ko'ring.",
      });
      return;
    }

    const {
      hotelId,
      hotelName,
      fullName,
      phone,
      email,
      studyGroup,
      preferredRole,
      startDate,
      durationWeeks,
      languages,
      notes,
    } = req.body ?? {};

    if (!isNonEmptyString(hotelId, 2, 80) || !isNonEmptyString(hotelName, 2, 120)) {
      res.status(400).json({ error: 'Iltimos, mehmonxonani tanlang.' });
      return;
    }
    if (!isNonEmptyString(fullName, 2, 100)) {
      res.status(400).json({ error: "To'liq ism-sharifingizni kiriting." });
      return;
    }
    if (!isNonEmptyString(phone, 7, 30) || phone.replace(/\D/g, '').length < 9) {
      res.status(400).json({ error: "Amaldagi telefon raqamingizni kiriting." });
      return;
    }
    if (
      typeof email !== 'string' ||
      email.trim().length > 120 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      res.status(400).json({ error: "To'g'ri elektron pochta manzilini kiriting." });
      return;
    }
    if (!isNonEmptyString(studyGroup, 2, 120)) {
      res.status(400).json({ error: "O'qish joyingiz, yo'nalish yoki guruhingizni kiriting." });
      return;
    }
    if (!isNonEmptyString(preferredRole, 2, 120)) {
      res.status(400).json({ error: "Amaliyot yo'nalishini tanlang." });
      return;
    }
    if (!isNonEmptyString(startDate, 4, 30)) {
      res.status(400).json({ error: 'Amaliyot boshlanish sanasini kiriting.' });
      return;
    }

    const parsedDuration = Number(durationWeeks);
    if (!Number.isFinite(parsedDuration) || parsedDuration < 1 || parsedDuration > 24) {
      res.status(400).json({ error: "Amaliyot muddati 1 dan 24 haftagacha bo'lishi kerak." });
      return;
    }

    const cleanLanguages = Array.isArray(languages)
      ? languages
          .filter((l): l is string => typeof l === 'string' && l.trim().length > 0)
          .map((l) => l.trim().slice(0, 32))
          .slice(0, 8)
      : ["O'zbek"];

    const authUser = getOptionalAuthUser(req);
    const created: StoredHotelPracticum = {
      id: `HP-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      ownerId: authUser?.id || null,
      hotelId: hotelId.trim().slice(0, 80),
      hotelName: hotelName.trim().slice(0, 120),
      fullName: fullName.trim().slice(0, 100),
      phone: phone.trim().slice(0, 30),
      email: email.trim().toLowerCase(),
      studyGroup: studyGroup.trim().slice(0, 120),
      preferredRole: preferredRole.trim().slice(0, 120),
      startDate: startDate.trim().slice(0, 30),
      durationWeeks: Math.round(parsedDuration),
      languages: cleanLanguages.length > 0 ? cleanLanguages : ["O'zbek"],
      notes: typeof notes === 'string' ? notes.trim().slice(0, 600) : '',
      status: 'Yangi',
      createdAt: new Date().toISOString().slice(0, 10),
    };

    const db = ensureDb();
    db.hotelPracticums.unshift(created);
    saveDb(db);

    res.status(201).json({
      ok: true,
      applicationId: created.id,
      hotelId: created.hotelId,
      hotelName: created.hotelName,
      preferredRole: created.preferredRole,
      createdAt: created.createdAt,
    });
  });

  // Admin Management Routes
  app.get('/api/admin/overview', requireAdmin, (_req: AuthenticatedRequest, res: Response) => {
    const db = ensureDb();
    const envAdmin = getEnvAdminCredentials();
    res.json({
      envControlled: Boolean(envAdmin),
      adminUsername: envAdmin?.login || db.adminConfig?.username || 'akbarali',
      enrollments: db.enrollments,
      bookings: db.bookings,
      users: db.users.map(sanitizeUser),
      staff: db.staff,
      volunteerSpots: db.volunteerSpots,
      hotelPracticums: db.hotelPracticums,
    });
  });

  app.patch(
    '/api/admin/hotel-practicums/:id',
    requireAdmin,
    (req: AuthenticatedRequest, res: Response) => {
      const { id } = req.params;
      const { status } = req.body ?? {};
      const allowed: HotelPracticumStatus[] = [
        'Yangi',
        "Yo'llanma berildi",
        'Amaliyotda',
        'Yakunlandi',
        'Rad etildi',
      ];
      if (!allowed.includes(status)) {
        res.status(400).json({ error: "Amaliyot holati noto'g'ri." });
        return;
      }
      const db = ensureDb();
      const idx = db.hotelPracticums.findIndex((p) => p.id === id);
      if (idx === -1) {
        res.status(404).json({ error: 'Amaliyot arizasi topilmadi.' });
        return;
      }
      db.hotelPracticums[idx] = { ...db.hotelPracticums[idx], status };
      saveDb(db);
      res.json({ practicum: db.hotelPracticums[idx] });
    }
  );

  app.delete(
    '/api/admin/hotel-practicums/:id',
    requireAdmin,
    (req: AuthenticatedRequest, res: Response) => {
      const { id } = req.params;
      const db = ensureDb();
      db.hotelPracticums = db.hotelPracticums.filter((p) => p.id !== id);
      saveDb(db);
      res.json({ ok: true });
    }
  );

  app.patch(
    '/api/admin/volunteer-spots/:id',
    requireAdmin,
    (req: AuthenticatedRequest, res: Response) => {
      const { id } = req.params;
      const { reviewStatus } = req.body ?? {};
      const allowed: VolunteerReviewStatus[] = [
        'Yangi',
        "Ko'rib chiqilmoqda",
        'Marshrutga olindi',
      ];
      if (!allowed.includes(reviewStatus)) {
        res.status(400).json({ error: "Holat noto'g'ri tanlandi." });
        return;
      }
      const db = ensureDb();
      const idx = db.volunteerSpots.findIndex((s) => s.id === id);
      if (idx === -1) {
        res.status(404).json({ error: 'Joy topilmadi.' });
        return;
      }
      db.volunteerSpots[idx] = { ...db.volunteerSpots[idx], reviewStatus };
      saveDb(db);
      res.json({
        spot: db.volunteerSpots[idx],
        publicSpot: sanitizePublicVolunteerSpot(db.volunteerSpots[idx]),
      });
    }
  );

  app.delete(
    '/api/admin/volunteer-spots/:id',
    requireAdmin,
    (req: AuthenticatedRequest, res: Response) => {
      const { id } = req.params;
      const db = ensureDb();
      db.volunteerSpots = db.volunteerSpots.filter((s) => s.id !== id);
      saveDb(db);
      res.json({ ok: true });
    }
  );

  app.post('/api/admin/staff', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const {
      fullName,
      position,
      phone,
      languages,
      status,
      assignedDestinationIds,
      assignedRouteIds,
      assignedServiceIds,
      notes,
    } = req.body ?? {};

    if (!isNonEmptyString(fullName, 2, 100)) {
      res.status(400).json({ error: "Xodim ism-sharifi kamida 2 ta belgidan iborat bo'lsin." });
      return;
    }
    if (!isNonEmptyString(position, 2, 80)) {
      res.status(400).json({ error: "Xodim lavozimi yoki mutaxassisligini kiriting." });
      return;
    }
    if (!isNonEmptyString(phone, 7, 30)) {
      res.status(400).json({ error: "Bog'lanish uchun telefon raqamini kiriting." });
      return;
    }

    const cleanLanguages = Array.isArray(languages)
      ? languages
          .filter((l): l is string => typeof l === 'string' && l.trim().length > 0)
          .map((l) => l.trim().slice(0, 32))
          .slice(0, 8)
      : ["O'zbek"];

    const allowedStatuses: StaffStatus[] = ['Faol', 'Amaliyotda', 'Safarda', "Ta'tilda"];
    const resolvedStatus: StaffStatus = allowedStatuses.includes(status) ? status : 'Faol';

    const now = new Date().toISOString();
    const created: StoredStaffMember = {
      id: `stf-${crypto.randomUUID().slice(0, 8)}`,
      fullName: fullName.trim(),
      position: position.trim(),
      phone: phone.trim(),
      languages: cleanLanguages.length > 0 ? cleanLanguages : ["O'zbek"],
      status: resolvedStatus,
      assignedDestinationIds: sanitizeIdArray(assignedDestinationIds),
      assignedRouteIds: sanitizeIdArray(assignedRouteIds),
      assignedServiceIds: sanitizeIdArray(assignedServiceIds),
      notes: typeof notes === 'string' ? notes.trim().slice(0, 500) : '',
      createdAt: now,
      updatedAt: now,
    };

    const db = ensureDb();
    db.staff.unshift(created);
    saveDb(db);
    res.status(201).json({
      staffMember: created,
      publicStaff: sanitizePublicStaff(created),
    });
  });

  app.patch('/api/admin/staff/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const db = ensureDb();
    const idx = db.staff.findIndex((s) => s.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Xodim topilmadi.' });
      return;
    }

    const current = db.staff[idx];
    const {
      fullName,
      position,
      phone,
      languages,
      status,
      assignedDestinationIds,
      assignedRouteIds,
      assignedServiceIds,
      notes,
    } = req.body ?? {};

    const allowedStatuses: StaffStatus[] = ['Faol', 'Amaliyotda', 'Safarda', "Ta'tilda"];

    const updated: StoredStaffMember = {
      ...current,
      fullName: isNonEmptyString(fullName, 2, 100) ? fullName.trim() : current.fullName,
      position: isNonEmptyString(position, 2, 80) ? position.trim() : current.position,
      phone: isNonEmptyString(phone, 7, 30) ? phone.trim() : current.phone,
      languages: Array.isArray(languages)
        ? languages
            .filter((l): l is string => typeof l === 'string' && l.trim().length > 0)
            .map((l) => l.trim().slice(0, 32))
            .slice(0, 8)
        : current.languages,
      status: allowedStatuses.includes(status) ? status : current.status,
      assignedDestinationIds:
        assignedDestinationIds !== undefined
          ? sanitizeIdArray(assignedDestinationIds)
          : current.assignedDestinationIds,
      assignedRouteIds:
        assignedRouteIds !== undefined
          ? sanitizeIdArray(assignedRouteIds)
          : current.assignedRouteIds,
      assignedServiceIds:
        assignedServiceIds !== undefined
          ? sanitizeIdArray(assignedServiceIds)
          : current.assignedServiceIds,
      notes: typeof notes === 'string' ? notes.trim().slice(0, 500) : current.notes,
      updatedAt: new Date().toISOString(),
    };

    db.staff[idx] = updated;
    saveDb(db);
    res.json({
      staffMember: updated,
      publicStaff: sanitizePublicStaff(updated),
    });
  });

  app.delete('/api/admin/staff/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const db = ensureDb();
    db.staff = db.staff.filter((s) => s.id !== id);
    saveDb(db);
    res.json({ ok: true });
  });

  app.patch(
    '/api/admin/enrollments/:id',
    requireAdmin,
    (req: AuthenticatedRequest, res: Response) => {
      const { id } = req.params;
      const { reviewStatus } = req.body ?? {};
      const allowed = ['Yangi', 'Suhbatga chaqirildi', 'Qabul qilindi', 'Rad etildi'] as const;
      if (!allowed.includes(reviewStatus)) {
        res.status(400).json({ error: "Ariza holati noto'g'ri." });
        return;
      }
      const db = ensureDb();
      const idx = db.enrollments.findIndex((e) => e.id === id);
      if (idx === -1) {
        res.status(404).json({ error: 'Ariza topilmadi.' });
        return;
      }
      db.enrollments[idx] = { ...db.enrollments[idx], reviewStatus };
      saveDb(db);
      res.json({ enrollment: db.enrollments[idx] });
    }
  );

  app.delete(
    '/api/admin/enrollments/:id',
    requireAdmin,
    (req: AuthenticatedRequest, res: Response) => {
      const { id } = req.params;
      const db = ensureDb();
      db.enrollments = db.enrollments.filter((e) => e.id !== id);
      saveDb(db);
      res.json({ ok: true });
    }
  );

  app.patch(
    '/api/admin/bookings/:id',
    requireAdmin,
    (req: AuthenticatedRequest, res: Response) => {
      const { id } = req.params;
      const { bookingStatus } = req.body ?? {};
      const allowed = ['Kutilmoqda', 'Tasdiqlandi', 'Yakunlandi', 'Bekor qilindi'] as const;
      if (!allowed.includes(bookingStatus)) {
        res.status(400).json({ error: "Buyurtma holati noto'g'ri." });
        return;
      }
      const db = ensureDb();
      const idx = db.bookings.findIndex((b) => b.id === id);
      if (idx === -1) {
        res.status(404).json({ error: 'Buyurtma topilmadi.' });
        return;
      }
      db.bookings[idx] = { ...db.bookings[idx], bookingStatus };
      saveDb(db);
      res.json({ booking: db.bookings[idx] });
    }
  );

  app.delete(
    '/api/admin/bookings/:id',
    requireAdmin,
    (req: AuthenticatedRequest, res: Response) => {
      const { id } = req.params;
      const db = ensureDb();
      db.bookings = db.bookings.filter((b) => b.id !== id);
      saveDb(db);
      res.json({ ok: true });
    }
  );

  app.patch('/api/admin/users/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const { role } = req.body ?? {};
    if (role !== 'guide' && role !== 'student') {
      res.status(400).json({ error: "Rol faqat 'guide' yoki 'student' bo'lishi kerak." });
      return;
    }
    const db = ensureDb();
    const idx = db.users.findIndex((u) => u.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Foydalanuvchi topilmadi.' });
      return;
    }
    db.users[idx] = { ...db.users[idx], role };
    saveDb(db);
    res.json({ user: sanitizeUser(db.users[idx]) });
  });

  app.delete('/api/admin/users/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    const db = ensureDb();
    db.users = db.users.filter((u) => u.id !== id);
    saveDb(db);
    res.json({ ok: true });
  });

  // Vite / Static serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NAMDU Gidlar Akademiyasi server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
