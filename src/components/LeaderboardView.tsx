import React, { useEffect, useState } from 'react';
import { RefreshCw, Trophy } from 'lucide-react';
import { MIZORAM_DISTRICTS, type LeaderboardEntry, type UserProfile } from '../types';
import { fetchFirebaseLeaderboard } from '../lib/firebaseService';

interface LeaderboardViewProps {
  currentUser: UserProfile;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({ currentUser }) => {
  const [district, setDistrict] = useState<string>('All');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async (d: string) => {
    setLoading(true);
    setError('');
    try {
      const list = await fetchFirebaseLeaderboard(d);
      setEntries(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load leaderboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load(district);
  }, [district]);

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="bg-white border border-[#DCE4F0] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#0B1F44]">Leaderboard</h1>
          <p className="text-xs text-slate-500 mt-1">
            Top candidates ranked by normalized Mock Test score (out of 300) · Mobile numbers are kept private
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="min-h-[42px] px-3 rounded-xl border border-slate-300 bg-white text-sm"
          >
            <option value="All">All Districts</option>
            {MIZORAM_DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => void load(district)}
            aria-label="Refresh leaderboard"
            className="min-h-[42px] min-w-[42px] rounded-xl border border-slate-200 hover:bg-slate-50 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      <div className="bg-white border border-[#DCE4F0] rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading rankings...</div>
        ) : entries.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <Trophy className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm text-slate-600 font-medium">No candidates ranked in {district} yet.</p>
            <p className="text-xs text-slate-500">
              Complete a Mock Test to appear at the top of the leaderboard!
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F4F7FB] border-b border-[#DCE4F0] text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3">Rank</th>
                  <th className="px-4 py-3">Candidate</th>
                  <th className="px-4 py-3">District</th>
                  <th className="px-4 py-3 text-right">Best Score</th>
                  <th className="px-4 py-3 text-right">Solved</th>
                  <th className="px-4 py-3 text-right">Accuracy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {entries.map((entry, idx) => {
                  const isMe = entry.id === currentUser.id;
                  return (
                    <tr
                      key={entry.id}
                      className={isMe ? 'bg-blue-50/70 font-semibold' : 'hover:bg-slate-50'}
                    >
                      <td className="px-4 py-3 font-mono tabular-nums text-[#0B1F44]">
                        #{idx + 1}
                      </td>
                      <td className="px-4 py-3 text-slate-900">
                        {entry.name} {isMe && <span className="text-xs text-[#1D4ED8] ml-1">(You)</span>}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{entry.district}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-[#0B1F44]">
                        {entry.normalizedOutOf300}/300
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-600">
                        {entry.totalSolved}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-emerald-700">
                        {entry.accuracy}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
