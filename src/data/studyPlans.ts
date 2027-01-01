export interface StudyPlanDay {
  id: string;
  day: number;
  title: string;
  focus: string;
  priority: 'High Probability' | 'Medium Probability' | 'Revision & Mock';
  tasks: Array<{ id: string; text: string; duration: string }>;
}

export const STUDY_PLAN_7_DAYS: StudyPlanDay[] = [
  {
    id: '7d-1',
    day: 1,
    title: 'Mizoram GK & High-Yield GK',
    focus: '10 Jan — Districts, Rivers, Statehood, Peace Accord & Static GK',
    priority: 'High Probability',
    tasks: [
      { id: '7d-1-a', text: 'Revise Top 50 Mizoram GK Probable Questions', duration: '45 min' },
      { id: '7d-1-b', text: 'Read Indian Polity Article 371G, Fundamental Rights & Amendments', duration: '35 min' },
      { id: '7d-1-c', text: 'Take 1 Daily 20 Probable Quiz + review wrong answers', duration: '25 min' },
    ],
  },
  {
    id: '7d-2',
    day: 2,
    title: 'Mathematics Scoring Core',
    focus: '11 Jan — Percentage, Profit & Loss, Ratio, Simple Interest',
    priority: 'High Probability',
    tasks: [
      { id: '7d-2-a', text: 'Memorize key shortcut formulas in Mathematics notes', duration: '30 min' },
      { id: '7d-2-b', text: 'Solve 40 Probable Maths MCQs (High Probability)', duration: '60 min' },
      { id: '7d-2-c', text: 'Practice Maths Subject Mock (25 Qs in 30 min)', duration: '30 min' },
    ],
  },
  {
    id: '7d-3',
    day: 3,
    title: 'General English Mastery',
    focus: '12 Jan — Tenses, Prepositions, Voice, Synonyms & Antonyms',
    priority: 'High Probability',
    tasks: [
      { id: '7d-3-a', text: 'Review all English grammar rules and idioms notes', duration: '40 min' },
      { id: '7d-3-b', text: 'Practice 40 English Probable MCQs', duration: '45 min' },
      { id: '7d-3-c', text: 'Take English Subject Mock (25 Qs)', duration: '25 min' },
    ],
  },
  {
    id: '7d-4',
    day: 4,
    title: 'Reasoning & Computer Knowledge',
    focus: '13 Jan — Number Series, Coding, Directions & MS Office Shortcuts',
    priority: 'High Probability',
    tasks: [
      { id: '7d-4-a', text: 'Practice 30 Reasoning questions (Series, Coding, Directions)', duration: '45 min' },
      { id: '7d-4-b', text: 'Revise Computer notes: CPU/RAM/ROM, Storage Units, Shortcuts', duration: '35 min' },
      { id: '7d-4-c', text: 'Take Computer + Reasoning Practice Sets', duration: '30 min' },
    ],
  },
  {
    id: '7d-5',
    day: 5,
    title: 'Full Mock Test #1 & Analysis',
    focus: '14 Jan — Simulate real 100 MCQ, 300 marks, 3-hour exam',
    priority: 'Revision & Mock',
    tasks: [
      { id: '7d-5-a', text: 'Attempt Full Mock Test (100 Qs / 300 Marks / 3 hrs)', duration: '180 min' },
      { id: '7d-5-b', text: 'Review every wrong answer saved in Revision tab', duration: '45 min' },
      { id: '7d-5-c', text: 'Ask AI Tutor to simplify your 3 weakest topics', duration: '25 min' },
    ],
  },
  {
    id: '7d-6',
    day: 6,
    title: 'Past Pattern & Mizo Proficiency',
    focus: '15 Jan — Top 100 Probable + Past Pattern + Mizo Language',
    priority: 'Revision & Mock',
    tasks: [
      { id: '7d-6-a', text: 'Complete Top 100 Most Probable Questions rapid drill', duration: '60 min' },
      { id: '7d-6-b', text: 'Complete Past Pattern Questions set (50 Qs)', duration: '45 min' },
      { id: '7d-6-c', text: 'Practice Mizo Language Proficiency Test (25 Qs)', duration: '25 min' },
    ],
  },
  {
    id: '7d-7',
    day: 7,
    title: 'Final Calm Revision Before Exam',
    focus: '16 Jan Exam Day Prep — Last 7 Days Revision & Flashcards',
    priority: 'Revision & Mock',
    tasks: [
      { id: '7d-7-a', text: 'Swipe through all Flashcards for GK & formulas', duration: '35 min' },
      { id: '7d-7-b', text: 'Review Bookmarked Questions and Wrong Answers', duration: '40 min' },
      { id: '7d-7-c', text: 'Prepare Admit Card, ID Proof, pens & sleep early', duration: '20 min' },
    ],
  },
];

