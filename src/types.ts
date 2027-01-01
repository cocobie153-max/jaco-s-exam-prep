export const APP_NAME = "Jaco's Exam Prep";
export const APP_TAGLINE = "Made by Jaco's";
export const CREATOR_NAME = 'S. Laljacob Malsawmdawnga';
export const CREATOR_PHONE = '9362931153';
export const LAUNCH_DATE_DISPLAY = '5 January 2027';
export const EXAM_DATE_ISO = '2027-01-16T09:00:00+05:30';
export const EXAM_DATE_DISPLAY = '16 January 2027';
export const CREATOR_CLOSING_MIZO =
  'In lo hmang tangkai ngei ka beisei. Buaina, harsatna leh dah belh duh in neih chuan in rawn sawi dawn nia.';

export const HERO_IMAGE_PATH = '/src/assets/images/hero_mizoram_study_1798813765000.jpg';
export const INTERVIEW_IMAGE_PATH = '/src/assets/images/interview_room_bg_1798813766824.jpg';
export const EMBLEM_IMAGE_PATH = '/src/assets/images/jaco_study_emblem_1798813766493.jpg';

export const MIZORAM_DISTRICTS = [
  'Aizawl',
  'Lunglei',
  'Siaha',
  'Champhai',
  'Kolasib',
  'Serchhip',
  'Lawngtlai',
  'Mamit',
  'Saitual',
  'Khawzawl',
  'Hnahthial',
] as const;

export type MizoramDistrict = (typeof MIZORAM_DISTRICTS)[number];

export const LANGUAGES = [
  'Mizo',
  'English',
  'Hindi',
  'Bengali',
  'Assamese',
  'Nepali',
  'Manipuri',
  'Khasi',
  'Garo',
  'Hmar',
  'Lai',
  'Mara',
  'Paite',
  'Thadou-Kuki',
  'Other',
] as const;

export type AppLanguage = (typeof LANGUAGES)[number];

export const DESCRIPTION_TEXTS: Record<'Mizo' | 'English' | 'Hindi', string> = {
  Mizo:
    "Khawngaihin hei hi chhiar hmasa ang che. A hmasain, in number leh hming ka tih chhan chu: Hei hi ka app siam a ni a, miin ka phalna la hmasa lovin an lo login ve ngawt loh nan a ni e. Tin, a him zawk nan a ni bawk e. Tin, he app hi rin bur tur a ni lo va, mahni self-test nan leh Mizo te tan hma kan sawn zel theih nana siam ka ni e. Khawngaihin, lehkhabu tluk a awm lo va, mahse lehkhabu nei pha lo leh coaching kal thei lo te tan bik liau liaua ka siam a ni e. Siamtu: S. Laljacob Malsawmdawnga, Phone: 9362931153. In lo hmang tangkai ngei ka beisei. Buaina, harsatna leh dah belh duh in neih chuan in rawn sawi dawn nia.\n\nHriattur Pawimawh: He app (Jaco's Exam Prep) hi mimal siam (independent educational tool) a ni a, Mizoram Police emaw Mizoram Sawrkar nen inzawmna engmah a nei lo. Zawhna leh zirlaite hi inbuatsaihna puihtu atana buatsaih chawp a ni.",
  English:
    "Please read this first. First, the reason I ask for your name and mobile number is: This is an app created by me, and it is to prevent people from logging in without my permission. It is also for better security. This app is not to be relied upon completely. It is made for self-testing and to help Mizo people progress further. Please note, nothing can replace books, but this app is made especially for those who cannot afford books and cannot attend coaching. Creator: S. Laljacob Malsawmdawnga, Phone: 9362931153. I hope you will find it useful. If you have any problems, difficulties, or suggestions for improvement, please let me know.\n\nDisclaimer: This app (Jaco's Exam Prep) is an independent educational tool created by an individual and has no affiliation with the Mizoram Police or the Government of Mizoram. All questions and study materials are custom-prepared for exam preparation practice.",
  Hindi:
    "कृपया पहले इसे पढ़ें। सबसे पहले, मैं आपका नाम और मोबाइल नंबर इसलिए मांगता हूं क्योंकि यह ऐप मेरे द्वारा बनाया गया है, और यह लोगों को मेरी अनुमति के बिना लॉगिन करने से रोकने के लिए है। यह बेहतर सुरक्षा के लिए भी है। इस ऐप पर पूरी तरह निर्भर नहीं रहना चाहिए। यह सेल्फ-टेस्ट और मिज़ो लोगों को आगे बढ़ने में मदद करने के लिए बनाया गया है। कृपया ध्यान दें, किताबों की जगह कोई नहीं ले सकता, लेकिन यह ऐप विशेष रूप से उनके लिए बनाया गया है जो किताबें नहीं खरीद सकते और कोचिंग नहीं जा सकते। निर्माता: S. Laljacob Malsawmdawnga, Phone: 9362931153. मुझे आशा है कि यह आपके लिए उपयोगी होगा। यदि आपको कोई समस्या, कठिनाई या सुधार के लिए सुझाव हो, तो कृपया मुझे बताएं।\n\nअस्वीकरण: यह ऐप (Jaco's Exam Prep) एक स्वतंत्र शैक्षिक उपकरण है और इसका मिज़ोरम पुलिस या मिज़ोरम सरकार से कोई संबंध नहीं है। सभी प्रश्न और अध्ययन सामग्री केवल परीक्षा की तैयारी के अभ्यास के लिए तैयार किए गए हैं।",
};

