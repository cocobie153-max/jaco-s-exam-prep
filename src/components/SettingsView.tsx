import React, { useState } from 'react';
import { CheckCircle2, LogOut, Shield } from 'lucide-react';
import {
  APP_TAGLINE,
  CREATOR_NAME,
  CREATOR_PHONE,
  DESCRIPTION_TEXTS,
  LANGUAGES,
  LAUNCH_DATE_DISPLAY,
  MIZORAM_DISTRICTS,
  type AppLanguage,
  type UserProfile,
} from '../types';
import { PWAInstallSettingsCard } from './PWAInstallBanner';

interface SettingsViewProps {
  user: UserProfile;
  language: AppLanguage;
  dailyGoal: number;
  onChangeLanguage: (lang: AppLanguage) => Promise<void>;
  onChangeDistrict: (district: string) => Promise<void>;
  onChangeDailyGoal: (goal: number) => void;
  onOpenAdmin: () => void;
  onLogout: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  user,
  language,
  dailyGoal,
  onChangeLanguage,
  onChangeDistrict,
  onChangeDailyGoal,
  onOpenAdmin,
  onLogout,
}) => {
  const [aboutLang, setAboutLang] = useState<'Mizo' | 'English' | 'Hindi'>(
    language === 'Hindi' ? 'Hindi' : language === 'English' ? 'English' : 'Mizo',
  );
  const [savedMsg, setSavedMsg] = useState('');

  const handleLang = async (lang: AppLanguage) => {
    await onChangeLanguage(lang);
    setSavedMsg(`Explanation language changed to ${lang}.`);
    setTimeout(() => setSavedMsg(''), 2500);
  };

  const handleDist = async (d: string) => {
    await onChangeDistrict(d);
    setSavedMsg(`District updated to ${d}.`);
    setTimeout(() => setSavedMsg(''), 2500);
  };

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5">
        <h1 className="text-xl font-bold text-[#0B1F44]">Settings</h1>
        <p className="text-xs text-slate-500 mt-1">
          Headings & menus stay in English. Explanations, notes & AI answers use your chosen language.
        </p>
      </div>

      {savedMsg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {savedMsg}
        </div>
      )}

      {/* Profile & Preferences */}
      <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5 space-y-4">
        <h2 className="text-sm font-bold text-[#0B1F44]">Account & Language</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-xs text-slate-500">Name</div>
            <div className="font-semibold text-slate-900 mt-0.5">{user.name}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Registered Mobile</div>
            <div className="font-mono font-semibold text-slate-900 mt-0.5">{user.mobile}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Explanation / AI Language
            </label>
            <select
              value={language}
              onChange={(e) => void handleLang(e.target.value as AppLanguage)}
              className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 bg-white text-sm"
            >
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">District</label>
            <select
              value={user.district}
              onChange={(e) => void handleDist(e.target.value)}
              className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 bg-white text-sm"
            >
              {MIZORAM_DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Daily Question Target
            </label>
            <select
              value={dailyGoal}
              onChange={(e) => onChangeDailyGoal(Number(e.target.value))}
              className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 bg-white text-sm"
            >
              {[15, 20, 30, 50, 75, 100].map((g) => (
                <option key={g} value={g}>
                  {g} questions / day
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Install App on Phone */}
      <PWAInstallSettingsCard />

      {/* About / Description */}
      <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#0B1F44]">About / Description</h2>
            <p className="text-xs text-slate-500">
              {APP_TAGLINE} · Creator: {CREATOR_NAME} · {CREATOR_PHONE}
            </p>
          </div>
          <div className="inline-flex gap-1 p-1 bg-[#F4F7FB] border border-[#DCE4F0] rounded-xl">
            {(['Mizo', 'English', 'Hindi'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setAboutLang(l)}
                className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                  aboutLang === l ? 'bg-[#0B1F44] text-white' : 'text-slate-600'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
        <div className="bg-[#F4F7FB] border border-[#DCE4F0] rounded-2xl p-4 text-sm leading-relaxed text-slate-800 whitespace-pre-line">
          {DESCRIPTION_TEXTS[aboutLang]}
        </div>
        <p className="text-xs text-slate-500">
          Launch Date: {LAUNCH_DATE_DISPLAY} · Unofficial self-study app — not affiliated with Mizoram Police or any government agency.
        </p>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onOpenAdmin}
          className="min-h-[46px] px-5 rounded-xl bg-white border border-[#DCE4F0] hover:bg-slate-50 text-sm font-semibold text-[#0B1F44] inline-flex items-center gap-2 cursor-pointer"
        >
          <Shield className="w-4 h-4" />
          Admin Dashboard
        </button>

        <button
          type="button"
          onClick={onLogout}
          className="min-h-[46px] px-5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Log Out
        </button>
      </div>
    </div>
  );
};
