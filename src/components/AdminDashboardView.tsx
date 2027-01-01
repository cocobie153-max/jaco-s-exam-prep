import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  LogIn,
  RefreshCw,
  Search,
  Shield,
  ShieldBan,
  Trash2,
} from 'lucide-react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { auth } from '../lib/firebase';
import {
  ADMIN_OWNER_EMAIL,
  adminDeleteUser,
  adminSetUserStatus,
  exportAdminUsersCsv,
  fetchAdminAllFeedback,
  fetchAdminAllUsers,
  signInWithGoogle,
  signOutFirebase,
  type AdminFeedbackRow,
  type AdminUserRow,
} from '../lib/firebaseService';

interface AdminDashboardViewProps {
  onBack: () => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({ onBack }) => {
  const [fbUser, setFbUser] = useState<FirebaseUser | null>(auth.currentUser);
  const [authLoading, setAuthLoading] = useState(true);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [feedback, setFeedback] = useState<AdminFeedbackRow[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'users' | 'feedback'>('users');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const isOwner = Boolean(
    fbUser && fbUser.emailVerified && fbUser.email?.toLowerCase() === ADMIN_OWNER_EMAIL.toLowerCase(),
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setFbUser(u);
      setAuthLoading(false);
    });
    return unsub;
  }, []);

  const loadData = async () => {
    if (!isOwner) return;
    setLoadingData(true);
    setError('');
    try {
      const [uList, fbList] = await Promise.all([
        fetchAdminAllUsers(),
        fetchAdminAllFeedback(),
      ]);
      setUsers(uList);
      setFeedback(fbList);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin data from Firestore.');
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (isOwner) void loadData();
  }, [isOwner]);

  const handleStatusChange = async (userId: string, status: 'active' | 'pending' | 'blocked') => {
    setBusyId(userId);
    setError('');
    try {
      await adminSetUserStatus(userId, status);
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, status } : u)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (u: AdminUserRow) => {
    setBusyId(u.id);
    setError('');
    try {
      await adminDeleteUser(u.id, u.mobileHash);
      setUsers((prev) => prev.filter((item) => item.id !== u.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete user.');
    } finally {
      setBusyId(null);
    }
  };

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return users;
    return users.filter((u) =>
      `${u.name} ${u.mobile} ${u.district} ${u.language} ${u.status} ${u.email || ''}`
        .toLowerCase()
        .includes(term),
    );
  }, [users, search]);

  const stats = useMemo(
    () => ({
      totalUsers: users.length,
      activeUsers: users.filter((u) => u.status === 'active').length,
      blockedOrPending: users.filter((u) => u.status !== 'active').length,
      totalMocks: users.reduce((s, u) => s + (u.testsTaken || 0), 0),
    }),
    [users],
  );

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F4F7FB] flex items-center justify-center p-6 text-sm text-slate-500">
        Verifying owner session...
      </div>
    );
  }

  if (!isOwner) {
    return (
      <div className="min-h-screen bg-[#F4F7FB] flex flex-col items-center justify-center px-4 py-10">
        <div className="w-full max-w-md bg-white border border-[#DCE4F0] rounded-3xl p-6 space-y-5 shadow-sm">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[38px] inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>

          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#0B1F44] text-white flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#0B1F44]">Owner Admin Dashboard</h1>
              <p className="text-xs text-slate-500">
                Locked exclusively to verified owner Google account ({ADMIN_OWNER_EMAIL})
              </p>
            </div>
          </div>

          {fbUser && !isOwner && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900">
              Signed in as <strong>{fbUser.email}</strong>, which does not have owner admin access.
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={async () => {
              setError('');
              try {
                await signInWithGoogle();
              } catch (err) {
                setError(err instanceof Error ? err.message : 'Google sign-in failed.');
              }
            }}
            className="w-full min-h-[48px] rounded-xl bg-[#0B1F44] hover:bg-[#102A5C] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            Sign In with Owner Google Account
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F7FB] pb-12">
      <header className="bg-[#0B1F44] text-white px-4 sm:px-6 py-4">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="min-h-[40px] px-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to App
            </button>
            <h1 className="text-lg font-bold">Admin Dashboard</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void loadData()}
              className="min-h-[40px] px-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => exportAdminUsersCsv(users)}
              className="min-h-[40px] px-4 rounded-xl bg-white text-[#0B1F44] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => void signOutFirebase()}
              className="min-h-[40px] px-3 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-100 text-xs font-semibold cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 space-y-5">
        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            ['Total Users', stats.totalUsers],
            ['Active', stats.activeUsers],
            ['Blocked / Pending', stats.blockedOrPending],
            ['Mock Tests Taken', stats.totalMocks],
          ].map(([label, val]) => (
            <div key={String(label)} className="bg-white border border-[#DCE4F0] rounded-2xl p-4">
              <div className="text-xs text-slate-500">{label}</div>
              <div className="text-2xl font-bold font-mono text-[#0B1F44] tabular-nums mt-1">
                {val}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex gap-1 p-1 bg-white border border-[#DCE4F0] rounded-xl">
            <button
              type="button"
              onClick={() => setTab('users')}
              className={`min-h-[38px] px-4 rounded-lg text-xs font-semibold cursor-pointer ${
                tab === 'users' ? 'bg-[#0B1F44] text-white' : 'text-slate-600'
              }`}
            >
              Registered Users ({users.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('feedback')}
              className={`min-h-[38px] px-4 rounded-lg text-xs font-semibold cursor-pointer ${
                tab === 'feedback' ? 'bg-[#0B1F44] text-white' : 'text-slate-600'
              }`}
            >
              Feedback ({feedback.length})
            </button>
          </div>

          {tab === 'users' && (
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, mobile, district..."
                className="w-full min-h-[42px] pl-10 pr-3 rounded-xl border border-slate-300 bg-white text-sm outline-none focus:border-[#1D4ED8]"
              />
            </div>
          )}
        </div>

        {tab === 'users' ? (
          <div className="bg-white border border-[#DCE4F0] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#F4F7FB] border-b border-[#DCE4F0] text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Mobile</th>
                    <th className="px-4 py-3">District / Lang</th>
                    <th className="px-4 py-3">Joined / Active</th>
                    <th className="px-4 py-3 text-right">Mock / Progress</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((u) => {
                    const acc =
                      u.totalSolved > 0 ? Math.round((u.totalCorrect / u.totalSolved) * 100) : 0;
                    return (
                      <tr key={u.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-900">{u.name}</div>
                          {u.email && <div className="text-[11px] text-slate-400">{u.email}</div>}
                        </td>
                        <td className="px-4 py-3 font-mono text-slate-700">{u.mobile}</td>
                        <td className="px-4 py-3 text-slate-600">
                          {u.district} · {u.language}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                          <div>In: {new Date(u.createdAt).toLocaleDateString()}</div>
                          <div>Last: {new Date(u.lastActiveAt).toLocaleDateString()}</div>
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums text-xs">
                          <div className="font-bold text-[#0B1F44]">
                            {u.bestMockScore}/{u.bestMockOutOf}
                          </div>
                          <div className="text-slate-500">
                            {u.totalSolved} Q · {acc}% · {u.testsTaken} mocks
                          </div>
                        </td>
                        <td className="px-4 py-3 font-semibold capitalize text-xs">
                          <span
                            className={
                              u.status === 'active'
                                ? 'text-emerald-700'
                                : u.status === 'blocked'
                                  ? 'text-rose-700'
                                  : 'text-amber-700'
                            }
                          >
                            {u.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            {u.status !== 'active' ? (
                              <button
                                type="button"
                                disabled={busyId === u.id}
                                onClick={() => void handleStatusChange(u.id, 'active')}
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Approve
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={busyId === u.id}
                                onClick={() => void handleStatusChange(u.id, 'blocked')}
                                className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <ShieldBan className="w-3.5 h-3.5" />
                                Block
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={busyId === u.id}
                              onClick={() => void handleDelete(u)}
                              aria-label="Delete user"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                        {loadingData ? 'Loading users from Firestore...' : 'No users found.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {feedback.length === 0 ? (
              <div className="bg-white border border-[#DCE4F0] rounded-2xl p-8 text-center text-sm text-slate-500">
                No feedback messages yet.
              </div>
            ) : (
              feedback.map((fb) => (
                <div key={fb.id} className="bg-white border border-[#DCE4F0] rounded-2xl p-4 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-[#0B1F44]">
                      {fb.name} · {fb.district} · {fb.mobile || 'No mobile'}
                    </span>
                    <span>
                      {fb.category} · {new Date(fb.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm text-slate-800 whitespace-pre-wrap">{fb.message}</p>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
};
