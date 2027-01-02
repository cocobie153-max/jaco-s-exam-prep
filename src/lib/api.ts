import type {
  AppLanguage,
  InterviewEvaluation,
  InterviewMessage,
  LeaderboardEntry,
  MockAttempt,
  Question,
  UserProfile,
  WritingEvaluation,
} from '../types';

// Keep auth tokens strictly in JS memory (never localStorage)
let userToken: string | null = null;
let adminToken: string | null = null;

export function setUserToken(token: string | null) {
  userToken = token;
}

export function getUserToken(): string | null {
  return userToken;
}

export function setAdminToken(token: string | null) {
  adminToken = token;
}

export function getAdminToken(): string | null {
  return adminToken;
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  bearer?: string | null,
  timeoutMs = 45000,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (bearer) {
    headers.Authorization = `Bearer ${bearer}`;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(path, { ...options, headers, signal: controller.signal });
    const rawText = await res.text();
    let data: Record<string, unknown> = {};
    if (rawText) {
      try {
        data = JSON.parse(rawText) as Record<string, unknown>;
      } catch {
        data = {};
      }
    }
    if (!res.ok) {
      throw new Error(
        typeof data.error === 'string' && data.error.trim()
          ? data.error
          : `Request failed (${res.status}). Please try again.`,
      );
    }
    if (!rawText || Object.keys(data).length === 0) {
      throw new Error('Server returned an empty response. Please try again.');
    }
    return data as T;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Request timed out. Please check your internet connection and try again.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

// Auth
export async function registerUser(payload: {
  name: string;
  mobile: string;
  district: string;
  language: AppLanguage;
  pin: string;
}) {
  const data = await apiRequest<{ token: string; user: UserProfile }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  userToken = data.token;
  return data;
}

export async function loginUser(payload: { mobile: string; pin: string }) {
  const data = await apiRequest<{ token: string; user: UserProfile }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  userToken = data.token;
  return data;
}

export async function updateProfile(payload: {
  language?: AppLanguage;
  district?: string;
  name?: string;
}) {
  return apiRequest<{ user: UserProfile }>(
    '/api/user/profile',
    { method: 'PATCH', body: JSON.stringify(payload) },
    userToken,
  );
}

export async function syncProgressToServer(payload: {
  totalSolved: number;
  totalCorrect: number;
  streak: number;
}) {
  if (!userToken) return null;
  try {
    return await apiRequest<{ user: UserProfile }>(
      '/api/user/progress',
      { method: 'POST', body: JSON.stringify(payload) },
      userToken,
    );
  } catch {
    return null;
  }
}

export async function submitMockResult(payload: {
  testType: string;
  score: number;
  maxScore: number;
  correct: number;
  wrong: number;
  skipped: number;
  durationSec: number;
  negativeMarking: boolean;
}) {
  return apiRequest<{ attempt: MockAttempt; user: UserProfile }>(
    '/api/user/mock-result',
    { method: 'POST', body: JSON.stringify(payload) },
    userToken,
  );
}

export async function fetchLeaderboard(district = 'All') {
  const q = district && district !== 'All' ? `?district=${encodeURIComponent(district)}` : '';
  return apiRequest<{ leaderboard: LeaderboardEntry[] }>(`/api/leaderboard${q}`);
}

export async function submitFeedback(payload: {
  name: string;
  mobile: string;
  district: string;
  category: string;
  message: string;
}) {
  return apiRequest<{ ok: boolean; id: string }>(
    '/api/feedback',
    { method: 'POST', body: JSON.stringify(payload) },
    userToken,
  );
}

// AI
export async function askAITutor(payload: {
  question: string;
  language: AppLanguage;
  context?: string;
  mode?: 'answer' | 'explain_simply' | 'give_example' | 'shortcut';
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
}) {
  return apiRequest<{ answer: string }>('/api/ai/ask', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function generateAIQuestions(payload: {
  subject: string;
  topic: string;
  language: AppLanguage;
  difficulty: 'Normal' | 'Hard';
  count: number;
}) {
  return apiRequest<{ questions: Question[] }>('/api/ai/generate-questions', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function interviewTurn(payload: {
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: string;
  language: AppLanguage;
  candidateName: string;
  district: string;
  interviewerGender?: 'female' | 'male';
  customTopics?: string[];
  customFocus?: string;
  durationMinutes?: number | null;
  transcript: InterviewMessage[];
}) {
  return apiRequest<{ reply: string; questionNumber: number }>('/api/ai/interview/turn', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function evaluateInterview(payload: {
  difficulty: 'Easy' | 'Medium' | 'Hard';
  language: AppLanguage;
  customTopics?: string[];
  customFocus?: string;
  transcript: InterviewMessage[];
}) {
  return apiRequest<{ evaluation: InterviewEvaluation }>('/api/ai/interview/evaluate', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function evaluateWriting(payload: {
  writingType: string;
  writingLanguage: 'English' | 'Mizo';
  topic: string;
  content: string;
  feedbackLanguage: AppLanguage;
}) {
  return apiRequest<{ evaluation: WritingEvaluation }>('/api/ai/evaluate-writing', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// Admin
export async function fetchAdminStatus() {
  return apiRequest<{ configured: boolean; envOverride: boolean; claimed: boolean }>('/api/admin/status');
}

export async function claimAdminPasscode(passcode: string) {
  const data = await apiRequest<{ token: string }>('/api/admin/claim', {
    method: 'POST',
    body: JSON.stringify({ passcode }),
  });
  adminToken = data.token;
  return data;
}

export async function loginAdmin(passcode: string) {
  const data = await apiRequest<{ token: string }>('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ passcode }),
  });
  adminToken = data.token;
  return data;
}

export interface AdminOverview {
  stats: {
    totalUsers: number;
    activeUsers: number;
    blockedUsers: number;
    pendingUsers: number;
    totalMockAttempts: number;
    totalFeedback: number;
  };
  users: UserProfile[];
  feedback: Array<{
    id: string;
    name: string;
    mobile: string;
    district: string;
    category: string;
    message: string;
    createdAt: string;
  }>;
}

export async function fetchAdminOverview() {
  return apiRequest<AdminOverview>('/api/admin/overview', {}, adminToken);
}

export async function updateAdminUserStatus(userId: string, status: 'active' | 'pending' | 'blocked') {
  return apiRequest<{ user: UserProfile }>(
    `/api/admin/users/${encodeURIComponent(userId)}`,
    { method: 'PATCH', body: JSON.stringify({ status }) },
    adminToken,
  );
}

export async function deleteAdminUser(userId: string) {
  return apiRequest<{ ok: boolean }>(
    `/api/admin/users/${encodeURIComponent(userId)}`,
    { method: 'DELETE' },
    adminToken,
  );
}

export async function downloadAdminCsv() {
  const res = await fetch('/api/admin/export', {
    headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : {},
  });
  if (!res.ok) throw new Error('Unable to export CSV');
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'jacos-exam-prep-users.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
