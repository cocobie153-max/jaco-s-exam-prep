import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Gemini API Client (server-side only)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const GEMINI_MODEL = 'gemini-3.5-flash-lite';

// Ephemeral fallback signing key when SESSION_SECRET is unset
const SESSION_SECRET = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

// Allowed constants
const MIZORAM_DISTRICTS = [
  'Aizawl',
  'Lunglei',
  'Siaha',
  'Champhai',
  'Kolasib',
  'Serchhip',
  'Lawngtlai',
  'Mamit',
  'Saitual',
  'Khawzawl',
  'Hnahthial',
] as const;

const SUPPORTED_LANGUAGES = [
  'Mizo',
  'English',
  'Hindi',
  'Bengali',
  'Assamese',
  'Nepali',
  'Manipuri',
  'Khasi',
  'Garo',
  'Hmar',
  'Lai',
  'Mara',
  'Paite',
  'Thadou-Kuki',
  'Other',
] as const;

interface MockAttempt {
  id: string;
  testType: string;
  score: number;
  maxScore: number;
  correct: number;
  wrong: number;
  skipped: number;
  accuracy: number;
  durationSec: number;
  negativeMarking: boolean;
  takenAt: string;
}

interface StoredUser {
  id: string;
  name: string;
  mobile: string;
  district: string;
  language: string;
  pinHash: string;
  status: 'active' | 'pending' | 'blocked';
  createdAt: string;
  lastLoginAt: string;
  lastActiveAt: string;
  totalSolved: number;
  totalCorrect: number;
  streak: number;
  bestMockScore: number;
  bestMockOutOf: number;
  mockAttempts: MockAttempt[];
}

interface FeedbackEntry {
  id: string;
  userId?: string;
  name: string;
  mobile: string;
  district: string;
  category: string;
  message: string;
  createdAt: string;
}

interface StoreData {
  users: StoredUser[];
  feedback: FeedbackEntry[];
  admin: {
    passcodeHash?: string;
    claimedAt?: string;
  };
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

function ensureStoreDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readStore(): StoreData {
  ensureStoreDir();
  try {
    if (!fs.existsSync(STORE_PATH)) {
      const initial: StoreData = { users: [], feedback: [], admin: {} };
      writeStore(initial);
      return initial;
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      feedback: Array.isArray(parsed.feedback) ? parsed.feedback : [],
      admin: parsed.admin && typeof parsed.admin === 'object' ? parsed.admin : {},
    };
  } catch {
    return { users: [], feedback: [], admin: {} };
  }
}

function writeStore(data: StoreData) {
  ensureStoreDir();
  const tmpPath = `${STORE_PATH}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, STORE_PATH);
}

// Scrypt hashing helpers (never store PIN or passcode in plain text)
function hashSecret(secret: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifySecret(secret: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  try {
    const derived = crypto.scryptSync(secret, salt, 64);
    const keyBuf = Buffer.from(keyHex, 'hex');
    if (derived.length !== keyBuf.length) return false;
    return crypto.timingSafeEqual(derived, keyBuf);
  } catch {
    return false;
  }
}

function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

// HMAC-signed Bearer token helpers
interface TokenPayload {
  sub: string;
  role: 'user' | 'admin';
  exp: number;
}

function signToken(sub: string, role: 'user' | 'admin', ttlHours = 24): string {
  const payload: TokenPayload = {
    sub,
    role,
    exp: Date.now() + ttlHours * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  if (!safeEqualStrings(sig, expected)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as TokenPayload;
    if (!payload.sub || !payload.role || typeof payload.exp !== 'number') return null;
    if (Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

function extractBearer(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
}

interface AuthedRequest extends Request {
  auth?: TokenPayload;
}

function requireUser(req: AuthedRequest, res: Response, next: NextFunction) {
  const token = extractBearer(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please log in.' });
    return;
  }
  const payload = verifyToken(token);
  if (!payload || payload.role !== 'user') {
    res.status(401).json({ error: 'Session expired or invalid. Please log in again.' });
    return;
  }
  const store = readStore();
  const user = store.users.find((u) => u.id === payload.sub);
  if (!user) {
    res.status(401).json({ error: 'Account not found.' });
    return;
  }
  if (user.status === 'blocked') {
    res.status(403).json({ error: 'This account has been blocked by the administrator.' });
    return;
  }
  req.auth = payload;
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  const token = extractBearer(req);
  if (!token) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  const payload = verifyToken(token);
  if (!payload || payload.role !== 'admin') {
    res.status(403).json({ error: 'Admin privileges required.' });
    return;
  }
  req.auth = payload;
  next();
}

// Simple in-memory rate limiter
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function rateLimit(keyPrefix: string, maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${keyPrefix}:${ip}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || now > bucket.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }
    if (bucket.count >= maxRequests) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
      return;
    }
    bucket.count += 1;
    next();
  };
}

function sanitizeUser(user: StoredUser) {
  return {
    id: user.id,
    name: user.name,
    mobile: user.mobile,
    district: user.district,
    language: user.language,
    status: user.status,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
    lastActiveAt: user.lastActiveAt,
    totalSolved: user.totalSolved,
    totalCorrect: user.totalCorrect,
    streak: user.streak,
    bestMockScore: user.bestMockScore,
    bestMockOutOf: user.bestMockOutOf,
    mockAttempts: user.mockAttempts.slice(0, 30),
  };
}

function sanitizeText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function normalizeMobile(val: unknown): string {
  if (typeof val !== 'string') return '';
  const digits = val.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  return digits;
}

function csvCell(val: unknown): string {
  const s = String(val ?? '');
  const escaped = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${escaped.replace(/"/g, '""')}"`;
}

const FALLBACK_GEMINI_MODEL = 'gemini-helium';

function getGeminiErrorMessage(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (/API_KEY_INVALID|401|403|PERMISSION_DENIED|API key not valid/i.test(msg)) {
    return {
      status: 503,
      message: 'AI service key is missing or invalid. Please check your GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (/429|RESOURCE_EXHAUSTED|quota/i.test(msg)) {
    return {
      status: 429,
      message: 'AI quota limit reached right now. Please wait a moment and try again.',
    };
  }
  if (/404|NOT_FOUND|model.*not found/i.test(msg)) {
    return {
      status: 502,
      message: 'The selected AI model is temporarily unavailable. Please try again in a moment.',
    };
  }
  if (/SyntaxError|JSON/i.test(msg)) {
    return {
      status: 502,
      message: 'AI returned an unexpected format. Please tap retry to generate again.',
    };
  }
  return {
    status: 502,
    message: 'Unable to reach AI service right now. Please check your internet and try again.',
  };
}

function parseJsonLoose(raw: string): Record<string, unknown> {
  const trimmed = raw.trim();
  if (!trimmed) return {};
  try {
    return JSON.parse(trimmed) as Record<string, unknown>;
  } catch {
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced?.[1]) {
      return JSON.parse(fenced[1].trim()) as Record<string, unknown>;
    }
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1)) as Record<string, unknown>;
    }
    throw new SyntaxError('Invalid JSON response from AI');
  }
}

