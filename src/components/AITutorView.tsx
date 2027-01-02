import React, { useEffect, useRef, useState } from 'react';
import { Send, Sparkles, RotateCcw, BookOpen, Loader2 } from 'lucide-react';
import {
  SUBJECTS,
  type AIContextPayload,
  type AppLanguage,
  type Question,
} from '../types';
import { askAITutor, generateAIQuestions } from '../lib/api';

interface AITutorViewProps {
  language: AppLanguage;
  initialContext: AIContextPayload | null;
  onClearContext: () => void;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export const AITutorView: React.FC<AITutorViewProps> = ({
  language,
  initialContext,
  onClearContext,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [genSubject, setGenSubject] = useState<string>(initialContext?.subject || 'Mizoram GK');
  const [generated, setGenerated] = useState<Question[]>([]);
  const [genLoading, setGenLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const handledContextRef = useRef<string | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendPrompt = async (
    text: string,
    mode: 'answer' | 'explain_simply' | 'give_example' | 'shortcut' = 'answer',
    customContext?: string,
  ) => {
    const promptText = text.trim();
    if (!promptText && mode === 'answer') return;
    setError('');

    const displayLabel =
      promptText ||
      (mode === 'explain_simply'
        ? 'Explain Simply'
        : mode === 'give_example'
          ? 'Give Example'
          : 'Shortcut Trick');

    const nextHistory = [...messages, { role: 'user' as const, text: displayLabel }];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const { answer } = await askAITutor({
        question: promptText,
        language,
        context: customContext ?? initialContext?.content ?? `Selected Subject: ${genSubject}`,
        mode,
        history: messages.slice(-8),
      });
      setMessages([...nextHistory, { role: 'assistant', text: answer }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI tutor.');
    } finally {
      setLoading(false);
    }
  };

  // Auto-trigger when arriving from a question or note button
  useEffect(() => {
    if (!initialContext) return;
    const key = `${initialContext.title}:${initialContext.initialMode}:${initialContext.content.slice(0, 40)}`;
    if (handledContextRef.current === key) return;
    handledContextRef.current = key;
    if (initialContext.subject) setGenSubject(initialContext.subject);
    const mode = initialContext.initialMode || 'answer';
    const label =
      mode === 'explain_simply'
        ? `Explain simply: ${initialContext.title}`
        : mode === 'give_example'
          ? `Give clear examples for: ${initialContext.title}`
          : `Help me understand: ${initialContext.title}`;
    void sendPrompt(label, mode, initialContext.content);
  }, [initialContext]);

  const handleGenerate = async (difficulty: 'Normal' | 'Hard') => {
    setGenLoading(true);
    setError('');
    try {
      const { questions } = await generateAIQuestions({
        subject: genSubject,
        topic: initialContext?.topic || 'High-Probability Constable Exam Topics',
        language,
        difficulty,
        count: 10,
      });
      if (!Array.isArray(questions) || questions.length === 0) {
        throw new Error('No questions were returned. Please try again.');
      }
      setGenerated(questions);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate questions.');
    } finally {
      setGenLoading(false);
    }
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header */}
      <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0B1F44]">Ask AI & Question Generator</h1>
          <p className="text-xs text-slate-500 mt-1">
            Answers in {language} (or automatically matches Mizo / Hindi if you write in it) · Unlimited follow-ups
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={genSubject}
            onChange={(e) => setGenSubject(e.target.value)}
            className="min-h-[40px] px-3 rounded-xl border border-slate-300 bg-white text-xs font-medium"
          >
            {SUBJECTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              setMessages([]);
              setGenerated([]);
              onClearContext();
            }}
            className="min-h-[40px] px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-600 inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            New Chat
          </button>
        </div>
      </div>

      {/* Active Study Context banner */}
      {initialContext && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-3.5 flex items-center justify-between gap-3 text-xs text-[#0B1F44]">
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className="w-4 h-4 text-[#1D4ED8] shrink-0" />
            <span className="truncate font-semibold">
              Topic: {initialContext.subject ? `${initialContext.subject} · ` : ''}{initialContext.title}
            </span>
          </div>
          <button
            type="button"
            onClick={onClearContext}
            className="text-[#1D4ED8] font-semibold hover:underline shrink-0 cursor-pointer"
          >
            Clear
          </button>
        </div>
      )}

      {/* Quick action buttons */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          disabled={loading}
          onClick={() => sendPrompt('Explain this topic very simply for a Class 10 student.', 'explain_simply')}
          className="min-h-[40px] px-3.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1D4ED8] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          Explain Simply
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={() => sendPrompt('Give 2 easy real-life examples for this topic.', 'give_example')}
          className="min-h-[40px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          Give Example
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={() => sendPrompt('Give me the fastest shortcut or memory trick.', 'shortcut')}
          className="min-h-[40px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          Shortcut Trick
        </button>
        <button
          type="button"
          disabled={genLoading}
          onClick={() => handleGenerate('Normal')}
          className="min-h-[40px] px-3.5 rounded-xl bg-[#0B1F44] hover:bg-[#102A5C] text-white text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
        >
          {genLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
          {genLoading ? 'Generating questions...' : 'Generate 10 Questions'}
        </button>
        <button
          type="button"
          disabled={genLoading}
          onClick={() => handleGenerate('Hard')}
          className="min-h-[40px] px-3.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
        >
          {genLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          Generate Hard Questions
        </button>
      </div>

      {/* Chat Thread */}
      <div className="bg-white border border-[#DCE4F0] rounded-2xl p-4 sm:p-5 min-h-[340px] max-h-[520px] overflow-y-auto space-y-4">
        {messages.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <h2 className="text-base font-bold text-[#0B1F44]">Ask anything you don&apos;t understand</h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
              Type in Mizo, English, Hindi, or your mother tongue. Try asking:
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              {[
                'Simple Interest formula awlsam takin min hrilhfiah rawh',
                'Explain Article 371G for Mizoram simply',
                'Give 5 shortcuts for Percentage questions',
                'Active aur Passive Voice ka easy rule batao',
              ].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => sendPrompt(sample)}
                  className="text-xs bg-[#F4F7FB] hover:bg-blue-50 border border-[#DCE4F0] rounded-xl px-3 py-2 text-slate-700 cursor-pointer"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-[#0B1F44] text-white'
                    : 'bg-[#F4F7FB] border border-[#DCE4F0] text-slate-800'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))
        )}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-[#F4F7FB] border border-[#DCE4F0] rounded-2xl px-4 py-3 text-sm text-[#1D4ED8] inline-flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span>Thinking in {language}...</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendPrompt(input);
        }}
        className="flex items-end gap-2 bg-white border border-[#DCE4F0] rounded-2xl p-2"
      >
        <textarea
          rows={2}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              void sendPrompt(input);
            }
          }}
          placeholder={`Ask follow-up in ${language}, Mizo, English, or Hindi...`}
          className="flex-1 resize-none px-3 py-2 text-sm outline-none text-slate-900 placeholder:text-slate-400"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="min-h-[48px] px-5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-50 text-white font-semibold text-sm inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          Send
        </button>
      </form>

      {/* Generated MCQs Output */}
      {genLoading && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl px-4 py-3.5 text-sm font-medium text-[#1D4ED8] inline-flex items-center gap-2.5 w-full">
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          <span>Generating questions... (10 MCQs with {language} solutions)</span>
        </div>
      )}
      {generated.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-base font-bold text-[#0B1F44]">
            Generated Probable MCQs ({generated.length}) — {genSubject}
          </h2>
          {generated.map((q, idx) => (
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
              <p className="text-xs text-slate-600 pt-1 leading-relaxed">{q.explanation}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
