export interface WritingGuide {
  id: string;
  section: 'english' | 'mizo';
  title: string;
  subtitle: string;
  marksTip: string;
  rules: string[];
  rulesMizo: string[];
  rulesHindi: string[];
  formatTemplate: string;
  sampleTopic: string;
  sampleAnswer: string;
}

export const ENGLISH_WRITING_GUIDES: WritingGuide[] = [
  {
    id: 'eng-essay',
    section: 'english',
    title: 'Essay Writing',
    subtitle: 'Structured HSLC-level essays (200–300 words)',
    marksTip: 'Aim for 3 clear parts: Introduction (15%), Body Paragraphs (70%), Conclusion (15%).',
    rules: [
      'Read the topic twice and write a quick 3-point outline before starting.',
      'Give a clean, short Title centered at the top.',
      'Introduction: define the topic or state the main idea in 2–3 clear sentences.',
      'Body paragraphs: write 2–3 short paragraphs covering causes, facts/examples (mention Mizoram or India where natural), and practical solutions.',
      'Conclusion: summarize your message with a positive, disciplined closing sentence.',
      'Use simple, correct English sentences — avoid very long sentences that cause grammar mistakes.',
    ],
    rulesMizo: [
      'Essay ziah hmain topic chhiar nawn la, paragraph 4–5 vel tura ruahman lawk ang che.',
      'Thupui (Title) tawi leh fiah tak a chungah ziak rawh.',
      'Introduction-ah thupui sawifiah tawi la; Body-ah chhan leh tha/chhia leh sutkian dan ziak rawh; Conclusion-ah thutawp beiseiawm leh fiah takin khar ang che.',
      'Saptawng tluang leh hriat awlsam hmang la, sentence sei lutuk pumpelh rawh.',
    ],
    rulesHindi: [
      'निबंध लिखने से पहले विषय को दो बार पढ़ें और मुख्य बिंदुओं की रूपरेखा बना लें।',
      'ऊपर छोटा और स्पष्ट शीर्षक (Title) लिखें।',
      'भूमिका (Introduction) संक्षिप्त हो, मुख्य भाग (Body) में 2–3 छोटे पैराग्राफ हों और निष्कर्ष (Conclusion) सकारात्मक हो।',
      'सरल और शुद्ध अंग्रेज़ी वाक्यों का प्रयोग करें, ताकि व्याकरण की गलतियाँ कम हों।',
    ],
    formatTemplate: `[Title of the Essay]

Paragraph 1 — Introduction:
State what the topic means and why it matters today. (2–3 sentences)

Paragraph 2 — Main Points / Causes / Importance:
Explain key reasons, facts, or challenges using clear linking words (First, Secondly, Moreover).

Paragraph 3 — Impact / Role of Citizens or Police / Solutions:
Describe practical steps individuals, society, and authorities can take.

Paragraph 4 — Conclusion:
Sum up the central message in 2 positive, forward-looking sentences.`,
    sampleTopic: 'Role of Youth in Building a Drug-Free Mizoram',
    sampleAnswer: `Role of Youth in Building a Drug-Free Mizoram

Substance abuse is one of the most serious challenges facing modern society, and Mizoram is no exception. It affects not only the health of individuals but also the peace and future of families and communities. Because young people form the energetic backbone of our state, they play the most decisive role in building a healthy, drug-free Mizoram.

First, youth must lead by personal example. By choosing sports, education, music, and skill development over harmful habits, young citizens inspire their friends and younger siblings. Second, awareness campaigns organized by student groups, local clubs, churches, and the Young Mizo Association (YMA) help educate teenagers about the dangers of drugs before addiction begins. Early guidance saves lives and prevents crime.

Furthermore, young people can actively support law enforcement and community rehabilitation efforts. Reporting illegal trafficking responsibly, encouraging affected friends to seek medical help, and welcoming recovering individuals back into society reduce stigma and break the chain of addiction.

In conclusion, laws and police action alone cannot eradicate drugs unless citizens cooperate. When the youth of Mizoram stand united with discipline, compassion, and determination, a safe and drug-free state is truly achievable.`,
  },
  {
    id: 'eng-formal-letter',
    section: 'english',
    title: 'Formal Letter',
    subtitle: 'Letters to officials, editors, principals, and authorities',
    marksTip: 'Follow the modern left-aligned block format. Marks are strictly given for correct Sender Address, Date, Subject, Salutation, and Closing.',
    rules: [
      'Align every part (addresses, date, subject, body, sign-off) cleanly to the LEFT margin.',
      'Never put a comma after "To" or "Subject"; write Date in full form (e.g., 5 January 2027).',
      'Keep the Subject line concise (5–8 words) summarizing the exact purpose.',
      'Use polite, respectful tone: "Sir/Madam", no contractions like "don\'t" or "can\'t".',
      'Close with "Yours faithfully," (when you do not know the officer\'s name) or "Yours sincerely," (when addressed by name).',
    ],
    rulesMizo: [
      'Formal Letter-ah thil zawng zawng veilam (left margin) atanga ziak thla vek tur a ni.',
      'Date hi chiang takin (entirnan: 5 January 2027) ziak la, Subject tawi fel takin tarlang rawh.',
      'Hming i hriat loh chuan "Sir/Madam" tiin bultan la, "Yours faithfully," tiin khar rawh.',
      'Tawngkam zahawm leh tluang hmang la, "don\'t", "can\'t" ang chi lam tawi hmang suh.',
    ],
    rulesHindi: [
      'Formal Letter के सभी हिस्से बाएँ (left margin) से सीधे लिखें।',
      'तारीख पूरा लिखें (जैसे: 5 January 2027) और Subject संक्षिप्त व स्पष्ट रखें।',
      'अभिवादन में "Sir/Madam" और समापन में "Yours faithfully," लिखें।',
      'विनम्र भाषा रखें और "don\'t" या "can\'t" जैसे संक्षिप्त रूप न लिखें।',
    ],
    formatTemplate: `[Sender's Name / Address]
[City, District, PIN]

[Date: e.g., 5 January 2027]

To
The [Designation of Officer]
[Office / Department Name]
[City / District]

Subject: [Short clear purpose in 5–8 words]

Sir/Madam,

[Paragraph 1: Introduce yourself and state the purpose of writing clearly.]

[Paragraph 2: Provide exact facts, location, date, or difficulties faced.]

[Paragraph 3: Politely request necessary action and thank the authority.]

Yours faithfully,
[Your Signature / Name]
[Phone Number, if needed]`,
    sampleTopic: 'Write a formal letter to the Traffic Authority requesting better road signs near your locality.',
    sampleAnswer: `Lalbiakthanga
Chanmari Veng, Aizawl
Mizoram – 796007

5 January 2027

To
The Superintendent of Police (Traffic)
Aizawl District
Mizoram

Subject: Request for zebra crossing and speed-limit signs near Chanmari School

Sir/Madam,

I am writing on behalf of the residents of Chanmari Veng to draw your kind attention to the increasing traffic hazard outside the local high school during morning and afternoon hours.

Every day, hundreds of students cross the main road without a clearly marked zebra crossing or speed-limit signboard. Due to narrow curves and speeding two-wheelers, several near-accidents have occurred in the past month, causing serious concern among parents and teachers.

I therefore kindly request your office to install a visible zebra crossing, warning signboards, and deploy a traffic constable during peak school hours (8:00 AM–9:30 AM and 2:30 PM–3:30 PM). We shall be deeply grateful for your prompt action in ensuring the safety of our children.

Yours faithfully,
Lalbiakthanga
Phone: 98XXXXXX10`,
  },
  {
    id: 'eng-informal-letter',
    section: 'english',
    title: 'Informal Letter',
    subtitle: 'Letters to parents, siblings, relatives, and friends',
    marksTip: 'No Receiver Address and No Subject line are required in an Informal Letter.',
    rules: [
      'Write ONLY the Sender\'s Address and Date at the top left (or top right).',
      'Do NOT write "To", Receiver\'s Address, or "Subject".',
      'Use warm, natural salutations: "Dear Father,", "Dear Mami,", "My dear friend,". ',
      'Ask about their well-being in paragraph 1, share your main message in paragraph 2, and send regards in paragraph 3.',
      'Close warmly: "Yours lovingly," (family) or "Yours sincerely / With best wishes," (friends).',
    ],
    rulesMizo: [
      'Informal Letter-ah chuan Subject leh a dawngtu address ziah a ngai lo.',
      'I address leh Date chiah a chungah ziak rawh.',
      'Chibai buknaah "Dear Father," emaw "My dear friend," hmang la, tawngkam ngainatawm takin ziak ang che.',
      'Chhungte hnenah "Yours lovingly," tiin, thiante hnenah "Your loving friend," tiin khar rawh.',
    ],
    rulesHindi: [
      'Informal Letter में Subject और प्राप्तकर्ता का पता नहीं लिखा जाता।',
      'ऊपर केवल अपना पता और तारीख लिखें।',
      'परिवार के लिए "Yours lovingly," और मित्र के लिए "Your loving friend," का प्रयोग करें।',
    ],
    formatTemplate: `[Sender's Address]
[City, District]

[Date: e.g., 5 January 2027]

Dear [Name / Relation],

[Paragraph 1: Warm greeting and ask about their health/well-being.]

[Paragraph 2: Share your news, advice, or main reason for writing.]

[Paragraph 3: Closing wishes and convey regards to elders/family.]

Yours lovingly,
[Your First Name]`,
    sampleTopic: 'Write a letter to your younger brother advising him to focus on daily study and physical fitness.',
    sampleAnswer: `Ramhlun North
Aizawl, Mizoram

5 January 2027

Dear Sawma,

I hope this letter finds you, Father, and Mother in good health and high spirits. I am doing well here and focusing steadily on my upcoming competitive examination preparation.

I heard from Mother that you have been spending late nights scrolling on your mobile phone instead of revising your school lessons. Remember, dear brother, that Class 10 is the foundation for every opportunity in life. Try setting a simple daily routine: wake up early, go for a 30-minute morning walk or run to stay physically fit, and study quietly for two focused hours in the morning and evening without your phone nearby.

Do not stress over perfection — small, honest efforts every single day bring great results. Please give my warm regards to Father and Mother, and write back soon.

Yours lovingly,
Jacob`,
  },
  {
    id: 'eng-application',
    section: 'english',
    title: 'Official Application',
    subtitle: 'Leave applications, certificate requests, and department applications',
    marksTip: 'Keep official applications brief (100–140 words), exact with dates, and clearly mention attachments/enclosures if any.',
    rules: [
      'Start directly with "To" followed by the Officer\'s designation and office address.',
      'Always include a clear Subject line starting with "Application for...".',
      'Mention exact dates (From – To) for leave applications, or exact document names for certificate requests.',
      'List enclosures (e.g., Medical Certificate, HSLC Admit Card copy) neatly at the bottom if required.',
      'End with "Yours obediently," or "Yours faithfully," plus Name, Rank/Roll No., and Date/Phone.',
    ],
    rulesMizo: [
      'Official Application hi tawi fel leh chiang tak (thumal 100–140 vel) a ni tur a ni.',
      'Subject-ah "Application for..." tiin i dil chhan chiang takin ziak rawh.',
      'Chawlh (leave) dilnaah a ni leh thla chiang takin tarlang la, document thil tel a awm chuan Enclosures-ah ziak rawh.',
    ],
    rulesHindi: [
      'Official Application संक्षिप्त और सटीक (100–140 शब्द) लिखें।',
      'Subject की शुरुआत "Application for..." से करें और तारीख/दस्तावेज़ स्पष्ट रूप से लिखें।',
    ],
    formatTemplate: `To
The [Officer Designation]
[Department / Unit / School]
[Location]

Date: [Date]

Subject: Application for [Purpose]

Respected Sir/Madam,

With due respect, I, [Your Name], [Designation / Roll No. / Student], beg to submit that [state your exact reason clearly].

I therefore kindly request you to [state exact permission / certificate / leave dates requested]. I shall remain grateful for your kind consideration.

Yours obediently,
[Your Name]
[Roll No. / Contact Number]
Enclosure: [if any]`,
    sampleTopic: 'Write an application to the Officer-in-Charge requesting two days of casual leave.',
    sampleAnswer: `To
The Officer-in-Charge
Aizawl Police Station
Aizawl, Mizoram

Date: 5 January 2027

Subject: Application for two days of casual leave

Respected Sir,

With due respect, I, Lalhlimpuia, Constable (Badge No. 412 — practice sample), humbly submit that I need to attend an urgent family medical appointment for my elderly mother at Civil Hospital, Aizawl.

I therefore kindly request you to grant me two days of casual leave on 6 January 2027 and 7 January 2027. I have informed my duty supervisor and ensured my pending paperwork is updated. I shall report back promptly for duty on the morning of 8 January 2027.

Thanking you for your kind consideration.

Yours obediently,
Lalhlimpuia
Sample Contact: 98XXXXXX22`,
  },
  {
    id: 'eng-precis',
    section: 'english',
    title: 'Precis Writing',
    subtitle: 'Summarizing a passage to exactly 1/3rd length',
    marksTip: 'Count the passage words first. Your precis must be about ONE-THIRD (33%) of the original length, with a short Title.',
    rules: [
      'Read the passage 2–3 times and underline only the MAIN ideas (remove examples, quotes, repetition, and statistics unless essential).',
      'Write the precis strictly in ONE single paragraph in your OWN words.',
      'Target length: Original Words ÷ 3 (within ±5 words).',
      'Use third person ("he", "she", "they", "the author") and past/present tense consistently.',
      'Never add your own opinions or outside information. Give a crisp Title at the top.',
    ],
    rulesMizo: [
      'Passage thumal zat chhiar la, a zatve hnuai — hmun thuma thena hmun khat (1/3rd) chiahin tawi fel takin ziak rawh.',
      'Title tawi fel tak pe la, paragraph khat chiahah mahni tawngkam ngeiin ziak ang che.',
      'Entirna (example) leh thumal inthawn nawn te paih la, mahni ngaihdan belh suh.',
    ],
    rulesHindi: [
      'मूल गद्यांश के शब्दों को गिनें और उसका लगभग एक-तिहाई (1/3) भाग ही लिखें।',
      'एक ही पैराग्राफ में अपने शब्दों का प्रयोग करें, उदाहरण और अपने विचार न जोड़ें।',
    ],
    formatTemplate: `[Short Title Capturing Main Idea]

[One single crisp paragraph written in your own words, summarizing only the core points at ~1/3rd of the original word count.]

(Original words: ___ | Precis words: ___)`,
    sampleTopic: 'Write a precis of a short passage on Discipline in Public Service (Original: ~96 words).',
    sampleAnswer: `Original Passage (96 words):
Discipline is the backbone of any uniformed service and civic institution. Without discipline, even the strongest team becomes disorganized and fails in times of emergency. Punctuality, respect for seniors, obedience to lawful orders, and calm behavior under pressure are all signs of a disciplined officer. When citizens see police personnel acting politely, fairly, and firmly according to the law, public trust grows stronger. True discipline does not come from fear of punishment alone; it grows from self-control, honesty, and pride in serving the community every single day.

Solved Precis (~32 words):
Importance of True Discipline

Discipline is essential for uniformed services and civic order. Punctuality, obedience, fairness, and calm conduct earn public trust. Lasting discipline grows not from fear, but from self-control, honesty, and dedication to service.`,
  },
  {
    id: 'eng-comprehension',
    section: 'english',
    title: 'Reading Comprehension',
    subtitle: 'Answering unseen passages accurately and quickly',
    marksTip: 'Read the QUESTIONS first, then scan the passage — it saves time and sharpens accuracy.',
    rules: [
      'Skim the questions first so you know what facts, dates, or vocabulary words to hunt for.',
      'Answer strictly from the passage — do NOT guess facts from outside memory.',
      'Use full, short, clear sentences in your own words where possible.',
      'For synonym/antonym questions, match the SAME part of speech (noun → noun, verb → verb).',
      'Always double-check spelling of names, years, and numbers copied from the text.',
    ],
    rulesMizo: [
      'Zawhna te chhiar hmasa la, chumi hnuah passage chhiar rawh — chhanna zawn a awlsam zawk.',
      'Chhanna chu passage chhung ami chiah hmangin, sentence tawi leh chiang takin ziak rawh.',
      'Synonym/Antonym zawhnaah noun/verb/adjective an inmil tur a ni.',
    ],
    rulesHindi: [
      'पहले प्रश्न पढ़ें और फिर गद्यांश को ध्यान से पढ़ें — इससे समय बचता है।',
      'उत्तर केवल गद्यांश के आधार पर सरल और पूरे वाक्यों में लिखें।',
    ],
    formatTemplate: `Step 1: Read all questions quickly.
Step 2: Read the passage and underline matching keywords.
Step 3: Write short, exact answers numbered clearly (1, 2, 3...).
Step 4: Verify vocabulary answers match tense and part of speech.`,
    sampleTopic: 'Sample Mini-Passage & Solved Questions',
    sampleAnswer: `Passage:
Aizawl, the capital of Mizoram, sits high on steep ridges overlooking the Tlawng river valley. Known for its peaceful streets and strong spirit of community service called "Tlawmngaihna", the city relies heavily on discipline and mutual respect among citizens to manage narrow hill roads smoothly.

Q1. What river valley does Aizawl overlook?
Ans: Aizawl overlooks the Tlawng river valley.

Q2. What Mizo spirit of community service is mentioned?
Ans: The spirit of "Tlawmngaihna" is mentioned in the passage.

Q3. Find a word from the passage that means "calm and quiet".
Ans: Peaceful.`,
  },
  {
    id: 'eng-gd-report',
    section: 'english',
    title: 'Police Report & General Diary (GD) Basics',
    subtitle: 'Unofficial educational templates for 5W+1H factual reporting',
    marksTip: 'A good GD or factual report answers 5W + 1H: Who, What, When, Where, Why, and How — neutrally with zero opinions.',
    rules: [
      'Always record exact Date, Time (24-hour format or AM/PM), and Location.',
      'Stick strictly to observable facts: Who reported, What happened, When, Where, Items/Injuries, and Action taken.',
      'Keep language objective, concise, and free of emotion or assumptions.',
      'Never sign or create real official police records outside duty — these templates are strictly for exam writing practice.',
    ],
    rulesMizo: [
      'Report / General Diary (GD) ziahnaah thil thleng tak tak chiah, ngaihdan tel lovin (5W+1H: Tu nge, Eng nge, Engtikah, Khawiah, Eng vangin, Engtin nge) ziah tur a ni.',
      'Ni, dar zat, hmun leh hma lak dan chiang takin tarlang rawh. (He template hi exam zirna atan chauh a ni.)',
    ],
    rulesHindi: [
      'पुलिस रिपोर्ट या GD अभ्यास में केवल तथ्य (कौन, क्या, कब, कहाँ, क्यों और कैसे) निष्पक्ष रूप से लिखें।',
      'तारीख, समय, स्थान और की गई कार्रवाई स्पष्ट लिखें। (यह केवल परीक्षा अभ्यास के लिए है।)',
    ],
    formatTemplate: `Practice General Diary (GD) Entry Template (For Study Only)
GD Entry No.: [Sample #___]
Date & Time: [DD Month YYYY, HH:MM]
Informant Name & Address: [Full Name, Locality, Phone]
Subject: [e.g., Lost Document / Minor Traffic Hazard]

Brief Fact Summary (5W+1H):
At [Time] on [Date], the informant appeared and stated that [state exact event/location/item details].

Action Taken:
[Entry noted for record / referred to concerned officer / advice given.]`,
    sampleTopic: 'Sample Practice GD Entry — Lost Mobile Phone / Document',
    sampleAnswer: `Practice General Diary (GD) Entry — Unofficial Study Example
GD Entry No.: SAMPLE-014
Date & Time: 5 January 2027, 10:30 AM
Informant: Zothansanga, S/o Lalnuntluanga, Khatla, Aizawl (Ph: 98XXXXXX45)
Subject: Loss of HSLC Original Marksheet & Admit Card

Facts:
At 10:30 AM on 5 January 2027, the informant Zothansanga reported at the desk that he misplaced his brown folder containing his original HSLC Marksheet (2023) and Admit Card while traveling by city bus from Khatla to Treasury Square between 9:00 AM and 9:30 AM on 4 January 2027. Despite searching the route and inquiring with the bus conductor, the folder could not be traced.

Action Taken:
The statement was recorded factually for reference purposes, and the informant was advised to contact the board office for a duplicate copy and inform the station if the items are recovered.`,
  },
];

