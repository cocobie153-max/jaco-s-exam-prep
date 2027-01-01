import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ClipboardCheck,
  HelpCircle,
  Home,
  MessageSquare,
  Settings,
} from 'lucide-react';
import {
  APP_NAME,
  APP_TAGLINE,
  CREATOR_NAME,
  LAUNCH_DATE_DISPLAY,
  type AIContextPayload,
  type AppLanguage,
  type LocalProgress,
  type PhysicalRecord,
  type Question,
  type SubjectName,
  type UserProfile,
  type ViewKey,
} from './types';
import {
  getAllProbableQuestions,
  getPastPatternQuestions,
} from './data/questionsGenerator';
import {
  loadDescriptionAccepted,
  loadLocalProgress,
  loadSavedLanguage,
  saveDescriptionAccepted,
  saveLocalProgress,
  saveSavedLanguage,
  todayIso,
} from './lib/storage';
import { auth } from './lib/firebase';
import {
  signOutFirebase,
  submitFirebaseMockAttempt,
  syncFirebaseProgress,
  updateFirebaseProfile,
} from './lib/firebaseService';
import { DescriptionGate } from './components/DescriptionGate';
import { AuthScreen } from './components/AuthScreen';
import { DashboardView } from './components/DashboardView';
import { QuestionBankView } from './components/QuestionBankView';
import { SubjectsView } from './components/SubjectsView';
import { WritingPracticeView, type WritingTab } from './components/WritingPracticeView';
import { MockTestsView } from './components/MockTestsView';
import { AITutorView } from './components/AITutorView';
import { AIInterviewView } from './components/AIInterviewView';
import { RevisionView } from './components/RevisionView';
import { PhysicalTrackerView } from './components/PhysicalTrackerView';
import { StudyPlanView } from './components/StudyPlanView';
import { LeaderboardView } from './components/LeaderboardView';
import { ContactView } from './components/ContactView';
import { SettingsView } from './components/SettingsView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { OfflineIndicator, PWAInstallBanner } from './components/PWAInstallBanner';

const NAV_LABELS: Record<ViewKey, string> = {
  home: 'Home',
  probable: 'Probable Questions',
  'past-pattern': 'Past Pattern Questions',
  subjects: 'All Subjects',
  writing: 'Writing Practice',
  'mock-tests': 'Mock Tests',
  'ai-tutor': 'Ask AI',
  'ai-interview': 'AI Interview',
  revision: 'Revision & Flashcards',
  physical: 'Physical Test Tracker',
  'study-plan': 'Study Plan',
  leaderboard: 'Leaderboard',
  contact: 'Contact',
  settings: 'Settings',
  admin: 'Admin Dashboard',
};