type NonStreamingModelInteractionParams = {
  model: string;
  input: string;
  system_instruction?: string;
  generation_config?: { thinking_level?: 'minimal' | 'low' | 'medium' | 'high' };
  store?: boolean;
  response_format?: {
    type: 'text';
    mime_type: 'application/json';
    schema: Record<string, unknown>;
  };
};

async function createInteractionWithFallback(params: NonStreamingModelInteractionParams) {
  try {
    return await ai.interactions.create({ ...params, stream: false });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (/404|NOT_FOUND|model.*not found/i.test(msg) && params.model !== FALLBACK_GEMINI_MODEL) {
      console.warn(`[AI] Model ${params.model} unavailable, retrying with ${FALLBACK_GEMINI_MODEL}`);
      return await ai.interactions.create({
        ...params,
        model: FALLBACK_GEMINI_MODEL,
        stream: false,
      });
    }
    throw err;
  }
}

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, app: "Jaco's Exam Prep", launchDate: '2027-01-05', examDate: '2027-01-16' });
});

// ==================== USER AUTH ====================
app.post('/api/auth/register', rateLimit('register', 20, 10 * 60 * 1000), (req, res) => {
  const name = sanitizeText(req.body?.name, 80);
  const mobile = normalizeMobile(req.body?.mobile);
  const district = sanitizeText(req.body?.district, 40);
  const language = sanitizeText(req.body?.language, 40);
  const pin = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';

  if (name.length < 2) {
    res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
    return;
  }
  if (!/^[6-9]\d{9}$/.test(mobile)) {
    res.status(400).json({ error: 'Please enter a valid 10-digit Indian mobile number.' });
    return;
  }
  if (!MIZORAM_DISTRICTS.includes(district as (typeof MIZORAM_DISTRICTS)[number])) {
    res.status(400).json({ error: 'Please select a valid Mizoram district.' });
    return;
  }
  if (!SUPPORTED_LANGUAGES.includes(language as (typeof SUPPORTED_LANGUAGES)[number])) {
    res.status(400).json({ error: 'Please select a valid mother tongue language.' });
    return;
  }
  if (!/^\d{4}$/.test(pin)) {
    res.status(400).json({ error: 'PIN must be exactly 4 digits.' });
    return;
  }

  const store = readStore();
  if (store.users.some((u) => u.mobile === mobile)) {
    res.status(409).json({
      error: 'An account with this mobile number already exists. Please log in instead.',
    });
    return;
  }

  const now = new Date().toISOString();
  const newUser: StoredUser = {
    id: crypto.randomUUID(),
    name,
    mobile,
    district,
    language,
    pinHash: hashSecret(pin),
    status: 'active',
    createdAt: now,
    lastLoginAt: now,
    lastActiveAt: now,
    totalSolved: 0,
    totalCorrect: 0,
    streak: 1,
    bestMockScore: 0,
    bestMockOutOf: 300,
    mockAttempts: [],
  };

  store.users.unshift(newUser);
  writeStore(store);

  const token = signToken(newUser.id, 'user', 24 * 7);
  res.status(201).json({ token, user: sanitizeUser(newUser) });
});

