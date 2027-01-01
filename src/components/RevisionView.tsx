import React, { useMemo, useState } from 'react';
import { Bookmark, ChevronLeft, ChevronRight, RotateCcw, Trash2 } from 'lucide-react';
import type { AppLanguage, LocalProgress, Question } from '../types';
import { getLocalExplanation } from '../lib/storage';

interface RevisionViewProps {
  allQuestions: Question[];
  progress: LocalProgress;
  language: AppLanguage;
  onRemoveWrong: (questionId: string) => void;
  onToggleBookmark: (questionId: string) => void;
}

export const RevisionView: React.FC<RevisionViewProps> = ({
  allQuestions,
  progress,
  language,
  onRemoveWrong,
  onToggleBookmark,
}) => {
  const [tab, setTab] = useState<'wrong' | 'bookmarks' | 'flashcards'>('wrong');
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const qMap = useMemo(() => {
    const m = new Map<string, Question>();
    allQuestions.forEach((q) => m.set(q.id, q));
    return m;
  }, [allQuestions]);

  const wrongQuestions = useMemo(
    () => progress.wrongIds.map((id) => qMap.get(id)).filter(Boolean) as Question[],
    [progress.wrongIds, qMap],
  );

  const bookmarkedQuestions = useMemo(
    () => progress.bookmarkedIds.map((id) => qMap.get(id)).filter(Boolean) as Question[],
    [progress.bookmarkedIds, qMap],
  );

  const flashcards = useMemo(
    () => allQuestions.filter((q) => q.isTop100 || q.isTop50Mizoram).slice(0, 60),
    [allQuestions],
  );

  const currentCard = flashcards[cardIdx % Math.max(1, flashcards.length)];

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5">
        <h1 className="text-xl font-bold text-[#0B1F44]">Revision & Flashcards</h1>
        <p className="text-xs text-slate-500 mt-1">
          Review auto-saved wrong answers, bookmarked questions, and rapid flashcards
        </p>
      </div>

      <div className="grid grid-cols-3 gap-1 p-1 bg-white border border-[#DCE4F0] rounded-xl">
        {[
          { id: 'wrong', label: `Wrong (${wrongQuestions.length})` },
          { id: 'bookmarks', label: `Saved (${bookmarkedQuestions.length})` },
          { id: 'flashcards', label: 'Flashcards' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`min-h-[42px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              tab === t.id ? 'bg-[#0B1F44] text-white' : 'text-slate-600 hover:text-[#0B1F44]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'flashcards' && currentCard && (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="w-full min-h-[260px] bg-[#0B1F44] text-white rounded-3xl p-7 text-center flex flex-col items-center justify-center gap-4 shadow-md transition-transform active:scale-[0.99] cursor-pointer"
          >
            <div className="text-xs text-sky-200 font-mono">
              Card {(cardIdx % flashcards.length) + 1} / {flashcards.length} · {currentCard.subject}
            </div>
            {!flipped ? (
              <>
                <div className="text-lg sm:text-xl font-bold leading-relaxed max-w-lg">
                  {currentCard.question}
                </div>
                <div className="text-xs text-sky-300">Tap card to reveal answer</div>
              </>
            ) : (
              <>
                <div className="text-xs uppercase tracking-wider text-emerald-300 font-semibold">
                  Answer
                </div>
                <div className="text-2xl font-bold text-white">
                  {currentCard.options[currentCard.correctIndex]}
                </div>
                <p className="text-sm text-sky-100 max-w-lg leading-relaxed">
                  {getLocalExplanation(currentCard, language).text}
                </p>
              </>
            )}
          </button>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setCardIdx((i) => (i - 1 + flashcards.length) % flashcards.length);
                setFlipped(false);
              }}
              className="min-h-[46px] px-5 rounded-xl bg-white border border-[#DCE4F0] text-sm font-semibold text-[#0B1F44] inline-flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="min-h-[46px] px-4 rounded-xl bg-blue-50 text-[#1D4ED8] text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Flip
            </button>
            <button
              type="button"
              onClick={() => {
                setCardIdx((i) => (i + 1) % flashcards.length);
                setFlipped(false);
              }}
              className="min-h-[46px] px-5 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {tab === 'wrong' && (
        <div className="space-y-3">
          {wrongQuestions.length === 0 ? (
            <div className="bg-white border border-[#DCE4F0] rounded-2xl p-8 text-center text-sm text-slate-500">
              No wrong answers saved yet. Wrong answers from Practice and Mock Tests appear here automatically.
            </div>
          ) : (
            wrongQuestions.map((q) => (
              <div key={q.id} className="bg-white border border-[#DCE4F0] rounded-2xl p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="text-xs text-slate-500">
                    {q.subject} · {q.topic}
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveWrong(q.id)}
                    aria-label="Mark as mastered"
                    className="min-h-[34px] px-2.5 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Mastered
                  </button>
                </div>
                <p className="text-sm font-semibold text-slate-900">{q.question}</p>
                <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 font-medium">
                  Answer: {q.options[q.correctIndex]}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {getLocalExplanation(q, language).text}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'bookmarks' && (
        <div className="space-y-3">
          {bookmarkedQuestions.length === 0 ? (
            <div className="bg-white border border-[#DCE4F0] rounded-2xl p-8 text-center text-sm text-slate-500">
              Tap the bookmark icon on any question to save it here for quick exam-day revision.
            </div>
          ) : (
            bookmarkedQuestions.map((q) => (
              <div key={q.id} className="bg-white border border-[#DCE4F0] rounded-2xl p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="text-xs text-slate-500">
                    {q.subject} · {q.topic}
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(q.id)}
                    className="min-h-[34px] px-2.5 rounded-lg bg-amber-50 text-amber-700 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Bookmark className="w-3.5 h-3.5" fill="currentColor" />
                    Remove
                  </button>
                </div>
                <p className="text-sm font-semibold text-slate-900">{q.question}</p>
                <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 font-medium">
                  Answer: {q.options[q.correctIndex]}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {getLocalExplanation(q, language).text}
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
