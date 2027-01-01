import React, { useState } from 'react';
import { CheckCircle2, Phone, ShieldAlert } from 'lucide-react';
import {
  APP_NAME,
  APP_TAGLINE,
  CREATOR_NAME,
  CREATOR_PHONE,
  DESCRIPTION_TEXTS,
  EMBLEM_IMAGE_PATH,
  LAUNCH_DATE_DISPLAY,
} from '../types';

interface DescriptionGateProps {
  initialLang: 'Mizo' | 'English' | 'Hindi';
  onAccept: (lang: 'Mizo' | 'English' | 'Hindi') => void;
}

export const DescriptionGate: React.FC<DescriptionGateProps> = ({ initialLang, onAccept }) => {
  const [lang, setLang] = useState<'Mizo' | 'English' | 'Hindi'>(initialLang);

  return (
    <div className="min-h-screen bg-[#0B1F44] flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-xl bg-white rounded-3xl overflow-hidden shadow-2xl border border-white/10 animate-fade-up">
        {/* Top dark blue banner */}
        <div className="bg-[#102A5C] text-white px-6 py-6 flex items-center gap-4 border-b border-white/10">
          <div className="w-14 h-14 rounded-2xl overflow-hidden bg-[#0B1F44] border border-white/20 shrink-0 flex items-center justify-center">
            <img
              src={EMBLEM_IMAGE_PATH}
              alt="Jaco's Exam Prep emblem"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white truncate">
              {APP_NAME}
            </h1>
            <p className="text-xs text-sky-200 mt-0.5">
              {APP_TAGLINE} · Launch: {LAUNCH_DATE_DISPLAY}
            </p>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#0B1F44]">About / Description</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Please read carefully before continuing to login
              </p>
            </div>
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl shrink-0">
              {(['Mizo', 'English', 'Hindi'] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setLang(option)}
                  className={`min-h-[36px] px-3 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    lang === option
                      ? 'bg-[#0B1F44] text-white shadow-sm'
                      : 'text-slate-600 hover:text-[#0B1F44]'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-[#F4F7FB] border border-[#DCE4F0] rounded-2xl p-5 text-[15px] leading-relaxed text-slate-800 whitespace-pre-line">
            {DESCRIPTION_TEXTS[lang]}
          </div>

          {/* Non-official notice */}
          <div className="flex items-start gap-2.5 text-xs text-slate-600 bg-amber-50 border border-amber-200/80 rounded-xl p-3.5">
            <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              Unofficial self-study app — not affiliated with Mizoram Police or any government agency.
            </span>
          </div>

          {/* Creator info line */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 border-t border-slate-100 pt-4">
            <span>
              Creator: <strong className="text-slate-800">{CREATOR_NAME}</strong>
            </span>
            <a
              href={`tel:${CREATOR_PHONE}`}
              className="inline-flex items-center gap-1.5 font-mono font-medium text-[#1D4ED8] hover:underline"
            >
              <Phone className="w-3.5 h-3.5" />
              {CREATOR_PHONE}
            </a>
          </div>

          <button
            type="button"
            onClick={() => onAccept(lang)}
            className="w-full min-h-[52px] bg-[#0B1F44] hover:bg-[#102A5C] active:scale-[0.99] text-white font-semibold text-base rounded-2xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
          >
            <CheckCircle2 className="w-5 h-5" />
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
};