app.post('/api/auth/login', rateLimit('login', 25, 10 * 60 * 1000), (req, res) => {
  const mobile = normalizeMobile(req.body?.mobile);
  const pin = typeof req.body?.pin === 'string' ? req.body.pin.trim() : '';

  if (!/^[6-9]\d{9}$/.test(mobile) || !/^\d{4}$/.test(pin)) {
    res.status(400).json({ error: 'Enter your registered 10-digit mobile number and 4-digit PIN.' });
    return;
  }

  const store = readStore();
  const user = store.users.find((u) => u.mobile === mobile);
  if (!user || !verifySecret(pin, user.pinHash)) {
    res.status(401).json({ error: 'Incorrect mobile number or 4-digit PIN.' });
    return;
  }
  if (user.status === 'blocked') {
    res.status(403).json({ error: 'Your account has been blocked by the administrator.' });
    return;
  }
  if (user.status === 'pending') {
    res.status(403).json({ error: 'Your account is pending approval by the administrator.' });
    return;
  }

  const now = new Date().toISOString();
  user.lastLoginAt = now;
  user.lastActiveAt = now;
  writeStore(store);

  const token = signToken(user.id, 'user', 24 * 7);
  res.json({ token, user: sanitizeUser(user) });
});

app.get('/api/auth/me', requireUser, (req: AuthedRequest, res) => {
  const store = readStore();
  const user = store.users.find((u) => u.id === req.auth!.sub);
  if (!user) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }
  res.json({ user: sanitizeUser(user) });
});

app.patch('/api/user/profile', requireUser, (req: AuthedRequest, res) => {
  const store = readStore();
  const user = store.users.find((u) => u.id === req.auth!.sub);
  if (!user) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }

  const language = sanitizeText(req.body?.language, 40);
  const district = sanitizeText(req.body?.district, 40);
  const name = sanitizeText(req.body?.name, 80);

  if (language && SUPPORTED_LANGUAGES.includes(language as (typeof SUPPORTED_LANGUAGES)[number])) {
    user.language = language;
  }
  if (district && MIZORAM_DISTRICTS.includes(district as (typeof MIZORAM_DISTRICTS)[number])) {
    user.district = district;
  }
  if (name && name.length >= 2) {
    user.name = name;
  }
  user.lastActiveAt = new Date().toISOString();
  writeStore(store);

  res.json({ user: sanitizeUser(user) });
});

app.post('/api/user/progress', requireUser, (req: AuthedRequest, res) => {
  const store = readStore();
  const user = store.users.find((u) => u.id === req.auth!.sub);
  if (!user) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }

  const totalSolved = Number(req.body?.totalSolved);
  const totalCorrect = Number(req.body?.totalCorrect);
  const streak = Number(req.body?.streak);

  if (Number.isFinite(totalSolved) && totalSolved >= 0 && totalSolved <= 100000) {
    user.totalSolved = Math.max(user.totalSolved, Math.floor(totalSolved));
  }
  if (Number.isFinite(totalCorrect) && totalCorrect >= 0 && totalCorrect <= 100000) {
    user.totalCorrect = Math.max(user.totalCorrect, Math.min(Math.floor(totalCorrect), user.totalSolved));
  }
  if (Number.isFinite(streak) && streak >= 1 && streak <= 3650) {
    user.streak = Math.floor(streak);
  }
  user.lastActiveAt = new Date().toISOString();
  writeStore(store);

  res.json({ user: sanitizeUser(user) });
});

app.post('/api/user/mock-result', requireUser, (req: AuthedRequest, res) => {
  const store = readStore();
  const user = store.users.find((u) => u.id === req.auth!.sub);
  if (!user) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }

  const testType = sanitizeText(req.body?.testType, 60) || 'Mock Test';
  const score = Math.round(Number(req.body?.score) || 0);
  const maxScore = Math.max(1, Math.round(Number(req.body?.maxScore) || 300));
  const correct = Math.max(0, Math.round(Number(req.body?.correct) || 0));
  const wrong = Math.max(0, Math.round(Number(req.body?.wrong) || 0));
  const skipped = Math.max(0, Math.round(Number(req.body?.skipped) || 0));
  const durationSec = Math.max(0, Math.round(Number(req.body?.durationSec) || 0));
  const negativeMarking = Boolean(req.body?.negativeMarking);
  const attempted = correct + wrong;
  const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

  const attempt: MockAttempt = {
    id: crypto.randomUUID(),
    testType,
    score: Math.min(score, maxScore),
    maxScore,
    correct,
    wrong,
    skipped,
    accuracy,
    durationSec,
    negativeMarking,
    takenAt: new Date().toISOString(),
  };

  user.mockAttempts.unshift(attempt);
  user.mockAttempts = user.mockAttempts.slice(0, 50);
  user.totalSolved += attempted;
  user.totalCorrect += correct;
  user.lastActiveAt = attempt.takenAt;

  // Normalize full mock best score comparison by percentage
  const currentBestPct = user.bestMockOutOf > 0 ? user.bestMockScore / user.bestMockOutOf : 0;
  const newPct = attempt.score / attempt.maxScore;
  if (
    attempt.maxScore === 300 &&
    (user.bestMockOutOf !== 300 || attempt.score > user.bestMockScore)
  ) {
    user.bestMockScore = Math.max(0, attempt.score);
    user.bestMockOutOf = 300;
  } else if (user.bestMockOutOf !== 300 && newPct >= currentBestPct) {
    user.bestMockScore = Math.max(0, attempt.score);
    user.bestMockOutOf = attempt.maxScore;
  }

  writeStore(store);
  res.status(201).json({ attempt, user: sanitizeUser(user) });
});

