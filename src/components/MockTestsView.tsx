import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Play,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  SUBJECTS,
  type AppLanguage,
  type MockAttempt,
  type Question,
  type SubjectName,
} from '../types';
import { buildFullMockQuestions, getPastPatternQuestions } from '../data/questionsGenerator';
import { getLocalExplanation } from '../lib/storage';

interface MockTestsViewProps {
  allQuestions: Question[];
  language: AppLanguage;
  history: MockAttempt[];
  onCompleteMock: (attempt: {
    testType: string;
    score: number;
    maxScore: number;
    correct: number;
    wrong: number;
    skipped: number;
    durationSec: number;
    negativeMarking: boolean;
    wrongQuestionIds: string[];
  }) => void;
}

interface ActiveExam {
  title: string;
  questions: Question[];
  durationSec: number;
  negativeMarking: boolean;
  marksPerCorrect: number;
}

function formatTime(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const MockTestsView: React.FC<MockTestsViewProps> = ({
  allQuestions,
  language,
  history,
  onCompleteMock,
}) => {
  const [negativeMarking, setNegativeMarking] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<SubjectName>('Mizoram GK');
  const [active, setActive] = useState<ActiveExam | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [marked, setMarked] = useState<Record<number, boolean>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [showPalette, setShowPalette] = useState(false);
  const [result, setResult] = useState<{
    exam: ActiveExam;
    correct: number;
    wrong: number;
    skipped: number;
    score: number;
    maxScore: number;
    durationSec: number;
    answers: Record<number, number>;
  } | null>(null);

  useEffect(() => {
    if (!active) return;
    if (timeLeft <= 0) {
      finishExam();
      return;
    }
    const id = setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => clearInterval(id);
  }, [active, timeLeft]);

  const shuffle = <T,>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const startTest = (exam: ActiveExam) => {
    setResult(null);
    setActive(exam);
    setCurrentIdx(0);
    setAnswers({});
    setMarked({});
    setTimeLeft(exam.durationSec);
    setShowPalette(false);
  };

  const finishExam = () => {
    if (!active) return;
    let correct = 0;
    let wrong = 0;
    const wrongIds: string[] = [];
    active.questions.forEach((q, idx) => {
      const chosen = answers[idx];
      if (chosen === undefined) return;
      if (chosen === q.correctIndex) correct += 1;
      else {
        wrong += 1;
        wrongIds.push(q.id);
      }
    });
    const skipped = active.questions.length - correct - wrong;
    const rawScore = correct * active.marksPerCorrect - (active.negativeMarking ? wrong : 0);
    const score = Math.max(0, rawScore);
    const maxScore = active.questions.length * active.marksPerCorrect;
    const elapsed = Math.max(1, active.durationSec - timeLeft);

    setResult({
      exam: active,
      correct,
      wrong,
      skipped,
      score,
      maxScore,
      durationSec: elapsed,
      answers,
    });
    setActive(null);

    onCompleteMock({
      testType: active.title,
      score,
      maxScore,
      correct,
      wrong,
      skipped,
      durationSec: elapsed,
      negativeMarking: active.negativeMarking,
      wrongQuestionIds: wrongIds,
    });
  };

  const rankEstimate = useMemo(() => {
    if (!result) return '';
    const pct = (result.score / Math.max(1, result.maxScore)) * 100;
    if (pct >= 85) return 'Top 5% — Excellent readiness';
    if (pct >= 70) return 'Top 15% — Strong candidate';
    if (pct >= 55) return 'Top 35% — Keep improving weak areas';
    return 'Needs revision — Focus on High Probability topics';
  }, [result]);

  if (active) {
    const q = active.questions[currentIdx];
    const chosen = answers[currentIdx];
    return (
      <div className="space-y-4 animate-fade-up">
        {/* Sticky compact exam header */}
        <div className="bg-[#0B1F44] text-white rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs text-sky-200">{active.title}</div>
            <div className="text-sm font-bold font-mono tabular-nums">
              Question {currentIdx + 1} / {active.questions.length}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-white/15 px-3 py-1.5 rounded-xl font-mono text-sm font-bold tabular-nums inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-sky-200" />
              {formatTime(timeLeft)}
            </div>
            <button
              type="button"
              onClick={() => setShowPalette((s) => !s)}
              className="min-h-[38px] px-3 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold cursor-pointer"
            >
              Palette
            </button>
          </div>
        </div>

        {showPalette && (
          <div className="bg-white border border-[#DCE4F0] rounded-2xl p-4">
            <div className="grid grid-cols-8 sm:grid-cols-10 gap-1.5">
              {active.questions.map((_, i) => {
                const isAns = answers[i] !== undefined;
                const isMark = Boolean(marked[i]);
                let cls = 'bg-slate-100 text-slate-600';
                if (i === currentIdx) cls = 'bg-[#0B1F44] text-white ring-2 ring-[#1D4ED8]';
                else if (isMark) cls = 'bg-amber-400 text-amber-950 font-semibold';
                else if (isAns) cls = 'bg-emerald-500 text-white font-semibold';
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setCurrentIdx(i);
                      setShowPalette(false);
                    }}
                    className={`min-h-[36px] rounded-lg text-xs font-mono cursor-pointer ${cls}`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5 space-y-4">
          <div className="text-xs text-slate-500 flex items-center justify-between gap-2">
            <span>
              {q.subject} · {q.topic}
            </span>
            <span className="font-mono">
              +{active.marksPerCorrect} / {active.negativeMarking ? '-1' : '0'}
            </span>
          </div>

          <h2 className="text-base sm:text-lg font-semibold text-slate-900 leading-relaxed">
            {q.question}
          </h2>

          <div className="space-y-2.5">
            {q.options.map((opt, oIdx) => (
              <button
                key={oIdx}
                type="button"
                onClick={() => setAnswers((prev) => ({ ...prev, [currentIdx]: oIdx }))}
                className={`w-full min-h-[50px] px-4 py-3 rounded-xl border text-left text-sm transition-colors cursor-pointer ${
                  chosen === oIdx
                    ? 'border-[#1D4ED8] bg-blue-50 text-[#0B1F44] font-semibold'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-800'
                }`}
              >
                <span className="font-mono font-bold mr-2">{String.fromCharCode(65 + oIdx)}.</span>
                {opt}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
            <div className="flex gap-2">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="min-h-[42px] px-3.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Prev
              </button>
              <button
                type="button"
                onClick={() => setMarked((m) => ({ ...m, [currentIdx]: !m[currentIdx] }))}
                className={`min-h-[42px] px-3.5 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                  marked[currentIdx]
                    ? 'bg-amber-100 text-amber-900'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                {marked[currentIdx] ? 'Marked' : 'Review'}
              </button>
            </div>

            <div className="flex gap-2">
              {currentIdx < active.questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => i + 1)}
                  className="min-h-[42px] px-5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  Save & Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : null}
              <button
                type="button"
                onClick={finishExam}
                className="min-h-[42px] px-5 rounded-xl bg-[#0B1F44] hover:bg-[#102A5C] text-white text-sm font-semibold cursor-pointer"
              >
                Submit Test
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (result) {
    const pct = Math.round((result.score / Math.max(1, result.maxScore)) * 100);
    const acc = result.correct + result.wrong > 0 ? Math.round((result.correct / (result.correct + result.wrong)) * 100) : 0;
    return (
      <div className="space-y-5 animate-fade-up">
        <div className="bg-[#0B1F44] text-white rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-xs text-sky-200">{result.exam.title} — Completed</div>
              <h1 className="text-3xl font-bold font-mono tabular-nums mt-1">
                {result.score} / {result.maxScore} Marks
              </h1>
              <p className="text-sm text-sky-100 mt-1">{rankEstimate}</p>
            </div>
            <Trophy className="w-10 h-10 text-amber-300 shrink-0" />
          </div>

          <div className="grid grid-cols-4 gap-2 text-center font-mono tabular-nums">
            <div className="bg-white/10 rounded-xl p-2.5">
              <div className="text-lg font-bold text-emerald-300">{result.correct}</div>
              <div className="text-[11px] text-slate-200">Correct</div>
            </div>
            <div className="bg-white/10 rounded-xl p-2.5">
              <div className="text-lg font-bold text-rose-300">{result.wrong}</div>
              <div className="text-[11px] text-slate-200">Wrong</div>
            </div>
            <div className="bg-white/10 rounded-xl p-2.5">
              <div className="text-lg font-bold text-slate-200">{result.skipped}</div>
              <div className="text-[11px] text-slate-200">Skipped</div>
            </div>
            <div className="bg-white/10 rounded-xl p-2.5">
              <div className="text-lg font-bold text-sky-200">{acc}%</div>
              <div className="text-[11px] text-slate-200">Accuracy</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-sky-200">
            <span>Score Percentage: {pct}% · Time: {formatTime(result.durationSec)}</span>
            <button
              type="button"
              onClick={() => setResult(null)}
              className="min-h-[40px] px-4 rounded-xl bg-white text-[#0B1F44] font-semibold cursor-pointer"
            >
              Take Another Test
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-base font-bold text-[#0B1F44]">Full Solutions ({language})</h2>
          {result.exam.questions.map((q, idx) => {
            const chosen = result.answers[idx];
            const isCorrect = chosen === q.correctIndex;
            const expInfo = getLocalExplanation(q, language);
            return (
              <div key={q.id} className="bg-white border border-[#DCE4F0] rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>
                    Q{idx + 1} · {q.subject}
                  </span>
                  <span
                    className={`font-semibold inline-flex items-center gap-1 ${
                      chosen === undefined
                        ? 'text-slate-500'
                        : isCorrect
                          ? 'text-emerald-700'
                          : 'text-rose-700'
                    }`}
                  >
                    {chosen === undefined ? (
                      'Skipped'
                    ) : isCorrect ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Correct
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5" /> Wrong
                      </>
                    )}
                  </span>
                </div>
                <p className="text-sm font-semibold text-slate-900">{q.question}</p>
                <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                  Correct Answer: <strong>{q.options[q.correctIndex]}</strong>
                  {chosen !== undefined && !isCorrect && (
                    <span className="text-rose-700 ml-2">
                      (Your answer: {q.options[chosen]})
                    </span>
                  )}
                </p>
                <p className="text-xs text-slate-700 leading-relaxed">{expInfo.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#0B1F44]">Mock Tests</h1>
          <p className="text-xs text-slate-500 mt-1">
            Real exam format: 100 MCQ · 300 Marks · 3 Hours · Wrong answers auto-save to Revision
          </p>
        </div>

        <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-700 cursor-pointer shrink-0">
          <input
            type="checkbox"
            checked={negativeMarking}
            onChange={(e) => setNegativeMarking(e.target.checked)}
            className="w-5 h-5 rounded border-slate-300 accent-[#0B1F44]"
          />
          Negative Marking (−1)
        </label>
      </div>

      {/* Full Mock Test Hero */}
      <div className="bg-[#0B1F44] text-white rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-xs text-sky-200 font-medium">Recommended Full Simulation</div>
          <h2 className="text-xl font-bold">Full Mock Test (Official Pattern)</h2>
          <p className="text-sm text-slate-200">
            100 Questions · 300 Marks · 3 Hours (English 25, Maths 25, GK 25, Reasoning 15, Computer 10)
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            startTest({
              title: 'Full Mock Test (100 Q)',
              questions: buildFullMockQuestions(),
              durationSec: 180 * 60,
              negativeMarking,
              marksPerCorrect: 3,
            })
          }
          className="min-h-[50px] px-6 bg-white hover:bg-sky-50 text-[#0B1F44] font-semibold rounded-2xl inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
        >
          <Play className="w-4 h-4" />
          Start Full Mock
        </button>
      </div>

      {/* Test Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-[#0B1F44]">Daily 20 Probable Questions</h3>
            <p className="text-xs text-slate-500 mt-1">
              20 High-Probability questions · 60 Marks · 20 Minutes
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              startTest({
                title: 'Daily 20 Probable Test',
                questions: shuffle(allQuestions.filter((q) => q.probability === 'High Probability')).slice(0, 20),
                durationSec: 20 * 60,
                negativeMarking,
                marksPerCorrect: 3,
              })
            }
            className="min-h-[44px] px-4 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold cursor-pointer"
          >
            Start Daily 20
          </button>
        </div>

        <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-[#0B1F44]">Past Pattern Test</h3>
            <p className="text-xs text-slate-500 mt-1">
              50 Past Pattern Questions · 150 Marks · 60 Minutes
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              startTest({
                title: 'Past Pattern Test',
                questions: shuffle(getPastPatternQuestions()).slice(0, 50),
                durationSec: 60 * 60,
                negativeMarking,
                marksPerCorrect: 3,
              })
            }
            className="min-h-[44px] px-4 rounded-xl bg-[#102A5C] hover:bg-[#0B1F44] text-white text-sm font-semibold cursor-pointer"
          >
            Start Past Pattern Test
          </button>
        </div>

        <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-[#0B1F44]">Mizo Language Proficiency Test</h3>
            <p className="text-xs text-slate-500 mt-1">
              25 Mizo grammar, proverb & vocab Qs · 75 Marks · 30 Minutes
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              startTest({
                title: 'Mizo Language Proficiency',
                questions: shuffle(allQuestions.filter((q) => q.subject === 'Mizo Language')).slice(0, 25),
                durationSec: 30 * 60,
                negativeMarking: false,
                marksPerCorrect: 3,
              })
            }
            className="min-h-[44px] px-4 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1D4ED8] text-sm font-semibold cursor-pointer"
          >
            Start Mizo Test
          </button>
        </div>

        <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <h3 className="text-base font-bold text-[#0B1F44]">Subject-Wise Test</h3>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value as SubjectName)}
              className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 bg-white text-sm"
            >
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() =>
              startTest({
                title: `${selectedSubject} Test`,
                questions: shuffle(allQuestions.filter((q) => q.subject === selectedSubject)).slice(0, 25),
                durationSec: 30 * 60,
                negativeMarking,
                marksPerCorrect: 3,
              })
            }
            className="min-h-[44px] px-4 rounded-xl border border-[#0B1F44] text-[#0B1F44] hover:bg-[#0B1F44] hover:text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Start 25 Q Subject Test
          </button>
        </div>
      </div>

      {/* Recent attempts */}
      {history.length > 0 && (
        <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#0B1F44]">Recent Mock Test History</h2>
          <div className="divide-y divide-slate-100">
            {history.slice(0, 8).map((item) => (
              <div key={item.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                <div>
                  <div className="font-semibold text-slate-800">{item.testType}</div>
                  <div className="text-xs text-slate-500">
                    {new Date(item.takenAt).toLocaleDateString()} · {item.accuracy}% accuracy
                  </div>
                </div>
                <div className="font-mono font-bold text-[#0B1F44] tabular-nums">
                  {item.score} / {item.maxScore}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