export const STUDY_PLAN_15_DAYS: StudyPlanDay[] = [
  {
    id: '15d-1',
    day: 1,
    title: 'Exam Pattern + Diagnostic Mock',
    focus: 'Understand 100 MCQ / 300 Marks pattern & find weak subjects',
    priority: 'High Probability',
    tasks: [
      { id: '15d-1-a', text: 'Read exam pattern breakdown & set daily target', duration: '15 min' },
      { id: '15d-1-b', text: 'Take Daily 20 Probable Quiz across all subjects', duration: '25 min' },
      { id: '15d-1-c', text: 'Record baseline Physical Tracker stats', duration: '30 min' },
    ],
  },
  {
    id: '15d-2',
    day: 2,
    title: 'Mizoram GK Foundation',
    focus: 'Districts, geography, rivers, lakes, peaks & symbols',
    priority: 'High Probability',
    tasks: [
      { id: '15d-2-a', text: 'Read all Mizoram GK study notes', duration: '40 min' },
      { id: '15d-2-b', text: 'Solve 30 Mizoram GK Probable Questions', duration: '35 min' },
    ],
  },
  {
    id: '15d-3',
    day: 3,
    title: 'Mizoram History, Culture & Accord',
    focus: 'Festivals, dances, MNF, Peace Accord 1986 & Statehood 1987',
    priority: 'High Probability',
    tasks: [
      { id: '15d-3-a', text: 'Complete Top 50 Mizoram GK Probable set', duration: '45 min' },
      { id: '15d-3-b', text: 'Bookmark dates & constitutional facts as flashcards', duration: '25 min' },
    ],
  },
  {
    id: '15d-4',
    day: 4,
    title: 'Maths: Percentages & Profit/Loss',
    focus: 'Most repeated arithmetic chapters in Class 10 exams',
    priority: 'High Probability',
    tasks: [
      { id: '15d-4-a', text: 'Read Mathematics Percentage & Profit/Loss shortcuts', duration: '30 min' },
      { id: '15d-4-b', text: 'Solve 25 Maths questions without calculator', duration: '45 min' },
    ],
  },
  {
    id: '15d-5',
    day: 5,
    title: 'Maths: SI/CI, Ratio & Average',
    focus: 'Quick mental calculation and formula accuracy',
    priority: 'High Probability',
    tasks: [
      { id: '15d-5-a', text: 'Solve 30 Ratio, Average & Interest MCQs', duration: '50 min' },
      { id: '15d-5-b', text: 'Ask AI Tutor to generate 10 Hard Maths questions', duration: '25 min' },
    ],
  },
  {
    id: '15d-6',
    day: 6,
    title: 'Maths: Time/Work, Speed & Mensuration',
    focus: 'High-scoring word problems and area/volume',
    priority: 'Medium Probability',
    tasks: [
      { id: '15d-6-a', text: 'Revise LCM/HCF, Time & Work and Mensuration formulas', duration: '35 min' },
      { id: '15d-6-b', text: 'Take 25-question Mathematics Subject Test', duration: '30 min' },
    ],
  },
  {
    id: '15d-7',
    day: 7,
    title: 'General English: Grammar Core',
    focus: 'Tenses, Articles, Prepositions & Subject-Verb Agreement',
    priority: 'High Probability',
    tasks: [
      { id: '15d-7-a', text: 'Study English Grammar rules notes', duration: '40 min' },
      { id: '15d-7-b', text: 'Solve 35 English Probable MCQs', duration: '40 min' },
    ],
  },
  {
    id: '15d-8',
    day: 8,
    title: 'General English: Vocab & Voice',
    focus: 'Synonyms, Antonyms, Idioms, Active/Passive & Speech',
    priority: 'High Probability',
    tasks: [
      { id: '15d-8-a', text: 'Practice 30 vocabulary & voice questions', duration: '40 min' },
      { id: '15d-8-b', text: 'Take 25-question English Subject Test', duration: '25 min' },
    ],
  },
  {
    id: '15d-9',
    day: 9,
    title: 'Indian Polity & History',
    focus: 'Constitution, Fundamental Rights, Modern Freedom Struggle',
    priority: 'High Probability',
    tasks: [
      { id: '15d-9-a', text: 'Read Indian Polity & History notes', duration: '45 min' },
      { id: '15d-9-b', text: 'Solve 30 Polity + 30 History MCQs', duration: '50 min' },
    ],
  },
  {
    id: '15d-10',
    day: 10,
    title: 'Geography & General Science',
    focus: 'Indian rivers, soils, physics SI units, vitamins & chemistry',
    priority: 'Medium Probability',
    tasks: [
      { id: '15d-10-a', text: 'Read Geography & General Science notes', duration: '45 min' },
      { id: '15d-10-b', text: 'Solve 40 mixed Geo + Science MCQs', duration: '45 min' },
    ],
  },
  {
    id: '15d-11',
    day: 11,
    title: 'Reasoning Speed Drill',
    focus: 'Number/Letter Series, Coding-Decoding, Directions, Blood Relations',
    priority: 'High Probability',
    tasks: [
      { id: '15d-11-a', text: 'Solve 40 Reasoning MCQs under 40 minutes', duration: '40 min' },
      { id: '15d-11-b', text: 'Review shortcut tricks for series & alphabet ranks', duration: '25 min' },
    ],
  },
  {
    id: '15d-12',
    day: 12,
    title: 'Computer Knowledge & Current Affairs',
    focus: '10 guaranteed Computer MCQs + key NE India current events',
    priority: 'High Probability',
    tasks: [
      { id: '15d-12-a', text: 'Revise Computer Knowledge notes & shortcuts', duration: '35 min' },
      { id: '15d-12-b', text: 'Solve 30 Computer + 20 Current Affairs MCQs', duration: '40 min' },
    ],
  },
  {
    id: '15d-13',
    day: 13,
    title: 'Mizo Language Proficiency & Past Pattern',
    focus: 'Mizo grammar, proverbs, vocabulary + Past Pattern test',
    priority: 'Medium Probability',
    tasks: [
      { id: '15d-13-a', text: 'Complete Mizo Language Proficiency Test (25 Qs)', duration: '30 min' },
      { id: '15d-13-b', text: 'Attempt 50 Past Pattern Questions with explanations', duration: '60 min' },
    ],
  },
  {
    id: '15d-14',
    day: 14,
    title: 'Full Mock Test Marathon',
    focus: 'Real exam simulation (100 Qs, 300 Marks, 3 Hours)',
    priority: 'Revision & Mock',
    tasks: [
      { id: '15d-14-a', text: 'Take Full Mock Test with negative marking OFF then review', duration: '180 min' },
      { id: '15d-14-b', text: 'Re-solve every question in your Wrong Answers bank', duration: '45 min' },
    ],
  },
  {
    id: '15d-15',
    day: 15,
    title: 'Top 100 Revision & AI Interview',
    focus: 'Final polish of probable topics + practice speaking calmly',
    priority: 'Revision & Mock',
    tasks: [
      { id: '15d-15-a', text: 'Review Top 100 Most Probable Questions', duration: '60 min' },
      { id: '15d-15-b', text: 'Complete 1 Medium AI Interview session', duration: '20 min' },
      { id: '15d-15-c', text: 'Final flashcards sweep & rest well', duration: '25 min' },
    ],
  },
];

