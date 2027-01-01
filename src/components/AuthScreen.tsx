import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  LogOut,
  Phone,
  Shield,
  UserPlus,
} from 'lucide-react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { auth } from '../lib/firebase';
import {
  fetchRawUserDoc,
  loginWithMobileAndPin,
  registerFirebaseCandidate,
  signInWithGoogle,
  signOutFirebase,
} from '../lib/firebaseService';
import {
  APP_NAME,
  APP_TAGLINE,
  CREATOR_NAME,
  EMBLEM_IMAGE_PATH,
  EXAM_DATE_DISPLAY,
  LANGUAGES,
  MIZORAM_DISTRICTS,
  type AppLanguage,
  type UserProfile,
} from '../types';
import { loadLastMobile, saveLastMobile } from '../lib/storage';

interface AuthScreenProps {
  defaultLanguage: AppLanguage;
  onAuthenticated: (user: UserProfile) => void;
  onBackToDescription: () => void;
  onOpenAdmin: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  defaultLanguage,
  onAuthenticated,
  onBackToDescription,
  onOpenAdmin,
}) => {
  const [fbUser, setFbUser] = useState<FirebaseUser | null>(auth.currentUser);
  const [checkingProfile, setCheckingProfile] = useState(false);
  const [hasExistingProfile, setHasExistingProfile] = useState(false);
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [anonDisabled, setAnonDisabled] = useState(false);

  const [name, setName] = useState('');
  const [mobile, setMobile] = useState(loadLastMobile());
  const [district, setDistrict] = useState<string>('Aizawl');
  const [language, setLanguage] = useState<AppLanguage>(defaultLanguage);
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setFbUser(u);
      if (!u) {
        setHasExistingProfile(false);
        return;
      }
      setCheckingProfile(true);
      try {
        const existing = await fetchRawUserDoc(u.uid);
        if (existing) {
          setHasExistingProfile(true);
          setMode('login');
          setMobile(existing.mobile);
          setName(existing.name);
        } else {
          setHasExistingProfile(false);
          setMode('register');
          if (u.displayName) setName((prev) => prev || u.displayName || '');
        }
      } catch {
        setHasExistingProfile(false);
      } finally {
        setCheckingProfile(false);
      }
    });
    return unsub;
  }, []);

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      await signInWithGoogle();
      setAnonDisabled(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Google sign-in was cancelled or blocked. Please allow popups and try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanMobile = mobile.replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!/^\d{4}$/.test(pin)) {
      setError('PIN must be exactly 4 digits.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'register') {
        if (name.trim().length < 2) {
          setError('Please enter your full name.');
          setLoading(false);
          return;
        }
        const profile = await registerFirebaseCandidate({
          name: name.trim(),
          mobile: cleanMobile,
          district,
          language,
          pin,
        });
        saveLastMobile(cleanMobile);
        onAuthenticated(profile);
      } else {
        const profile = await loginWithMobileAndPin(cleanMobile, pin);
        saveLastMobile(cleanMobile);
        onAuthenticated(profile);
      }
    } catch (err) {
      if (err instanceof Error && err.message === 'ANON_AUTH_DISABLED') {
        setAnonDisabled(true);
        setError(
          'Anonymous sign-in is not enabled yet in Firebase Console. Enable it under Authentication -> Sign-in method -> Anonymous, or tap "Continue with Google" below.',
        );
      } else {
        setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] flex flex-col">
      <div className="bg-[#0B1F44] text-white px-4 py-4">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToDescription}
            className="min-h-[44px] inline-flex items-center gap-1.5 text-sm text-sky-200 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Description
          </button>
          <span className="text-xs text-sky-200">Exam: {EXAM_DATE_DISPLAY}</span>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <div className="w-full max-w-lg bg-white rounded-3xl border border-[#DCE4F0] shadow-sm overflow-hidden animate-fade-up">
          <div className="px-6 pt-6 pb-5 border-b border-slate-100 flex items-center gap-4">
            <img
              src={EMBLEM_IMAGE_PATH}
              alt="Jaco's Exam Prep"
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
            />
            <div>
              <h1 className="text-xl font-bold text-[#0B1F44] leading-tight">{APP_NAME}</h1>
              <p className="text-xs text-slate-500 mt-0.5">
                {APP_TAGLINE} · Secured with 4-Digit PIN
              </p>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {checkingProfile ? (
              <div className="py-10 text-center text-sm text-slate-500">
                Checking your account...
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {fbUser && !fbUser.isAnonymous && fbUser.email && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 flex items-center justify-between gap-2 text-xs text-emerald-900">
                    <span className="inline-flex items-center gap-1.5 font-medium truncate">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      Synced with: {fbUser.email}
                    </span>
                    <button
                      type="button"
                      onClick={() => void signOutFirebase()}
                      className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-rose-700 shrink-0 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Switch
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-1 p-1 bg-[#F4F7FB] border border-[#DCE4F0] rounded-xl">
                  <button
                    type="button"
                    disabled={hasExistingProfile}
                    onClick={() => {
                      setMode('register');
                      setError('');
                    }}
                    className={`min-h-[42px] rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-45 ${
                      mode === 'register' ? 'bg-[#0B1F44] text-white' : 'text-slate-600'
                    }`}
                  >
                    <UserPlus className="w-4 h-4" />
                    Create Account
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError('');
                    }}
                    className={`min-h-[42px] rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      mode === 'login' ? 'bg-[#0B1F44] text-white' : 'text-slate-600'
                    }`}
                  >
                    <LogIn className="w-4 h-4" />
                    PIN Login
                  </button>
                </div>

                {mode === 'register' && (
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 bg-white text-slate-900 focus:border-[#1D4ED8] outline-none text-base"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Mobile Number (10 digits)
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      inputMode="numeric"
                      required
                      maxLength={10}
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="e.g. 9876543210"
                      className="w-full min-h-[48px] pl-11 pr-4 rounded-xl border border-slate-300 bg-white text-slate-900 font-mono focus:border-[#1D4ED8] outline-none text-base tabular-nums"
                    />
                  </div>
                </div>

                {mode === 'register' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                        District
                      </label>
                      <select
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="w-full min-h-[48px] px-3 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm"
                      >
                        {MIZORAM_DISTRICTS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                        Explanation Language
                      </label>
                      <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value as AppLanguage)}
                        className="w-full min-h-[48px] px-3 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm"
                      >
                        {LANGUAGES.map((l) => (
                          <option key={l} value={l}>
                            {l}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    {mode === 'register' ? 'Create 4-Digit Security PIN' : 'Enter 4-Digit PIN'}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPin ? 'text' : 'password'}
                      inputMode="numeric"
                      required
                      maxLength={4}
                      value={pin}
                      onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="4 digits"
                      className="w-full min-h-[48px] pl-11 pr-12 rounded-xl border border-slate-300 bg-white text-slate-900 font-mono tracking-[0.4em] focus:border-[#1D4ED8] outline-none text-base tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPin((s) => !s)}
                      aria-label="Toggle PIN visibility"
                      className="w-11 h-11 flex items-center justify-center absolute right-1 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800 space-y-2.5">
                    <p>{error}</p>
                    {anonDisabled && (
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => void handleGoogleSignIn()}
                        className="w-full min-h-[44px] bg-[#0B1F44] hover:bg-[#102A5C] text-white text-sm font-semibold rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <LogIn className="w-4 h-4" />
                        Continue with Google
                      </button>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[52px] bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 text-white font-semibold text-base rounded-2xl transition-colors cursor-pointer shadow-sm"
                >
                  {loading
                    ? 'Please wait...'
                    : mode === 'register'
                      ? 'Save Account & Start Prep'
                      : 'Unlock & Login'}
                </button>

                <div className="text-center space-y-1">
                  <p className="text-xs text-slate-500">
                    Your 4-digit PIN is salted & hashed (never stored in plain text). One mobile number = one account.
                  </p>
                  {!fbUser && !anonDisabled && (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => void handleGoogleSignIn()}
                      className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                    >
                      Already registered with Google? Sign in with Google
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>

          <div className="px-6 py-4 bg-[#F4F7FB] border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>By {CREATOR_NAME}</span>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1 font-medium text-[#0B1F44] hover:text-[#1D4ED8] cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5" />
              Owner Admin Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
