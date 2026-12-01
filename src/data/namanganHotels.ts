export type HotelCategory =
  | 'Biznes va 4★'
  | 'Butik va Plaza'
  | 'Shahar mehmonxonasi'
  | 'Sanatoriya va Dam olish'
  | 'Mehmon uyi';

export interface NamanganHotel {
  id: string;
  name: string;
  category: HotelCategory;
  district: string;
  address: string;
  summary: string;
  practicumRoles: string[];
  languagesFocus: string[];
}

export const NAMANGAN_HOTELS: NamanganHotel[] = [
  {
    id: 'leore-hotel',
    name: 'Leore Hotel',
    category: 'Butik va Plaza',
    district: 'Namangan shahri',
    address: "Obi-Hayot MFY, Hamroh ko'chasi, 77-uy",
    summary:
      "Namangan shahrining qulay qismida joylashgan zamonaviy mehmonxona. Xorijiy va mahalliy sayyohlar uchun shinam xonalar, nonushta va tezkor resepshn xizmatini taqdim etadi.",
    practicumRoles: ['Front Office (Resepshn)', 'Bronlash va OTA tizimlari', 'Mehmon kutish'],
    languagesFocus: ["O'zbek", 'Ingliz', 'Rus'],
  },
  {
    id: 'reikartz-namangan',
    name: 'Reikartz Namangan',
    category: 'Biznes va 4★',
    district: 'Namangan shahri',
    address: "Nodim Namangoniy ko'chasi, 12-uy (sobiq Musavvir o'rni)",
    summary:
      "Xalqaro Reikartz Hotel Group tarmog'i standartlari asosida boshqariladigan tarmoq mehmonxonasi. Korporativ servis, konferens-xizmat va xalqaro mehmonxona boshqaruvi bo'yicha kuchli amaliyot bazasi.",
    practicumRoles: ['Xalqaro resepshn standarti', 'F&B va restoran servisi', 'Korporativ bronlash'],
    languagesFocus: ["O'zbek", 'Ingliz', 'Rus'],
  },
  {
    id: 'milliy-hotel',
    name: 'Milliy Hotel',
    category: 'Shahar mehmonxonasi',
    district: 'Namangan shahri',
    address: "Kosonsoy ko'chasi, Namangan shahri",
    summary:
      "Milliy mehmondo'stlik ruhi va zamonaviy apartament qulayliklarini uyg'unlashtirgan mehmonxona. Terrasa, bepul Wi-Fi, nonushta va oilaviy sayyohlar uchun qulay xonalarga ega.",
    practicumRoles: ['Mehmonxona administratori', 'Housekeeping nazorati', 'Gid-hamrohlik'],
    languagesFocus: ["O'zbek", 'Rus', 'Ingliz'],
  },
  {
    id: 'grand-sherdor-boutique',
    name: 'Grand Sherdor Boutique Hotel',
    category: 'Butik va Plaza',
    district: 'Namangan shahri',
    address: "Amir Temur ko'chasi, 1-uy",
    summary:
      "Shahar markazida joylashgan nufuzli butik-mehmonxona. Nafis interyer, individual mehmon xizmati va xorijiy delegatsiyalarni qabul qilish madaniyati bilan ajralib turadi.",
    practicumRoles: ['Butik servis va konsyerj', 'Delegatsiyalar kutib olish', 'Resepshn'],
    languagesFocus: ["O'zbek", 'Ingliz', 'Rus'],
  },
  {
    id: 'shedevr-plaza',
    name: 'Shedevr Plaza Hotel',
    category: 'Butik va Plaza',
    district: 'Namangan shahri',
    address: "Boburshoh ko'chasi, 8-B uy",
    summary:
      "Namangan shahri Boburshoh ko'chasida joylashgan zamonaviy plaza-mehmonxona. Talabalar uchun darsdan bo'sh vaqtda amaliyotga qatnashishga qulay hamkor maskanlardan biri.",
    practicumRoles: ['Front Office amaliyoti', 'Bronlash menejmenti', 'Turistik axborot burchagi'],
    languagesFocus: ["O'zbek", 'Ingliz', 'Rus'],
  },
  {
    id: 'zafar-plaza',
    name: 'Zafar Plaza Hotel',
    category: 'Butik va Plaza',
    district: 'Namangan shahri',
    address: 'Namangan shahri markazi',
    summary:
      "Biznes tashriflar va turistik guruhlar uchun mo'ljallangan zamonaviy plaza mehmonxonasi. Keng xonalar, tadbir zallari va yuqori darajadagi mijozlar xizmati bilan mashhur.",
    practicumRoles: ['Resepshn va ro‘yxatga olish', 'Tadbirlar koordinatsiyasi', 'Mehmonxona marketingi'],
    languagesFocus: ["O'zbek", 'Rus', 'Ingliz'],
  },
  {
    id: 'davr-hotel',
    name: 'DAVR Hotel',
    category: 'Shahar mehmonxonasi',
    district: 'Namangan shahri',
    address: 'Namangan shahri hududi',
    summary:
      "Tashrif buyuruvchilar va xizmat safaridagi mehmonlar orasida ommabop shahar mehmonxonasi. Qulay joylashuv, tezkor check-in/check-out va asosiy turistik xizmatlarni taklif etadi.",
    practicumRoles: ['Tezkor ro‘yxatga olish', 'Navbatchi administrator', 'Housekeeping'],
    languagesFocus: ["O'zbek", 'Rus'],
  },
  {
    id: 'akhsikent-hotel',
    name: 'Akhsikent Hotel',
    category: 'Biznes va 4★',
    district: 'Namangan shahri',
    address: "Shimoliy halqa yo'li, Namangan shahri",
    summary:
      "4 yulduzli yirik biznes va konferens mehmonxonasi. Fitnes markazi, SPA va basseynlar, katta konferens-zallar hamda xalqaro delegatsiyalar uchun to'liq infratuzilmaga ega.",
    practicumRoles: ['4★ Front Desk amaliyoti', 'Konferens va MICE servisi', 'SPA va F&B boshqaruvi'],
    languagesFocus: ["O'zbek", 'Ingliz', 'Rus', 'Koreys'],
  },
  {
    id: 's-namangan-hotel',
    name: 'S-Namangan Hotel',
    category: 'Shahar mehmonxonasi',
    district: 'Namangan shahri',
    address: 'Namangan shahri markaziy qismi',
    summary:
      "Ixcham va shinam shahar mehmonxonasi. Sayyohlik agentliklari bilan ishlash, guruhli bronlash va mahalliy ekskursiyalarni tavsiya qilish bo'yicha yaxshi amaliyot maydoni.",
    practicumRoles: ['Bronlash operatori', 'Ekskursiya maslahatchisi', 'Resepshn'],
    languagesFocus: ["O'zbek", 'Rus', 'Ingliz'],
  },
  {
    id: 'imran-palace-hotel',
    name: 'Imran Palace Hotel',
    category: 'Butik va Plaza',
    district: 'Namangan shahri',
    address: 'Namangan shahri',
    summary:
      "Zamonaviy standartdagi xonalar, restoran va mehmonlar uchun qulay servisga ega saroy uslubidagi mehmonxona.",
    practicumRoles: ['Mehmon kutish va resepshn', 'Restoran va banket xizmati', 'Mijozlar bilan ishlash'],
    languagesFocus: ["O'zbek", 'Rus', 'Ingliz'],
  },
  {
    id: 'buyuk-ipak-yoli-hotel',
    name: "Buyuk Ipak Yo'li Hotel",
    category: 'Shahar mehmonxonasi',
    district: 'Namangan shahri',
    address: 'Namangan shahri',
    summary:
      "Buyuk Ipak yo'li bo'ylab sayohat qiluvchi sayyohlik guruhlari uchun moslashtirilgan mehmonxona. Gidlar va haydovchilar logistikasi bilan ishlash ko'nikmasini o'rgatadi.",
    practicumRoles: ['Turistik guruhlarni joylashtirish', 'Gidlar bilan koordinatsiya', 'Resepshn'],
    languagesFocus: ["O'zbek", 'Ingliz', 'Rus', 'Xitoy'],
  },
  {
    id: 'azor-hotel',
    name: 'Azor Hotel',
    category: 'Shahar mehmonxonasi',
    district: 'Namangan shahri',
    address: 'Namangan shahri',
    summary:
      "Namangan shahrida faoliyat yurituvchi zamonaviy mehmonxona. Mehmondo'stlik etikasi, telefon orqali bronlash va kunlik hisobot yuritish amaliyoti uchun mos.",
    practicumRoles: ['Front Office', 'Mijozlar aloqasi', 'Bronlash nazorati'],
    languagesFocus: ["O'zbek", 'Rus'],
  },
  {
    id: 'oydin-plaza-hotel',
    name: 'Oydin Plaza Hotel',
    category: 'Butik va Plaza',
    district: 'Namangan shahri',
    address: "Amir Temur ko'chasi (Vokzal va Afsonalar vodiysi yaqinida)",
    summary:
      "3 yulduzli mashhur plaza-mehmonxona. Temir yo'l vokzali va Afsonalar vodiysi bog'iga yaqinligi sababli sayyohlar oqimi yuqori bo'lib, intensiv amaliyot uchun juda qulay.",
    practicumRoles: ['3★ Resepshn va kassa', 'Vokzal transfer koordinatsiyasi', 'Restoran nonushta servisi'],
    languagesFocus: ["O'zbek", 'Ingliz', 'Rus'],
  },
  {
    id: 'istiqlol-hotel',
    name: 'Istiqlol Hotel',
    category: 'Shahar mehmonxonasi',
    district: 'Namangan shahri',
    address: 'Namangan shahri markazi',
    summary:
      "Standartdan lyuksgacha turli toifadagi xonalarni taklif qiluvchi shahar mehmonxonasi. Xona fondi boshqaruvi va mehmonlar so'rovini tezkor hal etish bo'yicha amaliy tajriba beradi.",
    practicumRoles: ['Xona fondi menejmenti', 'Resepshn', 'Mehmon servisi'],
    languagesFocus: ["O'zbek", 'Rus', 'Ingliz'],
  },
  {
    id: 'chorsu-hotel',
    name: 'Chorsu Hotel',
    category: 'Shahar mehmonxonasi',
    district: 'Namangan shahri',
    address: "Uychi ko'chasi (Chorsu bozori yaqinida)",
    summary:
      "Tarixiy Chorsu bozori va Mulla Qirg'iz madrasasiga yaqin hududda joylashgan mehmonxona. Eski shahar bo'ylab piyoda ekskursiya va shahar turizmi uchun strategik nuqta.",
    practicumRoles: ['Shahar ekskursiyasi gidi', 'Resepshn', 'Mahalliy sayyohlarga xizmat'],
    languagesFocus: ["O'zbek", 'Rus', 'Ingliz'],
  },
  {
    id: 'turkiston-hotel',
    name: 'Turkiston Hotel',
    category: 'Shahar mehmonxonasi',
    district: 'Namangan shahri',
    address: 'Namangan shahri',
    summary:
      "Hududlararo sayyohlar va ishbilarmonlar uchun xizmat ko'rsatuvchi mehmonxona. Sayohat marshrutlari va transport xizmatlari bo'yicha ma'lumot berish amaliyotiga mos.",
    practicumRoles: ['Administrator yordamchisi', 'Bronlash', 'Axborot xizmati'],
    languagesFocus: ["O'zbek", 'Rus'],
  },
  {
    id: 'musavvir-hotel',
    name: 'Musavvir Hotel',
    category: 'Shahar mehmonxonasi',
    district: 'Namangan shahri',
    address: "Nodim Namangoniy ko'chasi hududi",
    summary:
      "Namangan mehmondo'stlik maktabining uzoq yillik an'analariga ega klassik shahar mehmonxonasi nomi bilan tanilgan maskan. Sayyohlar bilan klassik uslubda ishlash tajribasini beradi.",
    practicumRoles: ['Klassik mehmonxona xizmati', 'Arxiv va hujjatlashtirish', 'Resepshn'],
    languagesFocus: ["O'zbek", 'Rus'],
  },
  {
    id: 'orzu-hotel',
    name: 'Orzu Hotel',
    category: 'Shahar mehmonxonasi',
    district: 'Namangan shahri',
    address: 'Namangan shahri',
    summary:
      "Oilaviy mehmonlar va individual sayohatchilar uchun qulay narx va shinam muhitni taklif qiluvchi shahar mehmonxonasi.",
    practicumRoles: ['Oilaviy mehmonlar servisi', 'Resepshn', 'Housekeeping'],
    languagesFocus: ["O'zbek", 'Rus'],
  },
  {
    id: 'bazarino-hotel',
    name: 'Bazarino Hotel',
    category: 'Butik va Plaza',
    district: 'Namangan shahri',
    address: 'Obi-Hayot MFY (Aeroport va markaz oralig‘i)',
    summary:
      "Namangan xalqaro aeroportiga yaqin joylashgan zamonaviy mehmonxona va restoran majmuasi. Aviayo'lovchilar va xorijiy mehmonlarni tezkor kutib olish amaliyoti uchun ayni muddao.",
    practicumRoles: ['Aeroport transfer va kutish', 'Zamonaviy resepshn', 'Restoran servisi'],
    languagesFocus: ["O'zbek", 'Ingliz', 'Rus'],
  },
  {
    id: 'kok-saroy-grand',
    name: "Ko'k Saroy Grand",
    category: 'Biznes va 4★',
    district: 'Namangan shahri',
    address: '5-kichik nohiya, 111-uy',
    summary:
      "3 yulduzli keng ko'lamli mehmonxona majmuasi. Avtoturargoh, yuqori tezlikdagi Wi-Fi, mehmonlarni guruh bo'lib joylashtirish va sifat nazorati amaliyotlarini taklif etadi.",
    practicumRoles: ['Grand-resepshn amaliyoti', 'Guruhli check-in', 'Sifat nazorati'],
    languagesFocus: ["O'zbek", 'Rus', 'Ingliz'],
  },
  {
    id: 'versal-n-plaza',
    name: 'Versal-n Plaza',
    category: 'Butik va Plaza',
    district: 'Namangan shahri',
    address: "Islom Karimov ko'chasi, Namangan shahri",
    summary:
      "Islom Karimov ko'chasida joylashgan zamonaviy mehmonxona va dam olish maskani. Tadbirlar o'tkazish, yuqori darajadagi ovqatlanish va xonalar servisi bo'yicha amaliyot imkonini beradi.",
    practicumRoles: ['Plaza resepshn', 'F&B va tadbir menejmenti', 'VIP mehmonlar xizmati'],
    languagesFocus: ["O'zbek", 'Ingliz', 'Rus'],
  },
  {
    id: 'ali-hotel',
    name: 'Ali Hotel',
    category: 'Shahar mehmonxonasi',
    district: 'Namangan shahri',
    address: 'Namangan shahri',
    summary:
      "Tezkor xizmat ko'rsatishga ixtisoslashgan ixcham mehmonxona. Kichik mehmonxona boshqaruvining barcha jarayonlarini bir vaqtda o'rganmoqchi bo'lgan talabalar uchun qulay.",
    practicumRoles: ['Universal administrator', 'Onlayn bronlash', 'Mehmon kutib olish'],
    languagesFocus: ["O'zbek", 'Rus'],
  },
  {
    id: 'park-aparthotel',
    name: 'Park Aparthotel',
    category: 'Butik va Plaza',
    district: 'Namangan shahri',
    address: 'Namangan shahri (Bog‘ hududi yaqinida)',
    summary:
      "Uzoq muddatli yashash va oilaviy sayohatlar uchun mo'ljallangan apart-mehmonxona. Apartament tizimidagi mehmondo'stlik va uzoq muddatli shartnomalar bilan ishlashni o'rgatadi.",
    practicumRoles: ['Apartament menejmenti', 'Uzoq muddatli bronlash', 'Mijozlar servisi'],
    languagesFocus: ["O'zbek", 'Ingliz', 'Rus'],
  },
  {
    id: 'chust-hotel',
    name: 'Chust Hotel',
    category: 'Shahar mehmonxonasi',
    district: 'Chust tumani',
    address: 'Chust tumani markazi',
    summary:
      "Chust pichoqchiligi, do'ppido'zlik ustaxonalari va Mavlono Lutfulloh bog'iga keluvchi sayyohlar uchun asosiy tayanch mehmonxona. Tuman hunarmandchilik turizmi bilan bevosita bog'liq.",
    practicumRoles: ['Hunarmandchilik turi gidi', 'Tuman resepshn xizmati', 'Sayyohlik logistikasi'],
    languagesFocus: ["O'zbek", 'Rus', 'Ingliz'],
  },
  {
    id: 'chevrolet-hotel',
    name: 'Chevrolet Hotel',
    category: 'Shahar mehmonxonasi',
    district: 'Namangan viloyati',
    address: "Asosiy yo'l yoqasi, Namangan hududi",
    summary:
      "Avtoturistlar, yo'lovchi guruhlar va tranzit mehmonlar uchun mo'ljallangan qulay mehmonxona. Tezkor xizmat ko'rsatish va yo'l bo'yi turizmi servisini o'rganish uchun qulay.",
    practicumRoles: ['Avto-turizm va tranzit servisi', 'Navbatchi administrator', 'Bronlash'],
    languagesFocus: ["O'zbek", 'Rus'],
  },
  {
    id: 'shoxona-hotel',
    name: 'Shoxona Hotel',
    category: 'Shahar mehmonxonasi',
    district: 'Namangan shahri',
    address: 'Namangan shahri',
    summary:
      "Sharqona uslubda bezatilgan va mehmon kutish marosimlariga e'tibor qaratadigan mehmonxona. Milliy mehmondo'stlik protokollarini amalda qo'llash imkonini beradi.",
    practicumRoles: ['Milliy mehmon kutish servisi', 'F&B nazorati', 'Resepshn'],
    languagesFocus: ["O'zbek", 'Rus'],
  },
  {
    id: 'sharq-hotel',
    name: 'Sharq Hotel',
    category: 'Shahar mehmonxonasi',
    district: 'Namangan shahri',
    address: 'Namangan shahri',
    summary:
      "Mahalliy va qo'shni davlatlardan keluvchi sayyohlarni qabul qiluvchi mehmonxona. Guruhli ekskursiyalar va shahar bo'ylab transport bog'lamalarini tashkil etishga yordam beradi.",
    practicumRoles: ['Guruhlar koordinatsiyasi', 'Resepshn', 'Gid-hamrohlik'],
    languagesFocus: ["O'zbek", 'Rus', 'Ingliz'],
  },
  {
    id: 'andalus-hotel',
    name: 'Andalus Hotel',
    category: 'Shahar mehmonxonasi',
    district: "To'raqo'rg'on tumani",
    address: "Naymancha MFY, To'raqo'rg'on tumani",
    summary:
      "To'raqo'rg'on tumanida joylashgan sokin mehmonxona va dam olish maskani. Axsikent arxeologiya parki hamda Is'hoqxon Ibrat majmuasiga keluvchi sayyohlar uchun qulay joylashuvga ega.",
    practicumRoles: ['Axsikent-Ibrat turi koordinatsiyasi', 'Resepshn', 'Mehmon kutib olish'],
    languagesFocus: ["O'zbek", 'Ingliz', 'Rus'],
  },
  {
    id: 'shahand-sanatorium',
    name: 'Shahand Sanatorium',
    category: 'Sanatoriya va Dam olish',
    district: "To'raqo'rg'on tumani",
    address: "Kosonsoy daryosi havzasi, Shaxand hududi (943 m balandlik)",
    summary:
      "Balneologik va sog'lomlashtirish turizmi maskani. Mineral suv manbalari, toza tog'oldi havosi va davolash-reabilitatsiya dasturlari orqali tibbiy turizm servisini o'rganish uchun noyob baza.",
    practicumRoles: ['Tibbiy-sog‘lomlashtirish turizmi', 'Kurort registraturasi', 'Dam oluvchilar servisi'],
    languagesFocus: ["O'zbek", 'Rus', 'Ingliz'],
  },
  {
    id: 'norin-hotel',
    name: 'Norin Hotel',
    category: 'Shahar mehmonxonasi',
    district: 'Norin tumani',
    address: 'Norin tumani markazi',
    summary:
      "Norin daryosi havzasi va tuman hududidagi sayyohlar hamda ishbilarmonlar uchun xizmat ko'rsatuvchi mahalliy mehmonxona.",
    practicumRoles: ['Tuman mehmonxona administratori', 'Bronlash', 'Hududiy turizm axboroti'],
    languagesFocus: ["O'zbek", 'Rus'],
  },
  {
    id: 'nurrayhon',
    name: 'Nurrayhon',
    category: 'Sanatoriya va Dam olish',
    district: 'Namangan viloyati',
    address: 'Namangan viloyati dam olish hududi',
    summary:
      "Oilaviy hordiq chiqarish, milliy taomlar va tabiat qo'ynida dam olish xizmatlarini ko'rsatuvchi maskan. Dam olish maskanlarini boshqarish amaliyoti uchun qulay.",
    practicumRoles: ['Dam olish maskani servisi', 'Mehmon dasturlarini tashkil etish', 'F&B'],
    languagesFocus: ["O'zbek", 'Rus'],
  },
  {
    id: 'oxu-mehmon-uyi',
    name: 'Oxu Dam olish mehmon uyi',
    category: 'Mehmon uyi',
    district: 'Namangan viloyati',
    address: "Tabiat va tog'oldi dam olish hududi",
    summary:
      "Tabiat bag'rida sokin dam olish va oilaviy ekoturizm uchun mo'ljallangan mehmon uyi. Oilaviy mehmon uyi (guest house) biznesini yuritish ko'nikmalarini beradi.",
    practicumRoles: ['Oilaviy mehmon uyi boshqaruvi', 'Ekoturizm yo‘riqchiligi', 'Milliy mehmondo‘stlik'],
    languagesFocus: ["O'zbek", 'Ingliz', 'Rus'],
  },
  {
    id: 'sohil-boyi-mehmon-uylari',
    name: "Sohil bo'yi mehmon uylari",
    category: 'Mehmon uyi',
    district: 'Namangan viloyati',
    address: "Daryo va soy bo'yi sayyohlik zonasi",
    summary:
      "Suv bo'yida joylashgan oilaviy mehmon uylari majmuasi. Yozgi mavsumda ichki va tashqi sayyohlar oqimi yuqori bo'lib, ekoturizm va servis amaliyoti uchun juda mos.",
    practicumRoles: ['Sohil bo‘yi dam olish koordinatsiyasi', 'Mehmon uyi xizmati', 'Ekskursiya'],
    languagesFocus: ["O'zbek", 'Rus', 'Ingliz'],
  },
  {
    id: 'nodirahon-mehmon-uylari',
    name: 'Nodirahon mehmon uylari',
    category: 'Mehmon uyi',
    district: 'Namangan viloyati',
    address: 'Namangan viloyati mahalla turizm hududi',
    summary:
      "An'anaviy o'zbek xonadoni muhiti, milliy taomlar tayyorlash mahorat darslari va samimiy mehmondo'stlikni taqdim etuvchi oilaviy mehmon uylari tarmog'i.",
    practicumRoles: ['Gastro-turizm va master-klass', 'Xorijiy mehmonlarga tarjimonlik', 'Guest House servisi'],
    languagesFocus: ["O'zbek", 'Ingliz', 'Rus'],
  },
];
