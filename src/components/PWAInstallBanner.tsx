import React, { useState } from 'react';
import { CheckCircle2, Download, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

const DISMISS_KEY = 'jaco_pwa_banner_dismissed';

export const PWAInstallBanner: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled || dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore storage restrictions
    }
  };

  const handlePrimaryClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <div className="mb-4 bg-[#0f172a] text-white rounded-2xl px-4 py-3 flex items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src="/pwa-192x192.png"
            alt="Jaco's Prep"
            className="w-10 h-10 rounded-xl shrink-0 border border-white/15"
          />
          <div className="min-w-0">
            <div className="text-sm font-bold leading-tight truncate">Install App on Phone</div>
            <div className="text-xs text-sky-200 truncate">
              {isIOS
                ? 'Add to iPhone Home Screen for fast offline prep'
                : 'Works faster offline on slow mobile internet'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => void handlePrimaryClick()}
            className="min-h-[38px] px-3.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            {isInstallable ? <Download className="w-3.5 h-3.5" /> : <Smartphone className="w-3.5 h-3.5" />}
            {isInstallable ? 'Install' : 'How to Install'}
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss install banner"
            className="min-h-[38px] min-w-[34px] rounded-xl hover:bg-white/10 text-slate-300 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showGuide && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-xl border border-[#DCE4F0]">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0B1F44]">Install Jaco&apos;s Exam Prep</h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="min-h-[36px] min-w-[36px] rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-sm text-slate-700">
              <div className="bg-[#F4F7FB] border border-[#DCE4F0] rounded-2xl p-3.5 space-y-1">
                <div className="font-bold text-[#0B1F44]">Android (Chrome)</div>
                <p className="text-xs leading-relaxed">
                  Tap the browser menu <strong>(⋮)</strong> in the top-right corner, then tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                </p>
              </div>
              <div className="bg-[#F4F7FB] border border-[#DCE4F0] rounded-2xl p-3.5 space-y-1">
                <div className="font-bold text-[#0B1F44] inline-flex items-center gap-1.5">
                  <Share className="w-3.5 h-3.5 text-[#1D4ED8]" />
                  iPhone / iPad (Safari)
                </div>
                <p className="text-xs leading-relaxed">
                  Tap the <strong>Share</strong> button at the bottom of Safari, scroll down, and tap <strong>Add to Home Screen</strong>.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[44px] rounded-xl bg-[#0B1F44] text-white text-sm font-semibold cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const PWAInstallSettingsCard: React.FC = () => {
  const { isInstallable, isInstalled, install } = usePWAInstall();

  return (
    <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <img
            src="/pwa-192x192.png"
            alt="Jaco's Exam Prep icon"
            className="w-11 h-11 rounded-xl border border-[#DCE4F0] shrink-0"
          />
          <div>
            <h2 className="text-base font-bold text-[#0B1F44]">Install App on Phone</h2>
            <p className="text-xs text-slate-500">
              {isInstalled
                ? 'Already installed on your home screen'
                : 'Save to your home screen for fast offline access'}
            </p>
          </div>
        </div>

        {isInstalled ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="w-4 h-4" />
            Installed
          </span>
        ) : isInstallable ? (
          <button
            type="button"
            onClick={() => void install()}
            className="min-h-[44px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Install App
          </button>
        ) : null}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700">
        <div className="bg-[#F4F7FB] border border-[#DCE4F0] rounded-xl p-3.5 space-y-1">
          <div className="font-bold text-[#0B1F44]">Android (Google Chrome)</div>
          <p className="leading-relaxed">
            Tap the <strong>⋮ menu</strong> at top right and select <strong>Install App</strong> (or <strong>Add to Home screen</strong>).
          </p>
        </div>
        <div className="bg-[#F4F7FB] border border-[#DCE4F0] rounded-xl p-3.5 space-y-1">
          <div className="font-bold text-[#0B1F44]">iPhone / iPad (Safari)</div>
          <p className="leading-relaxed">
            Tap <strong>Share</strong> at the bottom of Safari → scroll down → tap <strong>Add to Home Screen</strong>.
          </p>
        </div>
      </div>
    </div>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-4 left-4 right-4 sm:right-auto z-50 bg-amber-600 text-white rounded-xl px-4 py-2.5 text-xs font-semibold shadow-lg inline-flex items-center gap-2"
    >
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>Offline mode — cached study materials are still available.</span>
    </div>
  );
};