// ==================== PUBLIC LEADERBOARD (NO PII/MOBILE) ====================
app.get('/api/leaderboard', (req, res) => {
  const districtFilter = sanitizeText(req.query.district, 40);
  const store = readStore();

  const entries = store.users
    .filter((u) => u.status === 'active')
    .filter((u) => !districtFilter || districtFilter === 'All' || u.district === districtFilter)
    .map((u) => {
      const normalizedScore =
        u.bestMockOutOf > 0 ? Math.round((u.bestMockScore / u.bestMockOutOf) * 300) : 0;
      const accuracy = u.totalSolved > 0 ? Math.round((u.totalCorrect / u.totalSolved) * 100) : 0;
      return {
        id: u.id,
        name: u.name,
        district: u.district,
        bestMockScore: u.bestMockScore,
        bestMockOutOf: u.bestMockOutOf,
        normalizedOutOf300: normalizedScore,
        totalSolved: u.totalSolved,
        accuracy,
        testsTaken: u.mockAttempts.length,
        lastActiveAt: u.lastActiveAt,
      };
    })
    .sort((a, b) => {
      if (b.normalizedOutOf300 !== a.normalizedOutOf300) return b.normalizedOutOf300 - a.normalizedOutOf300;
      if (b.totalSolved !== a.totalSolved) return b.totalSolved - a.totalSolved;
      return b.accuracy - a.accuracy;
    })
    .slice(0, 50);

  res.json({ leaderboard: entries });
});

// ==================== FEEDBACK ====================
app.post('/api/feedback', rateLimit('feedback', 10, 10 * 60 * 1000), (req: AuthedRequest, res) => {
  const name = sanitizeText(req.body?.name, 80);
  const mobile = normalizeMobile(req.body?.mobile);
  const district = sanitizeText(req.body?.district, 40) || 'Aizawl';
  const category = sanitizeText(req.body?.category, 40) || 'Suggestion';
  const message = sanitizeText(req.body?.message, 1500);

  if (message.length < 4) {
    res.status(400).json({ error: 'Please write a short message or suggestion.' });
    return;
  }

  let userId: string | undefined;
  const token = extractBearer(req);
  if (token) {
    const payload = verifyToken(token);
    if (payload?.role === 'user') userId = payload.sub;
  }

  const entry: FeedbackEntry = {
    id: crypto.randomUUID(),
    userId,
    name: name || 'Candidate',
    mobile: /^[6-9]\d{9}$/.test(mobile) ? mobile : '',
    district,
    category,
    message,
    createdAt: new Date().toISOString(),
  };

  const store = readStore();
  store.feedback.unshift(entry);
  store.feedback = store.feedback.slice(0, 500);
  writeStore(store);

  res.status(201).json({ ok: true, id: entry.id });
});

// ==================== ADMIN AUTH & DASHBOARD ====================
app.get('/api/admin/status', (_req, res) => {
  const envPasscode = process.env.ADMIN_PASSCODE?.trim() || '';
  const store = readStore();
  const hasEnv = envPasscode.length > 0;
  const claimed = Boolean(store.admin.passcodeHash);
  res.json({
    configured: hasEnv || claimed,
    envOverride: hasEnv,
    claimed,
  });
});

// One-time inline first-run admin setup (locks permanently once claimed or env var is set)
app.post('/api/admin/claim', rateLimit('admin-claim', 10, 10 * 60 * 1000), (req, res) => {
  const envPasscode = process.env.ADMIN_PASSCODE?.trim() || '';
  if (envPasscode.length > 0) {
    res.status(403).json({ error: 'Admin passcode is managed via server environment configuration.' });
    return;
  }
  const store = readStore();
  if (store.admin.passcodeHash) {
    res.status(409).json({ error: 'Admin passcode has already been claimed. Please sign in.' });
    return;
  }
  const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
  if (passcode.length < 6 || passcode.length > 64) {
    res.status(400).json({ error: 'Choose an admin passcode between 6 and 64 characters.' });
    return;
  }

  store.admin = {
    passcodeHash: hashSecret(passcode),
    claimedAt: new Date().toISOString(),
  };
  writeStore(store);

  const token = signToken('owner-admin', 'admin', 12);
  res.status(201).json({ token });
});

app.post('/api/admin/login', rateLimit('admin-login', 15, 10 * 60 * 1000), (req, res) => {
  const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
  if (!passcode) {
    res.status(400).json({ error: 'Please enter the admin passcode.' });
    return;
  }

  const envPasscode = process.env.ADMIN_PASSCODE?.trim() || '';
  if (envPasscode.length > 0) {
    if (!safeEqualStrings(passcode, envPasscode)) {
      res.status(401).json({ error: 'Incorrect admin passcode.' });
      return;
    }
    const token = signToken('owner-admin', 'admin', 12);
    res.json({ token });
    return;
  }

  const store = readStore();
  if (!store.admin.passcodeHash) {
    res.status(409).json({ error: 'Admin passcode not yet set up. Please claim owner access first.' });
    return;
  }
  if (!verifySecret(passcode, store.admin.passcodeHash)) {
    res.status(401).json({ error: 'Incorrect admin passcode.' });
    return;
  }

  const token = signToken('owner-admin', 'admin', 12);
  res.json({ token });
});

