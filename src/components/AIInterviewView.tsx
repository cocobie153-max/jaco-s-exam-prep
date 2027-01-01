import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Check,
  Clock,
  Mic,
  MicOff,
  Play,
  RotateCcw,
  Send,
  SlidersHorizontal,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  INTERVIEW_IMAGE_PATH,
  type AppLanguage,
  type InterviewEvaluation,
  type InterviewMessage,
  type UserProfile,
} from '../types';
import { evaluateInterview, interviewTurn } from '../lib/api';

interface AIInterviewViewProps {
  user: UserProfile;
  language: AppLanguage;
}

type InterviewerGender = 'female' | 'male';
type DurationOption = 5 | 10 | 15 | 20 | 'unlimited';

const FEMALE_AVATAR = '/src/assets/images/interviewer_female_1798817611263.jpg';
const MALE_AVATAR = '/src/assets/images/interviewer_male_1798817612685.jpg';

const CATEGORIES = [
  'Mixed Interview',
  'Personal & Background',
  'Mizoram GK',
  'Police Duties & Law',
  'Discipline & Ethics',
  'Current Affairs',
  'Situational Judgement',
] as const;

const CUSTOM_TOPIC_OPTIONS = [
  'Personal & Background',
  'Mizoram GK',
  'Mizoram Geography & Culture',
  'Police Duties & Law',
  'Indian Constitution & Polity',
  'Discipline & Ethics',
  'Current Affairs',
  'Situational Judgement',
  'Physical Fitness & Readiness',
] as const;

const DURATION_OPTIONS: Array<{ value: DurationOption; label: string }> = [
  { value: 5, label: '5 Minutes' },
  { value: 10, label: '10 Minutes' },
  { value: 15, label: '15 Minutes' },
  { value: 20, label: '20 Minutes' },
  { value: 'unlimited', label: 'Unlimited' },
];

type SpeechRecognitionCtor = new () => {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function pickVoice(gender: InterviewerGender, language: AppLanguage): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const langPrefix = language === 'Hindi' ? 'hi' : 'en';
  const matchingLang = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix));
  const pool = matchingLang.length > 0 ? matchingLang : voices;

  const femaleHints = ['female', 'woman', 'samantha', 'karen', 'victoria', 'zira', 'heera', 'veena', 'lekha', 'neerja', 'aditi', 'swara', 'tessa', 'moira', 'google हिन्दी'];
  const maleHints = ['male', 'man', 'david', 'mark', 'daniel', 'rishi', 'prabhat', 'madhur', 'alex', 'fred', 'george', 'oliver'];
  const hints = gender === 'female' ? femaleHints : maleHints;

  const matched = pool.find((v) => hints.some((h) => v.name.toLowerCase().includes(h)));
  return matched || pool[0] || null;
}

