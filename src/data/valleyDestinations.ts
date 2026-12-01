export type ValleyRegion = 'Namangan' | "Farg'ona" | 'Andijon';

export type DestinationCategory =
  | 'Arxeologiya'
  | 'Ziyoratgoh'
  | 'Ekoturizm'
  | 'Hunarmandchilik'
  | 'Shahar va Madaniyat';

export interface ValleyDestination {
  id: string;
  name: string;
  region: ValleyRegion;
  district: string;
  category: DestinationCategory;
  distanceFromNamDUKm: number;
  visitMinutes: number;
  bestSeason: string;
  description: string;
  guideTip: string;
}

export interface CuratedRoutePreset {
  id: string;
  title: string;
  durationLabel: string;
  regionFocus: string;
  recommendedSpecialty: 'Madaniy va tarixiy' | 'Tarjimon-gid' | 'Ekoturizm';
  stopIds: string[];
  summary: string;
}

export const VALLEY_DESTINATIONS: ValleyDestination[] = [
  // ========================
  // NAMANGAN VILOYATI (24 ta)
  // ========================
  {
    id: 'nam-axsikent',
    name: 'Axsikent (Axsikat) Arxeologiya Parki',
    region: 'Namangan',
    district: "To'raqo'rg'on tumani",
    category: 'Arxeologiya',
    distanceFromNamDUKm: 38,
    visitMinutes: 150,
    bestSeason: 'Mart – Noyabr',
    description:
      "Miloddan avvalgi III–II asrlarga oid Buyuk Ipak yo'lining qadimiy poytaxti, Damashq po'latiga tenglashtirilgan qurolsozlik markazi va ochiq osmon ostidagi muzey.",
    guideTip:
      "Sirdaryo qirg'og'idagi qazishma xaritalarini va Zahiriddin Muhammad Bobur xotiralaridan parchalarni tayyorlab boring.",
  },
  {
    id: 'nam-ibrat',
    name: 'Ishoqxon Ibrat Majmuasi va Tillar Muzeyi',
    region: 'Namangan',
    district: "To'raqo'rg'on tumani",
    category: 'Shahar va Madaniyat',
    distanceFromNamDUKm: 16,
    visitMinutes: 90,
    bestSeason: 'Yil davomida',
    description:
      "Jadid ma'rifatparvari, shoir, matbaachi va 6 ta til lug'ati muallifi Ishoqxon To'ra Ibrat xotira majmuasi hamda zamonaviy xorijiy tillar maktabi.",
    guideTip:
      "1908-yilda ochilgan «Matbaai Ishoqiya» tarixi xorijiy tillarni o'rganuvchi sayyohlarda katta qiziqish uyg'otadi.",
  },
  {
    id: 'nam-bozor-oxund',
    name: 'Mulla Bozor Oxund Maqbarasi',
    region: 'Namangan',
    district: "To'raqo'rg'on tumani",
    category: 'Ziyoratgoh',
    distanceFromNamDUKm: 18,
    visitMinutes: 60,
    bestSeason: 'Yil davomida',
    description:
      "XVII asrda yashagan yirik mutasavvif va shoir Mulla Bozor Oxund nomi bilan bog'liq viloyatdagi mashhur tarixiy ziyoratgoh.",
    guideTip:
      "Ziyorat odobi va Boborahim Mashrab bilan bog'liq adabiy an'analar haqida qisqa kirish bering.",
  },
  {
    id: 'nam-chodak',
    name: "Chodak Turizm Qishlog'i",
    region: 'Namangan',
    district: 'Pop tumani',
    category: 'Ekoturizm',
    distanceFromNamDUKm: 74,
    visitMinutes: 240,
    bestSeason: 'Aprel – Oktabr',
    description:
      "4000 yillik tarixga ega tog'li turizm qishlog'i. Osma ko'priklar, an'anaviy guvalali hovlilar va oilaviy mehmon uylari klasteri bilan mashhur.",
    guideTip:
      "Mehmon uylarida tushlikni oldindan kelishib qo'ying va tog' so'qmoqlarida qulay poyabzal eslatmasini bering.",
  },
  {
    id: 'nam-yiglamoqchi',
    name: "Chodaksoy va Yig'lamoqchi Buloq",
    region: 'Namangan',
    district: 'Pop tumani',
    category: 'Ekoturizm',
    distanceFromNamDUKm: 78,
    visitMinutes: 120,
    bestSeason: 'May – Sentabr',
    description:
      "Qoyalar orasidan tomchilab chiqadigan Yig'lamoqchi buloq, salqin tog' sharsharalari va Ona-bola qoyasi panoramik nuqtasi.",
    guideTip:
      "Ekoturizm qoidalari va tabiiy buloqlarni asrash bo'yicha qisqa tushuntirish bilan marshrutni boshlang.",
  },
  {
    id: 'nam-uvays-qaroniy',
    name: 'Sulton Uvays Qaroniy Ziyoratgohi',
    region: 'Namangan',
    district: 'Chortoq / Baliqko‘l',
    category: 'Ziyoratgoh',
    distanceFromNamDUKm: 36,
    visitMinutes: 90,
    bestSeason: 'Yil davomida',
    description:
      "Islom olamida mashhur tobe'in Uvays Qaroniy sharafiga barpo etilgan muqaddas ziyoratgoh, shifobaxsh buloqlar va muzey majmuasi.",
    guideTip:
      "Baliqko'l qadamjosidagi baliqlar bilan bog'liq xalq rivoyatlarini ziyoratchilarga tartibli so'zlab bering.",
  },
  {
    id: 'nam-arashan-kollari',
    name: "Arashan Ko'llari va Radon Buloqlari",
    region: 'Namangan',
    district: 'Pop tumani (Chotqol tizmasi)',
    category: 'Ekoturizm',
    distanceFromNamDUKm: 118,
    visitMinutes: 360,
    bestSeason: 'Iyul – Sentabr',
    description:
      "Dengiz sathidan 2700–2900 m balandlikda joylashgan 4 ta alp ko'li (Katta, Kichik, Xo'ja Arashan) hamda 36,7 °C haroratli issiq termal buloqlar.",
    guideTip:
      "Chegara hududi yaqinligi sababli guruh a'zolari uchun maxsus ruxsatnoma va ob-havo jihozlarini kamida 10 kun oldin rasmiylashtiring.",
  },
  {
    id: 'nam-qoraqorgon',
    name: "Qoraqo'rg'on Suv Ombori va Pop Qal'asi",
    region: 'Namangan',
    district: 'Pop tumani',
    category: 'Arxeologiya',
    distanceFromNamDUKm: 52,
    visitMinutes: 90,
    bestSeason: 'Aprel – Oktabr',
    description:
      "Qadimiy Pop (Bob) shahri qal'a qoldiqlari va Qoraqo'rg'on suv ombori atrofidagi sokin tog'oldi kuzatuv maydonlari.",
    guideTip:
      "Axsikentdan Chodak tomon ketayotgan guruhlar uchun qisqa tarixiy to'xtash nuqtasi sifatida juda mos.",
  },
  {
    id: 'nam-chust-pichoq',
    name: 'Chust Pichoqchilik va Do‘ppido‘zlik Ustaxonalari',
    region: 'Namangan',
    district: 'Chust tumani',
    category: 'Hunarmandchilik',
    distanceFromNamDUKm: 32,
    visitMinutes: 120,
    bestSeason: 'Yil davomida',
    description:
      "Mashhur qora dastali, sadaf qadalgan Chust pichoqlari yasaladigan temirchilar mahallasi va qalampir nusxali Chust do'ppisi ustaxonalari.",
    guideTip:
      "Xorijiy sayyohlarga Chust pichog'ini aeroport ro'yxatdan o'tgan bagajida olib chiqish bo'yicha rasmiy sertifikat olish tartibini tushuntiring.",
  },
  {
    id: 'nam-bibi-ona',
    name: 'Bibi Ona (Bibionamozor) Arxeologik Yodgorligi',
    region: 'Namangan',
    district: 'Chust tumani',
    category: 'Arxeologiya',
    distanceFromNamDUKm: 35,
    visitMinutes: 75,
    bestSeason: 'Mart – Noyabr',
    description:
      "Kech bronza davriga (mil. avv. II ming yillik oxiri) mansub qadimiy Chust madaniyati manzilgohi va muqaddas qaynar buloq.",
    guideTip:
      "Arxeologik qatlamlar va ilk dehqonchilik ashyolari haqida vizual sxema ko'rsatish ekskursiyani jonlantiradi.",
  },
  {
    id: 'nam-bibi-naima',
    name: 'Bibi Naima Ona Maqbarasi',
    region: 'Namangan',
    district: 'Chust tumani',
    category: 'Ziyoratgoh',
    distanceFromNamDUKm: 37,
    visitMinutes: 60,
    bestSeason: 'Yil davomida',
    description:
      "Chust hududidagi ko'p asrlik ziyoratgoh va mahalliy me'moriy meros obyekti.",
    guideTip:
      "Chust hunarmandchilik rastalari bilan bitta yarim kunlik marshrutga birlashtirish tavsiya etiladi.",
  },
  {
    id: 'nam-mavlono-lutfulloh',
    name: "Mavlono Lutfulloh Bog'i va Chashmasi",
    region: 'Namangan',
    district: 'Chust shahri',
    category: 'Shahar va Madaniyat',
    distanceFromNamDUKm: 33,
    visitMinutes: 75,
    bestSeason: 'Bahor – Kuz',
    description:
      "Chust shahrining tarixiy markazidagi ko'p asrlik chinorlar, Mavlono Lutfulloh Chustiy qadamjosi va salqin bog' saylgohi.",
    guideTip:
      "Yozgi jaziramada guruh uchun soyali dam olish va choy ichish to'xtashiga eng qulay joy.",
  },
  {
    id: 'nam-on-bir-ahmad',
    name: "O'n Bir Ahmad Ziyoratgohi",
    region: 'Namangan',
    district: 'Kosonsoy tumani',
    category: 'Ziyoratgoh',
    distanceFromNamDUKm: 30,
    visitMinutes: 80,
    bestSeason: 'Yil davomida',
    description:
      "Kosonsoy tumanidagi eng yirik tarixiy ziyorat majmualaridan biri, qadimiy qadamjo va obodonlashtirilgan bog' hududi.",
    guideTip:
      "Ziyorat turizmi guruhlari uchun mahalliy tarixiy manbalarga asoslangan muvozanatli hikoya tayyorlang.",
  },
  {
    id: 'nam-koson-mugtepa',
    name: 'Qadimgi Koson (Mug‘tepa) Xarobalari',
    region: 'Namangan',
    district: 'Kosonsoy tumani',
    category: 'Arxeologiya',
    distanceFromNamDUKm: 32,
    visitMinutes: 90,
    bestSeason: 'Aprel – Oktabr',
    description:
      "Kushon imperiyasi va qadimiy Farg'onaning shimoliy poytaxtlaridan biri bo'lgan Koson shahri ark xarobalari.",
    guideTip:
      "Axsikent va Koson o'rtasidagi tarixiy aloqadorlikni qiyosiy tushuntirish ilmiy sayyohlarga yoqadi.",
  },
  {
    id: 'nam-kosonsoy-sharshara',
    name: "Kosonsoysoy Bo'ylari va Sharsharalar",
    region: 'Namangan',
    district: 'Kosonsoy tumani',
    category: 'Ekoturizm',
    distanceFromNamDUKm: 38,
    visitMinutes: 120,
    bestSeason: 'May – Sentabr',
    description:
      "Kosonsoy daryosi bo'ylab tog'oldi salqin dam olish maskanlari, bog'lar va tabiiy suv sharsharalari.",
    guideTip:
      "Bahorgi toshqin davrida suv sathini hisobga olib xavfsiz kuzatuv maydonchalarini tanlang.",
  },
  {
    id: 'nam-nanay',
    name: "Nanay Etnoturizm Qishlog'i",
    region: 'Namangan',
    district: "Yangiqo'rg'on tumani",
    category: 'Ekoturizm',
    distanceFromNamDUKm: 56,
    visitMinutes: 210,
    bestSeason: 'May – Oktabr',
    description:
      "Chotqol tog'lari etagida joylashgan so'lim qishloq. Olma va yong'oq bog'lari, Podshootasoy bo'ylari va oilaviy dam olish maskanlari.",
    guideTip:
      "Agroturizm va meva terish mavsumida (avgust–sentabr) gastronomik dasturlarni qo'shish juda samarali.",
  },
  {
    id: 'nam-chortoq-sanatoriy',
    name: 'Chortoq Mineral Buloqlari va Kurort Hududi',
    region: 'Namangan',
    district: 'Chortoq tumani',
    category: 'Ekoturizm',
    distanceFromNamDUKm: 24,
    visitMinutes: 120,
    bestSeason: 'Yil davomida',
    description:
      "Yod-bromli va mineral termal suvlari bilan mashhur O'zbekistondagi yetakchi sog'lomlashtirish va tibbiy turizm markazi.",
    guideTip:
      "Tibbiy turizm mehmonlari uchun sanatoriy tarixi va suv tarkibi haqida aniq faktlar bering.",
  },
  {
    id: 'nam-chir-chir-momo',
    name: 'Chir-Chir Momo Ziyoratgohi',
    region: 'Namangan',
    district: 'Chortoq tumani',
    category: 'Ziyoratgoh',
    distanceFromNamDUKm: 29,
    visitMinutes: 60,
    bestSeason: 'Yil davomida',
    description:
      "Chortoq tumanidagi tabarruk ziyorat maskani va mahalliy xalq og'zaki ijodida e'zozlanadigan qadamjo.",
    guideTip:
      "Sulton Uvays Qaroniy va Chortoq kurorti marshrutlari bilan bitta kunga joylashtirish qulay.",
  },
  {
    id: 'nam-qorjintepa',
    name: "Qorjintepa Arxeologik Yodgorligi",
    region: 'Namangan',
    district: "Yangiqo'rg'on tumani",
    category: 'Arxeologiya',
    distanceFromNamDUKm: 44,
    visitMinutes: 75,
    bestSeason: 'Aprel – Oktabr',
    description:
      "Yangiqo'rg'on tog'oldi zonasidagi qadimiy mudofaa tepaligi va ilk o'rta asr manzilgohi qoldiqlari.",
    guideTip:
      "Nanay qishlog'iga yo'l olgan tarix-ekoturizm guruhlari uchun kirish bekatiga mos keladi.",
  },
  {
    id: 'nam-mulla-qirgiz',
    name: "Mulla Qirg'iz Madrasasi",
    region: 'Namangan',
    district: 'Namangan shahri',
    category: 'Shahar va Madaniyat',
    distanceFromNamDUKm: 4,
    visitMinutes: 75,
    bestSeason: 'Yil davomida',
    description:
      "1910–1912-yillarda usta Mulla Qirg'iz Oxund qurgan noyob besh qirrali pishgan g'ishtli madrasa va hunarmandlar markazi.",
    guideTip:
      "Hovlining besh burchakli tarhini sayyohlarga markazda turib tushuntiring — bu Farg'onadagi yagona me'moriy yechim.",
  },
  {
    id: 'nam-xoja-amin',
    name: "Xo'ja Amin Kabriy Maqbarasi",
    region: 'Namangan',
    district: 'Namangan shahri (Chorsu)',
    category: 'Ziyoratgoh',
    distanceFromNamDUKm: 3.5,
    visitMinutes: 60,
    bestSeason: 'Yil davomida',
    description:
      "XVIII asrning ikkinchi yarmida qurilgan, peshtoqi o'ymakor sirlangan terakota bilan bezatilgan nodir me'moriy obida.",
    guideTip:
      "Peshtoqdagi geometrik girih va islimiy naqshlarning g'isht terish uslubini yaqindan ko'rsating.",
  },
  {
    id: 'nam-gullar-bobur',
    name: "Bobur Bog'i va Xalqaro Gullar Festivali",
    region: 'Namangan',
    district: 'Namangan shahri',
    category: 'Shahar va Madaniyat',
    distanceFromNamDUKm: 2.5,
    visitMinutes: 120,
    bestSeason: 'May – Iyul (Festival) · Yil davomida',
    description:
      "1961-yildan beri o'tkaziladigan va 2018-yildan xalqaro maqom olgan Gullar festivalining asosiy maydoni, 100 dan ziyod gul kompozitsiyalari maskani.",
    guideTip:
      "Festival davrida (may–iyul) ertalabki soat 08:00–10:30 oralig'ida sayr uyushtirish suratga tushish va gavjumlikni chetlab o'tish uchun eng qulay.",
  },
  {
    id: 'nam-afsonalar-vodiysi',
    name: 'Afsonalar Vodiysi Tematik Bog‘i',
    region: 'Namangan',
    district: 'Namangan shahri',
    category: 'Shahar va Madaniyat',
    distanceFromNamDUKm: 5.5,
    visitMinutes: 180,
    bestSeason: 'Aprel – Oktabr',
    description:
      "Markaziy Osiyodagi eng yirik zamonaviy ko'ngilochar bog'lardan biri: hunarmandlar markazi, amfiteatr, masjid va oilaviy rekreatsiya klasteri.",
    guideTip:
      "Kechki yoritish va musiqiy favvora vaqtiga moslab kunning ikkinchi yarmiga qo'ying.",
  },
  {
    id: 'nam-mingbuloq-norin',
    name: 'Mingbuloq Aqqum Barxanlari va Norin Sohili',
    region: 'Namangan',
    district: "Mingbuloq / Norin / Uchqo'rg'on",
    category: 'Ekoturizm',
    distanceFromNamDUKm: 42,
    visitMinutes: 150,
    bestSeason: 'Mart – May · Sentabr – Noyabr',
    description:
      "Mingbuloq cho'l tabiat yodgorligi (Aqqum qum tepaliklari) hamda Uchqo'rg'ondagi Tirik Mozor ziyoratgohi va Norin daryosi bo'yi dam olish maskani.",
    guideTip:
      "Cho'l va daryo ekotizimi kontrastini ko'rsatish uchun bahor va kuz fasllari eng qulay.",
  },

  // ========================
  // FARG'ONA VILOYATI (11 ta)
  // ========================
  {
    id: 'fer-xudoyorxon',
    name: "Xudoyorxon Saroyi (O'rdai Xudoyorxon)",
    region: "Farg'ona",
    district: "Qo'qon shahri",
    category: 'Shahar va Madaniyat',
    distanceFromNamDUKm: 92,
    visitMinutes: 120,
    bestSeason: 'Yil davomida',
    description:
      "1871-yilda usta Mir Ubaydullo loyihasi bilan qurilgan Qo'qon xonligining bosh saroyi, serjilo koshinli peshtoqi va o'lkashunoslik muzeyi.",
    guideTip:
      "Dastlabki 119 xona va 7 hovlidan saqlanib qolgan 19 xona rejasini kirish zinapoyasida tushuntiring.",
  },
  {
    id: 'fer-qoqon-jome',
    name: "Qo'qon Jome Masjidi va Amaliy San'at Muzeyi",
    region: "Farg'ona",
    district: "Qo'qon shahri",
    category: 'Shahar va Madaniyat',
    distanceFromNamDUKm: 94,
    visitMinutes: 75,
    bestSeason: 'Yil davomida',
    description:
      "XIX asr boshida Umarxon davrida qurilgan, 98 ta o'ymakor yog'och ustunli ulkan ayvon va 22 metrlik minoraga ega majmua.",
    guideTip:
      "Ustunlarga ishlangan yog'och o'ymakorligi va ship naqshlarining Farg'ona maktabi xususiyatlarini ko'rsating.",
  },
  {
    id: 'fer-daxmai-shoxon',
    name: 'Daxma-i Shoxon Maqbarasi',
    region: "Farg'ona",
    district: "Qo'qon shahri",
    category: 'Ziyoratgoh',
    distanceFromNamDUKm: 95,
    visitMinutes: 50,
    bestSeason: 'Yil davomida',
    description:
      "1825-yilda barpo etilgan Qo'qon xonlari sulolasining oilaviy maqbarasi, mashhur o'ymakor darvozasi va koshin bezaklari bilan tanilgan.",
    guideTip:
      "Modarixon maqbarasi bilan yonma-yon joylashgani sababli ikkalasini bitta piyoda sayrda ko'rsating.",
  },
  {
    id: 'fer-modarixon',
    name: 'Modarixon Maqbarasi',
    region: "Farg'ona",
    district: "Qo'qon shahri",
    category: 'Ziyoratgoh',
    distanceFromNamDUKm: 95,
    visitMinutes: 45,
    bestSeason: 'Yil davomida',
    description:
      "1825-yilda shoira va davlat arbobi Nodirabegim tomonidan onasi xotirasiga bag'ishlab qurdirilgan nafis maqbara.",
    guideTip:
      "Nodirabegim va Uvaysiy ijodidan bir-ikki bayt keltirish guruhga kuchli ta'sir qiladi.",
  },
  {
    id: 'fer-yodgorlik',
    name: '«Yodgorlik» Ipak Fabrikasi',
    region: "Farg'ona",
    district: "Marg'ilon shahri",
    category: 'Hunarmandchilik',
    distanceFromNamDUKm: 78,
    visitMinutes: 105,
    bestSeason: 'Yil davomida',
    description:
      "1983-yildan beri faoliyat yurituvchi mashhur ipakchilik markazi. Pilladan ip tortish, tabiiy bo'yash va qo'lda xonatlas to'qish jarayoni jonli ko'rsatiladi.",
    guideTip:
      "Abrbandi (bulutlarni bog'lash) uslubida ip boyash bosqichini ustaxona ish vaqti (10:00–16:00) da rejalashtiring.",
  },
  {
    id: 'fer-said-ahmadxoja',
    name: "Said Ahmadxo'ja Madrasasi (Hunarmandlar Markazi)",
    region: "Farg'ona",
    district: "Marg'ilon shahri",
    category: 'Hunarmandchilik',
    distanceFromNamDUKm: 77,
    visitMinutes: 75,
    bestSeason: 'Yil davomida',
    description:
      "XIX asr oxirida qurilgan madrasa hovlisida ipak gilamchilik, kashtachilik va adras to'qish ustaxonalari faoliyat yuritadi.",
    guideTip:
      "Sifatli qo'l mehnati matolarini farqlash (ipak va paxta tolasi nisbati) bo'yicha sayyohlarga maslahat bering.",
  },
  {
    id: 'fer-marginoniy',
    name: "Burxoniddin Marg'inoniy Majmuasi",
    region: "Farg'ona",
    district: "Marg'ilon shahri",
    category: 'Ziyoratgoh',
    distanceFromNamDUKm: 79,
    visitMinutes: 60,
    bestSeason: 'Yil davomida',
    description:
      "Mashhur islom huquqshunosi, «Al-Hidoya» asari muallifi Burxoniddin Marg'inoniy xotirasiga bag'ishlangan ramziy maqbara va chillaxona.",
    guideTip:
      "Huquqshunoslik tarixi va Markaziy Osiyo ilmiy uyg'onishi mavzusiga alohida urg'u bering.",
  },
  {
    id: 'fer-rishton-ustaxona',
    name: 'Rishton Kulolchilik Ustaxonalari',
    region: "Farg'ona",
    district: 'Rishton tumani',
    category: 'Hunarmandchilik',
    distanceFromNamDUKm: 105,
    visitMinutes: 120,
    bestSeason: 'Yil davomida',
    description:
      "900 yillik an'anaga ega moviy-zangori ishqor sirli kulolchilik markazi. Usta Alisher Nazirov va boshqa sulolalar ustaxonalarida master-klass.",
    guideTip:
      "Loy tayyorlashdan xumdonda pishirishgacha bo'lgan jarayon hamda o'simlik kuli (ishqor) sirini tushuntiring.",
  },
  {
    id: 'fer-rishton-muzey',
    name: "Rishton An'anaviy Kulolchilik Tarixi Muzeyi",
    region: "Farg'ona",
    district: 'Rishton tumani',
    category: 'Shahar va Madaniyat',
    distanceFromNamDUKm: 106,
    visitMinutes: 60,
    bestSeason: 'Yil davomida',
    description:
      "Rishton kulolchiligining qadimiy laganlari, ko'zalari va mashhur ustalarning noyob asarlari jamlangan muzey.",
    guideTip:
      "Ustaxonalarga kirishdan avval tarixiy naqshlar evolyutsiyasini ko'rish uchun muzeydan boshlang.",
  },
  {
    id: 'fer-shohimardon',
    name: "Shohimardon va Moviy Ko'l (Qulikubbon)",
    region: "Farg'ona",
    district: "Farg'ona tumani (Anklav)",
    category: 'Ekoturizm',
    distanceFromNamDUKm: 138,
    visitMinutes: 300,
    bestSeason: 'May – Sentabr',
    description:
      "Dengiz sathidan 1700 m dan balandda joylashgan tiniq Moviy ko'l, Shohimardonsoy va Hazrat Ali ziyoratgohini o'z ichiga olgan tog'li maskan.",
    guideTip:
      "Qirg'iziston chegarasidan o'tish tartibi uchun guruh a'zolarining amaldagi pasportlari mavjudligini oldindan tekshiring.",
  },
  {
    id: 'fer-quva-fargoniy',
    name: "Al-Farg'oniy Majmuasi va Quva Shahristoni",
    region: "Farg'ona",
    district: "Farg'ona shahri · Quva",
    category: 'Arxeologiya',
    distanceFromNamDUKm: 88,
    visitMinutes: 120,
    bestSeason: 'Mart – Noyabr',
    description:
      "Buyuk astronom Ahmad al-Farg'oniy bog'i, 1895-yilgi viloyat o'lkashunoslik muzeyi hamda Quva shahridagi VII–VIII asr buddaviy ibodatxona xarobalari.",
    guideTip:
      "Quva shahristoni — vodiyda ham islomgacha, ham islomiy davr madaniyatini bir joyda ko'rsatadigan muhim obyekt.",
  },

  // ========================
  // ANDIJON VILOYATI (9 ta)
  // ========================
  {
    id: 'and-bobur-bogi',
    name: "Bobur Nomidagi Yodgorlik Bog'i (Bog'ishamol)",
    region: 'Andijon',
    district: 'Andijon shahri',
    category: 'Shahar va Madaniyat',
    distanceFromNamDUKm: 72,
    visitMinutes: 120,
    bestSeason: 'Yil davomida',
    description:
      "Bog'ishamol adirlaridagi memorial majmua: Bobur va jahon madaniyati muzeyi, ramziy maqbara va shaharga ochiladigan panoramik maydon.",
    guideTip:
      "«Boburnoma»dan Andijon va Farg'ona tasviriga oid parchalar hamda Kobul–Agra tuprog'i tarixini so'zlab bering.",
  },
  {
    id: 'and-jome',
    name: 'Andijon Jome Me’moriy Majmuasi',
    region: 'Andijon',
    district: 'Andijon Eski shahar',
    category: 'Shahar va Madaniyat',
    distanceFromNamDUKm: 68,
    visitMinutes: 80,
    bestSeason: 'Yil davomida',
    description:
      "1885–1892-yillarda bunyod etilgan masjid, 32 metrlik minora va madrasadan iborat vodiydagi eng yirik XIX asr majmualaridan biri.",
    guideTip:
      "1902-yilgi Andijon zilzilasidan omon qolgan minoraning seysmik barqarorlik muhandisligini ta'kidlang.",
  },
  {
    id: 'and-mingtepa',
    name: 'Mingtepa (Ershi) Arxeologik Manzilgohi',
    region: 'Andijon',
    district: 'Marhamat tumani',
    category: 'Arxeologiya',
    distanceFromNamDUKm: 102,
    visitMinutes: 110,
    bestSeason: 'Mart – Noyabr',
    description:
      "Miloddan avvalgi V–IV asrlarga oid qadimiy Dovon (Davan) davlati poytaxti Ershi shahri xarobalari va afsonaviy samoviy tulporlar vatani.",
    guideTip:
      "Xitoy elchisi Chjan Syanning Dovon otlari haqidagi sayohatnomasi bu joyning asosiy tarixiy kalitidir.",
  },
  {
    id: 'and-xonobod',
    name: "Xonobod Tog'li Dam Olish Maskani",
    region: 'Andijon',
    district: 'Xonobod shahri',
    category: 'Ekoturizm',
    distanceFromNamDUKm: 132,
    visitMinutes: 180,
    bestSeason: 'May – Oktabr',
    description:
      "Qoradaryo sohilidagi musaffo havo, «Farg'ona Shveytsariyasi» nomini olgan tog'oldi kurorti, kuzatuv minorasi va Xonobod sanatoriysi.",
    guideTip:
      "Shahar shovqinidan charchagan guruhlar uchun vodiydagi eng salqin yozgi yakuniy nuqta.",
  },
  {
    id: 'and-fozilmon',
    name: "Fozilmon Ota Ko'li va Ziyoratgohi",
    region: 'Andijon',
    district: 'Xonobod yaqini (Qorasuv)',
    category: 'Ekoturizm',
    distanceFromNamDUKm: 136,
    visitMinutes: 90,
    bestSeason: 'Aprel – Oktabr',
    description:
      "Xonobod atrofidagi sokin tabiiy ko'l va an'anaviy ziyoratgoh, ekoturizm hamda oilaviy sayr uchun qulay maskan.",
    guideTip:
      "Xonobod asosiy sayridan so'ng sokin fotografiya to'xtashi sifatida qo'shing.",
  },
  {
    id: 'and-imom-ota',
    name: 'Imom Ota Maqbarasi',
    region: 'Andijon',
    district: "Xo'jaobod tumani",
    category: 'Ziyoratgoh',
    distanceFromNamDUKm: 96,
    visitMinutes: 70,
    bestSeason: 'Yil davomida',
    description:
      "XVIII asrga oid mashhur tarixiy-diniy ziyoratgoh va tog' etagidagi obod qadamjo.",
    guideTip:
      "Andijon–Xonobod yo'nalishida qisqa ma'naviy-ma'rifiy to'xtash sifatida juda qulay.",
  },
  {
    id: 'and-xovuskon',
    name: "Xovuskon Ota Ziyoratgohi va G'orlari",
    region: 'Andijon',
    district: 'Paxtaobod tumani',
    category: 'Ziyoratgoh',
    distanceFromNamDUKm: 64,
    visitMinutes: 90,
    bestSeason: 'Aprel – Oktabr',
    description:
      "Uchko'za qishlog'idagi qadimiy tepaliklar, tabiiy g'orlar va shifobaxsh mineral buloqlarga ega maskan.",
    guideTip:
      "Namangandan Uchqo'rg'on orqali Andijonga o'tuvchi marshrutlarda yo'l-yo'lakay kiritish mumkin.",
  },
  {
    id: 'and-yunusali-dorboz',
    name: 'Yunusali Ota Dorbozlar Sulolasi Etnomaskani',
    region: 'Andijon',
    district: 'Marhamat tumani',
    category: 'Hunarmandchilik',
    distanceFromNamDUKm: 104,
    visitMinutes: 120,
    bestSeason: 'Aprel – Oktabr',
    description:
      "Ochiq osmon ostidagi milliy sirk va dorbozlik san'ati markazi, hunarmandchilik hovlisi va gastronomik dasturlar.",
    guideTip:
      "Jonli dorbozlik tomoshasi vaqtini guruh kelishidan kamida 2 kun oldin sulola bilan kelishib oling.",
  },
  {
    id: 'and-beshqahramon-shahrixon',
    name: 'Beshqahramon Ziyoratgohi va Shahrixon Hunarmandlari',
    region: 'Andijon',
    district: 'Shahrixon / Asaka',
    category: 'Hunarmandchilik',
    distanceFromNamDUKm: 66,
    visitMinutes: 90,
    bestSeason: 'Yil davomida',
    description:
      "Shahrixonning qadimiy pichoqchilik va do'ppido'zlik rastalari hamda viloyatdagi tarixiy Beshqahramon qadamjosi.",
    guideTip:
      "Chust va Shahrixon pichoqchilik maktablari o'rtasidagi naqsh va shakl farqlarini taqqoslab ko'rsating.",
  },
];

