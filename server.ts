import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { DEFAULT_WORKSHOP_DATA } from './src/defaultData.ts';
import type {
  ContactMessage,
  CurriculumModule,
  EventSettings,
  FaqItem,
  InstructorProfile,
  LearningOutcome,
  ScheduleItem,
  WorkshopPayload,
} from './src/types.ts';

dotenv.config();

interface StoreData extends WorkshopPayload {
  messages: ContactMessage[];
  adminPasswordHash: string;
}

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

const sessions = new Map<string, number>();
const contactRateLimit = new Map<string, number[]>();

function isSafeHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeEmail(value: unknown): string {
  const email = sanitizeText(value, 180);
  if (!email) return '';
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailPattern.test(email) ? email : '';
}

function sanitizePhone(value: unknown): string {
  const raw = sanitizeText(value, 32);
  if (!raw) return '';
  const cleaned = raw.replace(/[^\d+\s()-]/g, '');
  const digitsOnly = cleaned.replace(/\D/g, '');
  if (digitsOnly.length < 7 || digitsOnly.length > 16) return '';
  return cleaned;
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function verifyEnvPassword(password: string, envPass: string): boolean {
  const a = crypto.createHash('sha256').update(password).digest();
  const b = crypto.createHash('sha256').update(envPass).digest();
  return crypto.timingSafeEqual(a, b);
}

function ensureStore(): StoreData {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: StoreData = {
      ...structuredClone(DEFAULT_WORKSHOP_DATA),
      messages: [],
      adminPasswordHash: '',
    };
    if (process.env.REGISTRATION_URL && isSafeHttpUrl(process.env.REGISTRATION_URL)) {
      initial.settings.registrationUrl = process.env.REGISTRATION_URL.trim();
    }
    if (process.env.WHATSAPP_GROUP_URL && isSafeHttpUrl(process.env.WHATSAPP_GROUP_URL)) {
      initial.settings.whatsappGroupUrl = process.env.WHATSAPP_GROUP_URL.trim();
    }
    if (process.env.CONTACT_EMAIL && sanitizeEmail(process.env.CONTACT_EMAIL)) {
      initial.settings.contactEmail = sanitizeEmail(process.env.CONTACT_EMAIL);
    }
    if (process.env.CONTACT_PHONE && sanitizePhone(process.env.CONTACT_PHONE)) {
      initial.settings.contactPhone = sanitizePhone(process.env.CONTACT_PHONE);
    }
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return {
      settings: { ...DEFAULT_WORKSHOP_DATA.settings, ...(parsed.settings ?? {}) },
      outcomes: Array.isArray(parsed.outcomes) ? parsed.outcomes : structuredClone(DEFAULT_WORKSHOP_DATA.outcomes),
      curriculum: Array.isArray(parsed.curriculum) ? parsed.curriculum : structuredClone(DEFAULT_WORKSHOP_DATA.curriculum),
      schedule: Array.isArray(parsed.schedule) ? parsed.schedule : structuredClone(DEFAULT_WORKSHOP_DATA.schedule),
      instructors: Array.isArray(parsed.instructors) ? parsed.instructors : structuredClone(DEFAULT_WORKSHOP_DATA.instructors),
      faqs: Array.isArray(parsed.faqs) ? parsed.faqs : structuredClone(DEFAULT_WORKSHOP_DATA.faqs),
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      adminPasswordHash: typeof parsed.adminPasswordHash === 'string' ? parsed.adminPasswordHash : '',
    };
  } catch {
    const fallback: StoreData = {
      ...structuredClone(DEFAULT_WORKSHOP_DATA),
      messages: [],
      adminPasswordHash: '',
    };
    return fallback;
  }
}

function saveStore(data: StoreData): void {
  const tempPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempPath, STORE_PATH);
}

function getEffectiveSettings(store: StoreData): EventSettings {
  const envReg = (process.env.REGISTRATION_URL || '').trim();
  const envWa = (process.env.WHATSAPP_GROUP_URL || '').trim();
  return {
    ...store.settings,
    registrationUrl: store.settings.registrationUrl || (isSafeHttpUrl(envReg) ? envReg : ''),
    whatsappGroupUrl: store.settings.whatsappGroupUrl || (isSafeHttpUrl(envWa) ? envWa : ''),
  };
}

