import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Loader2,
  MessageSquare,
  PenLine,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { AIContextPayload, AppLanguage, WritingEvaluation } from '../types';
import {
  ENGLISH_WRITING_GUIDES,
  MIZO_WRITING_GUIDES,
  type WritingGuide,
} from '../data/writingGuides';
import { evaluateWriting } from '../lib/api';

export type WritingTab = 'english' | 'mizo' | 'evaluator';

interface WritingPracticeViewProps {
  language: AppLanguage;
  initialTab?: WritingTab;
  onOpenAI: (payload: AIContextPayload) => void;
}

const ENGLISH_TYPES = [
  'Essay Writing',
  'Formal Letter',
  'Informal Letter',
  'Official Application',
  'Precis Writing',
  'Comprehension Answer',
  'Police Report / General Diary (GD)',
];

const MIZO_TYPES = [
  'Mizo Essay',
  'Mizo Official Letter',
  'Mizo Paragraph / Tawng Ziah Dik',
];

const QUICK_TOPICS: Record<'English' | 'Mizo', string[]> = {
  English: [
    'Role of Youth in Building a Drug-Free Mizoram',
    'Application for Leave Due to Fever',
    'Formal Letter to Repair Street Lights in Our Locality',
    'Practice General Diary (GD) Entry: Lost Mobile Phone',
  ],
  Mizo: [
    'Mizoram Khawpui Thianghlim Siam Nan Zirlai leh Thalaite Mawhphurhna',
    'Electric Hrui Chhia Siam Tur Ngenna Lehkha',
    'Ruihhlo Do Kawngah YMA leh Police Tangrualte Pawimawhna',
  ],
};

function mapGuideToType(guide: WritingGuide): string {
  const map: Record<string, string> = {
    'eng-essay': 'Essay Writing',
    'eng-formal-letter': 'Formal Letter',
    'eng-informal-letter': 'Informal Letter',
    'eng-application': 'Official Application',
    'eng-precis': 'Precis Writing',
    'eng-comprehension': 'Comprehension Answer',
    'eng-gd-report': 'Police Report / General Diary (GD)',
    'mizo-essay': 'Mizo Essay',
    'mizo-letter': 'Mizo Official Letter',
    'mizo-ziah-dik': 'Mizo Paragraph / Tawng Ziah Dik',
  };
  return map[guide.id] || guide.title;
}

