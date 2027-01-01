import React, { useState } from 'react';
import { CheckCircle2, MessageCircle, Phone, Send } from 'lucide-react';
import {
  APP_NAME,
  APP_TAGLINE,
  CREATOR_CLOSING_MIZO,
  CREATOR_NAME,
  CREATOR_PHONE,
  LAUNCH_DATE_DISPLAY,
  type UserProfile,
} from '../types';
import { submitFirebaseFeedback } from '../lib/firebaseService';

interface ContactViewProps {
  user: UserProfile;
}

export const ContactView: React.FC<ContactViewProps> = ({ user }) => {
  const [category, setCategory] = useState('Suggestion');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const whatsappUrl = `https://wa.me/91${CREATOR_PHONE}?text=${encodeURIComponent(
    `Chibai ${CREATOR_NAME}, ${APP_NAME} chungchangah biak che ka duh e. (${user.name}, ${user.district})`,
  )}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSent(false);
    if (message.trim().length < 4) {
      setError('Please enter your message or suggestion.');
      return;
    }
    setLoading(true);
    try {
      await submitFirebaseFeedback({
        name: user.name,
        mobile: user.mobile,
        district: user.district,
        category,
        message: message.trim(),
      });
      setSent(true);
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send feedback right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="bg-[#0B1F44] text-white rounded-3xl p-6 space-y-4">
        <div>
          <div className="text-xs text-sky-200">{APP_TAGLINE} · Launch: {LAUNCH_DATE_DISPLAY}</div>
          <h1 className="text-2xl font-bold mt-1">Contact & Support</h1>
          <p className="text-sm text-sky-100 mt-2 leading-relaxed">
            {CREATOR_CLOSING_MIZO}
          </p>
        </div>

        <div className="border-t border-white/15 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs text-sky-200">Creator</div>
            <div className="text-lg font-bold">{CREATOR_NAME}</div>
            <div className="text-sm font-mono text-sky-100">{CREATOR_PHONE}</div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[46px] px-5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp Chat
            </a>
            <a
              href={`tel:${CREATOR_PHONE}`}
              className="min-h-[46px] px-5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <Phone className="w-4 h-4" />
              Call Now
            </a>
          </div>
        </div>
      </div>

      {/* Feedback Form */}
      <form onSubmit={handleSubmit} className="bg-white border border-[#DCE4F0] rounded-2xl p-5 space-y-4">
        <div>
          <h2 className="text-base font-bold text-[#0B1F44]">Feedback & Suggestion Form</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Report bugs, suggest new questions/topics, or send a note directly to {CREATOR_NAME}.
          </p>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 bg-white text-sm"
          >
            <option value="Suggestion">Suggestion / Feature Request</option>
            <option value="Question Correction">Question / Answer Correction</option>
            <option value="Bug Report">Bug or Technical Problem</option>
            <option value="General Message">General Message</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Your Message</label>
          <textarea
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write in Mizo, English, or Hindi..."
            className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm outline-none focus:border-[#1D4ED8]"
          />
        </div>

        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}
        {sent && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            Thank you! Your message has been saved for {CREATOR_NAME}.
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="min-h-[48px] px-6 rounded-xl bg-[#0B1F44] hover:bg-[#102A5C] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          {loading ? 'Sending...' : 'Send Message'}
        </button>
      </form>
    </div>
  );
};
