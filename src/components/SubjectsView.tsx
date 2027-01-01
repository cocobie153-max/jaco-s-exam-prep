import React, { useMemo, useState } from 'react';
import { BookOpen, ChevronRight, MessageSquare, PenLine, Sparkles, ArrowLeft } from 'lucide-react';
import {
  SUBJECTS,
  type AIContextPayload,
  type AppLanguage,
  type Question,
  type SubjectName,
} from '../types';
import { STUDY_NOTES } from '../data/studyNotes';
import { generateAIQuestions } from '../lib/api';

interface SubjectsViewProps {
  language: AppLanguage;
  allQuestions: Question[];
  onPracticeSubject: (subject: SubjectName) => void;
  onOpenAI: (payload: AIContextPayload) => void;
  onOpenWriting?: (tab?: 'english' | 'mizo') => void;
}

export const SubjectsView: React.FC<SubjectsViewProps> = ({
  language,
  allQuestions,
  onPracticeSubject,
  onOpenAI,
  onOpenWriting,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<SubjectName | null>(null);
  const [genQuestions, setGenQuestions] = useState<Question[]>([]);
  const [genLoading, setGenLoading] = useState(false);
  const [genError, setGenError] = useState('');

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

  const handleGenerate = async (topicTitle: string, difficulty: 'Normal' | 'Hard') => {
    if (!selectedSubject) return;
    setGenLoading(true);
    setGenError('');
    try {
      const { questions } = await generateAIQuestions({
        subject: selectedSubject,
        topic: topicTitle,
        language,
        difficulty,
        count: difficulty === 'Hard' ? 5 : 10,
      });
      setGenQuestions(questions);
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Unable to generate questions.');
    } finally {
      setGenLoading(false);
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
              setGenQuestions([]);
              setGenError('');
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
                    Formulas & Shortcuts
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

                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenAI({
                        title: note.title,
                        subject: note.subject,
                        topic: note.title,
                        content: `Notes: ${note.title}\n${note.keyPoints.join('\n')}\nShortcuts: ${note.formulasOrShortcuts.join('\n')}`,
                        initialMode: 'explain_simply',
                      })
                    }
                    className="min-h-[38px] px-3 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#1D4ED8] text-xs font-semibold cursor-pointer"
                  >
                    Explain Simply
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenAI({
                        title: note.title,
                        subject: note.subject,
                        topic: note.title,
                        content: `Notes: ${note.title}\n${note.keyPoints.join('\n')}`,
                        initialMode: 'give_example',
                      })
                    }
                    className="min-h-[38px] px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    Give Example
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGenerate(note.title, 'Normal')}
                    disabled={genLoading}
                    className="min-h-[38px] px-3 rounded-lg bg-[#0B1F44] hover:bg-[#102A5C] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Generate 10 Questions
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGenerate(note.title, 'Hard')}
                    disabled={genLoading}
                    className="min-h-[38px] px-3 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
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
              </article>
            );
          })}
        </div>

        {genLoading && (
          <div className="bg-white border border-[#DCE4F0] rounded-2xl p-6 text-center text-sm text-[#1D4ED8] font-medium">
            Generating fresh probable MCQs in {language}...
          </div>
        )}
        {genError && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
            {genError}
          </div>
        )}
        {genQuestions.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-base font-bold text-[#0B1F44]">AI Generated Practice Questions</h2>
            {genQuestions.map((q, idx) => (
              <div key={q.id} className="bg-white border border-[#DCE4F0] rounded-2xl p-4 space-y-2">
                <div className="text-xs text-slate-500">
                  Q{idx + 1} · {q.topic} · {q.probability}
                </div>
                <p className="text-sm font-semibold text-slate-900">{q.question}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                  {q.options.map((opt, oIdx) => (
                    <div
                      key={oIdx}
                      className={`px-3 py-2 rounded-lg border ${
                        oIdx === q.correctIndex
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-900 font-semibold'
                          : 'bg-slate-50 border-slate-200 text-slate-700'
                      }`}
                    >
                      {String.fromCharCode(65 + oIdx)}. {opt}
                    </div>
                  ))}
                </div>
                <p className="text-xs text-slate-600 pt-1">{q.explanation}</p>
              </div>
            ))}
          </div>
        )}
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