export const SUBJECTS = [
  'General English',
  'Mathematics',
  'General Knowledge',
  'Mizoram GK',
  'Indian Polity',
  'History',
  'Geography',
  'General Science',
  'Reasoning',
  'Computer Knowledge',
  'Current Affairs',
  'Mizo Language',
] as const;

export type SubjectName = (typeof SUBJECTS)[number];

export const EXAM_PATTERN_WEIGHTS: Array<{
  subject: string;
  questions: number;
  marks: number;
  note: string;
}> = [
  { subject: 'General English', questions: 25, marks: 75, note: 'Grammar, Vocabulary, Usage' },
  { subject: 'Mathematics', questions: 25, marks: 75, note: 'HSLC Class 10 Arithmetic & Algebra' },
  { subject: 'General Knowledge', questions: 25, marks: 75, note: 'India, Mizoram, Polity, History, Science' },
  { subject: 'Reasoning', questions: 15, marks: 45, note: 'Series, Coding, Logic, Directions' },
  { subject: 'Computer Knowledge', questions: 10, marks: 30, note: 'Basics, MS Office, Internet' },
];

export type ProbabilityLevel = 'High Probability' | 'Medium Probability' | 'Repeated Topic';

export type QuestionSource = 'Probable' | 'Past Pattern Question' | 'AI Generated';

export interface Question {
  id: string;
  subject: SubjectName;
  topic: string;
  question: string;
  options: [string, string, string, string] | string[];
  correctIndex: number;
  explanation: string;
  explanationMizo?: string;
  explanationHindi?: string;
  probability: ProbabilityLevel;
  source?: QuestionSource;
  yearTag?: string;
  isTop100?: boolean;
  isTop50Mizoram?: boolean;
  isLast7Days?: boolean;
  shortcut?: string;
}

export interface MockAttempt {
  id: string;
  testType: string;
  score: number;
  maxScore: number;
  correct: number;
  wrong: number;
  skipped: number;
  accuracy: number;
  durationSec: number;
  negativeMarking: boolean;
  takenAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  mobile: string;
  district: string;
  language: AppLanguage;
  status: 'active' | 'pending' | 'blocked';
  createdAt: string;
  lastLoginAt: string;
  lastActiveAt: string;
  totalSolved: number;
  totalCorrect: number;
  streak: number;
  bestMockScore: number;
  bestMockOutOf: number;
  mockAttempts: MockAttempt[];
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  district: string;
  bestMockScore: number;
  bestMockOutOf: number;
  normalizedOutOf300: number;
  totalSolved: number;
  accuracy: number;
  testsTaken: number;
  lastActiveAt: string;
}

export interface StudyTopicNote {
  id: string;
  subject: SubjectName;
  title: string;
  summary: string;
  summaryMizo: string;
  summaryHindi: string;
  keyPoints: string[];
  formulasOrShortcuts: string[];
  priority: ProbabilityLevel;
}

export interface PhysicalRecord {
  id: string;
  date: string;
  event: '1.6km Run' | '100m Sprint' | 'Push-ups' | 'Sit-ups' | 'Long Jump' | 'Height' | 'Weight' | 'Chest (Normal)' | 'Chest (Expanded)';
  value: string;
  note?: string;
}

export interface LocalProgress {
  solvedIds: Record<string, number>; // questionId -> chosenOptionIndex
  wrongIds: string[];
  bookmarkedIds: string[];
  subjectStats: Record<string, { attempted: number; correct: number }>;
  dailyGoal: number;
  dailySolvedCount: number;
  dailyDate: string;
  streak: number;
  lastStudyDate: string;
  studyChecklist: Record<string, boolean>;
  lastVisited: { view: ViewKey; label: string; detail?: string };
  physicalRecords: PhysicalRecord[];
  localMockHistory: MockAttempt[];
}

export type ViewKey =
  | 'home'
  | 'probable'
  | 'past-pattern'
  | 'subjects'
  | 'writing'
  | 'mock-tests'
  | 'ai-tutor'
  | 'ai-interview'
  | 'revision'
  | 'physical'
  | 'study-plan'
  | 'leaderboard'
  | 'contact'
  | 'settings'
  | 'admin';

export interface AIContextPayload {
  title: string;
  subject?: string;
  topic?: string;
  content: string;
  initialMode?: 'answer' | 'explain_simply' | 'give_example' | 'shortcut';
}

export interface InterviewMessage {
  role: 'interviewer' | 'candidate';
  text: string;
  timestamp: string;
}

export interface InterviewEvaluation {
  scoreOutOf100: number;
  verdict: string;
  categoryScores: {
    confidence: number;
    knowledge: number;
    discipline: number;
    communication: number;
  };
  strengths: string[];
  mistakes: string[];
  correctedAnswers: Array<{ question: string; betterAnswer: string }>;
  improvementTips: string[];
}

export interface WritingEvaluation {
  scoreOutOf100: number;
  gradeLabel: string;
  categoryScores: {
    format: number;
    grammar: number;
    vocabulary: number;
    clarity: number;
  };
  summaryFeedback: string;
  corrections: Array<{ original: string; corrected: string; reason: string }>;
  modelRewrite: string;
  tips: string[];
}