app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const store = readStore();
  const users = store.users.map((u) => sanitizeUser(u));
  const stats = {
    totalUsers: users.length,
    activeUsers: users.filter((u) => u.status === 'active').length,
    blockedUsers: users.filter((u) => u.status === 'blocked').length,
    pendingUsers: users.filter((u) => u.status === 'pending').length,
    totalMockAttempts: users.reduce((sum, u) => sum + u.mockAttempts.length, 0),
    totalFeedback: store.feedback.length,
  };
  res.json({ stats, users, feedback: store.feedback.slice(0, 100) });
});

app.patch('/api/admin/users/:id', requireAdmin, (req, res) => {
  const id = sanitizeText(req.params.id, 80);
  const status = sanitizeText(req.body?.status, 20);
  if (!['active', 'pending', 'blocked'].includes(status)) {
    res.status(400).json({ error: 'Invalid status value.' });
    return;
  }
  const store = readStore();
  const user = store.users.find((u) => u.id === id);
  if (!user) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }
  user.status = status as 'active' | 'pending' | 'blocked';
  writeStore(store);
  res.json({ user: sanitizeUser(user) });
});

app.delete('/api/admin/users/:id', requireAdmin, (req, res) => {
  const id = sanitizeText(req.params.id, 80);
  const store = readStore();
  const idx = store.users.findIndex((u) => u.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }
  store.users.splice(idx, 1);
  writeStore(store);
  res.json({ ok: true });
});

app.get('/api/admin/export', requireAdmin, (_req, res) => {
  const store = readStore();
  const header = [
    'Name',
    'Mobile',
    'District',
    'Language',
    'Status',
    'Created Date',
    'Last Login',
    'Last Active',
    'Questions Solved',
    'Correct Answers',
    'Accuracy %',
    'Best Mock Score',
    'Mock Attempts',
  ].join(',');

  const rows = store.users.map((u) => {
    const acc = u.totalSolved > 0 ? Math.round((u.totalCorrect / u.totalSolved) * 100) : 0;
    return [
      csvCell(u.name),
      csvCell(u.mobile),
      csvCell(u.district),
      csvCell(u.language),
      csvCell(u.status),
      csvCell(u.createdAt),
      csvCell(u.lastLoginAt),
      csvCell(u.lastActiveAt),
      csvCell(u.totalSolved),
      csvCell(u.totalCorrect),
      csvCell(acc),
      csvCell(`${u.bestMockScore}/${u.bestMockOutOf}`),
      csvCell(u.mockAttempts.length),
    ].join(',');
  });

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="jacos-exam-prep-users.csv"');
  res.send([header, ...rows].join('\n'));
});

