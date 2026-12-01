export type RouteCategory = 'Barchasi' | 'Arxeologiya' | 'Ekoturizm' | 'Madaniy';

export interface FieldRoute {
  id: string;
  title: string;
  category: Exclude<RouteCategory, 'Barchasi'>;
  district: string;
  distanceFromNamDU: string;
  durationHours: string;
  imageUrl?: string;
  imageAlt?: string;
  summary: string;
  historicalContext: string;
  excursionStops: string[];
  guideChecklist: string[];
  mentorNote: {
    text: string;
    author: string;
    role: string;
  };
}

export interface TrainingProgram {
  number: string;
  title: string;
  duration: string;
  certificateType: string;
  description: string;
  modules: string;
  languageFocus: string;
}

export interface QuizQuestion {
  id: string;
  category: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TourismStatBar {
  region: string;
  sharePercent: number;
  note: string;
  highlight?: boolean;
}

export const HERO_ACADEMY_MEDIA = {
  imageUrl: '/src/assets/images/hero_namdu_guides_1796131998185.jpg',
  imageAlt:
    "NAMDU Gidlar Akademiyasi talabalari tajribali ustoz bilan tarixiy me'moriy obida hovlisida amaliy ekskursiya mashg'ulotida",
  caption:
    "NamDU Turizm va mehmondo'stlik yo'nalishi talabalarining amaliy ekskursiya mashg'uloti · Namangan",
};

export const NATIONAL_METRICS = [
  {
    value: '10M+ Sayyoh',
    label: "O'zbekistonga yillik xorijiy tashriflar ($3.5–4 mlrd eksport)",
  },
  {
    value: '1.5M+ Turist',
    label: "Namangan viloyatiga yillik xorijiy sayyohlar ($224M+ xizmat eksporti)",
  },
  {
    value: '82% Markazda',
    label: "Sertifikatlangan gidlarning asosiy qismi Toshkent, Samarqand va Buxoroda",
  },
  {
    value: '2026 Standart',
    label: "Yagona ekskursiya matnlari va elektron ID-reyestr tizimiga to'liq mos",
  },
];

export const GUIDE_DISTRIBUTION_STATS: TourismStatBar[] = [
  {
    region: 'Toshkent shahri',
    sharePercent: 45,
    note: '45% — poytaxt va xalqaro aeroport markazi',
  },
  {
    region: 'Samarqand viloyati',
    sharePercent: 22,
    note: '22% — tarixiy markaziy marshrutlar',
  },
  {
    region: 'Buxoro viloyati',
    sharePercent: 15,
    note: '15% — an’anaviy madaniy turizm',
  },
  {
    region: "Namangan va boshqa hududlar",
    sharePercent: 18,
    note: "18% — Namanganda xorijiy til biluvchi gidlarga yuqori talab",
    highlight: true,
  },
];

export const TRAINING_PROGRAMS: TrainingProgram[] = [
  {
    number: '01.',
    title: 'Gid (Ekskursiya yetakchisi)',
    duration: '12 hafta · 180 soat',
    certificateType: 'Davlat sertifikatiga tayyorlov',
    description:
      "Namangan shahri va tumanlaridagi arxeologik yodgorliklar, muzeylar hamda madaniy meros obyektlari bo'yicha professional ekskursiya o'tkazish metodikasi.",
    modules: "O'zbekiston tarixi, Axsikent arxeologiyasi, 2026 Yagona ekskursiya matnlari",
    languageFocus: "O'zbek va rus tillarida nutq madaniyati",
  },
  {
    number: '02.',
    title: 'Tarjimon-gid (Xorijiy tillar)',
    duration: '16 hafta · 240 soat',
    certificateType: 'Xalqaro guruhlar uchun litsenziya',
    description:
      "Vodiyda eng katta tanqislik kuzatilayotgan xorijiy tillarda (ingliz, nemis, xitoy, koreys, yapon, arab) sinxron va ketma-ket ekskursiya tarjimasi.",
    modules: "Madaniyatlararo muloqot, turistik terminologiya, guruh psixologiyasi",
    languageFocus: 'B2–C1 darajadagi maxsus til amaliyoti',
  },
  {
    number: '03.',
    title: "Yo'riqchi-yo'lboshchi (Ekoturizm)",
    duration: '10 hafta · 150 soat',
    certificateType: "Tog' va sarguzasht turizmi yo'nalishi",
    description:
      "Chodak, Nanay, Arashan va Parda Tursun kabi tog'li hududlarda xavfsiz marshrut tuzish, birinchi tibbiy yordam va ekologik ekskursiyalarni boshqarish.",
    modules: "Topografiya, tog' xavfsizligi, ekoturizm logistikasi",
    languageFocus: 'Dalada amaliy marshrut boshqaruvi',
  },
  {
    number: '04.',
    title: "Krems (Avstriya) hamkorlik moduli",
    duration: '4 hafta · Maxsus seminar',
    certificateType: "NamDU qo'shma akademik moduli",
    description:
      "Namangan davlat universitetining xalqaro hamkorlik (jumladan, Avstriyaning Krems universiteti bilan yo'lga qo'yilgan tajriba) asosidagi mehmondo'stlik standartlari.",
    modules: 'Yevropa servis standartlari, raqamli bronlash, mehmon tajribasi',
    languageFocus: 'Ingliz tilida xalqaro amaliy keyslar',
  },
];

export const FIELD_ROUTES: FieldRoute[] = [
  {
    id: 'axsikent-route',
    title: 'Axsikent Arxeologiya Parki va Sirdaryo Marshruti',
    category: 'Arxeologiya',
    district: 'Pop tumani',
    distanceFromNamDU: '38 km',
    durationHours: '4.5 soat',
    imageUrl: '/src/assets/images/route_axsikent_archaeology_1796131998270.jpg',
    imageAlt:
      "Sirdaryo bo'yidagi qadimiy Axsikent arxeologik qal'a devorlari quyosh botishidan oldingi yorug'likda",
    summary:
      "Miloddan avvalgi III–II asrlarga oid Buyuk Ipak yo'lining qadimiy poytaxti — Axsikat shahristoni va po'latsozlik ustaxonalari bo'ylab ochiq osmon ostidagi ekskursiya.",
    historicalContext:
      "Qadimiy Farg'ona davlatining yirik markazi bo'lgan Axsikent o'zining Damashq po'latiga tenglashtirilgan qurolsozlik maktabi, murakkab sopol quvurli suv tizimi va Zahiriddin Muhammad Bobur hayoti bilan chambarchas bog'liq tarixiy qatlamlariga ega.",
    excursionStops: [
      "Qadimiy shahriston ark devorlari va Sirdaryo kuzatuv nuqtasi",
      "X–XII asr po'lat eritish o'choqlari va ochiq osmon ostidagi qazishma sektori",
      "Axsikent muzey pavilyoni va sopol topilmalar ekspozitsiyasi",
    ],
    guideChecklist: [
      "2026-yilgi Yagona ekskursiya matni bo'yicha xronologiya kartasi",
      "Qumloq tepaliklarda guruh harakati xavfsizlik yo'riqnomasi",
      "Boburiy davr manbalaridan iqtiboslar to'plami",
    ],
    mentorNote: {
      text: "Axsikentda talaba shunchaki sana aytib beruvchi emas, balki xarobalar ortidagi qadimiy shahar muhandisligini sayyoh ko'z o'ngida jonlantira oladigan hikoyachi bo'lishi kerak.",
      author: 'Dilshodjon Karimov',
      role: "NamDU Turizm kafedrasi katta o'qituvchisi",
    },
  },
  {
    id: 'chodak-ecotourism',
    title: "Chodak Tog' Qishlog'i va Ekoturizm Yo'nalishi",
    category: 'Ekoturizm',
    district: 'Pop tumani',
    distanceFromNamDU: '74 km',
    durationHours: '7 soat',
    imageUrl: '/src/assets/images/route_chodak_mountains_1796131998888.jpg',
    imageAlt:
      "Chodak tog' vodiysi bo'ylab oqib o'tayotgan tiniq tog' daryosi va yashil qoyali yonbag'irlar",
    summary:
      "Buloqlar, sharsharalar va shifobaxsh tog' iqlimi bilan mashhur Chodak darasida yo'riqchi-yo'lboshchi ko'nikmalarini shakllantirish bo'yicha dala amaliyoti.",
    historicalContext:
      "4000 yillik aholi maskani tarixiga ega Chodak qishlog'i bugungi kunda Namangan ekoturizmining tayanch nuqtasi hisoblanadi. Bu yerda oilaviy mehmon uylari, osma ko'priklar va yig'lamoqchi buloqlar bo'ylab ekologik yo'laklar shakllantirilgan.",
    excursionStops: [
      "Chodaksoy bo'yidagi tabiiy sharsharalar va Yig'lamoqchi buloq",
      "An'anaviy tog' qishlog'i me'morchiligi va oilaviy mehmon uylari klasteri",
      "Ona-bola qoyasi panoramik kuzatuv maydonchasi",
    ],
    guideChecklist: [
      "Guruh uchun birinchi tibbiy yordam to'plami va aloqa rejasi",
      "Mahalliy mehmon uylari bilan ovqatlanish logistikasi",
      "Ekologik iz qoldirmaslik (Leave No Trace) tushuntirish moduli",
    ],
    mentorNote: {
      text: "Tog' yo'nalishida gidning asosiy vazifasi — tabiat manzarasi bilan birga mahalliy jamoa iqtisodiyotini qo'llab-quvvatlaydigan mas'uliyatli sayohatni tashkil etishdir.",
      author: 'Malika Raxmonova',
      role: "Ekoturizm yo'riqchisi va amaliyot rahbari",
    },
  },
  {
    id: 'gullar-festivali',
    title: "Xalqaro Gullar Festivali va Shahar Ekskursiyasi",
    category: 'Madaniy',
    district: 'Namangan shahri',
    distanceFromNamDU: '2.5 km',
    durationHours: '3.5 soat',
    imageUrl: '/src/assets/images/route_gullar_festival_1796131998956.jpg',
    imageAlt:
      "Namangan Xalqaro gullar festivali davomida bog' xiyoboni bo'ylab bezatilgan gulli arklar va sayyohlar",
    summary:
      "1961-yildan beri o'tkazilib kelinayotgan va 2018-yildan xalqaro maqom olgan festival doirasida 100 dan ortiq kompozitsiyalar va tarixiy Bobur bog'i bo'ylab shahar turi.",
    historicalContext:
      "Ilk bor Gulzor mahallasida boshlangan festival 65 yillik yubiley ko'lamida may oxiridan iyul boshigacha davom etadi va yiliga 1,5 milliondan ziyod xorijiy mehmonlarni jalb etishda hal qiluvchi o'rin tutadi.",
    excursionStops: [
      "Bobur nomidagi madaniyat va istirohat bog'ining markaziy gul arkasi",
      "Mulla Qirg'iz madrasasi va Xo'ja Amin maqbarasi me'moriy ansambli",
      "Afsonalar vodiysi bog'i va hunarmandlar ko'rgazma pavilyonlari",
    ],
    guideChecklist: [
      "Katta olomon orasida audio-gid (radio-guide) tizimidan foydalanish",
      "Festival davri transport va piyoda o'tish vaqti jadvali",
      "Gulkorlik sulolalari haqida qiziqarli faktlar portfeli",
    ],
    mentorNote: {
      text: "Gullar festivali vaqtida shahar bo'ylab har soatda yangi oqimlar paydo bo'ladi; gid olomonni boshqarish va vaqtni aniq taqsimlash bo'yicha eng yuqori mahoratni aynan shu yerda egallaydi.",
      author: 'Sardorbek Tursunov',
      role: "Sertifikatlangan tarjimon-gid",
    },
  },
];

export const SECONDARY_ROUTES: Omit<FieldRoute, 'imageUrl' | 'imageAlt'>[] = [
  {
    id: 'chust-crafts',
    title: "Chust Pichoqchilik va Do'ppido'zlik Ustaxonalari",
    category: 'Madaniy',
    district: 'Chust tumani',
    distanceFromNamDU: '32 km',
    durationHours: '4 soat',
    summary:
      "Temirchilar mahallasida qo'lda yasaladigan mashhur Chust pichoqlari hamda to'rt qirrali milliy Chust do'ppisi naqshlari ma'nosini tushuntiruvchi hunarmandchilik turi.",
    historicalContext:
      "Chust ustalari yaratgan qora dastali va sadaf qadalgan pichoqlar hamda qalampir nusxali do'ppilar Farg'ona vodiysi madaniy identifikatsiyasining ajralmas ramzi sanaladi.",
    excursionStops: [
      "So'zana va do'ppido'zlik uy-muzeyi",
      "An'anaviy temirchilik bosqoni va pichoq charxlash jarayoni",
      "Mavlono Lutfulloh bog'i va tarixiy chashma",
    ],
    guideChecklist: [
      "Xorijiy sayyohlar uchun pichoqlarni bojxona va avia-bagajda olib chiqish qoidalari",
      "Hunarmandlar bilan master-klass vaqtini oldindan band qilish",
    ],
    mentorNote: {
      text: "Sayyohga Chust pichog'ini sotib olishdan tashqari, uni aviabilet bagajida qonuniy olib ketish tartibini to'g'ri tushuntirish — professional gid mas'uliyatidir.",
      author: 'Dilshodjon Karimov',
      role: "NamDU Turizm kafedrasi katta o'qituvchisi",
    },
  },
  {
    id: 'mulla-qirgiz',
    title: "Mulla Qirg'iz Madrasasi va Xo'ja Amin Maqbarasi",
    category: 'Arxeologiya',
    district: 'Namangan shahri',
    distanceFromNamDU: '4.2 km',
    durationHours: '2.5 soat',
    summary:
      "XX asr boshidagi noyob pishgan g'isht me'morchiligi (Mulla Qirg'iz) va XVIII asr o'ymakor terakota bezaklari (Xo'ja Amin) bo'yicha ziyorat va me'morchilik ekskursiyasi.",
    historicalContext:
      "1910–1912-yillarda usta Mulla Qirg'iz Oxund tomonidan qurilgan madrasa noan'anaviy besh qirrali tarhi bilan Farg'ona vodiysi me'morchiligida alohida o'rin tutadi.",
    excursionStops: [
      "Mulla Qirg'iz madrasasining besh qirrali hovlisi va darsxona gumbazi",
      "Xo'ja Amin maqbarasi peshtoqidagi sirlangan o'ymakor g'isht bezaklari",
      "Eski shahar mahalla hududida choyxona mehmondo'stligi to'xtashi",
    ],
    guideChecklist: [
      "Ziyoratgohlarda kiyinish va suratga olish odobi bo'yicha qisqa brifing",
      "Me'moriy bezaklarning geometrik ma'nosi chizmalari",
    ],
    mentorNote: {
      text: "Mulla Qirg'iz madrasasi talabalarga me'moriy geometriya va mahalliy koshinkorlik maktabini tushuntirish uchun eng yaxshi ochiq darsxonadir.",
      author: 'Nargiza Olimova',
      role: "San'atshunoslik va gidlik bo'yicha ekspert",
    },
  },
  {
    id: 'afsonalar-vodiysi',
    title: 'Afsonalar Vodiysi va Zamonaviy Shahar Turizmi',
    category: 'Madaniy',
    district: 'Namangan shahri',
    distanceFromNamDU: '5.5 km',
    durationHours: '3 soat',
    summary:
      "Markaziy Osiyodagi eng yirik tematik bog' infratuzilmasi, zamonaviy savdo-ko'ngilochar klasteri va oilaviy turizm guruhlariga xizmat ko'rsatish amaliyoti.",
    historicalContext:
      "Namanganda zamonaviy urbanistik turizmning markazi sifatida tashkil etilgan majmua ichki va qo'shni davlatlar sayyohlarining asosiy dam olish maskaniga aylangan.",
    excursionStops: [
      "Milliy hunarmandchilik markazi va amfiteatr maydoni",
      "Zamonaviy akvapark va oilaviy rekreatsiya hududlari",
      "Namangan gastronomik brendlari (Namangan oshi va tandir taomlari) degustatsiyasi",
    ],
    guideChecklist: [
      "Oilaviy va bolali guruhlar bilan vaqt boshqaruvi",
      "Gastronomik turizmda gigiyena va menyu moslashtirish",
    ],
    mentorNote: {
      text: "Zamonaviy turizmda sayyoh faqat qadimiy obidalarni emas, shaharning bugungi hayoti va oilaviy hordiq sifatini ham ko'rishni xohlaydi.",
      author: 'Sardorbek Tursunov',
      role: "Sertifikatlangan tarjimon-gid",
    },
  },
];

export const CERTIFICATION_QUIZ: QuizQuestion[] = [
  {
    id: 'q1',
    category: 'Qonunchilik va Sertifikatlash',
    question:
      "O'zbekiston Respublikasida gidlar, ekskursiya yetakchilari va yo'riqchi-yo'lboshchilarning faoliyati qaysi tartibda amalga oshiriladi?",
    options: [
      "Faqat universitet diplomi asosida ixtiyoriy tartibda",
      "Turizm qo'mitasi huzuridagi sertifikatlash markazi orqali majburiy sertifikat va ID-karta asosida",
      "Mehmonxona ma'muriyatining ichki ruxsatnomasi bilan",
      "Hech qanday rasmiy hujjat talab etilmaydi",
    ],
    correctIndex: 1,
    explanation:
      "“Turizm to'g'risida”gi Qonunga ko'ra, gidlar faoliyati majburiy sertifikat asosida amalga oshiriladi. 2026-yil islohotlari doirasida elektron reyestr va maxsus ID-kartalar to'liq raqamlashtirilgan.",
  },
  {
    id: 'q2',
    category: 'Namangan Arxeologiyasi',
    question:
      "Pop tumanida joylashgan qadimiy Axsikent (Axsikat) shaharchasi tarixda qaysi hunarmandchilik va sanoat sohasi bilan mashhur bo'lgan?",
    options: [
      "Shoyi gilam to'qish va chinni idishlar ishlab chiqarish",
      "Temirchilik san'ati, noyob po'lat eritish va qurolsozlik",
      "Shisha puflash va qog'oz ishlab chiqarish",
      "Kema qurilishi va tuz qazib olish",
    ],
    correctIndex: 1,
    explanation:
      "Miloddan avvalgi III–II asrlarga borib taqaladigan Axsikent Buyuk Ipak yo'lida yuqori sifatli po'lat ishlab chiqarish va pichoq-qurolsozlik markazi sifatida shuhrat qozongan.",
  },
  {
    id: 'q3',
    category: 'Madaniy Tadbirlar',
    question:
      "Namangan Xalqaro gullar festivali ilk bor qachon boshlangan va qachon rasman xalqaro maqomga ega bo'lgan?",
    options: [
      "1991-yilda boshlangan, 2022-yilda xalqaro maqom olgan",
      "1961-yilda Gulzor mahallasida boshlangan, 2018-yildan xalqaro maqomga ega",
      "1975-yilda boshlangan, 2010-yilda xalqaro maqom olgan",
      "2005-yilda Bobur bog'ida boshlangan, 2020-yilda xalqaro maqom olgan",
    ],
    correctIndex: 1,
    explanation:
      "Gullar festivali an'anasi 1961-yil avgustida Namanganning Gulzor mahallasida boshlangan, 2018-yildan esa rasman Xalqaro gullar festivali maqomida o'tkazib kelinmoqda.",
  },
  {
    id: 'q4',
    category: 'Turizm Statistikasi',
    question:
      "Tahliliy hisobotlarga ko'ra, O'zbekistondagi sertifikatlangan gidlarning qariyb necha foizi Toshkent, Samarqand va Buxoroga to'g'ri keladi?",
    options: [
      "Qariyb 35% — barcha hududlarga teng taqsimlangan",
      "Qariyb 82% (45% Toshkent, 22% Samarqand, 15% Buxoro) — vodiyda kadrlar tanqisligi mavjud",
      "Faqat 20% — aksariyat gidlar Farg'ona vodiysida ishlaydi",
      "50% Samarqand va 50% Xiva hissasiga to'g'ri keladi",
    ],
    correctIndex: 1,
    explanation:
      "Respublikadagi sertifikatlangan gidlarning ~82 foizi markaziy shaharlarda jamlangan. Shu bois NamDU Gidlar Akademiyasi aynan Namanganda xorijiy tilli gidlarni tayyorlashda muhim bo'shliqni to'ldiradi.",
  },
  {
    id: 'q5',
    category: 'Imtihon Tuzilmasi',
    question:
      "O'zbekistonda gid sertifikatini olish imtihoni necha bosqichdan iborat va nimalarni tekshiradi?",
    options: [
      "Faqat onlayn anketa to'ldirishdan iborat",
      "Ikki bosqich: test sinovi (tarix, madaniyat, qonunchilik) va og'zaki suhbat (nutq va metodologiya)",
      "Faqat xorijiy tildan yozma insho yozish",
      "3 kunlik tog' marshrutidan o'tishning o'zi kifoya",
    ],
    correctIndex: 1,
    explanation:
      "Sertifikatlash imtihoni test sinovi (O'zbekiston tarixi, arxeologiya, madaniyat, turizm qonunchiligi) hamda og'zaki suhbat (nutq madaniyati va ekskursiya metodikasi) bosqichlaridan iborat.",
  },
];
