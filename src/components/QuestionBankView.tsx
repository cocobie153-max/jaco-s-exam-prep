import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Info,
  Lightbulb,
  MessageSquare,
  Search,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  SUBJECTS,
  type AIContextPayload,
  type AppLanguage,
  type LocalProgress,
  type ProbabilityLevel,
  type Question,
} from '../types';
import { generateAIQuestions } from '../lib/api';
import { getLocalExplanation } from '../lib/storage';

interface QuestionBankViewProps {
  mode: 'probable' | 'past-pattern';
  questions: Question[];
  language: AppLanguage;
  progress: LocalProgress;
  initialSubject?: string;
  onRecordAnswer: (question: Question, chosenIndex: number) => void;
  onToggleBookmark: (questionId: string) => void;
  onOpenAI: (payload: AIContextPayload) => void;
}

const PAGE_SIZE = 20;

export const QuestionBankView: React.FC<QuestionBankViewProps> = ({
  mode,
  questions,
  language,
  progress,
  initialSubject = 'All',
  onRecordAnswer,
  onToggleBookmark,
  onOpenAI,
}) => {
  const [subject, setSubject] = useState<string>(initialSubject);
  const [probability, setProbability] = useState<'All' | ProbabilityLevel>('All');
  const [collection, setCollection] = useState<'all' | 'top100' | 'top50mz' | 'last7'>('all');
  const [pastTab, setPastTab] = useState<'pattern' | 'official'>('pattern');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [aiGenerated, setAiGenerated] = useState<Question[]>([]);
  const [genLoading, setGenLoading] = useState(false);
  const [genError, setGenError] = useState('');

  const allItems = useMemo(() => [...aiGenerated, ...questions], [aiGenerated, questions]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return allItems.filter((q) => {
      if (subject !== 'All' && q.subject !== subject) return false;
      if (mode === 'probable') {
        if (probability !== 'All' && q.probability !== probability) return false;
        if (collection === 'top100' && !q.isTop100) return false;
        if (collection === 'top50mz' && !q.isTop50Mizoram) return false;
        if (collection === 'last7' && !q.isLast7Days) return false;
      }
      if (term) {
        const hay = `${q.question} ${q.topic} ${q.subject}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }, [allItems, subject, probability, collection, search, mode]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleGenerateMore = async (difficulty: 'Normal' | 'Hard') => {
    setGenLoading(true);
    setGenError('');
    try {
      const targetSubject = subject === 'All' ? 'Mizoram GK' : subject;
      const { questions: fresh } = await generateAIQuestions({
        subject: targetSubject,
        topic: difficulty === 'Hard' ? 'Challenging Exam Concepts' : 'Most Probable Exam Topics',
        language,
        difficulty,
        count: 10,
      });
      setAiGenerated((prev) => [...fresh, ...prev]);
      setPage(1);
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Unable to generate questions right now.');
    } finally {
      setGenLoading(false);
    }
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header */}
      <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#0B1F44]">
            {mode === 'probable' ? 'Probable Questions' : 'Past Pattern Questions'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {mode === 'probable'
              ? `${filtered.length} matching of ${allItems.length} practice MCQs · Questions in English, explanations in ${language}`
              : `${filtered.length} pattern-based MCQs · Practice questions modelled on previous HSLC-level exam trends`}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={genLoading}
            onClick={() => handleGenerateMore('Normal')}
            className="min-h-[42px] px-4 rounded-xl bg-[#0B1F44] hover:bg-[#102A5C] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {genLoading ? 'Generating...' : 'Generate 10 Questions'}
          </button>
          <button
            type="button"
            disabled={genLoading}
            onClick={() => handleGenerateMore('Hard')}
            className="min-h-[42px] px-4 rounded-xl bg-blue-50 hover:bg-blue-100 disabled:opacity-60 text-[#1D4ED8] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Generate Hard Questions
          </button>
        </div>
      </div>

      {/* Honest Label Notice */}
      {mode === 'probable' ? (
        <div className="flex items-start gap-2.5 text-xs text-slate-600 bg-blue-50/70 border border-blue-100 rounded-xl px-4 py-3">
          <Info className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
          <span>
            Practice study bank based on HSLC Class 10 syllabus trends. These are NOT leaked or guaranteed government exam questions.
          </span>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-1 p-1 bg-white border border-[#DCE4F0] rounded-xl max-w-md">
            <button
              type="button"
              onClick={() => setPastTab('pattern')}
              className={`min-h-[42px] text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                pastTab === 'pattern' ? 'bg-[#0B1F44] text-white' : 'text-slate-600 hover:text-[#0B1F44]'
              }`}
            >
              Past Pattern Questions
            </button>
            <button
              type="button"
              onClick={() => setPastTab('official')}
              className={`min-h-[42px] text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                pastTab === 'official' ? 'bg-[#0B1F44] text-white' : 'text-slate-600 hover:text-[#0B1F44]'
              }`}
            >
              Official Past Questions
            </button>
          </div>
          {pastTab === 'official' && (
            <div className="bg-white border border-[#DCE4F0] rounded-2xl p-6 space-y-3">
              <h2 className="text-base font-bold text-[#0B1F44]">Official Past Questions Notice</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                This app intentionally separates <strong>Official Past Questions</strong> from <strong>Past Pattern Questions</strong>. We do not falsely label generated or reconstructed questions as official government question papers. For official previous-year booklets, please refer to Mizoram Police recruitment notices or verified printed HSLC-level books.
              </p>
              <button
                type="button"
                onClick={() => setPastTab('pattern')}
                className="min-h-[44px] px-4 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold cursor-pointer"
              >
                Switch to Past Pattern Questions ({questions.length})
              </button>
            </div>
          )}
        </div>
      )}

      {genError && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
          {genError}
        </div>
      )}

      {(mode === 'probable' || pastTab === 'pattern') && (
        <>
          {/* Filters */}
          <div className="bg-white border border-[#DCE4F0] rounded-2xl p-4 space-y-3">
            {mode === 'probable' && (
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {[
                  { id: 'all', label: 'All Probable' },
                  { id: 'top100', label: 'Top 100 Most Probable' },
                  { id: 'top50mz', label: 'Top 50 Mizoram GK' },
                  { id: 'last7', label: 'Last 7 Days Revision' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setCollection(tab.id as typeof collection);
                      setPage(1);
                    }}
                    className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      collection === tab.id
                        ? 'bg-[#0B1F44] text-white'
                        : 'bg-[#F4F7FB] text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search question or topic..."
                  className="w-full min-h-[44px] pl-10 pr-3 rounded-xl border border-slate-300 text-sm outline-none focus:border-[#1D4ED8]"
                />
              </div>
              <select
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  setPage(1);
                }}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm outline-none focus:border-[#1D4ED8]"
              >
                <option value="All">All Subjects</option>
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              {mode === 'probable' && (
                <select
                  value={probability}
                  onChange={(e) => {
                    setProbability(e.target.value as 'All' | ProbabilityLevel);
                    setPage(1);
                  }}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm outline-none focus:border-[#1D4ED8]"
                >
                  <option value="All">All Probability Levels</option>
                  <option value="High Probability">High Probability</option>
                  <option value="Medium Probability">Medium Probability</option>
                  <option value="Repeated Topic">Repeated Topic</option>
                </select>
              )}
            </div>
          </div>

          {/* Question List */}
          {visible.length === 0 ? (
            <div className="bg-white border border-[#DCE4F0] rounded-2xl p-8 text-center text-sm text-slate-500">
              No questions matched your filter. Try selecting another subject or clearing your search.
            </div>
          ) : (
            <div className="space-y-4">
              {visible.map((q, idx) => {
                const chosen = progress.solvedIds[q.id];
                const isAnswered = chosen !== undefined || Boolean(revealed[q.id]);
                const isBookmarked = progress.bookmarkedIds.includes(q.id);
                const expInfo = getLocalExplanation(q, language);
                const displayNumber = (safePage - 1) * PAGE_SIZE + idx + 1;

                return (
                  <article
                    key={q.id}
                    className="bg-white border border-[#DCE4F0] rounded-2xl p-5 space-y-4"
                  >
                    {/* Metadata line (clean unboxed text) */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-mono font-semibold text-[#0B1F44]">Q{displayNumber}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-slate-700">{q.subject}</span>
                        <span aria-hidden="true">·</span>
                        <span>{q.topic}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            q.probability === 'High Probability'
                              ? 'text-[#1D4ED8] font-semibold'
                              : q.probability === 'Repeated Topic'
                                ? 'text-amber-700 font-semibold'
                                : 'text-slate-600'
                          }
                        >
                          {q.probability}
                        </span>
                        {q.source === 'Past Pattern Question' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-indigo-700 font-semibold">
                              Past Pattern Question{q.yearTag ? ` (${q.yearTag})` : ''}
                            </span>
                          </>
                        )}
                        {q.source === 'AI Generated' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-emerald-700 font-semibold">AI Generated</span>
                          </>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(q.id)}
                        aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
                        className={`min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                          isBookmarked
                            ? 'bg-amber-50 text-amber-600'
                            : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                        }`}
                      >
                        <Bookmark className="w-4 h-4" fill={isBookmarked ? 'currentColor' : 'none'} />
                      </button>
                    </div>

                    {/* Question text */}
                    <h3 className="text-[15px] sm:text-base font-semibold text-slate-900 leading-relaxed">
                      {q.question}
                    </h3>

                    {/* Options */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {q.options.map((opt, oIdx) => {
                        const isCorrect = oIdx === q.correctIndex;
                        const isSelected = chosen === oIdx;
                        let cls =
                          'border-slate-200 bg-[#F4F7FB]/60 hover:bg-blue-50/60 hover:border-[#1D4ED8]/40 text-slate-800';
                        if (isAnswered) {
                          if (isCorrect) {
                            cls = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
                          } else if (isSelected && !isCorrect) {
                            cls = 'border-rose-400 bg-rose-50 text-rose-900';
                          } else {
                            cls = 'border-slate-200 bg-white text-slate-500';
                          }
                        }

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() => {
                              onRecordAnswer(q, oIdx);
                              setRevealed((r) => ({ ...r, [q.id]: true }));
                            }}
                            className={`min-h-[48px] px-4 py-2.5 rounded-xl border text-left text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${cls}`}
                          >
                            <span>
                              <span className="font-mono font-semibold mr-2">
                                {String.fromCharCode(65 + oIdx)}.
                              </span>
                              {opt}
                            </span>
                            {isAnswered && isCorrect && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            )}
                            {isAnswered && isSelected && !isCorrect && (
                              <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Explanation & Action buttons */}
                    {isAnswered && (
                      <div className="bg-[#F4F7FB] border border-[#DCE4F0] rounded-xl p-4 space-y-2 text-sm">
                        <div className="font-semibold text-[#0B1F44] flex items-center gap-1.5">
                          <Lightbulb className="w-4 h-4 text-[#1D4ED8]" />
                          Solution ({expInfo.needsAIForExactLang ? 'English — tap Explain for ' + language : language})
                        </div>
                        <p className="text-slate-700 leading-relaxed">{expInfo.text}</p>
                        {q.shortcut && (
                          <p className="text-xs text-[#1D4ED8] font-medium">
                            Shortcut: {q.shortcut}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenAI({
                            title: q.topic,
                            subject: q.subject,
                            topic: q.topic,
                            content: `Question: ${q.question}\nOptions: ${q.options.join(' | ')}\nCorrect Answer: ${q.options[q.correctIndex]}\nExplanation: ${q.explanation}`,
                            initialMode: 'explain_simply',
                          })
                        }
                        className="min-h-[38px] px-3 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#1D4ED8] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        Explain Simply
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenAI({
                            title: q.topic,
                            subject: q.subject,
                            topic: q.topic,
                            content: `Question: ${q.question}\nOptions: ${q.options.join(' | ')}\nCorrect Answer: ${q.options[q.correctIndex]}`,
                            initialMode: 'give_example',
                          })
                        }
                        className="min-h-[38px] px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                      >
                        Give Example
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenAI({
                            title: q.topic,
                            subject: q.subject,
                            topic: q.topic,
                            content: `Question: ${q.question}\nOptions: ${q.options.join(' | ')}\nCorrect Answer: ${q.options[q.correctIndex]}\nExplanation: ${q.explanation}`,
                            initialMode: 'answer',
                          })
                        }
                        className="min-h-[38px] px-3 rounded-lg bg-[#0B1F44] hover:bg-[#102A5C] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        Ask AI
                      </button>
                      {!isAnswered && (
                        <button
                          type="button"
                          onClick={() => setRevealed((r) => ({ ...r, [q.id]: true }))}
                          className="min-h-[38px] px-3 rounded-lg text-xs font-medium text-slate-500 hover:text-[#0B1F44] cursor-pointer ml-auto"
                        >
                          Show Answer
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between gap-3 bg-white border border-[#DCE4F0] rounded-2xl p-3">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="min-h-[42px] px-4 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Prev
              </button>
              <span className="text-xs font-mono text-slate-600 tabular-nums">
                Page {safePage} / {totalPages} ({filtered.length} Qs)
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="min-h-[42px] px-4 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