// ==================== GEMINI AI ROUTES (SERVER-SIDE ONLY) ====================
app.post('/api/ai/ask', rateLimit('ai-ask', 40, 60 * 1000), async (req, res) => {
  try {
    const question = sanitizeText(req.body?.question, 2000);
    const language = sanitizeText(req.body?.language, 40) || 'Mizo';
    const context = sanitizeText(req.body?.context, 2500);
    const mode = sanitizeText(req.body?.mode, 40) || 'answer';
    const historyRaw = Array.isArray(req.body?.history) ? req.body.history.slice(-10) : [];

    if (!question && mode === 'answer') {
      res.status(400).json({ error: 'Please enter a question for the AI tutor.' });
      return;
    }

    const modeInstructionMap: Record<string, string> = {
      explain_simply: 'Explain this concept in the simplest possible way for a Class 10 (HSLC) student preparing for Mizoram Police Constable exam. Use short bullet points and everyday examples.',
      give_example: 'Give 2-3 clear, real-world, easy-to-remember examples related to Mizoram / India that directly illustrate this concept, plus a quick exam tip.',
      shortcut: 'Give the fastest exam shortcut, memory trick, or formula to solve questions like this in under 30 seconds.',
      answer: 'Answer clearly, accurately, and step-by-step for a Class 10 (HSLC) student preparing for the Mizoram Police Constable exam.',
    };

    const scriptRule =
      language === 'Hindi'
        ? '- When explaining in Hindi, use clear, simple Devanagari script (हिंदी में लिखें).'
        : language === 'Mizo'
          ? '- When explaining in Mizo, use clear, simple, natural Mizo (putting key English exam terms in brackets where helpful).'
          : `- Always explain clearly in ${language}.`;

    const systemInstruction = `You are a patient, knowledgeable tutor inside "Jaco's Exam Prep" (created by S. Laljacob Malsawmdawnga) helping candidates prepare for the Mizoram Police Constable written exam (16 January 2027, HSLC Class 10 level, 100 MCQ, 300 marks, 3 hours).

LANGUAGE RULES (CRITICAL):
- The user's selected explanation language is: ${language}.
${scriptRule}
- If the user writes their message in Mizo, respond in simple, natural Mizo (using familiar English technical terms in brackets if helpful).
- If the user writes in Hindi, respond in simple Hindi (Devanagari script).
- Keep math formulas, numbers, and MCQ options accurate and easy to read.
- Do NOT claim any question is leaked or guaranteed from the government.
- Be encouraging, concise, well-structured with plain headings and bullet points (no raw markdown tables unless simple).
- Task mode: ${modeInstructionMap[mode] || modeInstructionMap.answer}`;

    const historyText = historyRaw
      .map((m: { role?: string; text?: string }) => {
        const r = m.role === 'assistant' ? 'Tutor' : 'Student';
        return `${r}: ${sanitizeText(m.text, 1000)}`;
      })
      .join('\n');

    const promptParts = [
      context ? `STUDY CONTEXT:\n${context}` : '',
      historyText ? `CONVERSATION HISTORY:\n${historyText}` : '',
      `STUDENT REQUEST:\n${question || 'Please help me understand the study context above.'}`,
    ].filter(Boolean);

    const interaction = await createInteractionWithFallback({
      model: GEMINI_MODEL,
      input: promptParts.join('\n\n'),
      system_instruction: systemInstruction,
      generation_config: { thinking_level: 'minimal' },
      store: false,
    });

    const text = interaction.output_text?.trim() || '';
    if (!text) {
      res.status(502).json({ error: 'AI returned an empty response. Please tap retry.' });
      return;
    }
    res.json({ answer: text });
  } catch (err) {
    console.error('[AI /api/ai/ask error]', err);
    const mapped = getGeminiErrorMessage(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

app.post('/api/ai/generate-questions', rateLimit('ai-gen', 25, 60 * 1000), async (req, res) => {
  try {
    const subject = sanitizeText(req.body?.subject, 80) || 'General Knowledge';
    const topic = sanitizeText(req.body?.topic, 140) || 'Important Exam Topics';
    const language = sanitizeText(req.body?.language, 40) || 'Mizo';
    const difficulty = req.body?.difficulty === 'Hard' ? 'Hard' : 'Normal';
    const count = Math.min(10, Math.max(3, Number(req.body?.count) || 10));

    const explanationScriptHint =
      language === 'Hindi'
        ? 'Write every "explanation" in clear, simple Devanagari Hindi (हिंदी में step-by-step समाधान लिखें).'
        : language === 'Mizo'
          ? 'Write every "explanation" in clear, simple, natural Mizo with step-by-step reasoning (keeping math symbols/terms easy to follow).'
          : `Write every "explanation" in clear, simple ${language} with step-by-step reasoning and any helpful exam shortcut.`;

    const interaction = await createInteractionWithFallback({
      model: GEMINI_MODEL,
      input: `Generate exactly ${count} original, factually verified, HSLC Class 10 level Mizoram Police Constable probable MCQs for Subject: "${subject}", Topic: "${topic}", Difficulty: "${difficulty}".
CRITICAL RULES:
- Return exactly ${count} questions in the "questions" array.
- Every "question" and all 4 "options" MUST be written in clear ENGLISH (just like the real exam).
- ${explanationScriptHint}
- For "Mizo Language" subject only, questions and options may include Mizo words/sentences as tested in the Mizo proficiency paper.
- Each question must have exactly 4 distinct options and a valid correctIndex (0, 1, 2, or 3). Verify every calculation and fact carefully before returning.
- For "Hard" difficulty, make questions conceptually challenging, multi-step, or tricky Class 10 level MCQs (NOT duplicate easy questions).
- Never claim questions are leaked or officially guaranteed.`,
      system_instruction:
        'You are an experienced Mizoram exam paper setter and educator generating accurate, HSLC Class 10 level probable practice MCQs. Return strictly valid JSON matching the schema.',
      generation_config: { thinking_level: 'minimal' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            questions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  question: { type: 'string' },
                  options: { type: 'array', items: { type: 'string' } },
                  correctIndex: { type: 'integer' },
                  explanation: { type: 'string' },
                  probability: { type: 'string' },
                  topic: { type: 'string' },
                },
                required: ['question', 'options', 'correctIndex', 'explanation', 'probability', 'topic'],
              },
            },
          },
          required: ['questions'],
        },
      },
    });

    const raw = interaction.output_text?.trim() || '';
    if (!raw) {
      res.status(502).json({ error: 'AI returned an empty question set. Please tap retry.' });
      return;
    }

    const parsed = parseJsonLoose(raw) as { questions?: unknown[] };
    const clean = (Array.isArray(parsed.questions) ? parsed.questions : [])
      .map((item, idx) => {
        const q = item as Record<string, unknown>;
        const options = Array.isArray(q.options)
          ? q.options.slice(0, 4).map((o) => String(o).trim()).filter(Boolean)
          : [];
        const questionText = typeof q.question === 'string' ? q.question.trim() : '';
        if (options.length !== 4 || !questionText) return null;
        const cIdxRaw = Number(q.correctIndex);
        const cIdx = Number.isFinite(cIdxRaw) ? Math.min(3, Math.max(0, Math.round(cIdxRaw))) : 0;
        const probRaw = String(q.probability || 'High Probability');
        const probability = probRaw.includes('Medium')
          ? 'Medium Probability'
          : probRaw.includes('Repeated')
            ? 'Repeated Topic'
            : 'High Probability';
        return {
          id: `ai-${Date.now()}-${idx}`,
          subject,
          topic: String(q.topic || topic),
          question: questionText,
          options,
          correctIndex: cIdx,
          explanation: String(q.explanation || '').trim(),
          probability,
          difficulty,
          source: 'AI Generated',
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    if (clean.length === 0) {
      res.status(502).json({
        error: 'Could not generate valid MCQs for this topic right now. Please tap retry.',
      });
      return;
    }

    res.json({ questions: clean });
  } catch (err) {
    console.error('[AI /api/ai/generate-questions error]', err);
    const mapped = getGeminiErrorMessage(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

app.post('/api/ai/interview/turn', rateLimit('ai-interview', 30, 60 * 1000), async (req, res) => {
  try {
    const difficulty = sanitizeText(req.body?.difficulty, 20) || 'Medium';
    const category = sanitizeText(req.body?.category, 80) || 'Mixed Interview';
    const language = sanitizeText(req.body?.language, 40) || 'Mizo';
    const candidateName = sanitizeText(req.body?.candidateName, 60) || 'Candidate';
    const district = sanitizeText(req.body?.district, 40) || 'Mizoram';
    const interviewerGender = req.body?.interviewerGender === 'female' ? 'female' : 'male';
    const customTopics = Array.isArray(req.body?.customTopics)
      ? req.body.customTopics
          .map((t: unknown) => sanitizeText(t, 60))
          .filter(Boolean)
          .slice(0, 10)
      : [];
    const customFocus = sanitizeText(req.body?.customFocus, 300);
    const durationMinutes =
      typeof req.body?.durationMinutes === 'number' && req.body.durationMinutes > 0
        ? Math.min(60, Math.round(req.body.durationMinutes))
        : null;
    const transcript = Array.isArray(req.body?.transcript) ? req.body.transcript.slice(-16) : [];
    const totalTurns = transcript.filter((t: { role?: string }) => t.role === 'interviewer').length;

    const historyStr = transcript
      .map((t: { role?: string; text?: string }) =>
        `${t.role === 'interviewer' ? 'Interviewer' : 'Candidate'}: ${sanitizeText(t.text, 1000)}`,
      )
      .join('\n');

    const focusLine =
      customTopics.length > 0 || customFocus
        ? `Custom interview topics selected by candidate: ${[...customTopics, customFocus].filter(Boolean).join(', ')}. Prioritize these topics closely.`
        : `Focus area: "${category}".`;
    const durationLine = durationMinutes
      ? `Target session length: ${durationMinutes} minutes.`
      : 'Session length: Unlimited practice until the candidate chooses to end.';
    const personaLabel = interviewerGender === 'female' ? 'female senior panel member' : 'male senior panel member';

    const prompt =
      totalTurns === 0
        ? `Start the Mizoram Police Constable mock interview formally and warmly. Greet ${candidateName} from ${district} district briefly (1 sentence), then ask the first ${difficulty}-level question. ${focusLine} ${durationLine}`
        : `Here is the interview transcript so far:\n${historyStr}\n\nBriefly acknowledge the candidate's last answer in 1 short sentence (without giving away full grading yet), then ask the next natural ${difficulty}-level follow-up or new question. ${focusLine} This will be question #${totalTurns + 1}. Keep your response crisp (2-3 sentences max) so it sounds great spoken aloud.`;

    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      input: prompt,
      system_instruction: `You are a respectful, composed ${personaLabel} conducting a realistic face-to-face Mizoram Police Constable selection interview.
- Ask questions clearly and naturally.
- Use simple, respectful ${language} if the user selected Mizo, Hindi, or English; for other mother tongues use ${language} if comfortable or simple English with brief ${language} clarity.
- If the candidate replies in Mizo, acknowledge naturally in Mizo; if Hindi, in Hindi; if English, in English.
- Difficulty level: ${difficulty}.
- Do not include markdown bullets, emojis, or stage directions like *smiles*. Write only the spoken words.`,
      generation_config: { thinking_level: 'minimal' },
      store: false,
    });

    res.json({
      reply: interaction.output_text?.trim() || 'Tell me briefly about yourself and why you wish to serve in the Mizoram Police.',
      questionNumber: totalTurns + 1,
    });
  } catch (err) {
    const mapped = getGeminiErrorMessage(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

app.post('/api/ai/interview/evaluate', rateLimit('ai-eval', 15, 60 * 1000), async (req, res) => {
  try {
    const difficulty = sanitizeText(req.body?.difficulty, 20) || 'Medium';
    const language = sanitizeText(req.body?.language, 40) || 'Mizo';
    const customTopics = Array.isArray(req.body?.customTopics)
      ? req.body.customTopics
          .map((t: unknown) => sanitizeText(t, 60))
          .filter(Boolean)
          .slice(0, 10)
      : [];
    const customFocus = sanitizeText(req.body?.customFocus, 300);
    const transcript = Array.isArray(req.body?.transcript) ? req.body.transcript.slice(-24) : [];

    if (transcript.length < 2) {
      res.status(400).json({ error: 'Please answer at least one interview question before requesting evaluation.' });
      return;
    }

    const historyStr = transcript
      .map((t: { role?: string; text?: string }) =>
        `${t.role === 'interviewer' ? 'Interviewer' : 'Candidate'}: ${sanitizeText(t.text, 1200)}`,
      )
      .join('\n');

    const topicsSummary =
      customTopics.length > 0 || customFocus
        ? `\nCustom focus topics: ${[...customTopics, customFocus].filter(Boolean).join(', ')}.`
        : '';

    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      input: `Evaluate this Mizoram Police Constable mock interview (Difficulty: ${difficulty}).${topicsSummary}
Give ALL feedback text (verdict, strengths, mistakes, correctedAnswers, improvementTips) in simple, clear ${language}.

TRANSCRIPT:
${historyStr}`,
      system_instruction:
        'You are an experienced selection interview mentor. Be fair, honest, encouraging, and practical. Score accurately out of 100 based on actual candidate responses. Return strictly valid JSON matching the schema.',
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            scoreOutOf100: { type: 'integer' },
            verdict: { type: 'string' },
            categoryScores: {
              type: 'object',
              properties: {
                confidence: { type: 'integer' },
                knowledge: { type: 'integer' },
                discipline: { type: 'integer' },
                communication: { type: 'integer' },
              },
              required: ['confidence', 'knowledge', 'discipline', 'communication'],
            },
            strengths: { type: 'array', items: { type: 'string' } },
            mistakes: { type: 'array', items: { type: 'string' } },
            correctedAnswers: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  question: { type: 'string' },
                  betterAnswer: { type: 'string' },
                },
                required: ['question', 'betterAnswer'],
              },
            },
            improvementTips: { type: 'array', items: { type: 'string' } },
          },
          required: [
            'scoreOutOf100',
            'verdict',
            'categoryScores',
            'strengths',
            'mistakes',
            'correctedAnswers',
            'improvementTips',
          ],
        },
      },
    });

    const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
    res.json({ evaluation: parsed });
  } catch (err) {
    const mapped = getGeminiErrorMessage(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

app.post('/api/ai/evaluate-writing', rateLimit('ai-writing', 20, 60 * 1000), async (req, res) => {
  try {
    const writingType = sanitizeText(req.body?.writingType, 80) || 'Essay Writing';
    const writingLanguage = sanitizeText(req.body?.writingLanguage, 20) === 'Mizo' ? 'Mizo' : 'English';
    const topic = sanitizeText(req.body?.topic, 200);
    const content = sanitizeText(req.body?.content, 6000);
    const feedbackLanguage = sanitizeText(req.body?.feedbackLanguage, 40) || 'Mizo';

    if (content.length < 20) {
      res.status(400).json({ error: 'Please write at least a short paragraph (20+ characters) before evaluating.' });
      return;
    }

    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      input: `Evaluate this student's ${writingLanguage} writing practice submission for the Mizoram Police Constable / HSLC-level exam.
Writing Type: ${writingType}
${topic ? `Prompt / Topic: ${topic}` : 'Prompt / Topic: (Student free choice)'}
Feedback & Explanation Language: ${feedbackLanguage}

STUDENT WRITING:
${content}

CRITICAL RULES:
1. Score strictly and fairly out of 100 (scoreOutOf100). Also give 4 categoryScores each out of 25: format, grammar, vocabulary, clarity. (Their sum should match scoreOutOf100 closely.)
2. Write "gradeLabel" briefly in English (e.g., "Excellent", "Good", "Needs Practice", "Weak").
3. Write "summaryFeedback", every "reason" inside "corrections", and every item inside "tips" in simple, clear ${feedbackLanguage}. (If the student wrote in Mizo, provide helpful Mizo orthography/tawng ziah dik corrections too.)
4. In "corrections", list up to 8 concrete grammar, spelling, punctuation, or format mistakes copied accurately from the student's text ("original" -> "corrected" + "reason").
5. In "modelRewrite", write a clean, well-formatted, exam-ready rewritten version in ${writingLanguage} following standard HSLC / official format rules (keeping official tone, no fabricated government seals or claims).
6. Return strictly valid JSON matching the schema.`,
      system_instruction:
        'You are an experienced English and Mizo (MLPT) HSLC-level writing examiner for Mizoram exam candidates. Be constructive, accurate, and encouraging. Return strictly valid JSON matching the schema.',
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            scoreOutOf100: { type: 'integer' },
            gradeLabel: { type: 'string' },
            categoryScores: {
              type: 'object',
              properties: {
                format: { type: 'integer' },
                grammar: { type: 'integer' },
                vocabulary: { type: 'integer' },
                clarity: { type: 'integer' },
              },
              required: ['format', 'grammar', 'vocabulary', 'clarity'],
            },
            summaryFeedback: { type: 'string' },
            corrections: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  original: { type: 'string' },
                  corrected: { type: 'string' },
                  reason: { type: 'string' },
                },
                required: ['original', 'corrected', 'reason'],
              },
            },
            modelRewrite: { type: 'string' },
            tips: { type: 'array', items: { type: 'string' } },
          },
          required: [
            'scoreOutOf100',
            'gradeLabel',
            'categoryScores',
            'summaryFeedback',
            'corrections',
            'modelRewrite',
            'tips',
          ],
        },
      },
    });

    const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
    res.json({ evaluation: parsed });
  } catch (err) {
    const mapped = getGeminiErrorMessage(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// ==================== VITE / STATIC SERVING ====================
async function start() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Jaco's Exam Prep server running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