export const STUDY_PLAN_30_DAYS: StudyPlanDay[] = [
  ...Array.from({ length: 30 }, (_, idx) => {
    const day = idx + 1;
    const topics = [
      ['Mizoram GK: Districts & HQs', 'Read notes & practice 20 Mizoram GK Qs'],
      ['Mizoram GK: Rivers, Lakes & Peaks', 'Memorize Tlawng, Chhimtuipui, Phawngpui, Palak'],
      ['Mizoram History & Festivals', 'Review Peace Accord 1986, Statehood 1987, Kut'],
      ['English: Articles & Prepositions', 'Revise rules & solve 25 grammar Qs'],
      ['English: Tenses & Verbs', 'Complete 25 tense correction Qs'],
      ['English: Active/Passive & Speech', 'Learn conversion rules & solve 20 Qs'],
      ['English: Synonyms, Antonyms & Idioms', 'Memorize 30 high-yield vocab pairs'],
      ['Maths: Number System, LCM & HCF', 'Master divisibility & HCF×LCM=Product'],
      ['Maths: Percentage & Decimals', 'Practice percentage increase/decrease'],
      ['Maths: Profit, Loss & Discount', 'Solve 25 CP/SP/MP problems'],
      ['Maths: Simple & Compound Interest', 'Compare SI vs CI formulas & practice'],
      ['Maths: Ratio, Proportion & Mixture', 'Solve 25 ratio problems'],
      ['Maths: Averages & Ages', 'Shortcut tricks for average change'],
      ['Maths: Time, Work & Pipes', 'Work-rate fraction method practice'],
      ['Maths: Speed, Time & Distance', 'Master km/h to m/s (5/18) conversion'],
      ['Maths: Mensuration (2D & 3D)', 'Area, perimeter, volume formulas'],
      ['Indian Polity: Constitution & Preamble', 'Key features, borrowed sources, schedules'],
      ['Indian Polity: Rights, Duties & Art 371G', 'Fundamental Rights (Art 12-35) + Mizoram'],
      ['Indian Polity: Parliament & State Govt', 'President, PM, Governor, CM, Panchayati Raj'],
      ['History: Ancient & Medieval India', 'Indus Valley, Buddhism, Maurya, Gupta, Mughal'],
      ['History: Freedom Struggle (1857-1947)', 'INC sessions, Gandhi movements, INA'],
      ['Geography: India Physical & Rivers', 'Himalayas, Ghats, major river systems'],
      ['Geography: Soils, Monsoon & NE India', 'Crop types, national parks, climate'],
      ['General Science: Physics Basics', 'SI units, motion, mirrors, electricity'],
      ['General Science: Chemistry Basics', 'Periodic table, acids/bases, everyday compounds'],
      ['General Science: Biology & Vitamins', 'Cells, blood groups, vitamins & deficiencies'],
      ['Reasoning: Series, Coding & Analogy', 'Practice 40 fast reasoning questions'],
      ['Computer Knowledge Complete', 'Hardware, CPU/RAM, OS, MS Office, Internet'],
      ['Current Affairs & Mizo Proficiency', 'Recent NE milestones + Mizo tawng upa'],
      ['Full Mock Test + Revision Marathon', '100 MCQ mock, error review & AI Interview'],
    ];
    const [title, focus] = topics[idx];
    const priority: StudyPlanDay['priority'] =
      day <= 16 || day === 27 || day === 28
        ? 'High Probability'
        : day >= 29
          ? 'Revision & Mock'
          : 'Medium Probability';
    return {
      id: `30d-${day}`,
      day,
      title,
      focus,
      priority,
      tasks: [
        { id: `30d-${day}-a`, text: `Study complete notes for ${title}`, duration: '35 min' },
        { id: `30d-${day}-b`, text: `Solve 25 Probable MCQs on this topic`, duration: '35 min' },
        { id: `30d-${day}-c`, text: `Revise wrong answers & do 20 min physical run`, duration: '25 min' },
      ],
    };
  }),
];
