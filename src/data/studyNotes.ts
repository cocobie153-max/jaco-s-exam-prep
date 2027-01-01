import type { StudyTopicNote } from '../types';
import { EXTENDED_STUDY_NOTES } from './studyNotesExtended';

export const STUDY_NOTES: StudyTopicNote[] = [
  // General English
  {
    id: 'note-eng-1',
    subject: 'General English',
    title: 'Tenses & Subject-Verb Agreement',
    summary: 'Master the 12 English tenses and core singular/plural verb rules frequently tested in HSLC-level police exams.',
    summaryMizo: 'English grammar-a Tense 12 te leh Singular/Plural verb hman dan dik hi exam-a zawhna chhuak tam ber pawl a ni.',
    summaryHindi: 'अंग्रेज़ी व्याकरण के 12 काल (Tenses) और Subject-Verb Agreement के नियम परीक्षा में सबसे ज़्यादा पूछे जाते हैं।',
    keyPoints: [
      'Singular subject takes singular verb (is, was, has, goes); plural subject takes plural verb (are, were, have, go).',
      'Words like "Each", "Everyone", "Neither", "Either", and "Nobody" always take a singular verb.',
      'With "Since" (point of time, e.g., since 2020) and "For" (duration, e.g., for 3 hours), use Present/Past Perfect Continuous tense.',
      'With "Neither...nor" and "Either...or", the verb agrees with the subject closest to it.',
    ],
    formulasOrShortcuts: [
      'Simple Present: Subject + V1(s/es) + Object (universal truths, habits)',
      'Present Continuous: is/am/are + V-ing',
      'Past Perfect before Simple Past: had + V3 ... before ... V2',
    ],
    priority: 'High Probability',
  },
  {
    id: 'note-eng-2',
    subject: 'General English',
    title: 'Articles, Prepositions & Modals',
    summary: 'High-accuracy rules for a/an/the, in/on/at/by/for/since, and polite/obligation modals.',
    summaryMizo: 'Vowel sound hmaah "an", consonant sound hmaah "a" hman tur; thil hriat sa leh chhuah khat bikah "the" hman tur a ni.',
    summaryHindi: 'स्वर ध्वनि (vowel sound) से पहले "an", व्यंजन ध्वनि से पहले "a", और निश्चित वस्तु के पहले "the" का प्रयोग करें।',
    keyPoints: [
      'Choose "a" or "an" by SOUND, not spelling: an hour, an honest man, an MLA; a university, a European, a one-rupee note.',
      'Time prepositions: AT for exact time (at 9 AM), ON for days/dates (on Monday, on 16 January), IN for months/years/seasons (in 2027).',
      'Fixed prepositions: fond of, good at, afraid of, senior to, prefer tea to coffee, angry with (person) / angry at (thing).',
    ],
    formulasOrShortcuts: [
      'Place: AT (small spot) → IN (city/country) | Surface: ON | Motion inside: INTO',
      'Comparison words ending in -ior (senior, junior, superior, inferior) take "to", never "than".',
    ],
    priority: 'High Probability',
  },
  {
    id: 'note-eng-3',
    subject: 'General English',
    title: 'Active/Passive Voice & Direct/Indirect Speech',
    summary: 'Quick transformation rules for converting sentences accurately without changing tense meaning.',
    summaryMizo: 'Active leh Passive voice thlaknaah object chu subject-ah a insawn a, verb chu V3 (past participle)-ah a inthlak reng thin.',
    summaryHindi: 'Active से Passive बनाते समय Object, Subject बन जाता है और मुख्य क्रिया हमेशा Third Form (V3) में रहती है।',
    keyPoints: [
      'Every Passive Voice sentence uses a form of "be" (is/am/are/was/were/been/being) + Past Participle (V3).',
      'In Indirect Speech, if reporting verb is past ("said"), present tense changes to past (is→was, will→would, can→could).',
      'Time words shift in Indirect Speech: today→that day, tomorrow→the next day, yesterday→the previous day, now→then.',
    ],
    formulasOrShortcuts: [
      'Passive Simple Past: was/were + V3 + by + doer',
      'Passive Continuous: is/am/are/was/were + being + V3',
      'Passive Perfect: has/have/had + been + V3',
    ],
    priority: 'Repeated Topic',
  },

  // Mathematics
  {
    id: 'note-math-1',
    subject: 'Mathematics',
    title: 'Percentage, Profit & Loss, and Discount',
    summary: 'Core arithmetic formulas accounting for 5–7 questions in nearly every constable written exam.',
    summaryMizo: 'Percentage leh Profit & Loss atang hian zawhna 5-7 vel a chhuak ziah thin. CP (a man) chunga calculation tih tur a ni.',
    summaryHindi: 'प्रतिशत (Percentage) तथा लाभ-हानि (Profit & Loss) से हर परीक्षा में 5–7 प्रश्न पूछे जाते हैं। लाभ/हानि हमेशा CP पर निकलता है।',
    keyPoints: [
      'Profit% and Loss% are ALWAYS calculated on Cost Price (CP) unless stated otherwise.',
      'Discount% is ALWAYS calculated on Marked Price (MP).',
      'If two successive changes are +a% and +b%, net change is not simply a + b.',
    ],
    formulasOrShortcuts: [
      'Profit% = (Profit / CP) × 100 | Loss% = (Loss / CP) × 100',
      'SP = CP × (100 + P%) / 100',
      'Successive change = a + b + (ab / 100)%',
      '1/2=50%, 1/3=33.33%, 1/4=25%, 1/5=20%, 1/8=12.5%',
    ],
    priority: 'High Probability',
  },
  {
    id: 'note-math-2',
    subject: 'Mathematics',
    title: 'Simple Interest, Compound Interest & Ratio',
    summary: 'Fast interest formulas and ratio-proportion shortcuts for Class 10 level MCQs.',
    summaryMizo: 'Simple Interest (SI) leh Compound Interest (CI) formula te hi vawng chiang la, kum 2 chhunga an danglamna shortcut hi hmang tangkai ang che.',
    summaryHindi: 'साधारण ब्याज (SI) और चक्रवृद्धि ब्याज (CI) के सूत्र तथा 2 वर्ष के अंतर का शॉर्टकट याद रखें।',
    keyPoints: [
      'Simple Interest stays constant every year; Compound Interest earns interest on previous interest.',
      'If a:b = c:d, then product of extremes equals product of means (a × d = b × c).',
      'For dividing amount X in ratio m:n, first share = X × m / (m + n).',
    ],
    formulasOrShortcuts: [
      'SI = (P × R × T) / 100 | Amount = P + SI',
      'CI Amount = P × (1 + R/100)^T',
      'CI − SI for 2 years = P × (R / 100)^2',
    ],
    priority: 'High Probability',
  },
  {
    id: 'note-math-3',
    subject: 'Mathematics',
    title: 'Time & Work, Speed/Distance & Mensuration',
    summary: 'Unit conversion tricks and essential 2D/3D geometry formulas.',
    summaryMizo: 'km/h atanga m/s-a thlak nan 5/18-in puntir la; m/s atanga km/h-ah 18/5-in puntir rawh.',
    summaryHindi: 'km/h को m/s में बदलने के लिए 5/18 से गुणा करें और m/s को km/h में बदलने के लिए 18/5 से गुणा करें।',
    keyPoints: [
      'If A finishes work in x days and B in y days, together they finish in (x × y) / (x + y) days.',
      'Average speed for equal distances at speeds x and y is 2xy / (x + y), NOT (x + y)/2.',
      'Always convert units (cm/m/km, min/sec/hr) to match before solving.',
    ],
    formulasOrShortcuts: [
      'Distance = Speed × Time | km/h × 5/18 = m/s',
      'Circle Area = πr² | Circumference = 2πr',
      'Cylinder Volume = πr²h | Cube Volume = a³ | Diagonal = a√3',
      'LCM × HCF = First Number × Second Number',
    ],
    priority: 'High Probability',
  },

  // General Knowledge
  {
    id: 'note-gk-1',
    subject: 'General Knowledge',
    title: 'National Symbols, Awards & International Bodies',
    summary: 'Frequently repeated static GK facts about India, awards, UN headquarters, and important days.',
    summaryMizo: 'India ram national symbols, award pawimawh te leh UN hmunpui (HQ) te hi exam-a zawhna chhuak nawn fo a ni.',
    summaryHindi: 'भारत के राष्ट्रीय प्रतीक, प्रमुख पुरस्कार, UN मुख्यालय और महत्वपूर्ण दिवस बार-बार पूछे जाते हैं।',
    keyPoints: [
      'National Anthem: Jana Gana Mana (Rabindranath Tagore); National Song: Vande Mataram (Bankim Chandra Chatterjee).',
      'Highest civilian award: Bharat Ratna; Highest wartime gallantry award: Param Vir Chakra.',
      'UN HQ: New York | WHO & ILO HQ: Geneva | UNESCO HQ: Paris | ICJ HQ: The Hague.',
      'Important Days: 26 Jan (Republic Day), 15 Aug (Independence Day), 2 Oct (Gandhi Jayanti), 21 Jun (Yoga Day).',
    ],
    formulasOrShortcuts: [
      'Memory trick: Geneva = Health & Labour (WHO, ILO, WTO, Red Cross)',
      'Paris = Culture & Science (UNESCO) | Rome = Food (FAO)',
    ],
    priority: 'Repeated Topic',
  },

  // Mizoram GK
  {
    id: 'note-mz-1',
    subject: 'Mizoram GK',
    title: 'Districts, Geography, Rivers & Peaks',
    summary: 'Complete reference of Mizoram’s 11 districts, highest peaks, longest rivers, lakes, and sanctuaries.',
    summaryMizo: 'Mizoram district 11 te, tlang sang ber (Phawngpui), lui sei ber (Tlawng) leh dil pawimawh te (Palak, Tam Dil) vawng chiang rawh.',
    summaryHindi: 'मिज़ोरम के 11 ज़िले, सबसे ऊँची चोटी (फावंगपुई), सबसे लंबी नदी (तलांग) और प्रमुख झीलें (पलक, ताम दिल) याद रखें।',
    keyPoints: [
      '11 Districts: Aizawl, Lunglei, Siaha, Champhai, Kolasib, Serchhip, Lawngtlai, Mamit, Saitual, Khawzawl, Hnahthial.',
      '3 Newest Districts (created 2019): Saitual, Khawzawl, Hnahthial.',
      'Highest peak: Phawngpui (Blue Mountain) — 2,157 m in Lawngtlai district. Second: Lengteng.',
      'Longest river: Tlawng (185 km). Largest river by volume: Chhimtuipui (Kolodyne).',
      'Largest natural lake: Palak Dil (Siaha district). Famous picnic lake: Tam Dil (Saitual district).',
      'Borders: Assam, Manipur, Tripura (domestic); Myanmar & Bangladesh (international — approx. 722 km total).',
    ],
    formulasOrShortcuts: [
      'State Symbols: Bird = Mrs. Hume’s Pheasant (Vavu) | Animal = Serow (Saza) | Flower = Red Vanda (Senhri) | Tree = Ironwood (Herhse)',
      'National Parks (2): Murlen & Phawngpui | Tiger Reserve: Dampa (Mamit)',
    ],
    priority: 'High Probability',
  },
  {
    id: 'note-mz-2',
    subject: 'Mizoram GK',
    title: 'History, Peace Accord, Statehood & Culture',
    summary: 'Key dates in Mizoram’s journey from Lushai Hills to the 23rd State of India, plus festivals and dances.',
    summaryMizo: 'Mizoram Peace Accord (30 June 1986), Statehood (20 Feb 1987), kut pawimawh 3 leh hnam lam te hi vawng tlat rawh.',
    summaryHindi: 'मिज़ोरम शांति समझौता (30 जून 1986), राज्य स्थापना (20 फरवरी 1987), त्योहार और पारंपरिक नृत्य बहुत महत्वपूर्ण हैं।',
    keyPoints: [
      'Union Territory formed: 21 January 1972 (North-Eastern Areas Reorganisation Act, 1971).',
      'Mizoram Peace Accord signed: 30 June 1986.',
      'Became 23rd State of India: 20 February 1987 (53rd Constitutional Amendment Act, 1986).',
      'First Chief Minister (State): Laldenga | First Chief Minister (UT): Ch. Chhunga | First Governor: Hiteswar Saikia.',
      '3 Major Festivals (Kuts): Chapchar Kut (spring/March), Mim Kut (Aug-Sept), Pawl Kut (December harvest).',
      'Traditional Dances: Cheraw (Bamboo dance), Khuallam, Chheihlam, Chai, Sarlamkai/Solakia.',
    ],
    formulasOrShortcuts: [
      'Article 371G gives special constitutional protection to Mizo religious/social practices & land ownership.',
      '3 Autonomous District Councils (Sixth Schedule): Lai (LADC), Mara (MADC), Chakma (CADC).',
    ],
    priority: 'High Probability',
  },

  // Indian Polity
  {
    id: 'note-pol-1',
    subject: 'Indian Polity',
    title: 'Constitution, Fundamental Rights & Article 371G',
    summary: 'Essential Constitutional Articles, Schedules, Amendments, and Mizoram’s special status.',
    summaryMizo: 'Danpui (Constitution) Bung pawimawh, Fundamental Rights 6 te leh Mizoram tana Article 371G pawimawhna te.',
    summaryHindi: 'भारतीय संविधान के प्रमुख अनुच्छेद, 6 मौलिक अधिकार और मिज़ोरम का विशेष प्रावधान अनुच्छेद 371G।',
    keyPoints: [
      'Constitution adopted: 26 November 1949; came into force: 26 January 1950.',
      '6 Fundamental Rights (Part III, Articles 12–35). Right to Property moved to legal right (Article 300A) by 44th Amendment.',
      'Article 32 (Right to Constitutional Remedies) called "Heart and Soul of the Constitution" by Dr. B.R. Ambedkar.',
      '42nd Amendment (1976) added Socialist, Secular, and Integrity to the Preamble.',
      'Minimum ages: President/Governor = 35 yrs | Rajya Sabha = 30 yrs | Lok Sabha/MLA = 25 yrs | Panchayat = 21 yrs | Voting = 18 yrs.',
    ],
    formulasOrShortcuts: [
      'Article 17 = Abolition of Untouchability | Article 21A = Right to Education (6–14 yrs)',
      'Article 371G = Special provision for Mizoram | Sixth Schedule = Tribal Autonomous Councils',
    ],
    priority: 'High Probability',
  },

  // History
  {
    id: 'note-his-1',
    subject: 'History',
    title: 'Ancient to Modern Indian History',
    summary: 'Chronological highlights from Indus Valley to Indian Independence (1947).',
    summaryMizo: 'Indus Valley hun atanga India zalenna 1947 thlenga thil thleng pawimawh ber ber te.',
    summaryHindi: 'सिंधु घाटी सभ्यता से लेकर 1947 की आज़ादी तक के महत्वपूर्ण ऐतिहासिक घटनाक्रम।',
    keyPoints: [
      'Indus Valley sites: Harappa (Ravi), Mohenjo-daro (Indus — Great Bath), Lothal (dockyard).',
      'INC founded: 1885 by A.O. Hume; first President: W.C. Bonnerjee (Bombay).',
      'Revolt of 1857 began at Meerut on 10 May 1857.',
      'Major Gandhian movements: Champaran (1917), Non-Cooperation (1920), Civil Disobedience/Dandi March (1930), Quit India (1942).',
    ],
    formulasOrShortcuts: [
      '3 Battles of Panipat: 1526 (Babur vs Ibrahim Lodi), 1556 (Akbar vs Hemu), 1761 (Marathas vs Abdali).',
      'Partition of Bengal: 1905 | Jallianwala Bagh: 13 April 1919 | Independence: 15 Aug 1947.',
    ],
    priority: 'Medium Probability',
  },

  // Geography
  {
    id: 'note-geo-1',
    subject: 'Geography',
    title: 'Solar System, Earth & Indian Geography',
    summary: 'Planets, Indian rivers, Tropic of Cancer states, soils, and Northeast geography.',
    summaryMizo: 'Planetary facts, Tropic of Cancer paltlang state 8 te (Mizoram pawh a tel!), leh India lui pawimawh te.',
    summaryHindi: 'सौर मंडल, कर्क रेखा (मिज़ोरम से भी गुज़रती है), भारत की प्रमुख नदियाँ और मिट्टियाँ।',
    keyPoints: [
      'Tropic of Cancer (23.5° N) passes through 8 Indian states including MIZORAM (and Tripura) in the Northeast.',
      'Longest river of India: Ganga (2,525 km). Longest peninsular river: Godavari (Dakshin Ganga).',
      'Black soil (Regur) is best for cotton; Alluvial soil is most widespread and fertile in India.',
      'Closest planet to Sun: Mercury | Hottest planet: Venus | Red Planet: Mars | Largest: Jupiter.',
    ],
    formulasOrShortcuts: [
      'Tropic of Cancer states: Gujarat, Rajasthan, MP, Chhattisgarh, Jharkhand, West Bengal, Tripura, Mizoram.',
      'Blue Planet = Earth | Highest dam = Tehri | Longest dam = Hirakud (Mahanadi).',
    ],
    priority: 'High Probability',
  },

  // General Science
  {
    id: 'note-sci-1',
    subject: 'General Science',
    title: 'Physics SI Units, Chemistry & Vitamins',
    summary: 'High-frequency Class 10 science facts: units, acids/bases, human body, and deficiency diseases.',
    summaryMizo: 'SI Units, Acids/Bases, Vitamin tlakchhamna avanga natna lo awm thin te hi vawng chiang rawh.',
    summaryHindi: 'SI मात्रक, अम्ल-क्षार और विटामिन की कमी से होने वाले रोग परीक्षा में बहुत पूछे जाते हैं।',
    keyPoints: [
      'SI Units: Force = Newton | Work/Energy = Joule | Power = Watt | Pressure = Pascal | Electric Current = Ampere | Resistance = Ohm.',
      'pH < 7 is acidic (lemon, vinegar); pH = 7 is neutral (pure water); pH > 7 is basic (soap, baking soda).',
      'Universal blood donor: O− | Universal recipient: AB+ | Powerhouse of cell: Mitochondria.',
      'Deficiencies: Vit A (Night blindness), Vit B1 (Beriberi), Vit C (Scurvy), Vit D (Rickets), Iron (Anaemia), Iodine (Goitre).',
    ],
    formulasOrShortcuts: [
      'Ohm’s Law: V = I × R | Density = Mass / Volume | Speed of light = 3 × 10⁸ m/s',
      'Normal human body temp: 37°C = 98.6°F | Blood pH ≈ 7.4',
    ],
    priority: 'High Probability',
  },

  // Reasoning
  {
    id: 'note-rea-1',
    subject: 'Reasoning',
    title: 'Series, Coding-Decoding & Directions',
    summary: 'Fast letter-ranking and direction compass tricks for solving 15 reasoning questions swiftly.',
    summaryMizo: 'EJOTY shortcut (5-10-15-20-25) hmangin alphabet number rang takin hriat theih a ni.',
    summaryHindi: 'EJOTY (5-10-15-20-25) ट्रिक से अक्षर क्रमांक और पाइथागोरस से दिशा के सवाल सेकंडों में हल करें।',
    keyPoints: [
      'Always check difference first for number series; then check squares (n²), cubes (n³), multiplication, or alternating series.',
      'For coding-decoding, convert letters to positions (A=1 … Z=26). Reverse pair sum is always 27 (A↔Z, B↔Y, M↔N).',
      'For direction problems, draw N-E-S-W cross. Shortest distance uses Pythagoras theorem: √(x² + y²).',
    ],
    formulasOrShortcuts: [
      'EJOTY = E(5), J(10), O(15), T(20), Y(25)',
      'Pythagorean triplets: (3,4,5), (5,12,13), (6,8,10), (8,15,17)',
    ],
    priority: 'High Probability',
  },

  // Computer Knowledge
  {
    id: 'note-comp-1',
    subject: 'Computer Knowledge',
    title: 'Hardware, Memory Units, Shortcuts & Internet',
    summary: 'All core fundamentals needed to score full 30/30 marks in the 10-question Computer section.',
    summaryMizo: 'Computer zawhna 10 atanga marks 30 hmuh vek nan Memory Units, CPU/RAM/ROM leh Shortcut keys te vawng tlat rawh.',
    summaryHindi: 'कंप्यूटर के 10 प्रश्नों (30 अंक) में पूरे अंक पाने के लिए मेमोरी यूनिट, RAM/ROM और शॉर्टकट कुंजी याद रखें।',
    keyPoints: [
      'CPU = Brain of computer (ALU + Control Unit + Registers).',
      'RAM = Volatile (temporary) primary memory; ROM = Non-volatile (permanent) read-only memory.',
      'Storage hierarchy: 1 Byte = 8 bits | 1 KB = 1024 Bytes | 1 MB = 1024 KB | 1 GB = 1024 MB | 1 TB = 1024 GB.',
      'Protocols: HTTP (web), HTTPS (secure web), SMTP (send email), POP3/IMAP (receive email), FTP (file transfer).',
      'Shortcut keys: Ctrl+C (Copy), Ctrl+V (Paste), Ctrl+X (Cut), Ctrl+Z (Undo), Ctrl+S (Save), Ctrl+A (Select All), Ctrl+P (Print).',
    ],
    formulasOrShortcuts: [
      'Full Forms: CPU, RAM, ROM, URL, WWW, HTML, PDF, LAN, WAN, ISP, BIOS, USB',
      '1 Nibble = 4 bits | 1 Byte = 8 bits',
    ],
    priority: 'High Probability',
  },

  // Current Affairs
  {
    id: 'note-ca-1',
    subject: 'Current Affairs',
    title: 'India, Science & Mizoram Development Milestones',
    summary: 'Key recent national initiatives, space missions, sports honours, and Northeast connectivity highlights.',
    summaryMizo: 'India space mission (Chandrayaan-3, Aditya-L1), Mizoram Bairabi–Sairang railway line leh national milestones pawimawh te.',
    summaryHindi: 'भारत के प्रमुख अंतरिक्ष मिशन, खेल उपलब्धियाँ और मिज़ोरम/पूर्वोत्तर की प्रमुख विकास परियोजनाएँ।',
    keyPoints: [
      'Bairabi–Sairang railway line connects Mizoram capital region (Sairang near Aizawl) to India’s broad-gauge rail network.',
      'ISRO’s Chandrayaan-3 landed near the Moon’s south pole (23 August 2023 — celebrated as National Space Day).',
      'Aditya-L1 is India’s first dedicated solar observatory mission studying the Sun from Lagrange Point 1.',
      'India’s three new criminal laws (BNS, BNSS, BSA) replaced IPC, CrPC, and Indian Evidence Act from 1 July 2024.',
    ],
    formulasOrShortcuts: [
      'BNS = Bharatiya Nyaya Sanhita | BNSS = Bharatiya Nagarik Suraksha Sanhita | BSA = Bharatiya Sakshya Adhiniyam',
      'National Space Day = 23 August',
    ],
    priority: 'High Probability',
  },

  // Mizo Language
  {
    id: 'note-ml-1',
    subject: 'Mizo Language',
    title: 'Mizo Grammar, Tawngkam Upa & Thufing',
    summary: 'Practice notes for the Mizo Language Proficiency Test: grammar terms, proverbs, synonyms, and spelling.',
    summaryMizo: 'Mizo Language Proficiency Test atan tawngkam upa, thufing, thumal hrilhfiahna leh ziah dan dik te hi zir nawn fo ang che.',
    summaryHindi: 'मिज़ो भाषा दक्षता परीक्षा (Mizo Language Proficiency Test) के लिए व्याकरण, मुहावरे और कहावतों का अभ्यास।',
    keyPoints: [
      'Mizo hawrawp (alphabet) has 25 letters (A, AW, B, CH, D, E, F, G, NG, H, I, J, K, L, M, N, O, P, R, S, T, Ṭ, U, V, Z).',
      'Remember distinction between "a" (prefix pronoun) and "â" / word-ending nuances, plus "t" vs "ṭ" (e.g., ṭawng, ṭha).',
      'Common Tawngkam Upa (idioms) test your cultural comprehension and exact figurative meaning.',
      'HSLC Mizo focuses on comprehension, grammar (thumal chi hrang), correct spelling (ziah dik), and essay/letter clarity.',
    ],
    formulasOrShortcuts: [
      'A.H. Rev. F.W. Savidge & J.H. Lorrain created the Mizo script in 1894 (Hunterian/Roman basis).',
      'Always read Mizo proficiency passages twice before selecting the answer.',
    ],
    priority: 'Repeated Topic',
  },
  ...EXTENDED_STUDY_NOTES,
];
