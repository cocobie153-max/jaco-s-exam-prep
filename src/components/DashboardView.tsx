import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ChevronRight,
  ClipboardCheck,
  Clock,
  FileText,
  Flame,
  HelpCircle,
  MessageSquare,
  Mic,
  PenLine,
  Phone,
  RotateCcw,
  Target,
  Trophy,
  Activity,
} from 'lucide-react';
import {
  EXAM_DATE_DISPLAY,
  EXAM_DATE_ISO,
  EXAM_PATTERN_WEIGHTS,
  HERO_IMAGE_PATH,
  SUBJECTS,
  type LocalProgress,
  type UserProfile,
  type ViewKey,
} from '../types';

interface DashboardViewProps {
  user: UserProfile;
  progress: LocalProgress;
  totalBankCount: number;
  pastPatternCount: number;
  onNavigate: (view: ViewKey, subjectFilter?: string) => void;
}

function getCountdownParts() {
  const target = new Date(EXAM_DATE_ISO).getTime();
  const diff = Math.max(0, target - Date.now());
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  return { days, hours, minutes, seconds };
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  progress,
  totalBankCount,
  pastPatternCount,
  onNavigate,
}) => {
  const [countdown, setCountdown] = useState(getCountdownParts);

  useEffect(() => {
    const id = setInterval(() => setCountdown(getCountdownParts()), 1000);
    return () => clearInterval(id);
  }, []);

  const totalSolved = Object.keys(progress.solvedIds).length;
  const totalCorrect = useMemo(() => {
    return Object.values(progress.subjectStats).reduce((s, x) => s + x.correct, 0);
  }, [progress.subjectStats]);
  const totalAttempted = useMemo(() => {
    return Object.values(progress.subjectStats).reduce((s, x) => s + x.attempted, 0);
  }, [progress.subjectStats]);
  const accuracy = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;

  const goalPct = Math.min(100, Math.round((progress.dailySolvedCount / Math.max(1, progress.dailyGoal)) * 100));

  const weakSubjects = useMemo(() => {
    const rows = SUBJECTS.map((sub) => {
      const st = progress.subjectStats[sub];
      if (!st || st.attempted === 0) return null;
      return {
        subject: sub,
        attempted: st.attempted,
        accuracy: Math.round((st.correct / st.attempted) * 100),
      };
    }).filter(Boolean) as Array<{ subject: string; attempted: number; accuracy: number }>;
    return rows.sort((a, b) => a.accuracy - b.accuracy).slice(0, 3);
  }, [progress.subjectStats]);

  const featureTiles: Array<{
    view: ViewKey;
    title: string;
    subtitle: string;
    icon: React.FC<{ className?: string }>;
    tone: string;
  }> = [
    {
      view: 'probable',
      title: 'Probable Questions',
      subtitle: `${totalBankCount}+ MCQs`,
      icon: HelpCircle,
      tone: 'bg-blue-50 text-[#1D4ED8]',
    },
    {
      view: 'mock-tests',
      title: 'Mock Test',
      subtitle: '100 Qs · 300 Marks',
      icon: ClipboardCheck,
      tone: 'bg-indigo-50 text-indigo-700',
    },
    {
      view: 'ai-interview',
      title: 'AI Interview',
      subtitle: 'Voice & text practice',
      icon: Mic,
      tone: 'bg-sky-50 text-sky-700',
    },
    {
      view: 'ai-tutor',
      title: 'Ask AI',
      subtitle: `Answers in ${user.language}`,
      icon: MessageSquare,
      tone: 'bg-slate-100 text-[#0B1F44]',
    },
    {
      view: 'subjects',
      title: 'All Subjects',
      subtitle: '12 subjects · Full Notes',
      icon: BookOpen,
      tone: 'bg-blue-50 text-[#102A5C]',
    },
    {
      view: 'writing',
      title: 'Writing Practice',
      subtitle: 'English, Mizo & AI Eval',
      icon: PenLine,
      tone: 'bg-teal-50 text-[#0F766E]',
    },
    {
      view: 'past-pattern',
      title: 'Past Pattern Questions',
      subtitle: `${pastPatternCount}+ Pattern Qs`,
      icon: FileText,
      tone: 'bg-amber-50 text-amber-800',
    },
    {
      view: 'study-plan',
      title: 'Study Plan',
      subtitle: '7 / 15 / 30 days',
      icon: CalendarDays,
      tone: 'bg-emerald-50 text-emerald-700',
    },
    {
      view: 'leaderboard',
      title: 'Leaderboard',
      subtitle: 'District ranking',
      icon: Trophy,
      tone: 'bg-orange-50 text-orange-700',
    },
    {
      view: 'contact',
      title: 'Contact',
      subtitle: 'Help & feedback',
      icon: Phone,
      tone: 'bg-slate-100 text-slate-700',
    },
  ];

  const ringRadius = 26;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc - (goalPct / 100) * ringCirc;

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Hero Countdown Banner */}
      <section className="relative rounded-3xl overflow-hidden bg-[#0B1F44] text-white min-h-[210px] flex flex-col justify-between shadow-sm">
        <img
          src={HERO_IMAGE_PATH}
          alt="Misty blue hills of Mizoram at dawn"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F44]/95 via-[#0B1F44]/70 to-[#0B1F44]/40" />

        <div className="relative p-5 sm:p-7 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-medium text-sky-200 tracking-wide">
              Mizoram Police Constable Prep · Written Exam: {EXAM_DATE_DISPLAY}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
              Welcome, {user.name.split(' ')[0]}
            </h1>
            <p className="text-sm text-slate-200">
              {user.district} District · Explanation Language: {user.language}
            </p>
          </div>

          {/* Exam Countdown */}
          <div className="bg-white/12 backdrop-blur-md border border-white/20 rounded-2xl p-4 sm:min-w-[300px]">
            <div className="flex items-center gap-1.5 text-xs text-sky-200 font-medium mb-2.5">
              <Clock className="w-3.5 h-3.5" />
              Exam Countdown
            </div>
            <div className="grid grid-cols-4 gap-2 text-center font-mono tabular-nums">
              {[
                { val: countdown.days, label: 'Days' },
                { val: countdown.hours, label: 'Hrs' },
                { val: countdown.minutes, label: 'Min' },
                { val: countdown.seconds, label: 'Sec' },
              ].map((item) => (
                <div key={item.label} className="bg-[#0B1F44]/60 rounded-xl py-2 px-1">
                  <div className="text-xl sm:text-2xl font-bold text-white leading-none">
                    {String(item.val).padStart(2, '0')}
                  </div>
                  <div className="text-[11px] text-sky-200 mt-1">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Primary KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-[#DCE4F0] rounded-2xl p-4 flex items-center gap-3.5">
          <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
            <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
              <circle cx="32" cy="32" r={ringRadius} fill="none" stroke="#E2E8F0" strokeWidth="6" />
              <circle
                cx="32"
                cy="32"
                r={ringRadius}
                fill="none"
                stroke="#1D4ED8"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={ringCirc}
                strokeDashoffset={ringOffset}
              />
            </svg>
            <span className="absolute text-xs font-bold text-[#0B1F44] font-mono tabular-nums">
              {goalPct}%
            </span>
          </div>
          <div className="min-w-0">
            <div className="text-xs text-slate-500">Daily Target</div>
            <div className="text-lg font-bold text-[#0B1F44] font-mono tabular-nums">
              {progress.dailySolvedCount}/{progress.dailyGoal}
            </div>
            <div className="text-[11px] text-slate-500">questions today</div>
          </div>
        </div>

        <div className="bg-white border border-[#DCE4F0] rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">Study Streak</span>
            <Flame className="w-4 h-4 text-orange-600" />
          </div>
          <div className="text-2xl font-bold text-[#0B1F44] font-mono tabular-nums mt-2">
            {progress.streak} {progress.streak === 1 ? 'Day' : 'Days'}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">Keep studying daily</div>
        </div>

        <div className="bg-white border border-[#DCE4F0] rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">Questions Solved</span>
            <Target className="w-4 h-4 text-[#1D4ED8]" />
          </div>
          <div className="text-2xl font-bold text-[#0B1F44] font-mono tabular-nums mt-2">
            {Math.max(totalSolved, user.totalSolved)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">of {totalBankCount}+ bank</div>
        </div>

        <div className="bg-white border border-[#DCE4F0] rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">Accuracy</span>
            <Activity className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-[#0B1F44] font-mono tabular-nums mt-2">
            {accuracy}%
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            {totalCorrect} correct of {totalAttempted}
          </div>
        </div>
      </section>

      {/* Continue Where You Left Off */}
      <section className="bg-[#102A5C] text-white rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs text-sky-200 font-medium">Continue Where You Left Off</div>
          <h2 className="text-lg font-bold text-white">{progress.lastVisited.label}</h2>
          {progress.lastVisited.detail && (
            <p className="text-xs text-slate-300">{progress.lastVisited.detail}</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => onNavigate(progress.lastVisited.view)}
          className="min-h-[48px] px-5 bg-white text-[#0B1F44] hover:bg-sky-50 font-semibold text-sm rounded-xl inline-flex items-center justify-center gap-2 shrink-0 transition-colors cursor-pointer"
        >
          Resume Now
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* Main Feature Grid (Required Home Screen Items) */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-[#0B1F44]">All Study Features</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
          {featureTiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <button
                key={tile.view}
                type="button"
                onClick={() => onNavigate(tile.view)}
                className="group bg-white hover:bg-slate-50 active:scale-[0.99] border border-[#DCE4F0] rounded-2xl p-4 sm:p-5 text-left transition-all flex flex-col justify-between min-h-[120px] cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${tile.tone}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#1D4ED8] transition-colors shrink-0 mt-1" />
                </div>
                <div className="mt-3">
                  <div className="text-sm sm:text-[15px] font-bold text-[#0B1F44] leading-snug">
                    {tile.title}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">{tile.subtitle}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Quick Tools Row: Revision + Physical Tracker */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => onNavigate('revision')}
          className="bg-white border border-[#DCE4F0] hover:bg-slate-50 rounded-2xl p-4 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#0B1F44]">Revision & Flashcards</div>
              <div className="text-xs text-slate-500">
                {progress.wrongIds.length} wrong saved · {progress.bookmarkedIds.length} bookmarked
              </div>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('physical')}
          className="bg-white border border-[#DCE4F0] hover:bg-slate-50 rounded-2xl p-4 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#0B1F44]">Physical Test Tracker</div>
              <div className="text-xs text-slate-500">
                Running timer, push-ups, sit-ups, chest & height
              </div>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
        </button>
      </section>

      {/* Bottom split: Weak Subjects + Written Exam Pattern */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5">
          <h3 className="text-sm font-bold text-[#0B1F44] mb-3">Weak Subjects to Focus On</h3>
          {weakSubjects.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              Solve a few Probable Questions or take a Mock Test to see your weakest subjects here automatically.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {weakSubjects.map((item) => (
                <div key={item.subject} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{item.subject}</div>
                    <div className="text-xs text-slate-500 tabular-nums">
                      {item.attempted} attempted · {item.accuracy}% accuracy
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('probable', item.subject)}
                    className="min-h-[38px] px-3 text-xs font-semibold text-[#1D4ED8] bg-blue-50 hover:bg-blue-100 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Practice
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-[#0B1F44]">Written Exam Pattern</h3>
            <span className="text-xs font-mono text-slate-500 tabular-nums">100 Q · 300 Marks · 3 Hr</span>
          </div>
          <div className="divide-y divide-slate-100">
            {EXAM_PATTERN_WEIGHTS.map((row) => (
              <div key={row.subject} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                <div>
                  <div className="font-semibold text-slate-800">{row.subject}</div>
                  <div className="text-xs text-slate-500">{row.note}</div>
                </div>
                <div className="text-right font-mono text-xs text-[#0B1F44] font-semibold tabular-nums shrink-0">
                  {row.questions} Q · {row.marks} M
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