export const CURATED_MARSHRUTS: CuratedRoutePreset[] = [
  {
    id: 'preset-namangan-gold',
    title: 'Namangan Oltin Halqasi (1 kunlik klassik tur)',
    durationLabel: '1 kun · ~8 soat',
    regionFocus: 'Namangan shahri · To‘raqo‘rg‘on · Chust',
    recommendedSpecialty: 'Madaniy va tarixiy',
    stopIds: [
      'nam-mulla-qirgiz',
      'nam-xoja-amin',
      'nam-ibrat',
      'nam-axsikent',
      'nam-chust-pichoq',
    ],
    summary:
      "NamDUdan boshlab shahar me'morchiligi, Ibrat muzeyi, qadimiy Axsikent poytaxti va Chust temirchilar mahallasini bog'lovchi eng talabgir bir kunlik marshrut.",
  },
  {
    id: 'preset-pop-eco',
    title: "Pop–Chodak–Arashan Tog' va Ekoturizm Ekspeditsiyasi",
    durationLabel: '2 kun · Ekoturizm',
    regionFocus: 'Pop tumani · Chotqol tizmasi',
    recommendedSpecialty: 'Ekoturizm',
    stopIds: [
      'nam-qoraqorgon',
      'nam-chodak',
      'nam-yiglamoqchi',
      'nam-arashan-kollari',
    ],
    summary:
      "Chodak qishlog'idagi oilaviy mehmon uylarida tunash va Arashan muzlik ko'llari hamda termal radon buloqlariga chiqish bo'yicha to'liq tog' turi.",
  },
  {
    id: 'preset-namangan-ziyorat',
    title: "Namangan Ziyorat va Sog'lomlashtirish Halqasi",
    durationLabel: '1 kun · ~7 soat',
    regionFocus: 'Kosonsoy · Yangiqo‘rg‘on · Chortoq',
    recommendedSpecialty: 'Madaniy va tarixiy',
    stopIds: [
      'nam-on-bir-ahmad',
      'nam-koson-mugtepa',
      'nam-nanay',
      'nam-chortoq-sanatoriy',
      'nam-uvays-qaroniy',
    ],
    summary:
      "Shimoliy Namangan bo'ylab Kosonsoy arxeologiyasi, Nanay tabiati, Chortoq mineral buloqlari va Sulton Uvays Qaroniy ziyoratgohini qamrab oladi.",
  },
  {
    id: 'preset-vodiy-grand',
    title: "Buyuk Vodiy Halqasi: Namangan – Farg'ona – Andijon",
    durationLabel: '3 kun · Xalqaro tarjimon-gid',
    regionFocus: "Namangan · Qo'qon · Marg'ilon · Rishton · Andijon",
    recommendedSpecialty: 'Tarjimon-gid',
    stopIds: [
      'nam-axsikent',
      'fer-xudoyorxon',
      'fer-rishton-ustaxona',
      'fer-yodgorlik',
      'and-bobur-bogi',
      'and-mingtepa',
      'nam-afsonalar-vodiysi',
    ],
    summary:
      "Farg'ona vodiysining uchta viloyatidagi asosiy Ipak yo'li shaharlari, ipak-kulolchilik ustaxonalari va Bobur merosini qamrab oluvchi uch kunlik grand-tur.",
  },
];