export const WritingPracticeView: React.FC<WritingPracticeViewProps> = ({
  language,
  initialTab = 'english',
  onOpenAI,
}) => {
  const [activeTab, setActiveTab] = useState<WritingTab>(initialTab);
  const [expandedId, setExpandedId] = useState<string>(
    initialTab === 'mizo' ? MIZO_WRITING_GUIDES[0].id : ENGLISH_WRITING_GUIDES[0].id,
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // AI Evaluator State
  const [writingLanguage, setWritingLanguage] = useState<'English' | 'Mizo'>(
    initialTab === 'mizo' ? 'Mizo' : 'English',
  );
  const [writingType, setWritingType] = useState<string>(
    initialTab === 'mizo' ? MIZO_TYPES[0] : ENGLISH_TYPES[0],
  );
  const [topic, setTopic] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [evaluating, setEvaluating] = useState<boolean>(false);
  const [evalError, setEvalError] = useState<string>('');
  const [result, setResult] = useState<WritingEvaluation | null>(null);

  const wordCount = useMemo(() => {
    const trimmed = content.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }, [content]);

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard unavailable in restricted browser contexts
    }
  };

  const handleSwitchTab = (tab: WritingTab) => {
    setActiveTab(tab);
    if (tab === 'english') {
      setExpandedId(ENGLISH_WRITING_GUIDES[0].id);
    } else if (tab === 'mizo') {
      setExpandedId(MIZO_WRITING_GUIDES[0].id);
    }
  };

  const handlePracticeGuide = (guide: WritingGuide) => {
    const targetLang: 'English' | 'Mizo' = guide.section === 'mizo' ? 'Mizo' : 'English';
    setWritingLanguage(targetLang);
    setWritingType(mapGuideToType(guide));
    setTopic(guide.sampleTopic);
    setResult(null);
    setEvalError('');
    setActiveTab('evaluator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLanguageChange = (nextLang: 'English' | 'Mizo') => {
    setWritingLanguage(nextLang);
    setWritingType(nextLang === 'Mizo' ? MIZO_TYPES[0] : ENGLISH_TYPES[0]);
    setResult(null);
    setEvalError('');
  };

  const handleEvaluate = async () => {
    const trimmed = content.trim();
    if (trimmed.length < 20) {
      setEvalError('Please write at least a short paragraph (20+ characters) before tapping Evaluate with AI.');
      return;
    }
    setEvaluating(true);
    setEvalError('');
    setResult(null);
    try {
      const { evaluation } = await evaluateWriting({
        writingType,
        writingLanguage,
        topic: topic.trim(),
        content: trimmed,
        feedbackLanguage: language,
      });
      setResult(evaluation);
    } catch (err) {
      setEvalError(err instanceof Error ? err.message : 'Unable to evaluate your writing right now.');
    } finally {
      setEvaluating(false);
    }
  };

  const activeGuides = activeTab === 'mizo' ? MIZO_WRITING_GUIDES : ENGLISH_WRITING_GUIDES;
  const typeOptions = writingLanguage === 'Mizo' ? MIZO_TYPES : ENGLISH_TYPES;

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header */}
      <section className="bg-white border border-[#DCE4F0] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F766E] mb-1">
              <PenLine className="w-4 h-4" />
              Descriptive &amp; MLPT Prep
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0B1F44]">Writing Practice</h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Complete formats, solved examples, and AI evaluation for English &amp; Mizo · Feedback in {language}
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleSwitchTab('evaluator')}
            className="min-h-[44px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            AI Writing Evaluator
          </button>
        </div>

        {/* Tab Bar */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100">
          {(
            [
              { id: 'english', label: 'English Writing', count: `${ENGLISH_WRITING_GUIDES.length} guides` },
              { id: 'mizo', label: 'Mizo Writing (MLPT)', count: `${MIZO_WRITING_GUIDES.length} guides` },
              { id: 'evaluator', label: 'AI Evaluator', count: 'Marks & fixes' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSwitchTab(tab.id)}
                className={`min-h-[48px] px-2 sm:px-3 py-2 rounded-xl border text-center transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0B1F44] border-[#0B1F44] text-white'
                    : 'bg-[#F4F7FB] border-[#DCE4F0] text-[#0B1F44] hover:bg-slate-100'
                }`}
              >
                <div className="text-xs sm:text-sm font-bold leading-tight">{tab.label}</div>
                <div className={`text-[11px] mt-0.5 ${active ? 'text-sky-200' : 'text-slate-500'}`}>
                  {tab.count}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Guides List (English / Mizo) */}
      {(activeTab === 'english' || activeTab === 'mizo') && (
        <div className="space-y-4">
          {activeTab === 'english' && (
            <div className="bg-blue-50/70 border border-blue-200 rounded-xl px-4 py-3 text-xs text-[#0B1F44]">
              <strong>Study Note:</strong> All letter, application, precis, comprehension, and Police Report / General Diary (GD) templates below are unofficial practice formats for exam preparation.
            </div>
          )}

          {activeGuides.map((guide) => {
            const isOpen = expandedId === guide.id;
            const localizedRules =
              language === 'Mizo'
                ? guide.rulesMizo
                : language === 'Hindi'
                  ? guide.rulesHindi
                  : guide.rules;

            return (
              <article
                key={guide.id}
                className="bg-white border border-[#DCE4F0] rounded-2xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? '' : guide.id)}
                  className="w-full p-5 flex items-center justify-between gap-4 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0B1F44] flex items-center justify-center shrink-0">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-base sm:text-lg font-bold text-[#0B1F44]">
                        {guide.title}
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">{guide.subtitle}</p>
                    </div>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 border-t border-slate-100 space-y-5">
                    {/* Scoring Tip */}
                    <div className="bg-[#F4F7FB] border border-[#DCE4F0] rounded-xl p-3.5 text-xs sm:text-sm text-[#0B1F44]">
                      <span className="font-bold">Exam Tip: </span>
                      {guide.marksTip}
                    </div>

                    {/* Rules */}
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B1F44] mb-2">
                        Key Rules &amp; Structure ({language === 'Mizo' || language === 'Hindi' ? language : 'English'})
                      </h3>
                      <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                        {localizedRules.map((rule, idx) => (
                          <li key={idx} className="leading-relaxed">
                            {rule}
                          </li>
                        ))}
                      </ul>
                      {language !== 'English' && language !== 'Mizo' && language !== 'Hindi' && (
                        <p className="text-xs text-slate-500 mt-2">
                          Tap &ldquo;Ask AI&rdquo; below to read these rules explained in {language}.
                        </p>
                      )}
                    </div>

                    {/* Format Template */}
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B1F44]">
                          Standard Format Template
                        </h3>
                        <button
                          type="button"
                          onClick={() => handleCopy(guide.formatTemplate, `${guide.id}-fmt`)}
                          className="min-h-[34px] px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          {copiedKey === `${guide.id}-fmt` ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Copy Format
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="whitespace-pre-wrap break-words font-mono text-xs sm:text-[13px] leading-relaxed bg-[#0B1F44] text-sky-50 rounded-xl p-4 overflow-x-auto">
                        {guide.formatTemplate}
                      </pre>
                    </div>

                    {/* Solved Example */}
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B1F44]">
                          Solved Example
                        </h3>
                        <button
                          type="button"
                          onClick={() => handleCopy(guide.sampleAnswer, `${guide.id}-ex`)}
                          className="min-h-[34px] px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          {copiedKey === `${guide.id}-ex` ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Copy Example
                            </>
                          )}
                        </button>
                      </div>
                      <div className="bg-[#F8FAFC] border border-[#DCE4F0] rounded-xl p-4 space-y-2">
                        <div className="text-xs font-semibold text-[#1D4ED8]">
                          Topic: {guide.sampleTopic}
                        </div>
                        <div className="whitespace-pre-wrap text-sm text-slate-800 leading-relaxed">
                          {guide.sampleAnswer}
                        </div>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => handlePracticeGuide(guide)}
                        className="min-h-[42px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4" />
                        Practice This in AI Evaluator
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenAI({
                            title: guide.title,
                            subject: guide.section === 'mizo' ? 'Mizo Language' : 'General English',
                            topic: guide.title,
                            content: `${guide.title}\nRules:\n${guide.rules.join('\n')}\nFormat:\n${guide.formatTemplate}`,
                            initialMode: 'explain_simply',
                          })
                        }
                        className="min-h-[42px] px-4 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1D4ED8] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <MessageSquare className="w-4 h-4" />
                        Ask AI
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Interactive AI Writing Evaluator */}
      {activeTab === 'evaluator' && (
        <div className="space-y-5">
          <section className="bg-white border border-[#DCE4F0] rounded-2xl p-5 space-y-4">
            <div>
              <h2 className="text-lg font-bold text-[#0B1F44]">AI Writing Evaluator</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Write your English or Mizo essay, letter, application, or paragraph below to get instant marks out of 100, grammar/spelling corrections, and a model rewritten answer in {language}.
              </p>
            </div>

            {/* Writing Language + Type */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#0B1F44] mb-1.5">
                  Writing Language
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['English', 'Mizo'] as const).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => handleLanguageChange(lang)}
                      className={`min-h-[44px] rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                        writingLanguage === lang
                          ? 'bg-[#0B1F44] border-[#0B1F44] text-white'
                          : 'bg-[#F4F7FB] border-[#DCE4F0] text-[#0B1F44] hover:bg-slate-100'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="writing-type" className="block text-xs font-bold text-[#0B1F44] mb-1.5">
                  Writing Format
                </label>
                <select
                  id="writing-type"
                  value={writingType}
                  onChange={(e) => setWritingType(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#DCE4F0] bg-white px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                >
                  {typeOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Topic Prompt */}
            <div>
              <label htmlFor="writing-topic" className="block text-xs font-bold text-[#0B1F44] mb-1.5">
                Topic / Question (Optional)
              </label>
              <input
                id="writing-topic"
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder={
                  writingLanguage === 'Mizo'
                    ? 'e.g., Ruihhlo do kawngah thalaite mawhphurhna'
                    : 'e.g., Role of Youth in Building a Drug-Free Mizoram'
                }
                className="w-full min-h-[44px] rounded-xl border border-[#DCE4F0] bg-white px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {QUICK_TOPICS[writingLanguage].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setTopic(sample)}
                    className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-[#F4F7FB] hover:bg-blue-50 text-slate-600 hover:text-[#1D4ED8] border border-[#DCE4F0] cursor-pointer text-left"
                  >
                    Use: {sample}
                  </button>
                ))}
              </div>
            </div>

            {/* Writing Box */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="writing-content" className="text-xs font-bold text-[#0B1F44]">
                  Your Writing
                </label>
                <span className="text-xs font-mono text-slate-500 tabular-nums">
                  {wordCount} words · {content.length} chars
                </span>
              </div>
              <textarea
                id="writing-content"
                rows={10}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={
                  writingLanguage === 'Mizo'
                    ? 'I Mizo essay, official letter emaw paragraph ziak rawh...'
                    : 'Write your essay, formal letter, application, precis, or GD report here...'
                }
                className="w-full rounded-xl border border-[#DCE4F0] bg-white p-4 text-sm text-slate-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] resize-y"
              />
            </div>

            {evalError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{evalError}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleEvaluate}
                disabled={evaluating}
                className="min-h-[48px] px-6 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 transition-colors"
              >
                {evaluating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Evaluating with AI...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Evaluate with AI
                  </>
                )}
              </button>

              {(content || result) && (
                <button
                  type="button"
                  onClick={() => {
                    setContent('');
                    setResult(null);
                    setEvalError('');
                  }}
                  className="min-h-[48px] px-4 rounded-xl border border-[#DCE4F0] hover:bg-slate-50 text-slate-700 text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Clear
                </button>
              )}
            </div>
          </section>

          {/* Evaluation Result */}
          {result && (
            <section className="bg-white border border-[#DCE4F0] rounded-2xl p-5 space-y-5 animate-fade-up">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                    Evaluation Report
                  </div>
                  <h3 className="text-xl font-bold text-[#0B1F44] mt-0.5">
                    {result.gradeLabel}
                  </h3>
                  <p className="text-sm text-slate-700 mt-2 leading-relaxed">
                    {result.summaryFeedback}
                  </p>
                </div>
                <div className="bg-[#0B1F44] text-white rounded-2xl px-6 py-4 text-center shrink-0">
                  <div className="text-3xl font-bold font-mono tabular-nums leading-none">
                    {Math.max(0, Math.min(100, result.scoreOutOf100))}
                  </div>
                  <div className="text-[11px] text-sky-200 mt-1">out of 100</div>
                </div>
              </div>

              {/* 4 Category Scores */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {(
                  [
                    { label: 'Format & Structure', val: result.categoryScores.format },
                    { label: 'Grammar & Spelling', val: result.categoryScores.grammar },
                    { label: 'Vocabulary', val: result.categoryScores.vocabulary },
                    { label: 'Clarity & Flow', val: result.categoryScores.clarity },
                  ] as const
                ).map((cat) => {
                  const clamped = Math.max(0, Math.min(25, cat.val));
                  const pct = Math.round((clamped / 25) * 100);
                  return (
                    <div key={cat.label} className="bg-[#F4F7FB] border border-[#DCE4F0] rounded-xl p-3">
                      <div className="text-[11px] text-slate-600 font-medium">{cat.label}</div>
                      <div className="text-lg font-bold text-[#0B1F44] font-mono tabular-nums mt-0.5">
                        {clamped}/25
                      </div>
                      <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden mt-2">
                        <div
                          className="h-full bg-[#1D4ED8] rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Grammar / Spelling Corrections */}
              {result.corrections.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B1F44] mb-2.5">
                    Grammar &amp; Spelling Corrections ({result.corrections.length})
                  </h4>
                  <div className="divide-y divide-slate-100 border border-[#DCE4F0] rounded-xl overflow-hidden">
                    {result.corrections.map((item, idx) => (
                      <div key={idx} className="p-3.5 bg-white space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                          <span className="line-through text-rose-700 bg-rose-50 px-2 py-0.5 rounded">
                            {item.original}
                          </span>
                          <span className="text-slate-400">→</span>
                          <span className="font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                            {item.corrected}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">{item.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Rewritten Model Answer */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B1F44]">
                    Rewritten Model Answer ({writingLanguage})
                  </h4>
                  <button
                    type="button"
                    onClick={() => handleCopy(result.modelRewrite, 'model-rewrite')}
                    className="min-h-[34px] px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedKey === 'model-rewrite' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy Answer
                      </>
                    )}
                  </button>
                </div>
                <div className="whitespace-pre-wrap text-sm text-slate-800 bg-[#F4F7FB] border border-[#DCE4F0] rounded-xl p-4 leading-relaxed">
                  {result.modelRewrite}
                </div>
              </div>

              {/* Tips */}
              {result.tips.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B1F44] mb-2">
                    Improvement Tips
                  </h4>
                  <ul className="space-y-1.5">
                    {result.tips.map((tip, idx) => (
                      <li key={idx} className="text-sm text-slate-700 flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
};
