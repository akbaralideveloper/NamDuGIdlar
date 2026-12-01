export type UserRole = 'admin' | 'guide' | 'student';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface GuideServiceItem {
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

export interface NewsItem {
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

export interface SavedCustomRoute {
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

export interface AdminEnrollmentItem {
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

export interface AdminBookingItem {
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

export type StaffStatus = 'Faol' | 'Amaliyotda' | 'Safarda' | "Ta'tilda";

export interface PublicStaffAssignment {
  id: string;
  fullName: string;
  position: string;
  languages: string[];
  status: StaffStatus;
  assignedDestinationIds: string[];
  assignedRouteIds: string[];
  assignedServiceIds: string[];
}

export interface StaffMember extends PublicStaffAssignment {
  phone: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type VolunteerReviewStatus = 'Yangi' | "Ko'rib chiqilmoqda" | 'Marshrutga olindi';

export interface VolunteerSpotItem {
  id: string;
  ownerId: string | null;
  authorName: string;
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

export interface AdminVolunteerSpotItem extends VolunteerSpotItem {
  contactPhone: string;
}

export type HotelPracticumStatus =
  | 'Yangi'
  | "Yo'llanma berildi"
  | 'Amaliyotda'
  | 'Yakunlandi'
  | 'Rad etildi';

export interface AdminHotelPracticumItem {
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

export type AppView =
  | 'home'
  | 'programs'
  | 'guides'
  | 'routes'
  | 'atlas'
  | 'hotels'
  | 'volunteer'
  | 'admission'
  | 'admin';