export const AIInterviewView: React.FC<AIInterviewViewProps> = ({ user, language }) => {
  const [interviewer, setInterviewer] = useState<InterviewerGender>('female');
  const [femaleImgErr, setFemaleImgErr] = useState(false);
  const [maleImgErr, setMaleImgErr] = useState(false);

  const [duration, setDuration] = useState<DurationOption>(10);
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [category, setCategory] = useState<string>('Mixed Interview');

  const [customOpen, setCustomOpen] = useState(false);
  const [customTopics, setCustomTopics] = useState<string[]>([]);
  const [customFocus, setCustomFocus] = useState('');

  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [started, setStarted] = useState(false);
  const [transcript, setTranscript] = useState<InterviewMessage[]>([]);
  const [answerText, setAnswerText] = useState('');
  const [loading, setLoading] = useState(false);
  const [evalLoading, setEvalLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  const [evaluation, setEvaluation] = useState<InterviewEvaluation | null>(null);

  const [elapsedSec, setElapsedSec] = useState(0);
  const [timeUpNotice, setTimeUpNotice] = useState(false);

  const recognitionRef = useRef<InstanceType<SpeechRecognitionCtor> | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const activeAvatar = interviewer === 'female' ? FEMALE_AVATAR : MALE_AVATAR;
  const activeImgError = interviewer === 'female' ? femaleImgErr : maleImgErr;
  const interviewerTitle = interviewer === 'female' ? 'Female Interviewer' : 'Male Interviewer';
  const hasCustomSelection = customTopics.length > 0 || customFocus.trim().length > 0;

  const durationLabel = useMemo(() => {
    const match = DURATION_OPTIONS.find((d) => d.value === duration);
    return match ? match.label : '10 Minutes';
  }, [duration]);

  const remainingSec = duration === 'unlimited' ? null : Math.max(0, duration * 60 - elapsedSec);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript, loading]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      recognitionRef.current?.stop();
    };
  }, []);

  // Live session timer (countdown for timed mode, elapsed for Unlimited)
  useEffect(() => {
    if (!started || evaluation) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [started, evaluation]);

  useEffect(() => {
    if (started && !evaluation && remainingSec === 0 && duration !== 'unlimited') {
      setTimeUpNotice(true);
    }
  }, [started, evaluation, remainingSec, duration]);

  const speak = (text: string) => {
    if (!voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 0.96;
      utter.pitch = interviewer === 'female' ? 1.06 : 0.92;
      utter.lang = language === 'Hindi' ? 'hi-IN' : 'en-IN';
      const voice = pickVoice(interviewer, language);
      if (voice) utter.voice = voice;
      utter.onstart = () => setIsSpeaking(true);
      utter.onend = () => setIsSpeaking(false);
      utter.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utter);
    } catch {
      setIsSpeaking(false);
    }
  };

  const toggleCustomTopic = (topic: string) => {
    setCustomTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic],
    );
  };

  const startInterview = async (useCustomOverride?: boolean) => {
    setError('');
    setEvaluation(null);
    setTranscript([]);
    setElapsedSec(0);
    setTimeUpNotice(false);
    setStarted(true);
    setLoading(true);

    const activeCustomTopics =
      useCustomOverride === false ? [] : customTopics;
    const activeCustomFocus =
      useCustomOverride === false ? '' : customFocus.trim();

    try {
      const { reply } = await interviewTurn({
        difficulty,
        category: activeCustomTopics.length > 0 ? activeCustomTopics.join(', ') : category,
        language,
        candidateName: user.name,
        district: user.district,
        interviewerGender: interviewer,
        customTopics: activeCustomTopics,
        customFocus: activeCustomFocus,
        durationMinutes: duration === 'unlimited' ? null : duration,
        transcript: [],
      });
      setTranscript([{ role: 'interviewer', text: reply, timestamp: new Date().toLocaleTimeString() }]);
      speak(reply);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start interview.');
      setStarted(false);
    } finally {
      setLoading(false);
    }
  };

  const sendAnswer = async (textToSend?: string) => {
    const clean = (textToSend ?? answerText).trim();
    if (!clean || loading) return;
    setError('');
    const nextTranscript: InterviewMessage[] = [
      ...transcript,
      { role: 'candidate', text: clean, timestamp: new Date().toLocaleTimeString() },
    ];
    setTranscript(nextTranscript);
    setAnswerText('');
    setLoading(true);

    try {
      const { reply } = await interviewTurn({
        difficulty,
        category: customTopics.length > 0 ? customTopics.join(', ') : category,
        language,
        candidateName: user.name,
        district: user.district,
        interviewerGender: interviewer,
        customTopics,
        customFocus: customFocus.trim(),
        durationMinutes: duration === 'unlimited' ? null : duration,
        transcript: nextTranscript,
      });
      setTranscript([
        ...nextTranscript,
        { role: 'interviewer', text: reply, timestamp: new Date().toLocaleTimeString() },
      ]);
      speak(reply);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get next interview question.');
    } finally {
      setLoading(false);
    }
  };

  const toggleMic = () => {
    const w = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) {
      setError('Voice input is not supported in this browser. Please type your answer below.');
      return;
    }
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    setError('');
    const rec = new Ctor();
    rec.lang = language === 'Hindi' ? 'hi-IN' : 'en-IN';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (ev) => {
      const spoken = ev.results?.[0]?.[0]?.transcript || '';
      if (spoken) {
        setAnswerText((prev) => (prev ? `${prev} ${spoken}` : spoken));
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const finishAndEvaluate = async () => {
    const candidateCount = transcript.filter((t) => t.role === 'candidate').length;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    recognitionRef.current?.stop();
    setListening(false);

    if (candidateCount < 1) {
      // Allow exiting cleanly if no answer was given yet
      setStarted(false);
      setTranscript([]);
      setElapsedSec(0);
      setTimeUpNotice(false);
      setError('Answer at least one question to receive a score out of 100.');
      return;
    }

    setEvalLoading(true);
    setError('');
    try {
      const { evaluation: result } = await evaluateInterview({
        difficulty,
        language,
        customTopics,
        customFocus: customFocus.trim(),
        transcript,
      });
      setEvaluation(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to evaluate interview right now.');
    } finally {
      setEvalLoading(false);
    }
  };

  // ==================== FINAL SCORECARD ====================
  if (evaluation) {
    return (
      <div className="space-y-5 animate-fade-up">
        <div className="bg-[#0B1F44] text-white rounded-3xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-14 h-14 rounded-2xl overflow-hidden bg-[#102A5C] border border-white/15 shrink-0">
                {activeImgError ? (
                  <div className="w-full h-full flex items-center justify-center text-sm font-bold text-sky-200">
                    {interviewer === 'female' ? 'FI' : 'MI'}
                  </div>
                ) : (
                  <img
                    src={activeAvatar}
                    alt={interviewerTitle}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      interviewer === 'female' ? setFemaleImgErr(true) : setMaleImgErr(true)
                    }
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div>
                <div className="text-xs text-sky-200">
                  {interviewerTitle} · {difficulty} · {formatClock(elapsedSec)} · {language}
                </div>
                <h1 className="text-3xl font-bold font-mono tabular-nums mt-1">
                  {evaluation.scoreOutOf100} / 100
                </h1>
              </div>
            </div>
            <Award className="w-10 h-10 text-amber-300 shrink-0" />
          </div>

          <p className="text-sm text-sky-100 leading-relaxed">{evaluation.verdict}</p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center font-mono tabular-nums">
            {[
              ['Confidence', evaluation.categoryScores.confidence],
              ['Knowledge', evaluation.categoryScores.knowledge],
              ['Discipline', evaluation.categoryScores.discipline],
              ['Communication', evaluation.categoryScores.communication],
            ].map(([label, score]) => (
              <div key={String(label)} className="bg-white/10 rounded-xl p-2.5">
                <div className="text-lg font-bold text-white">{score}</div>
                <div className="text-[11px] text-sky-200">{label}</div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setEvaluation(null);
              setStarted(false);
              setTranscript([]);
              setElapsedSec(0);
              setTimeUpNotice(false);
            }}
            className="min-h-[44px] px-5 bg-white text-[#0B1F44] font-semibold text-sm rounded-xl inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Practice New Interview
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5 space-y-2">
            <h2 className="text-sm font-bold text-emerald-800">Strengths</h2>
            <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1.5">
              {evaluation.strengths.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
          <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5 space-y-2">
            <h2 className="text-sm font-bold text-rose-800">Mistakes to Fix</h2>
            <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1.5">
              {evaluation.mistakes.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </div>
        </div>

        {evaluation.correctedAnswers.length > 0 && (
          <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#0B1F44]">Corrected Model Answers</h2>
            {evaluation.correctedAnswers.map((c, i) => (
              <div key={i} className="bg-[#F4F7FB] border border-[#DCE4F0] rounded-xl p-4 space-y-1">
                <div className="text-xs font-semibold text-slate-600">{c.question}</div>
                <p className="text-sm text-slate-900 leading-relaxed">{c.betterAnswer}</p>
              </div>
            ))}
          </div>
        )}

        <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5 space-y-2">
          <h2 className="text-sm font-bold text-[#0B1F44]">Improvement Tips</h2>
          <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1.5">
            {evaluation.improvementTips.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  // ==================== SETUP SCREEN ====================
  if (!started) {
    const cards: Array<{
      id: InterviewerGender;
      title: string;
      subtitle: string;
      img: string;
      err: boolean;
      onErr: () => void;
      initials: string;
    }> = [
      {
        id: 'female',
        title: 'Female Interviewer',
        subtitle: 'Composed senior panelist',
        img: FEMALE_AVATAR,
        err: femaleImgErr,
        onErr: () => setFemaleImgErr(true),
        initials: 'FI',
      },
      {
        id: 'male',
        title: 'Male Interviewer',
        subtitle: 'Structured senior panelist',
        img: MALE_AVATAR,
        err: maleImgErr,
        onErr: () => setMaleImgErr(true),
        initials: 'MI',
      },
    ];

    return (
      <div className="space-y-5 animate-fade-up">
        {/* Hero header */}
        <div className="relative rounded-3xl overflow-hidden bg-[#0B1F44] text-white min-h-[180px] flex items-end">
          <img
            src={INTERVIEW_IMAGE_PATH}
            alt="Interview preparation room"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F44]/95 via-[#0B1F44]/65 to-transparent" />
          <div className="relative p-6 space-y-1.5">
            <div className="text-xs text-sky-200">Mock Panel · Voice & Text Practice</div>
            <h1 className="text-2xl font-bold">AI Interview Simulator</h1>
            <p className="text-sm text-slate-200 max-w-xl">
              Choose your interviewer, customize your topics or duration, and practice in Mizo, English, or Hindi with scoring out of 100.
            </p>
          </div>
        </div>

        {/* 1. Side-by-side Interviewer Cards + Prominent Custom Interview Button */}
        <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-[#0B1F44]">Choose Your Interviewer</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select a panelist style and matching voice for this session
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 items-stretch">
            {cards.map((card) => {
              const selected = interviewer === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setInterviewer(card.id)}
                  aria-pressed={selected}
                  className={`group relative rounded-2xl overflow-hidden text-left border-2 transition-all duration-200 cursor-pointer flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] ${
                    selected
                      ? 'border-[#0F766E] bg-[#F0FDFA]/50 shadow-sm'
                      : 'border-[#DCE4F0] bg-[#F4F7FB] hover:border-[#0B1F44]/40'
                  }`}
                >
                  <div className="relative aspect-square w-full overflow-hidden bg-[#0B1F44]">
                    {card.err ? (
                      <div className="w-full h-full bg-gradient-to-br from-[#0B1F44] to-[#102A5C] flex items-center justify-center text-3xl font-bold text-sky-200">
                        {card.initials}
                      </div>
                    ) : (
                      <img
                        src={card.img}
                        alt={card.title}
                        referrerPolicy="no-referrer"
                        onError={card.onErr}
                        className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F44]/65 via-transparent to-transparent" />
                    {selected && (
                      <span
                        aria-hidden="true"
                        className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-[#0F766E] text-white flex items-center justify-center shadow"
                      >
                        <Check className="w-4 h-4" />
                      </span>
                    )}
                    <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-white">
                      <span className="text-[11px] font-medium text-sky-100">
                        {selected ? 'Selected' : 'Tap to choose'}
                      </span>
                    </div>
                  </div>
                  <div className="p-3 sm:p-3.5 space-y-0.5 flex-1">
                    <div className="text-sm font-bold text-[#0B1F44] leading-snug">
                      {card.title}
                    </div>
                    <div className="text-xs text-slate-600">{card.subtitle}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* 2. Prominent Teal / Dark-Blue Custom Interview Button */}
          <button
            type="button"
            onClick={() => setCustomOpen((o) => !o)}
            className="w-full min-h-[52px] rounded-2xl bg-gradient-to-r from-[#0F766E] to-[#0B1F44] hover:from-[#115E59] hover:to-[#102A5C] text-white font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer shadow-sm"
          >
            <SlidersHorizontal className="w-5 h-5" />
            <span>
              {hasCustomSelection
                ? `Generate Custom Interview (${customTopics.length + (customFocus.trim() ? 1 : 0)} selected)`
                : 'Generate Custom Interview'}
            </span>
          </button>

          {/* Expandable Custom Topics Builder */}
          {customOpen && (
            <div className="bg-[#F4F7FB] border border-[#DCE4F0] rounded-2xl p-4 space-y-4 animate-fade-up">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#0B1F44]">Customize Your Interview Topics</h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Pick one or more areas below, or type specific topics you want to practice
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCustomOpen(false)}
                  aria-label="Close custom interview builder"
                  className="min-w-[36px] min-h-[36px] rounded-lg hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {CUSTOM_TOPIC_OPTIONS.map((topic) => {
                  const active = customTopics.includes(topic);
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => toggleCustomTopic(topic)}
                      className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0F766E] text-white border-[#0F766E]'
                          : 'bg-white text-slate-700 border-[#DCE4F0] hover:border-[#0B1F44]/40'
                      }`}
                    >
                      {topic}
                    </button>
                  );
                })}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B1F44] mb-1.5">
                  Custom Topic Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={customFocus}
                  onChange={(e) => setCustomFocus(e.target.value)}
                  maxLength={300}
                  placeholder="Example: Drug awareness in Mizoram, traffic rules, my district history, handling angry crowds..."
                  className="w-full resize-none px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-white outline-none focus:border-[#0F766E]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                {hasCustomSelection ? (
                  <button
                    type="button"
                    onClick={() => {
                      setCustomTopics([]);
                      setCustomFocus('');
                    }}
                    className="min-h-[40px] px-3 text-xs font-semibold text-slate-600 hover:text-rose-700 cursor-pointer"
                  >
                    Clear custom topics
                  </button>
                ) : (
                  <span className="text-xs text-slate-500">Select topics or add notes above</span>
                )}
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void startInterview(true)}
                  className="min-h-[44px] px-5 rounded-xl bg-[#0B1F44] hover:bg-[#102A5C] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Play className="w-4 h-4" />
                  Start Custom Interview
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 3. Duration, Difficulty, Focus & Voice Settings */}
        <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5 space-y-5">
          <div>
            <label className="block text-sm font-bold text-[#0B1F44] mb-2">
              Interview Duration
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {DURATION_OPTIONS.map((opt) => {
                const active = duration === opt.value;
                return (
                  <button
                    key={String(opt.value)}
                    type="button"
                    onClick={() => setDuration(opt.value)}
                    className={`min-h-[44px] px-3 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#0B1F44] text-white border-[#0B1F44]'
                        : 'bg-[#F4F7FB] text-slate-700 border-[#DCE4F0] hover:bg-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-slate-500 mt-1.5">
              {duration === 'unlimited'
                ? 'Practice as long as you want and tap "End Interview" anytime for your score.'
                : `Live ${durationLabel} countdown timer runs during the session.`}
            </p>
          </div>

          <div>
            <label className="block text-sm font-bold text-[#0B1F44] mb-2">Difficulty Level</label>
            <div className="grid grid-cols-3 gap-2">
              {(['Easy', 'Medium', 'Hard'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDifficulty(lvl)}
                  className={`min-h-[44px] rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
                    difficulty === lvl
                      ? 'bg-[#0B1F44] text-white border-[#0B1F44]'
                      : 'bg-[#F4F7FB] text-slate-700 border-[#DCE4F0] hover:bg-slate-200'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {!hasCustomSelection && (
            <div>
              <label className="block text-sm font-bold text-[#0B1F44] mb-2">Question Focus</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 bg-white text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex items-center justify-between bg-[#F4F7FB] border border-[#DCE4F0] rounded-xl px-4 py-3">
            <div>
              <div className="text-sm font-semibold text-[#0B1F44]">Voice Interviewer Audio</div>
              <div className="text-xs text-slate-500">
                Reads {interviewerTitle.toLowerCase()} questions aloud automatically
              </div>
            </div>
            <button
              type="button"
              onClick={() => setVoiceEnabled((v) => !v)}
              className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                voiceEnabled ? 'bg-[#1D4ED8] text-white' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              {voiceEnabled ? 'On' : 'Muted'}
            </button>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
              {error}
            </div>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={() => void startInterview()}
            className="w-full min-h-[52px] rounded-2xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold text-base inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Play className="w-5 h-5" />
            {loading ? 'Entering Interview Room...' : 'Start Live Interview'}
          </button>
        </div>
      </div>
    );
  }

  // ==================== LIVE INTERVIEW ROOM ====================
  const isLowTime = remainingSec !== null && remainingSec <= 60 && remainingSec > 0;
  const activeFocusText = hasCustomSelection
    ? `${customTopics.length} custom topic${customTopics.length === 1 ? '' : 's'}${customFocus.trim() ? ' + notes' : ''}`
    : category;

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Live panel header with animated avatar + live timer */}
      <div className="bg-[#0B1F44] text-white rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative shrink-0">
            <div
              className={`w-12 h-12 rounded-2xl overflow-hidden bg-[#102A5C] border-2 transition-transform duration-200 ${
                isSpeaking ? 'border-teal-400 scale-105' : 'border-white/20'
              }`}
            >
              {activeImgError ? (
                <div className="w-full h-full flex items-center justify-center text-sm font-bold text-sky-200">
                  {interviewer === 'female' ? 'FI' : 'MI'}
                </div>
              ) : (
                <img
                  src={activeAvatar}
                  alt={interviewerTitle}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    interviewer === 'female' ? setFemaleImgErr(true) : setMaleImgErr(true)
                  }
                  className="w-full h-full object-cover object-top"
                />
              )}
            </div>
            {isSpeaking && (
              <span
                aria-hidden="true"
                className="absolute -bottom-1 -right-1 flex items-end gap-[2px] h-4 px-1.5 py-0.5 rounded-full bg-teal-500"
              >
                <span className="w-[2px] h-2 bg-white rounded-full animate-pulse" />
                <span className="w-[2px] h-3 bg-white rounded-full animate-pulse" />
                <span className="w-[2px] h-1.5 bg-white rounded-full animate-pulse" />
              </span>
            )}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold truncate">{interviewerTitle}</div>
            <div className="text-xs text-sky-200 truncate">
              {difficulty} · {activeFocusText}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Live Countdown / Elapsed Timer */}
          <div
            className={`min-h-[38px] px-3 rounded-xl font-mono text-sm font-bold tabular-nums inline-flex items-center gap-1.5 ${
              timeUpNotice
                ? 'bg-rose-600 text-white'
                : isLowTime
                  ? 'bg-amber-500 text-[#0B1F44]'
                  : 'bg-white/12 text-white'
            }`}
            aria-label={duration === 'unlimited' ? 'Elapsed time' : 'Time remaining'}
          >
            <Clock className="w-4 h-4 shrink-0" />
            <span>
              {duration === 'unlimited'
                ? formatClock(elapsedSec)
                : formatClock(remainingSec ?? 0)}
            </span>
          </div>

          <button
            type="button"
            aria-label={voiceEnabled ? 'Mute voice' : 'Unmute voice'}
            onClick={() => {
              setVoiceEnabled((v) => {
                if (v && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                  window.speechSynthesis.cancel();
                  setIsSpeaking(false);
                }
                return !v;
              });
            }}
            className="min-h-[38px] min-w-[38px] px-2.5 rounded-xl bg-white/15 hover:bg-white/25 inline-flex items-center justify-center cursor-pointer"
          >
            {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            type="button"
            disabled={evalLoading}
            onClick={() => void finishAndEvaluate()}
            className="min-h-[38px] px-3.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-60"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
            {evalLoading ? 'Scoring...' : 'End Interview'}
          </button>
        </div>
      </div>

      {timeUpNotice && (
        <div className="rounded-xl bg-amber-50 border border-amber-300 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-sm text-amber-950">
          <span>
            Your <strong>{durationLabel}</strong> timer is complete. Tap <strong>End Interview</strong> to get your final score out of 100, or keep practicing.
          </span>
          <button
            type="button"
            disabled={evalLoading}
            onClick={() => void finishAndEvaluate()}
            className="min-h-[38px] px-4 rounded-lg bg-[#0B1F44] text-white text-xs font-semibold cursor-pointer"
          >
            Score Now
          </button>
        </div>
      )}

      {/* Transcript */}
      <div className="bg-white border border-[#DCE4F0] rounded-2xl p-4 sm:p-5 min-h-[320px] max-h-[460px] overflow-y-auto space-y-4">
        {transcript.map((m, idx) => (
          <div key={idx} className={`flex ${m.role === 'candidate' ? 'justify-end' : 'justify-start items-start gap-2.5'}`}>
            {m.role === 'interviewer' && (
              <div className="w-8 h-8 rounded-full overflow-hidden bg-[#0B1F44] shrink-0 mt-1 border border-[#DCE4F0]">
                {activeImgError ? (
                  <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-sky-200">
                    {interviewer === 'female' ? 'FI' : 'MI'}
                  </div>
                ) : (
                  <img
                    src={activeAvatar}
                    alt={interviewerTitle}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      interviewer === 'female' ? setFemaleImgErr(true) : setMaleImgErr(true)
                    }
                    className="w-full h-full object-cover object-top"
                  />
                )}
              </div>
            )}
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                m.role === 'candidate'
                  ? 'bg-[#1D4ED8] text-white'
                  : 'bg-[#F4F7FB] border border-[#DCE4F0] text-slate-900'
              }`}
            >
              <div className={`text-[11px] font-semibold mb-1 ${m.role === 'candidate' ? 'text-sky-100' : 'text-[#0B1F44]'}`}>
                {m.role === 'candidate' ? user.name : interviewerTitle}
              </div>
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="text-xs text-slate-500 bg-[#F4F7FB] rounded-xl px-4 py-2.5 inline-block">
            {interviewerTitle} is thinking of the next question...
          </div>
        )}
        <div ref={endRef} />
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {/* Voice + Text Answer bar */}
      <div className="bg-white border border-[#DCE4F0] rounded-2xl p-3 space-y-2.5">
        <textarea
          rows={2}
          value={answerText}
          onChange={(e) => setAnswerText(e.target.value)}
          placeholder={`Speak with microphone or type your answer in ${language}, Mizo, English, or Hindi...`}
          className="w-full resize-none px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none focus:border-[#1D4ED8]"
        />
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={toggleMic}
            className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer ${
              listening
                ? 'bg-rose-600 text-white'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
            }`}
          >
            {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            {listening ? 'Stop Mic' : 'Voice Answer'}
          </button>
          <button
            type="button"
            disabled={loading || !answerText.trim()}
            onClick={() => void sendAnswer()}
            className="min-h-[44px] px-5 rounded-xl bg-[#0B1F44] hover:bg-[#102A5C] disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            Submit Answer
          </button>
        </div>
      </div>
    </div>
  );
};
