import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Loader2,
  MessageSquare,
  PenLine,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import {
  SUBJECTS,
  type AIContextPayload,
  type AppLanguage,
  type Question,
  type StudyTopicNote,
  type SubjectName,
} from '../types';
import { STUDY_NOTES } from '../data/studyNotes';
import { askAITutor, generateAIQuestions } from '../lib/api';

interface SubjectsViewProps {
  language: AppLanguage;
  allQuestions: Question[];
  onPracticeSubject: (subject: SubjectName) => void;
  onOpenAI: (payload: AIContextPayload) => void;
  onOpenWriting?: (tab?: 'english' | 'mizo') => void;
}

type ChapterAction = 'explain_simply' | 'give_example' | 'normal_mcqs' | 'hard_mcqs';

interface ChapterAIState {
  loadingAction: ChapterAction | null;
  error: string;
  lastFailedAction: ChapterAction | null;
  explanation: { mode: 'explain_simply' | 'give_example'; text: string } | null;
  mcqSet: { difficulty: 'Normal' | 'Hard'; questions: Question[] } | null;
}

const EMPTY_CHAPTER_STATE: ChapterAIState = {
  loadingAction: null,
  error: '',
  lastFailedAction: null,
  explanation: null,
  mcqSet: null,
};

export const SubjectsView: React.FC<SubjectsViewProps> = ({
  language,
  allQuestions,
  onPracticeSubject,
  onOpenAI,
  onOpenWriting,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<SubjectName | null>(null);
  const [chapterAI, setChapterAI] = useState<Record<string, ChapterAIState>>({});

  const subjectCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const q of allQuestions) {
      map[q.subject] = (map[q.subject] || 0) + 1;
    }
    return map;
  }, [allQuestions]);

  const notesForSubject = useMemo(() => {
    if (!selectedSubject) return [];
    return STUDY_NOTES.filter((n) => n.subject === selectedSubject);
  }, [selectedSubject]);

  const updateChapterState = (noteId: string, patch: Partial<ChapterAIState>) => {
    setChapterAI((prev) => ({
      ...prev,
      [noteId]: { ...(prev[noteId] || EMPTY_CHAPTER_STATE), ...patch },
    }));
  };

  const handleExplain = async (note: StudyTopicNote, mode: 'explain_simply' | 'give_example') => {
    updateChapterState(note.id, {
      loadingAction: mode,
      error: '',
      lastFailedAction: null,
    });
    try {
      const prompt =
        mode === 'explain_simply'
          ? `Explain "${note.title}" (${note.subject}) very simply for a Class 10 (HSLC) Mizoram Police Constable candidate using clear bullet points.`
          : `Give 2–3 clear, real-world examples for "${note.title}" (${note.subject}) related to Mizoram or India, plus one quick exam tip.`;
      const context = `Notes: ${note.title}\n${note.keyPoints.join('\n')}\nShortcuts: ${note.formulasOrShortcuts.join('\n')}`;
      const { answer } = await askAITutor({
        question: prompt,
        language,
        context,
        mode,
      });
      if (!answer || !answer.trim()) {
        throw new Error('AI returned an empty response. Please tap retry.');
      }
      updateChapterState(note.id, {
        loadingAction: null,
        explanation: { mode, text: answer },
      });
    } catch (err) {
      updateChapterState(note.id, {
        loadingAction: null,
        error:
          err instanceof Error && err.message
            ? err.message
            : 'Unable to reach AI service right now. Please try again.',
        lastFailedAction: mode,
      });
    }
  };

  const handleGenerate = async (note: StudyTopicNote, difficulty: 'Normal' | 'Hard') => {
    const action: ChapterAction = difficulty === 'Hard' ? 'hard_mcqs' : 'normal_mcqs';
    updateChapterState(note.id, {
      loadingAction: action,
      error: '',
      lastFailedAction: null,
    });
    try {
      const { questions } = await generateAIQuestions({
        subject: note.subject,
        topic: note.title,
        language,
        difficulty,
        count: 10,
      });
      if (!Array.isArray(questions) || questions.length === 0) {
        throw new Error('No questions were returned. Please tap retry.');
      }
      updateChapterState(note.id, {
        loadingAction: null,
        mcqSet: { difficulty, questions },
      });
    } catch (err) {
      updateChapterState(note.id, {
        loadingAction: null,
        error:
          err instanceof Error && err.message
            ? err.message
            : 'Unable to generate questions right now. Please try again.',
        lastFailedAction: action,
      });
    }
  };

  const handleRetryAction = (note: StudyTopicNote, action: ChapterAction) => {
    if (action === 'explain_simply' || action === 'give_example') {
      void handleExplain(note, action);
    } else {
      void handleGenerate(note, action === 'hard_mcqs' ? 'Hard' : 'Normal');
    }
  };

  if (selectedSubject) {
    return (
      <div className="space-y-5 animate-fade-up">
        <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5 space-y-3">
          <button
            type="button"
            onClick={() => {
              setSelectedSubject(null);
              setChapterAI({});
            }}
            className="min-h-[40px] inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            All Subjects
          </button>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-[#0B1F44]">{selectedSubject}</h1>
              <p className="text-xs text-slate-500 mt-0.5">
                {subjectCounts[selectedSubject] || 0} practice MCQs · Notes explanation in {language}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onPracticeSubject(selectedSubject)}
              className="min-h-[44px] px-4 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold shrink-0 cursor-pointer"
            >
              Practice MCQs
            </button>
          </div>
        </div>

        {/* Dedicated Writing Practice Card inside General English & Mizo Language */}
        {onOpenWriting && (selectedSubject === 'General English' || selectedSubject === 'Mizo Language') && (
          <button
            type="button"
            onClick={() =>
              onOpenWriting(selectedSubject === 'Mizo Language' ? 'mizo' : 'english')
            }
            className="w-full bg-[#0F766E] hover:bg-[#115E59] text-white rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <PenLine className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <div className="text-sm sm:text-base font-bold leading-snug">
                  {selectedSubject === 'Mizo Language'
                    ? 'Open Mizo Writing Practice (MLPT)'
                    : 'Open English Writing Practice'}
                </div>
                <div className="text-xs text-teal-100 mt-0.5">
                  {selectedSubject === 'Mizo Language'
                    ? 'Essay, Official Letter, Tawng Ziah Dik & AI Evaluator'
                    : 'Essay, Letters, Applications, Precis, GD Report & AI Evaluator'}
                </div>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-teal-100 shrink-0" />
          </button>
        )}

        {/* Notes Chapters */}
        <div className="space-y-4">
          {notesForSubject.map((note) => {
            const summaryText =
              language === 'Mizo'
                ? note.summaryMizo
                : language === 'Hindi'
                  ? note.summaryHindi
                  : note.summary;
            const state = chapterAI[note.id] || EMPTY_CHAPTER_STATE;
            const isBusy = state.loadingAction !== null;

            return (
              <article
                key={note.id}
                className="bg-white border border-[#DCE4F0] rounded-2xl p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-[#0B1F44]">{note.title}</h2>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {note.subject} · {note.priority}
                    </div>
                  </div>
                </div>

                <p className="text-sm text-slate-800 bg-[#F4F7FB] border border-[#DCE4F0] rounded-xl p-4 leading-relaxed">
                  {summaryText}
                </p>
                {language !== 'English' && language !== 'Mizo' && language !== 'Hindi' && (
                  <p className="text-xs text-slate-500">
                    Tap &ldquo;Explain Simply&rdquo; below to read this chapter in {language}.
                  </p>
                )}

                <div>
                  <h3 className="text-xs font-bold text-[#0B1F44] uppercase tracking-wider mb-2">
                    Important Points
                  </h3>
                  <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                    {note.keyPoints.map((pt, i) => (
                      <li key={i} className="leading-relaxed">
                        {pt}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-bold text-[#0B1F44] uppercase tracking-wider mb-2">
                    Formulas &amp; Shortcuts
                  </h3>
                  <div className="space-y-1.5">
                    {note.formulasOrShortcuts.map((f, i) => (
                      <div
                        key={i}
                        className="font-mono text-xs sm:text-[13px] bg-[#0B1F44]/5 text-[#0B1F44] rounded-lg px-3 py-2"
                      >
                        {f}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Chapter AI Buttons */}
                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleExplain(note, 'explain_simply')}
                    className="min-h-[38px] px-3 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#1D4ED8] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    {state.loadingAction === 'explain_simply' && (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    )}
                    Explain Simply
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleExplain(note, 'give_example')}
                    className="min-h-[38px] px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    {state.loadingAction === 'give_example' && (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    )}
                    Give Example
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleGenerate(note, 'Normal')}
                    className="min-h-[38px] px-3 rounded-lg bg-[#0B1F44] hover:bg-[#102A5C] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    {state.loadingAction === 'normal_mcqs' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    Generate 10 Questions
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleGenerate(note, 'Hard')}
                    className="min-h-[38px] px-3 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    {state.loadingAction === 'hard_mcqs' && (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    )}
                    Generate Hard Questions
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenAI({
                        title: note.title,
                        subject: note.subject,
                        topic: note.title,
                        content: `Topic: ${note.title}\n${note.keyPoints.join('\n')}`,
                        initialMode: 'answer',
                      })
                    }
                    className="min-h-[38px] px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    Ask AI
                  </button>
                </div>

                {/* Inline Loading Spinner */}
                {state.loadingAction && (
                  <div className="rounded-xl bg-blue-50 border border-blue-200 px-4 py-3.5 flex items-center gap-3 text-sm font-medium text-[#1D4ED8]">
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    <span>
                      {state.loadingAction === 'normal_mcqs'
                        ? `Generating questions... (10 MCQs with ${language} solutions)`
                        : state.loadingAction === 'hard_mcqs'
                          ? `Generating questions... (10 Hard MCQs with ${language} solutions)`
                          : state.loadingAction === 'explain_simply'
                            ? `Explaining simply in ${language}...`
                            : `Generating real-life examples in ${language}...`}
                    </span>
                  </div>
                )}

                {/* Inline Error Message with Retry */}
                {state.error && (
                  <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-sm text-rose-800">
                    <div className="flex items-start gap-2 min-w-0">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{state.error}</span>
                    </div>
                    {state.lastFailedAction && (
                      <button
                        type="button"
                        onClick={() => handleRetryAction(note, state.lastFailedAction!)}
                        className="min-h-[34px] px-3 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-900 text-xs font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Retry
                      </button>
                    )}
                  </div>
                )}

                {/* Inline Explain Simply / Give Example Result */}
                {state.explanation && (
                  <div className="rounded-xl bg-[#F4F7FB] border border-[#DCE4F0] p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B1F44]">
                        {state.explanation.mode === 'explain_simply'
                          ? `Simple Explanation (${language})`
                          : `Examples & Exam Tip (${language})`}
                      </h3>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onOpenAI({
                              title: note.title,
                              subject: note.subject,
                              topic: note.title,
                              content: `Notes: ${note.title}\n${note.keyPoints.join('\n')}\nAI Response:\n${state.explanation?.text || ''}`,
                              initialMode: 'answer',
                            })
                          }
                          className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                        >
                          Continue in Ask AI
                        </button>
                        <button
                          type="button"
                          aria-label="Close explanation"
                          onClick={() => updateChapterState(note.id, { explanation: null })}
                          className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
                      {state.explanation.text}
                    </div>
                  </div>
                )}

                {/* Inline Generated 10 MCQs Result */}
                {state.mcqSet && state.mcqSet.questions.length > 0 && (
                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#0B1F44]">
                        AI Generated {state.mcqSet.difficulty === 'Hard' ? 'Hard ' : ''}MCQs ({state.mcqSet.questions.length}) — {note.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => updateChapterState(note.id, { mcqSet: null })}
                        className="text-xs font-semibold text-slate-500 hover:text-slate-800 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        Hide
                      </button>
                    </div>
                    <div className="space-y-3">
                      {state.mcqSet.questions.map((q, idx) => (
                        <div
                          key={q.id}
                          className="bg-[#F8FAFC] border border-[#DCE4F0] rounded-xl p-4 space-y-2.5"
                        >
                          <div className="text-xs text-slate-500">
                            Q{idx + 1} · {q.topic} · {q.probability}
                          </div>
                          <p className="text-sm font-semibold text-slate-900 leading-snug">
                            {q.question}
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                            {q.options.map((opt, oIdx) => {
                              const isCorrect = oIdx === q.correctIndex;
                              return (
                                <div
                                  key={oIdx}
                                  className={`px-3 py-2 rounded-lg border flex items-center justify-between gap-2 ${
                                    isCorrect
                                      ? 'bg-emerald-50 border-emerald-400 text-emerald-900 font-semibold'
                                      : 'bg-white border-slate-200 text-slate-700'
                                  }`}
                                >
                                  <span>
                                    {String.fromCharCode(65 + oIdx)}. {opt}
                                  </span>
                                  {isCorrect && (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                  )}
                                </div>
                              );
                            })}
                          </div>
                          {q.explanation && (
                            <p className="text-xs text-slate-700 bg-white border border-slate-200 rounded-lg px-3 py-2 leading-relaxed">
                              <span className="font-bold text-[#0B1F44]">
                                Solution ({language}):{' '}
                              </span>
                              {q.explanation}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5">
        <h1 className="text-xl font-bold text-[#0B1F44]">All Subjects</h1>
        <p className="text-xs text-slate-500 mt-1">
          Complete notes, formulas, shortcuts, and practice MCQs for all 12 subjects · Explanations in {language}
        </p>
      </div>

      {onOpenWriting && (
        <button
          type="button"
          onClick={() => onOpenWriting('english')}
          className="w-full bg-[#0F766E] hover:bg-[#115E59] text-white rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <PenLine className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-bold">Writing Practice (English &amp; Mizo)</div>
              <div className="text-xs text-teal-100 mt-0.5">
                Formats, solved examples, MLPT rules &amp; AI Writing Evaluator
              </div>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-teal-100 shrink-0" />
        </button>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {SUBJECTS.map((sub) => {
          const noteCount = STUDY_NOTES.filter((n) => n.subject === sub).length;
          const qCount = subjectCounts[sub] || 0;
          return (
            <button
              key={sub}
              type="button"
              onClick={() => setSelectedSubject(sub)}
              className="group bg-white hover:bg-slate-50 border border-[#DCE4F0] rounded-2xl p-5 text-left transition-all flex items-start justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0B1F44] flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[15px] font-bold text-[#0B1F44] truncate">{sub}</div>
                  <div className="text-xs text-slate-500 mt-1 tabular-nums">
                    {noteCount} {noteCount === 1 ? 'chapter' : 'chapters'} · {qCount} MCQs
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#1D4ED8] mt-1 shrink-0" />
            </button>
          );
        })}
      </div>
    </div>
  );
};