function createSessionToken(): string {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, Date.now() + SESSION_TTL_MS);
  return token;
}

function pruneExpiredSessions(): void {
  const now = Date.now();
  for (const [token, expiresAt] of sessions.entries()) {
    if (expiresAt <= now) {
      sessions.delete(token);
    }
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  pruneExpiredSessions();
  const auth = req.headers.authorization || '';
  const match = auth.match(/^Bearer\s+([a-f0-9]{64})$/i);
  if (!match) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = match[1];
  const expiresAt = sessions.get(token);
  if (!expiresAt || expiresAt <= Date.now()) {
    sessions.delete(token);
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
    return;
  }
  sessions.set(token, Date.now() + SESSION_TTL_MS);
  next();
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const maxRequests = 6;
  const hits = (contactRateLimit.get(ip) || []).filter((ts) => now - ts < windowMs);
  if (hits.length >= maxRequests) {
    contactRateLimit.set(ip, hits);
    return true;
  }
  hits.push(now);
  contactRateLimit.set(ip, hits);
  return false;
}

function normalizeOutcomes(input: unknown): LearningOutcome[] | null {
  if (!Array.isArray(input) || input.length > 30) return null;
  const result: LearningOutcome[] = [];
  for (let i = 0; i < input.length; i++) {
    const item = input[i] as Record<string, unknown>;
    const title = sanitizeText(item?.title, 140);
    const description = sanitizeText(item?.description, 400);
    if (!title || !description) return null;
    result.push({
      id: sanitizeText(item?.id, 64) || `out-${crypto.randomUUID().slice(0, 8)}`,
      order: i + 1,
      title,
      description,
    });
  }
  return result;
}

function normalizeCurriculum(input: unknown): CurriculumModule[] | null {
  if (!Array.isArray(input) || input.length > 40) return null;
  const result: CurriculumModule[] = [];
  for (let i = 0; i < input.length; i++) {
    const item = input[i] as Record<string, unknown>;
    const day = Number(item?.day) === 2 ? 2 : 1;
    const durationMinutes = Number(item?.durationMinutes);
    const title = sanitizeText(item?.title, 160);
    const summary = sanitizeText(item?.summary, 500);
    const practicalLab = sanitizeText(item?.practicalLab, 300);
    const topics = Array.isArray(item?.topics)
      ? item.topics.map((t) => sanitizeText(t, 120)).filter(Boolean).slice(0, 8)
      : [];
    if (!title || !summary || !Number.isFinite(durationMinutes) || durationMinutes < 15 || durationMinutes > 480) {
      return null;
    }
    result.push({
      id: sanitizeText(item?.id, 64) || `cur-${crypto.randomUUID().slice(0, 8)}`,
      day,
      order: i + 1,
      durationMinutes: Math.round(durationMinutes),
      title,
      summary,
      topics,
      practicalLab,
    });
  }
  return result;
}

function normalizeSchedule(input: unknown): ScheduleItem[] | null {
  if (!Array.isArray(input) || input.length > 50) return null;
  const result: ScheduleItem[] = [];
  for (let i = 0; i < input.length; i++) {
    const item = input[i] as Record<string, unknown>;
    const day = Number(item?.day) === 2 ? 2 : 1;
    const timeRange = sanitizeText(item?.timeRange, 60);
    const session = sanitizeText(item?.session, 160);
    const description = sanitizeText(item?.description, 400);
    const facilitator = sanitizeText(item?.facilitator, 120);
    if (!timeRange || !session) return null;
    result.push({
      id: sanitizeText(item?.id, 64) || `sch-${crypto.randomUUID().slice(0, 8)}`,
      day,
      order: i + 1,
      timeRange,
      session,
      description,
      facilitator: facilitator || 'TBC',
      isBreak: Boolean(item?.isBreak),
    });
  }
  return result;
}

function normalizeInstructors(input: unknown): InstructorProfile[] | null {
  if (!Array.isArray(input) || input.length > 20) return null;
  const result: InstructorProfile[] = [];
  for (let i = 0; i < input.length; i++) {
    const item = input[i] as Record<string, unknown>;
    const name = sanitizeText(item?.name, 120);
    const title = sanitizeText(item?.title, 140);
    const bio = sanitizeText(item?.bio, 500);
    const photoUrl = sanitizeText(item?.photoUrl, 500);
    if (!name || !title || !isSafeHttpUrl(photoUrl)) return null;
    const skills = Array.isArray(item?.skills)
      ? item.skills.map((s) => sanitizeText(s, 60)).filter(Boolean).slice(0, 8)
      : [];
    result.push({
      id: sanitizeText(item?.id, 64) || `ins-${crypto.randomUUID().slice(0, 8)}`,
      order: i + 1,
      name,
      title,
      bio,
      skills,
      photoUrl,
      isPlaceholder: Boolean(item?.isPlaceholder),
    });
  }
  return result;
}

function normalizeFaqs(input: unknown): FaqItem[] | null {
  if (!Array.isArray(input) || input.length > 40) return null;
  const result: FaqItem[] = [];
  for (let i = 0; i < input.length; i++) {
    const item = input[i] as Record<string, unknown>;
    const question = sanitizeText(item?.question, 220);
    const answer = sanitizeText(item?.answer, 900);
    if (!question || !answer) return null;
    result.push({
      id: sanitizeText(item?.id, 64) || `faq-${crypto.randomUUID().slice(0, 8)}`,
      order: i + 1,
      question,
      answer,
    });
  }
  return result;
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '256kb' }));

  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Public event data
  app.get('/api/event', (_req: Request, res: Response) => {
    const store = ensureStore();
    res.json({
      settings: getEffectiveSettings(store),
      outcomes: store.outcomes,
      curriculum: store.curriculum,
      schedule: store.schedule,
      instructors: store.instructors,
      faqs: store.faqs,
    });
  });

  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Public external registration redirect endpoint (mirrors Django /register/ view)
  app.get('/register', (_req: Request, res: Response) => {
    const store = ensureStore();
    const regUrl = getEffectiveSettings(store).registrationUrl;
    if (store.settings.registrationOpen && regUrl && isSafeHttpUrl(regUrl)) {
      res.redirect(302, regUrl);
      return;
    }
    res.redirect(302, '/#register');
  });

  // Public contact submission
  app.post('/api/contact', (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({ error: 'Too many messages sent recently. Please try again in a few minutes.' });
      return;
    }

    const name = sanitizeText(req.body?.name, 120);
    const email = sanitizeEmail(req.body?.email);
    const subject = sanitizeText(req.body?.subject, 160);
    const message = sanitizeText(req.body?.message, 2500);
    const website = sanitizeText(req.body?.website, 200); // Honeypot field

    if (website) {
      res.status(201).json({ ok: true, id: 'accepted' });
      return;
    }

    if (name.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!email) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (subject.length < 3) {
      res.status(400).json({ error: 'Please enter a brief subject for your message.' });
      return;
    }
    if (message.length < 10) {
      res.status(400).json({ error: 'Please include at least 10 characters in your message.' });
      return;
    }

    const store = ensureStore();
    const entry: ContactMessage = {
      id: `msg-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      subject,
      message,
      createdAt: new Date().toISOString(),
      isRead: false,
    };
    store.messages.unshift(entry);
    store.messages = store.messages.slice(0, 500);
    saveStore(store);
    res.status(201).json({ ok: true, id: entry.id });
  });

  // Admin auth status
  app.get('/api/admin/status', (_req: Request, res: Response) => {
    const store = ensureStore();
    const envPass = (process.env.ADMIN_PASSWORD || '').trim();
    res.json({
      configured: Boolean(envPass || store.adminPasswordHash),
      usingEnvPassword: Boolean(envPass),
    });
  });

  // First-run admin password setup (locked once claimed or when ADMIN_PASSWORD env var is set)
  app.post('/api/admin/setup', (req: Request, res: Response) => {
    const envPass = (process.env.ADMIN_PASSWORD || '').trim();
    if (envPass) {
      res.status(403).json({ error: 'Admin password is managed via environment configuration.' });
      return;
    }
    const store = ensureStore();
    if (store.adminPasswordHash) {
      res.status(409).json({ error: 'Admin password has already been configured.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Choose a password between 8 and 128 characters.' });
      return;
    }
    store.adminPasswordHash = hashPassword(password);
    saveStore(store);
    const token = createSessionToken();
    res.status(201).json({ token });
  });

  // Admin login
  app.post('/api/admin/login', (req: Request, res: Response) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password) {
      res.status(400).json({ error: 'Please enter the admin password.' });
      return;
    }
    const store = ensureStore();
    const envPass = (process.env.ADMIN_PASSWORD || '').trim();
    let valid = false;
    if (envPass) {
      valid = verifyEnvPassword(password, envPass);
    } else if (store.adminPasswordHash) {
      valid = verifyPasswordHash(password, store.adminPasswordHash);
    } else {
      res.status(409).json({ error: 'Admin setup is not complete yet.' });
      return;
    }
    if (!valid) {
      res.status(401).json({ error: 'Incorrect password. Please try again.' });
      return;
    }
    const token = createSessionToken();
    res.json({ token });
  });

  app.post('/api/admin/logout', requireAdmin, (req: Request, res: Response) => {
    const auth = req.headers.authorization || '';
    const match = auth.match(/^Bearer\s+([a-f0-9]{64})$/i);
    if (match) sessions.delete(match[1]);
    res.json({ ok: true });
  });

  app.get('/api/admin/messages', requireAdmin, (_req: Request, res: Response) => {
    const store = ensureStore();
    res.json({ messages: store.messages });
  });

  app.patch('/api/admin/messages/:id', requireAdmin, (req: Request, res: Response) => {
    const id = sanitizeText(req.params.id, 64);
    const store = ensureStore();
    const found = store.messages.find((m) => m.id === id);
    if (!found) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    found.isRead = Boolean(req.body?.isRead);
    saveStore(store);
    res.json({ message: found });
  });

  app.delete('/api/admin/messages/:id', requireAdmin, (req: Request, res: Response) => {
    const id = sanitizeText(req.params.id, 64);
    const store = ensureStore();
    const before = store.messages.length;
    store.messages = store.messages.filter((m) => m.id !== id);
    if (store.messages.length === before) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    saveStore(store);
    res.json({ ok: true });
  });

  app.put('/api/admin/settings', requireAdmin, (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const regUrl = sanitizeText(body?.registrationUrl, 500);
    const whatsappGroupUrl = sanitizeText(body?.whatsappGroupUrl, 500);
    const mapsUrl = sanitizeText(body?.googleMapsUrl, 500);
    const contactEmail = sanitizeEmail(body?.contactEmail);
    if (!isSafeHttpUrl(regUrl)) {
      res.status(400).json({ error: 'Registration URL must start with https:// or http://' });
      return;
    }
    if (!isSafeHttpUrl(whatsappGroupUrl)) {
      res.status(400).json({ error: 'WhatsApp Group URL must start with https:// or http://' });
      return;
    }
    if (!isSafeHttpUrl(mapsUrl)) {
      res.status(400).json({ error: 'Google Maps URL must start with https:// or http://' });
      return;
    }
    if (!contactEmail) {
      res.status(400).json({ error: 'Please provide a valid organiser contact email.' });
      return;
    }

    const socialRaw = (body?.socialLinks && typeof body.socialLinks === 'object'
      ? body.socialLinks
      : {}) as Record<string, unknown>;
    const socialLinks = {
      x: sanitizeText(socialRaw.x, 300),
      linkedin: sanitizeText(socialRaw.linkedin, 300),
      instagram: sanitizeText(socialRaw.instagram, 300),
      github: sanitizeText(socialRaw.github, 300),
      youtube: sanitizeText(socialRaw.youtube, 300),
    };
    for (const urlVal of Object.values(socialLinks)) {
      if (!isSafeHttpUrl(urlVal)) {
        res.status(400).json({ error: 'All social media URLs must start with https:// or http://' });
        return;
      }
    }

    const expectedParticipants = Math.min(500, Math.max(1, Math.round(Number(body?.expectedParticipants) || 30)));
    const instructorCount = Math.min(50, Math.max(1, Math.round(Number(body?.instructorCount) || 5)));

    const store = ensureStore();
    store.settings = {
      organizer: sanitizeText(body?.organizer, 80) || 'ALITETECH',
      eventName: sanitizeText(body?.eventName, 160) || store.settings.eventName,
      theme: sanitizeText(body?.theme, 160) || store.settings.theme,
      dateLabel: sanitizeText(body?.dateLabel, 80) || store.settings.dateLabel,
      startDateIso: sanitizeText(body?.startDateIso, 20) || store.settings.startDateIso,
      endDateIso: sanitizeText(body?.endDateIso, 20) || store.settings.endDateIso,
      locationName: sanitizeText(body?.locationName, 220) || store.settings.locationName,
      locationCity: sanitizeText(body?.locationCity, 120) || store.settings.locationCity,
      formatLabel: sanitizeText(body?.formatLabel, 80) || store.settings.formatLabel,
      targetAudience: sanitizeText(body?.targetAudience, 120) || store.settings.targetAudience,
      expectedParticipants,
      instructorCount,
      registrationFeeLabel: sanitizeText(body?.registrationFeeLabel, 40) || 'FREE',
      contactEmail,
      contactPhone:
        body?.contactPhone !== undefined
          ? sanitizePhone(body.contactPhone)
          : store.settings.contactPhone,
      registrationUrl: regUrl,
      whatsappGroupUrl,
      registrationOpen: Boolean(body?.registrationOpen),
      scheduleConfirmed: Boolean(body?.scheduleConfirmed),
      googleMapsUrl: mapsUrl,
      socialLinks,
    };
    saveStore(store);
    res.json({ settings: getEffectiveSettings(store) });
  });

  app.put('/api/admin/curriculum', requireAdmin, (req: Request, res: Response) => {
    const normalized = normalizeCurriculum(req.body?.curriculum);
    if (!normalized) {
      res.status(400).json({ error: 'Invalid curriculum entries. Ensure titles, summaries, and durations (15–480 min) are valid.' });
      return;
    }
    const store = ensureStore();
    store.curriculum = normalized;
    saveStore(store);
    res.json({ curriculum: store.curriculum });
  });

  app.put('/api/admin/schedule', requireAdmin, (req: Request, res: Response) => {
    const normalized = normalizeSchedule(req.body?.schedule);
    if (!normalized) {
      res.status(400).json({ error: 'Invalid schedule entries. Each row needs a time range and session name.' });
      return;
    }
    const store = ensureStore();
    store.schedule = normalized;
    saveStore(store);
    res.json({ schedule: store.schedule });
  });

  app.put('/api/admin/instructors', requireAdmin, (req: Request, res: Response) => {
    const normalized = normalizeInstructors(req.body?.instructors);
    if (!normalized) {
      res.status(400).json({ error: 'Invalid instructor profiles. Ensure names, titles, and photo URLs (https://) are valid.' });
      return;
    }
    const store = ensureStore();
    store.instructors = normalized;
    saveStore(store);
    res.json({ instructors: store.instructors });
  });

  app.put('/api/admin/faqs', requireAdmin, (req: Request, res: Response) => {
    const normalized = normalizeFaqs(req.body?.faqs);
    if (!normalized) {
      res.status(400).json({ error: 'Invalid FAQ items. Each entry requires a question and answer.' });
      return;
    }
    const store = ensureStore();
    store.faqs = normalized;
    saveStore(store);
    res.json({ faqs: store.faqs });
  });

  app.put('/api/admin/outcomes', requireAdmin, (req: Request, res: Response) => {
    const normalized = normalizeOutcomes(req.body?.outcomes);
    if (!normalized) {
      res.status(400).json({ error: 'Invalid learning outcomes.' });
      return;
    }
    const store = ensureStore();
    store.outcomes = normalized;
    saveStore(store);
    res.json({ outcomes: store.outcomes });
  });

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ALITETECH Workshop server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