export const MIZO_WRITING_GUIDES: WritingGuide[] = [
  {
    id: 'mizo-essay',
    section: 'mizo',
    title: 'Mizo Essay (Thuziak)',
    subtitle: 'MLPT atan essay ziah dan dik leh entirna',
    marksTip: 'Thupui tawi fel, hawrawp dik (t vs ṭ), leh paragraph 4–5 mumal tak hi marks hmuh thatna ber a ni.',
    rules: [
      'Write a clear, concise Mizo title at the top.',
      'Organize into 4–5 paragraphs: Thuhmahruai (Introduction), A chhan leh pawimawhna (Body), Sutkian dan / Hma lak dan, and Thutawp (Conclusion).',
      'Watch Mizo orthography strictly: "ṭ" vs "t", "â/ê/î/ô/û" where needed for clarity, and proper spacing (ziak zawm / ziak hrang).',
      'Use clean, natural Mizo vocabulary and avoid unnecessary English words when a clear Mizo word exists.',
    ],
    rulesMizo: [
      'Thupui (Title) tawi fel tak a chungah ziak rawh.',
      'Paragraph 4–5-in then rawh: Thuhmahruai, A pawimawhna/harsatna, Hma lak dan tur, leh Thutawp.',
      'Mizo tawng ziah dik vawng rawh — "ṭ" leh "t" inang lo te, thumal ziak zawm leh ziak hrang tur te fimkhur ang che.',
      'Saptawng pawlh vak lovin Mizo tawng tluang leh fiah tak hmang rawh.',
    ],
    rulesHindi: [
      'ऊपर छोटा और स्पष्ट मिज़ो शीर्षक लिखें।',
      '4–5 पैराग्राफ में बाँटें: भूमिका, मुख्य विषय, समाधान और निष्कर्ष।',
      'मिज़ो वर्तनी ("ṭ" बनाम "t") और शब्दों के सही जुड़ाव/अंतर (spacing) का विशेष ध्यान रखें।',
    ],
    formatTemplate: `[Essay Thupui]

Paragraph 1 — Thuhmahruai:
Thupui sawifiahna tawi leh a pawimawhna tarlang rawh.

Paragraph 2 — A Chhan / Harsatna / Pawimawhna:
Thil awm dan tak leh entirna fel tak nen ziak rawh.

Paragraph 3 — Kan Tihtur / Hma Lak Dan:
Mimal, chhungkua leh khawtlangin kan tihtur sawi rawh.

Paragraph 4 — Thutawp:
Thuchah tha leh beiseiawm takin khar rawh.`,
    sampleTopic: 'Zirlai leh Khawtlang Rawngbawlna',
    sampleAnswer: `Zirlai leh Khawtlang Rawngbawlna

Mizo khawtlang nun ze mawi ber chu Tlawmngaihna leh inṭanpui tawnna a ni. Zirlai kan nih lai hian lehkha zir hi kan mawhphurhna hmasa ber ni mah se, khawtlang rawngbawlnaah pawh rilru thianghlim tak nen tel ve zel hi khua leh tui ṭha nihna bulpui a ni.

Zirlaite hian khawtlang chhiatni ṭhatni, faina beihpui (cleanliness drive), leh ruihhlo do kawngah tha thar an thawh thei a ni. Mimal nun inthununna (discipline) kan neih chuan kan chhehvela mite tan entawn tlak kan ni bawk. Khawtlang enkawltu YMA leh Local Council te nena thawhho hian ram leh hnam a tihmasawn chak zawk bawk.

Chuvangin, zirlai tinin lehkha zir ṭhulh si lovin, hun remchang apiangah khawtlang rawngbawlnaah inhman i tum ang u. Zirna sang leh rilru tlawmngai inzawm chuan Mizoram nuam leh him zawk a siam ngei ang.`,
  },
  {
    id: 'mizo-letter',
    section: 'mizo',
    title: 'Mizo Official Letter (Lehkhathawn)',
    subtitle: 'Sawrkar officer, school leh Local Council hnena lehkhathawn dan',
    marksTip: 'Zahawmna tawngkam ("Ka pu/ka pi", "I rawngbawltu rinawm") leh address/date kimchang tak ziak rawh.',
    rules: [
      'Place your address and date clearly at the top left.',
      'Address the officer formally ("Hnenah: / Pu / Pi...").',
      'Include a short, exact subject line ("Thupui:").',
      'Keep the tone polite, concise, and clear about dates or requests.',
      'End respectfully with "I rawngbawltu rinawm," followed by your name and contact number.',
    ],
    rulesMizo: [
      'A chung veilamah i address leh ni/thla chiang takin ziak rawh.',
      'A dawngtu hming/nihna ("Hnenah:") leh Subject ("Thupui:") fiah takin tarlang rawh.',
      'Tawngkam zahawm ("Zah takin ka rawn thlen e...") hmang la, a tawpah "I rawngbawltu rinawm," tiin i hming leh phone number ziak rawh.',
    ],
    rulesHindi: [
      'ऊपर बाएँ अपना पता और तारीख लिखें।',
      'अधिकारी का पद ("Hnenah:") और विषय ("Thupui:") स्पष्ट लिखें।',
      'विनम्र मिज़ो भाषा का प्रयोग करें और अंत में "I rawngbawltu rinawm," लिखकर अपना नाम दें।',
    ],
    formatTemplate: `[I Hming leh Veng/Address]
[District, PIN]
Ni: [Ni / Thla / Kum]

Hnenah:
Pu/Pi [Officer Nihna]
[Office / Local Council Hming]
[Hmun]

Thupui: [I dilna / thlen duh chhan tawi]

Ka pu/Ka pi,

Zah takin i hnenah ka rawn thlen e. [I thlen duh chhan fiah takin sawi rawh.]

Chuvangin, [i dilna leh puihna i mamawh dan] min ngaihtuahsak turin ka ngen a che.

I rawngbawltu rinawm,
[I Hming]
[Phone Number]`,
    sampleTopic: 'Veng chhung kawng faina leh tui luankawr tihfai dilna',
    sampleAnswer: `Lalrinkima
Venghlui, Aizawl
Ni: 5 January 2027

Hnenah:
Pu Chairman
Local Council, Venghlui
Aizawl, Mizoram

Thupui: Tui luankawr (drain) hnawh tihfai dilna

Ka pu,

Zah takin i hnenah hei hi ka rawn thlen e. Kan veng chhung kawng thlang lamah hian fur lai leh ruah sur changa tui luankawr hnawh avangin kawngah tui a luang chhuak ṭhin a, kea kal leh lirthei tan a buaithlak hle a ni.

Tin, tui tling avang hian rimchhia leh thosi punna a siam hlauhawm bawk. Chuvangin, kan venga hnatlang buatsaihsak emaw, a buaipuitute hmangin tui luankawr hi min tihfaisak thuai turin ka ngen a che.

I ngaihsakna chungah lawmthu ka sawi e.

I rawngbawltu rinawm,
Lalrinkima
Phone: 98XXXXXX31`,
  },
  {
    id: 'mizo-ziah-dik',
    section: 'mizo',
    title: 'Mizo Tawng Ziah Dik (Orthography & Grammar)',
    subtitle: 'Ziak zawm/hrang, t vs ṭ, hawrawp leh punctuation dan dik',
    marksTip: 'MLPT-ah thumal ziah dan dik leh ziak zawm/hrang hman dik hi mark chhanchhuahna lian ber a ni.',
    rules: [
      'Always distinguish plain "t" from retroflex "ṭ" (e.g., "ta" = possessive vs "ṭa" = old word; "tam" = many vs "ṭam" = famine; "tawng" = meet vs "ṭawng" = speak/language; "tha" = sinew/strength vs "ṭha" = good).',
      'Verb modifiers like "ve", "bawk", "zet", "hlawm", "tlat", "zel", "fo", "ang", "e", "a ni", "hi", "chu" are written SEPARATELY (ziak hrang).',
      'Compound nouns forming one single concept are normally joined (e.g., lehkhabu, khawtlang, inrinni, tuihna, chawhmeh).',
      'Negative "lo" and "suh" are written separately from the verb (e.g., kal lo, sawi suh, ti duh lo).',
      'Use Mizo 25-letter alphabet cleanly: A, AW, B, CH, D, E, F, G, NG, H, I, J, K, L, M, N, O, P, R, S, T, Ṭ, U, V, Z.',
    ],
    rulesMizo: [
      '"t" leh "ṭ" thliar hrang reng rawh: "ṭha" (good) vs "tha" (sinew), "ṭawng" (speak) vs "tawng" (meet), "ṭam" (famine) vs "tam" (many).',
      'Verb zui tu "lo", "suh", "ve", "bawk", "ang", "e", "a ni" te hi ziak hrang (separate) zel tur a ni.',
      'Thil pakhat hming inzawm chi — lehkhabu, khawtlang, chanchinbu, sikulnaupang — te hi ziak zawm (join) tur a ni.',
      'Pronoun/article "hi", "chu", "kha", "khu" te hi ziak hrang zel rawh.',
    ],
    rulesHindi: [
      '"t" और "ṭ" का अंतर हमेशा याद रखें — जैसे "ṭha" (अच्छा) और "tha" (ताकत/नस), "ṭawng" (बोलना/भाषा) और "tawng" (मिलना)।',
      '"lo", "suh", "a ni", "ve", "bawk", "hi", "chu" आदि शब्द अलग लिखें।',
      'एक ही वस्तु/अर्थ वाले संयुक्त शब्द जैसे "lehkhabu", "khawtlang" एक साथ लिखें।',
    ],
    formatTemplate: `Common Spelling Comparison (Dik Lo → Dik):
✗ a ni lo → ✓ a ni lo (separate!)
✗ anilo → ✓ a ni lo
✗ kalduh lo → ✓ kal duh lo
✗ tawng (language) → ✓ ṭawng
✗ tha (good) → ✓ ṭha
✗ tam (famine) → ✓ ṭam
✗ tlawm ngaih na → ✓ tlawmngaihna
✗ lehkha bu → ✓ lehkhabu
✗ chanchin bu → ✓ chanchinbu
✗ siamtu (creator) → ✓ siamtu`,
    sampleTopic: 'Correcting a short Mizo paragraph with common orthography mistakes',
    sampleAnswer: `Dik Lo (Common Errors):
Tun lai ah chuan zirlai ten lehkhapuan leh phone an hmang nasa emem a, mahse a hman dan tha tak kan hriat lo chuan kan tan a pawi thei ani.

Dik (Corrected Mizo):
Tun laiah chuan zirlaiten lehkha leh phone an hmang nasa em em a, mahse a hman dan ṭha tak kan hriat loh chuan kan tan a pawi thei a ni.`,
  },
];

export const ALL_WRITING_GUIDES: WritingGuide[] = [
  ...ENGLISH_WRITING_GUIDES,
  ...MIZO_WRITING_GUIDES,
];