export default function App() {
  const [descAccepted, setDescAccepted] = useState<boolean>(() => loadDescriptionAccepted());
  const [language, setLanguage] = useState<AppLanguage>(() => loadSavedLanguage());
  const [user, setUser] = useState<UserProfile | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [view, setView] = useState<ViewKey>('home');
  const [subjectPreset, setSubjectPreset] = useState<string>('All');
  const [writingTabPreset, setWritingTabPreset] = useState<WritingTab>('english');
  const [aiContext, setAiContext] = useState<AIContextPayload | null>(null);
  const [progress, setProgress] = useState<LocalProgress>(() => loadLocalProgress());

  const probableQuestions = useMemo(() => getAllProbableQuestions(), []);
  const pastPatternQuestions = useMemo(() => getPastPatternQuestions(), []);
  const combinedQuestionLookup = useMemo(
    () => [...probableQuestions, ...pastPatternQuestions],
    [probableQuestions, pastPatternQuestions],
  );

  // Auto-save progress to localStorage on every change
  useEffect(() => {
    saveLocalProgress(progress);
  }, [progress]);

  // Persist language choice
  useEffect(() => {
    saveSavedLanguage(language);
  }, [language]);

  const navigate = useCallback((nextView: ViewKey, subjectFilter?: string) => {
    if (nextView === 'admin') {
      setAdminOpen(true);
      return;
    }
    setView(nextView);
    if (subjectFilter) setSubjectPreset(subjectFilter);
    else if (nextView === 'probable') setSubjectPreset('All');
    if (nextView !== 'home' && nextView !== 'settings' && nextView !== 'contact') {
      setProgress((prev) => ({
        ...prev,
        lastVisited: {
          view: nextView,
          label: NAV_LABELS[nextView],
          detail: subjectFilter || undefined,
        },
      }));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenAI = useCallback((payload: AIContextPayload) => {
    setAiContext(payload);
    setView('ai-tutor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleRecordAnswer = useCallback(
    (q: Question, chosenIndex: number) => {
      const isCorrect = chosenIndex === q.correctIndex;
      setProgress((prev) => {
        const alreadySolved = prev.solvedIds[q.id] !== undefined;
        const solvedIds = { ...prev.solvedIds, [q.id]: chosenIndex };
        const wrongSet = new Set(prev.wrongIds);
        if (!isCorrect) wrongSet.add(q.id);
        else wrongSet.delete(q.id);

        const prevSub = prev.subjectStats[q.subject] || { attempted: 0, correct: 0 };
        const nextStats = {
          ...prev.subjectStats,
          [q.subject]: alreadySolved
            ? prevSub
            : {
                attempted: prevSub.attempted + 1,
                correct: prevSub.correct + (isCorrect ? 1 : 0),
              },
        };

        const dailySolvedCount = alreadySolved
          ? prev.dailySolvedCount
          : prev.dailySolvedCount + 1;
        const next: LocalProgress = {
          ...prev,
          solvedIds,
          wrongIds: Array.from(wrongSet),
          subjectStats: nextStats,
          dailySolvedCount,
          dailyDate: todayIso(),
          lastStudyDate: todayIso(),
        };

        if (user && !alreadySolved) {
          const totalSolved = Object.keys(solvedIds).length;
          const totalCorrect = Object.values(nextStats).reduce((s, x) => s + x.correct, 0);
          void syncFirebaseProgress(user.id, { totalSolved, totalCorrect, streak: next.streak });
        }

        return next;
      });
    },
    [user],
  );

  const handleToggleBookmark = useCallback((questionId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedIds.includes(questionId);
      return {
        ...prev,
        bookmarkedIds: exists
          ? prev.bookmarkedIds.filter((id) => id !== questionId)
          : [questionId, ...prev.bookmarkedIds],
      };
    });
  }, []);

  const handleRemoveWrong = useCallback((questionId: string) => {
    setProgress((prev) => ({
      ...prev,
      wrongIds: prev.wrongIds.filter((id) => id !== questionId),
    }));
  }, []);

  const handleCompleteMock = useCallback(
    async (payload: {
      testType: string;
      score: number;
      maxScore: number;
      correct: number;
      wrong: number;
      skipped: number;
      durationSec: number;
      negativeMarking: boolean;
      wrongQuestionIds: string[];
    }) => {
      // Save wrong answers & local history immediately
      const localAttempt = {
        id: `local-${Date.now()}`,
        testType: payload.testType,
        score: payload.score,
        maxScore: payload.maxScore,
        correct: payload.correct,
        wrong: payload.wrong,
        skipped: payload.skipped,
        accuracy:
          payload.correct + payload.wrong > 0
            ? Math.round((payload.correct / (payload.correct + payload.wrong)) * 100)
            : 0,
        durationSec: payload.durationSec,
        negativeMarking: payload.negativeMarking,
        takenAt: new Date().toISOString(),
      };

      setProgress((prev) => ({
        ...prev,
        wrongIds: Array.from(new Set([...payload.wrongQuestionIds, ...prev.wrongIds])),
        dailySolvedCount: prev.dailySolvedCount + payload.correct + payload.wrong,
        localMockHistory: [localAttempt, ...prev.localMockHistory].slice(0, 30),
        lastStudyDate: todayIso(),
      }));

      // Sync to Firebase Firestore for Leaderboard & Admin Dashboard
      if (user) {
        try {
          const res = await submitFirebaseMockAttempt(user.id, {
            testType: payload.testType,
            score: payload.score,
            maxScore: payload.maxScore,
            correct: payload.correct,
            wrong: payload.wrong,
            skipped: payload.skipped,
            durationSec: payload.durationSec,
            negativeMarking: payload.negativeMarking,
          });
          setUser(res.updatedProfile);
        } catch {
          // Keep local result safe if internet drops temporarily
        }
      }
    },
    [user],
  );

  const handleAddPhysical = useCallback((rec: PhysicalRecord) => {
    setProgress((prev) => ({
      ...prev,
      physicalRecords: [rec, ...prev.physicalRecords].slice(0, 100),
    }));
  }, []);

  const handleDeletePhysical = useCallback((id: string) => {
    setProgress((prev) => ({
      ...prev,
      physicalRecords: prev.physicalRecords.filter((r) => r.id !== id),
    }));
  }, []);

  const handleToggleStudyTask = useCallback((taskId: string) => {
    setProgress((prev) => ({
      ...prev,
      studyChecklist: {
        ...prev.studyChecklist,
        [taskId]: !prev.studyChecklist[taskId],
      },
    }));
  }, []);

  const handleChangeLanguage = useCallback(
    async (lang: AppLanguage) => {
      setLanguage(lang);
      saveSavedLanguage(lang);
      if (user) {
        setUser((prev) => (prev ? { ...prev, language: lang } : prev));
        try {
          await updateFirebaseProfile(user.id, { language: lang });
        } catch {
          // Keep local language preference if offline temporarily
        }
      }
    },
    [user],
  );

  const handleChangeDistrict = useCallback(
    async (district: string) => {
      if (user) {
        setUser((prev) => (prev ? { ...prev, district } : prev));
        try {
          await updateFirebaseProfile(user.id, { district });
        } catch {
          // Keep local district update if offline temporarily
        }
      }
    },
    [user],
  );

  const handleLogout = useCallback(() => {
    if (auth.currentUser && !auth.currentUser.isAnonymous) {
      void signOutFirebase();
    }
    setUser(null);
    setView('home');
  }, []);

  // Admin panel can be opened anytime by owner
  if (adminOpen) {
    return <AdminDashboardView onBack={() => setAdminOpen(false)} />;
  }

  // Step 1: Mandatory Description Gate before Login
  if (!descAccepted) {
    const initialLang: 'Mizo' | 'English' | 'Hindi' =
      language === 'Hindi' ? 'Hindi' : language === 'English' ? 'English' : 'Mizo';
    return (
      <DescriptionGate
        initialLang={initialLang}
        onAccept={(chosenLang) => {
          saveDescriptionAccepted(true);
          setDescAccepted(true);
          setLanguage(chosenLang);
          saveSavedLanguage(chosenLang);
        }}
      />
    );
  }

  // Step 2: Mobile + 4-Digit PIN Login / Register
  if (!user) {
    return (
      <AuthScreen
        defaultLanguage={language}
        onAuthenticated={(loggedInUser) => {
          setUser(loggedInUser);
          setLanguage(loggedInUser.language);
          saveSavedLanguage(loggedInUser.language);
          setView('home');
        }}
        onBackToDescription={() => {
          saveDescriptionAccepted(false);
          setDescAccepted(false);
        }}
        onOpenAdmin={() => setAdminOpen(true)}
      />
    );
  }

  // Merged mock history (server + local fallback)
  const mergedHistory =
    user.mockAttempts.length > 0 ? user.mockAttempts : progress.localMockHistory;

  const bottomTabs: Array<{ id: ViewKey; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'probable', label: 'Probable', icon: HelpCircle },
    { id: 'mock-tests', label: 'Mock Test', icon: ClipboardCheck },
    { id: 'ai-tutor', label: 'Ask AI', icon: MessageSquare },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F4F7FB] flex flex-col">
      {/* Top Bar Contract: Single-line Brand — 5 single-line nav links — 1 primary action */}
      <header className="sticky top-0 z-30 h-14 bg-[#0B1F44] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto h-full px-4 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            {APP_NAME}
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-sky-100">
            {[
              { id: 'home', label: 'Home' },
              { id: 'probable', label: 'Probable' },
              { id: 'subjects', label: 'Subjects' },
              { id: 'mock-tests', label: 'Mock Tests' },
              { id: 'ai-interview', label: 'AI Interview' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id as ViewKey)}
                className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  view === item.id
                    ? 'text-white underline underline-offset-8 decoration-sky-300 decoration-2'
                    : 'hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => navigate('settings')}
            className="min-h-[36px] px-3.5 rounded-lg bg-white/12 hover:bg-white/20 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            {language}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 pt-5 pb-24 md:pb-12">
        {view === 'home' && (
          <>
            <PWAInstallBanner />
            <DashboardView
              user={user}
              progress={progress}
              totalBankCount={probableQuestions.length}
              pastPatternCount={pastPatternQuestions.length}
              onNavigate={navigate}
            />
          </>
        )}

        {view === 'probable' && (
          <QuestionBankView
            key={`probable-${subjectPreset}`}
            mode="probable"
            questions={probableQuestions}
            language={language}
            progress={progress}
            initialSubject={subjectPreset}
            onRecordAnswer={handleRecordAnswer}
            onToggleBookmark={handleToggleBookmark}
            onOpenAI={handleOpenAI}
          />
        )}

        {view === 'past-pattern' && (
          <QuestionBankView
            key="past-pattern"
            mode="past-pattern"
            questions={pastPatternQuestions}
            language={language}
            progress={progress}
            onRecordAnswer={handleRecordAnswer}
            onToggleBookmark={handleToggleBookmark}
            onOpenAI={handleOpenAI}
          />
        )}

        {view === 'subjects' && (
          <SubjectsView
            language={language}
            allQuestions={probableQuestions}
            onPracticeSubject={(sub: SubjectName) => navigate('probable', sub)}
            onOpenAI={handleOpenAI}
            onOpenWriting={(tab) => {
              setWritingTabPreset(tab || 'english');
              navigate('writing');
            }}
          />
        )}

        {view === 'writing' && (
          <WritingPracticeView
            key={`writing-${writingTabPreset}`}
            language={language}
            initialTab={writingTabPreset}
            onOpenAI={handleOpenAI}
          />
        )}

        {view === 'mock-tests' && (
          <MockTestsView
            allQuestions={probableQuestions}
            language={language}
            history={mergedHistory}
            onCompleteMock={handleCompleteMock}
          />
        )}

        {view === 'ai-tutor' && (
          <AITutorView
            language={language}
            initialContext={aiContext}
            onClearContext={() => setAiContext(null)}
          />
        )}

        {view === 'ai-interview' && (
          <AIInterviewView user={user} language={language} />
        )}

        {view === 'revision' && (
          <RevisionView
            allQuestions={combinedQuestionLookup}
            progress={progress}
            language={language}
            onRemoveWrong={handleRemoveWrong}
            onToggleBookmark={handleToggleBookmark}
          />
        )}

        {view === 'physical' && (
          <PhysicalTrackerView
            records={progress.physicalRecords}
            onAddRecord={handleAddPhysical}
            onDeleteRecord={handleDeletePhysical}
          />
        )}

        {view === 'study-plan' && (
          <StudyPlanView
            checklist={progress.studyChecklist}
            onToggleTask={handleToggleStudyTask}
          />
        )}

        {view === 'leaderboard' && <LeaderboardView currentUser={user} />}

        {view === 'contact' && <ContactView user={user} />}

        {view === 'settings' && (
          <SettingsView
            user={user}
            language={language}
            dailyGoal={progress.dailyGoal}
            onChangeLanguage={handleChangeLanguage}
            onChangeDistrict={handleChangeDistrict}
            onChangeDailyGoal={(goal) => setProgress((p) => ({ ...p, dailyGoal: goal }))}
            onOpenAdmin={() => setAdminOpen(true)}
            onLogout={handleLogout}
          />
        )}

        {/* Quiet Footer */}
        <footer className="mt-10 pt-5 border-t border-[#DCE4F0] text-center text-xs text-slate-500 space-y-1">
          <div>
            <strong>{APP_NAME}</strong> · {APP_TAGLINE} · Creator: {CREATOR_NAME} · Launch:{' '}
            {LAUNCH_DATE_DISPLAY}
          </div>
          <div>Unofficial self-study app — not affiliated with Mizoram Police or any government agency.</div>
        </footer>
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#DCE4F0] pb-safe"
      >
        <div className="grid grid-cols-5 h-16 items-center">
          {bottomTabs.map((tab) => {
            const Icon = tab.icon;
            const active = view === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigate(tab.id)}
                className={`h-full flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                  active ? 'text-[#0B1F44]' : 'text-slate-500'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className={`text-[11px] leading-tight ${active ? 'font-bold' : 'font-medium'}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
      <OfflineIndicator />
    </div>
  );
}
