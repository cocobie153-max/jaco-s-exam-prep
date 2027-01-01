import type { AppLanguage, LocalProgress, Question } from '../types';

const KEYS = {
  descAccepted: 'jaco_desc_accepted_v1',
  language: 'jaco_language_v1',
  progress: 'jaco_progress_v1',
  savedMobile: 'jaco_last_mobile_v1',
};

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getDefaultProgress(): LocalProgress {
  const today = todayIso();
  return {
    solvedIds: {},
    wrongIds: [],
    bookmarkedIds: [],
    subjectStats: {},
    dailyGoal: 30,
    dailySolvedCount: 0,
    dailyDate: today,
    streak: 1,
    lastStudyDate: today,
    studyChecklist: {},
    lastVisited: { view: 'probable', label: 'Probable Questions', detail: 'High Probability' },
    physicalRecords: [],
    localMockHistory: [],
  };
}

export function loadDescriptionAccepted(): boolean {
  try {
    return localStorage.getItem(KEYS.descAccepted) === 'true';
  } catch {
    return false;
  }
}

export function saveDescriptionAccepted(val: boolean) {
  try {
    localStorage.setItem(KEYS.descAccepted, val ? 'true' : 'false');
  } catch {
    // ignore storage errors
  }
}

export function loadSavedLanguage(): AppLanguage {
  try {
    const val = localStorage.getItem(KEYS.language) as AppLanguage | null;
    return val || 'Mizo';
  } catch {
    return 'Mizo';
  }
}

export function saveSavedLanguage(lang: AppLanguage) {
  try {
    localStorage.setItem(KEYS.language, lang);
  } catch {
    // ignore
  }
}

export function loadLastMobile(): string {
  try {
    return localStorage.getItem(KEYS.savedMobile) || '';
  } catch {
    return '';
  }
}

export function saveLastMobile(mobile: string) {
  try {
    localStorage.setItem(KEYS.savedMobile, mobile);
  } catch {
    // ignore
  }
}

export function loadLocalProgress(): LocalProgress {
  try {
    const raw = localStorage.getItem(KEYS.progress);
    if (!raw) return getDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<LocalProgress>;
    const def = getDefaultProgress();
    const today = todayIso();

    let streak = typeof parsed.streak === 'number' ? parsed.streak : 1;
    let dailySolvedCount = typeof parsed.dailySolvedCount === 'number' ? parsed.dailySolvedCount : 0;
    const lastDate = parsed.lastStudyDate || today;

    if (parsed.dailyDate !== today) {
      dailySolvedCount = 0;
      const diffMs = new Date(today).getTime() - new Date(lastDate).getTime();
      const diffDays = Math.round(diffMs / 86400000);
      if (diffDays === 1) streak += 1;
      else if (diffDays > 1) streak = 1;
    }

    return {
      ...def,
      ...parsed,
      dailyDate: today,
      dailySolvedCount,
      streak,
      solvedIds: parsed.solvedIds || {},
      wrongIds: Array.isArray(parsed.wrongIds) ? parsed.wrongIds : [],
      bookmarkedIds: Array.isArray(parsed.bookmarkedIds) ? parsed.bookmarkedIds : [],
      subjectStats: parsed.subjectStats || {},
      studyChecklist: parsed.studyChecklist || {},
      physicalRecords: Array.isArray(parsed.physicalRecords) ? parsed.physicalRecords : [],
      localMockHistory: Array.isArray(parsed.localMockHistory) ? parsed.localMockHistory : [],
      lastVisited: parsed.lastVisited || def.lastVisited,
    };
  } catch {
    return getDefaultProgress();
  }
}

export function saveLocalProgress(progress: LocalProgress) {
  try {
    localStorage.setItem(KEYS.progress, JSON.stringify(progress));
  } catch {
    // ignore quota errors
  }
}

// Helper to display question explanation in selected language (uses curated Mizo/Hindi when present)
export function getLocalExplanation(q: Question, language: AppLanguage): {
  text: string;
  needsAIForExactLang: boolean;
} {
  if (language === 'Mizo' && q.explanationMizo) {
    return { text: q.explanationMizo, needsAIForExactLang: false };
  }
  if (language === 'Hindi' && q.explanationHindi) {
    return { text: q.explanationHindi, needsAIForExactLang: false };
  }
  if (language === 'English') {
    return { text: q.explanation, needsAIForExactLang: false };
  }
  return {
    text: q.explanation,
    needsAIForExactLang: true,
  };
}
