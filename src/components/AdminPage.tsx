import { ArrowLeft, LogOut, Plus, Trash2 } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import type {
  ContactMessage,
  CurriculumModule,
  EventSettings,
  FaqItem,
  InstructorProfile,
  ScheduleItem,
  WorkshopPayload,
} from '../types.ts';
import { formatDurationHours } from '../utils/url.ts';

interface AdminPageProps {
  data: WorkshopPayload;
  onDataUpdated: (next: Partial<WorkshopPayload>) => void;
  onBackHome: () => void;
}

type AdminTab = 'settings' | 'curriculum' | 'schedule' | 'instructors' | 'faqs' | 'messages';

export function AdminPage({ data, onDataUpdated, onBackHome }: AdminPageProps) {
  const [authStatus, setAuthStatus] = useState<{
    loading: boolean;
    configured: boolean;
    usingEnvPassword: boolean;
  }>({ loading: true, configured: true, usingEnvPassword: false });

  // Session token held strictly in React memory (never persisted in localStorage)
  const [token, setToken] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('settings');
  const [statusNotice, setStatusNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  // Editable copies
  const [settingsForm, setSettingsForm] = useState<EventSettings>(data.settings);
  const [curriculumForm, setCurriculumForm] = useState<CurriculumModule[]>(data.curriculum);
  const [scheduleForm, setScheduleForm] = useState<ScheduleItem[]>(data.schedule);
  const [instructorsForm, setInstructorsForm] = useState<InstructorProfile[]>(data.instructors);
  const [faqsForm, setFaqsForm] = useState<FaqItem[]>(data.faqs);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);

  useEffect(() => {
    setSettingsForm(data.settings);
    setCurriculumForm(data.curriculum);
    setScheduleForm(data.schedule);
    setInstructorsForm(data.instructors);
    setFaqsForm(data.faqs);
  }, [data]);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((json: { configured: boolean; usingEnvPassword: boolean }) => {
        if (!active) return;
        setAuthStatus({
          loading: false,
          configured: Boolean(json.configured),
          usingEnvPassword: Boolean(json.usingEnvPassword),
        });
      })
      .catch(() => {
        if (!active) return;
        setAuthStatus({ loading: false, configured: true, usingEnvPassword: false });
      });
    return () => {
      active = false;
    };
  }, []);

  const loadMessages = async (authToken: string) => {
    setMessagesLoading(true);
    try {
      const res = await fetch('/api/admin/messages', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        setToken(null);
        return;
      }
      const json = (await res.json()) as { messages?: ContactMessage[] };
      if (Array.isArray(json.messages)) setMessages(json.messages);
    } finally {
      setMessagesLoading(false);
    }
  };

  useEffect(() => {
    if (token && activeTab === 'messages') {
      void loadMessages(token);
    }
  }, [token, activeTab]);

  const handleSetup = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (password.length < 8) {
      setAuthError('Please choose a password with at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const json = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !json.token) {
        setAuthError(json.error || 'Could not complete admin setup.');
        return;
      }
      setToken(json.token);
      setAuthStatus((s) => ({ ...s, configured: true }));
      setPassword('');
      setConfirmPassword('');
    } catch {
      setAuthError('Network error during setup.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!password) {
      setAuthError('Enter the admin password.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const json = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !json.token) {
        setAuthError(json.error || 'Invalid password.');
        return;
      }
      setToken(json.token);
      setPassword('');
    } catch {
      setAuthError('Network error during sign-in.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => undefined);
    }
    setToken(null);
    setStatusNotice(null);
  };

  const authedPut = async (url: string, body: unknown, successMsg: string) => {
    if (!token) return;
    setSaving(true);
    setStatusNotice(null);
    try {
      const res = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
      if (res.status === 401) {
        setToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      const json = (await res.json()) as Record<string, unknown>;
      if (!res.ok) {
        setStatusNotice({ kind: 'err', text: String(json.error || 'Could not save changes.') });
        return;
      }
      if ('settings' in json) onDataUpdated({ settings: json.settings as EventSettings });
      if ('curriculum' in json) onDataUpdated({ curriculum: json.curriculum as CurriculumModule[] });
      if ('schedule' in json) onDataUpdated({ schedule: json.schedule as ScheduleItem[] });
      if ('instructors' in json) onDataUpdated({ instructors: json.instructors as InstructorProfile[] });
      if ('faqs' in json) onDataUpdated({ faqs: json.faqs as FaqItem[] });
      setStatusNotice({ kind: 'ok', text: successMsg });
    } catch {
      setStatusNotice({ kind: 'err', text: 'Network error while saving changes.' });
    } finally {
      setSaving(false);
    }
  };

  const toggleMessageRead = async (msg: ContactMessage) => {
    if (!token) return;
    const res = await fetch(`/api/admin/messages/${msg.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ isRead: !msg.isRead }),
    });
    if (res.ok) {
      setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, isRead: !m.isRead } : m)));
    }
  };

  const deleteMessage = async (id: string) => {
    if (!token) return;
    const res = await fetch(`/api/admin/messages/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setMessages((prev) => prev.filter((m) => m.id !== id));
    }
  };

  // Unauthenticated view
  if (!token) {
    return (
      <main className="min-h-[70vh] w-full bg-[#f4f5f8] py-16 sm:py-24 px-4">
        <div className="mx-auto max-w-md">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onBackHome();
            }}
            className="inline-flex items-center gap-2 text-[14px] font-medium text-[#3f80c1] hover:underline mb-6"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Workshop Home</span>
          </a>

          <div className="rounded-[6px] border border-[#dfe3ec] bg-white p-7 sm:p-8">
            <h1 className="text-[24px] font-bold text-[#171622]">Event Admin Portal</h1>

            {authStatus.loading ? (
              <p className="mt-4 text-[15px] text-[#515866]">Checking configuration...</p>
            ) : !authStatus.configured ? (
              <form onSubmit={handleSetup} className="mt-4 space-y-4">
                <p className="text-[14.5px] leading-[1.6] text-[#515866]">
                  No admin password is set yet. Create your initial organiser password to manage the
                  Google Forms registration URL, curriculum, schedule, instructors, and messages.
                </p>
                <div>
                  <label htmlFor="setup-pass" className="block text-[14px] font-medium text-[#171622] mb-1.5">
                    New Admin Password (min. 8 characters)
                  </label>
                  <input
                    id="setup-pass"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-[4px] border border-[#cfd6e4] px-3.5 py-2.5 text-[15px]"
                  />
                </div>
                <div>
                  <label htmlFor="setup-confirm" className="block text-[14px] font-medium text-[#171622] mb-1.5">
                    Confirm Password
                  </label>
                  <input
                    id="setup-confirm"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-[4px] border border-[#cfd6e4] px-3.5 py-2.5 text-[15px]"
                  />
                </div>
                {authError && (
                  <p role="alert" className="text-[14px] font-medium text-[#9f2323]">{authError}</p>
                )}
                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full rounded-[4px] bg-[#3f80c1] px-4 py-2.5 text-[15px] font-semibold text-white hover:bg-[#326ea9] disabled:opacity-60 cursor-pointer"
                >
                  {authSubmitting ? 'Saving...' : 'Create Admin Password'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="mt-4 space-y-4">
                <p className="text-[14.5px] leading-[1.6] text-[#515866]">
                  Sign in to update event settings, the external registration URL, curriculum,
                  timetable, instructors, FAQs, and contact messages.
                </p>
                <div>
                  <label htmlFor="login-pass" className="block text-[14px] font-medium text-[#171622] mb-1.5">
                    Admin Password
                  </label>
                  <input
                    id="login-pass"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-[4px] border border-[#cfd6e4] px-3.5 py-2.5 text-[15px]"
                  />
                </div>
                {authError && (
                  <p role="alert" className="text-[14px] font-medium text-[#9f2323]">{authError}</p>
                )}
                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full rounded-[4px] bg-[#171622] px-4 py-2.5 text-[15px] font-semibold text-white hover:bg-[#3f80c1] disabled:opacity-60 cursor-pointer"
                >
                  {authSubmitting ? 'Signing in...' : 'Sign In'}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
    );
  }

  const day1Min = curriculumForm.filter((m) => m.day === 1).reduce((a, b) => a + b.durationMinutes, 0);
  const day2Min = curriculumForm.filter((m) => m.day === 2).reduce((a, b) => a + b.durationMinutes, 0);

  return (
    <main className="min-h-[75vh] w-full bg-[#f4f5f8] py-10 sm:py-14">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#dfe3ec]">
          <div>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onBackHome();
              }}
              className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#3f80c1] hover:underline mb-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Return to public event site</span>
            </a>
            <h1 className="text-[26px] sm:text-[30px] font-bold text-[#171622]">
              Workshop Admin Portal
            </h1>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-[4px] border border-[#dfe3ec] bg-white px-4 py-2 text-[14px] font-medium text-[#171622] hover:bg-[#ebeef4] self-start cursor-pointer"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Admin sections">
          {(
            [
              ['settings', 'Event & Registration'],
              ['curriculum', 'Curriculum'],
              ['schedule', 'Schedule'],
              ['instructors', 'Instructors (5)'],
              ['faqs', 'FAQs'],
              ['messages', 'Messages'],
            ] as Array<[AdminTab, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              onClick={() => {
                setActiveTab(id);
                setStatusNotice(null);
              }}
              className={`rounded-[4px] px-4 py-2 text-[14px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === id
                  ? 'bg-[#171622] text-white'
                  : 'bg-white border border-[#dfe3ec] text-[#515866] hover:text-[#171622]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {statusNotice && (
          <p
            role={statusNotice.kind === 'err' ? 'alert' : 'status'}
            className={`mt-5 rounded-[4px] border px-4 py-3 text-[14px] font-medium ${
              statusNotice.kind === 'ok'
                ? 'border-[#2f7d4d]/30 bg-[#f2fbf5] text-[#1d5b35]'
                : 'border-[#d64545]/40 bg-[#fff5f5] text-[#9f2323]'
            }`}
          >
            {statusNotice.text}
          </p>
        )}

        {/* TAB: EVENT & REGISTRATION */}
        {activeTab === 'settings' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void authedPut('/api/admin/settings', settingsForm, 'Event settings saved.');
            }}
            className="mt-6 rounded-[6px] border border-[#dfe3ec] bg-white p-6 sm:p-8 space-y-6"
          >
            <div>
              <h2 className="text-[19px] font-bold text-[#171622]">Registration Redirect URL</h2>
              <p className="mt-1 text-[14px] text-[#515866]">
                Every registration button across the website automatically opens this external Google
                Forms URL in a new browser tab. Leave empty until the official form is ready.
              </p>
              <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                <div className="lg:col-span-8">
                  <label htmlFor="admin-reg-url" className="block text-[13.5px] font-medium text-[#171622] mb-1">
                    External Google Forms Registration URL
                  </label>
                  <input
                    id="admin-reg-url"
                    type="url"
                    placeholder="https://docs.google.com/forms/..."
                    value={settingsForm.registrationUrl}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, registrationUrl: e.target.value })
                    }
                    className="w-full rounded-[4px] border border-[#cfd6e4] px-3.5 py-2.5 text-[14.5px]"
                  />
                </div>
                <div className="lg:col-span-4 flex flex-col gap-2 pt-4 lg:pt-5 text-[14px] text-[#171622]">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsForm.registrationOpen}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, registrationOpen: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#3f80c1]"
                    />
                    <span>Registration is open</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsForm.scheduleConfirmed}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, scheduleConfirmed: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#3f80c1]"
                    />
                    <span>Mark schedule as confirmed</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="pt-5 border-t border-[#dfe3ec]">
              <h2 className="text-[19px] font-bold text-[#171622]">WhatsApp Group URL</h2>
              <p className="mt-1 text-[14px] text-[#515866]">
                Add the official workshop WhatsApp group invite link once available. It remains hidden on
                the public website until a valid link is saved here.
              </p>
              <div className="mt-4 max-w-2xl">
                <label htmlFor="admin-whatsapp-url" className="block text-[13.5px] font-medium text-[#171622] mb-1">
                  WhatsApp Group Invite Link
                </label>
                <input
                  id="admin-whatsapp-url"
                  type="url"
                  placeholder="https://chat.whatsapp.com/..."
                  value={settingsForm.whatsappGroupUrl}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, whatsappGroupUrl: e.target.value })
                  }
                  className="w-full rounded-[4px] border border-[#cfd6e4] px-3.5 py-2.5 text-[14.5px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-5 border-t border-[#dfe3ec]">
              <div>
                <label className="block text-[13.5px] font-medium text-[#171622] mb-1">Event Name</label>
                <input
                  type="text"
                  value={settingsForm.eventName}
                  onChange={(e) => setSettingsForm({ ...settingsForm, eventName: e.target.value })}
                  className="w-full rounded-[4px] border border-[#cfd6e4] px-3.5 py-2 text-[14.5px]"
                />
              </div>
              <div>
                <label className="block text-[13.5px] font-medium text-[#171622] mb-1">Dates Display</label>
                <input
                  type="text"
                  value={settingsForm.dateLabel}
                  onChange={(e) => setSettingsForm({ ...settingsForm, dateLabel: e.target.value })}
                  className="w-full rounded-[4px] border border-[#cfd6e4] px-3.5 py-2 text-[14.5px]"
                />
              </div>
              <div>
                <label className="block text-[13.5px] font-medium text-[#171622] mb-1">Venue Name</label>
                <input
                  type="text"
                  value={settingsForm.locationName}
                  onChange={(e) => setSettingsForm({ ...settingsForm, locationName: e.target.value })}
                  className="w-full rounded-[4px] border border-[#cfd6e4] px-3.5 py-2 text-[14.5px]"
                />
              </div>
              <div>
                <label className="block text-[13.5px] font-medium text-[#171622] mb-1">Contact Email</label>
                <input
                  type="email"
                  value={settingsForm.contactEmail}
                  onChange={(e) => setSettingsForm({ ...settingsForm, contactEmail: e.target.value })}
                  className="w-full rounded-[4px] border border-[#cfd6e4] px-3.5 py-2 text-[14.5px]"
                />
              </div>
              <div>
                <label className="block text-[13.5px] font-medium text-[#171622] mb-1">Contact Phone</label>
                <input
                  type="tel"
                  placeholder="+2348110356620"
                  value={settingsForm.contactPhone}
                  onChange={(e) => setSettingsForm({ ...settingsForm, contactPhone: e.target.value })}
                  className="w-full rounded-[4px] border border-[#cfd6e4] px-3.5 py-2 text-[14.5px] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[13.5px] font-medium text-[#171622] mb-1">Expected Participants</label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={settingsForm.expectedParticipants}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      expectedParticipants: Number(e.target.value) || 30,
                    })
                  }
                  className="w-full rounded-[4px] border border-[#cfd6e4] px-3.5 py-2 text-[14.5px] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[13.5px] font-medium text-[#171622] mb-1">
                  Verified Google Maps Link
                </label>
                <input
                  type="url"
                  placeholder="https://maps.google.com/..."
                  value={settingsForm.googleMapsUrl}
                  onChange={(e) => setSettingsForm({ ...settingsForm, googleMapsUrl: e.target.value })}
                  className="w-full rounded-[4px] border border-[#cfd6e4] px-3.5 py-2 text-[14.5px]"
                />
              </div>
            </div>

            <div className="pt-5 border-t border-[#dfe3ec]">
              <h3 className="text-[16px] font-semibold text-[#171622] mb-3">
                Social Media Links (optional)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {(['x', 'linkedin', 'instagram', 'github', 'youtube'] as const).map((key) => (
                  <div key={key}>
                    <label className="block text-[13px] font-medium text-[#515866] mb-1 capitalize">
                      {key === 'x' ? 'X (Twitter)' : key}
                    </label>
                    <input
                      type="url"
                      placeholder="https://..."
                      value={settingsForm.socialLinks[key]}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          socialLinks: { ...settingsForm.socialLinks, [key]: e.target.value },
                        })
                      }
                      className="w-full rounded-[4px] border border-[#cfd6e4] px-3 py-2 text-[14px]"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="rounded-[4px] bg-[#3f80c1] px-6 py-2.5 text-[14.5px] font-semibold text-white hover:bg-[#326ea9] disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </form>
        )}

        {/* TAB: CURRICULUM */}
        {activeTab === 'curriculum' && (
          <div className="mt-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-[14px] text-[#515866] tabular-nums">
                Instructional totals — Day 1: <strong className="text-[#171622]">{formatDurationHours(day1Min)}</strong>
                {' · '}
                Day 2: <strong className="text-[#171622]">{formatDurationHours(day2Min)}</strong>
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCurriculumForm([
                      ...curriculumForm,
                      {
                        id: `cur-${Date.now()}`,
                        day: 1,
                        order: curriculumForm.length + 1,
                        durationMinutes: 60,
                        title: 'New Module',
                        summary: 'Brief overview of the module.',
                        topics: [],
                        practicalLab: '',
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#dfe3ec] bg-white px-3.5 py-2 text-[13.5px] font-medium text-[#171622] hover:bg-[#ebeef4] cursor-pointer"
                >
                  <Plus className="h-4 w-4" /> Add Module
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    void authedPut('/api/admin/curriculum', { curriculum: curriculumForm }, 'Curriculum updated.')
                  }
                  className="rounded-[4px] bg-[#3f80c1] px-5 py-2 text-[14px] font-semibold text-white hover:bg-[#326ea9] disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Curriculum'}
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {curriculumForm.map((mod, idx) => (
                <div key={mod.id} className="rounded-[6px] border border-[#dfe3ec] bg-white p-5 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                    <div className="sm:col-span-2">
                      <label className="block text-[12px] font-medium text-[#515866] mb-1">Day</label>
                      <select
                        value={mod.day}
                        onChange={(e) => {
                          const next = [...curriculumForm];
                          next[idx] = { ...mod, day: Number(e.target.value) === 2 ? 2 : 1 };
                          setCurriculumForm(next);
                        }}
                        className="w-full rounded-[4px] border border-[#cfd6e4] px-2.5 py-2 text-[14px]"
                      >
                        <option value={1}>Day 1</option>
                        <option value={2}>Day 2</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[12px] font-medium text-[#515866] mb-1">Minutes</label>
                      <input
                        type="number"
                        min={15}
                        max={480}
                        value={mod.durationMinutes}
                        onChange={(e) => {
                          const next = [...curriculumForm];
                          next[idx] = { ...mod, durationMinutes: Number(e.target.value) || 60 };
                          setCurriculumForm(next);
                        }}
                        className="w-full rounded-[4px] border border-[#cfd6e4] px-2.5 py-2 text-[14px] tabular-nums"
                      />
                    </div>
                    <div className="sm:col-span-7">
                      <label className="block text-[12px] font-medium text-[#515866] mb-1">Title</label>
                      <input
                        type="text"
                        value={mod.title}
                        onChange={(e) => {
                          const next = [...curriculumForm];
                          next[idx] = { ...mod, title: e.target.value };
                          setCurriculumForm(next);
                        }}
                        className="w-full rounded-[4px] border border-[#cfd6e4] px-3 py-2 text-[14px]"
                      />
                    </div>
                    <div className="sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        aria-label="Remove module"
                        onClick={() => setCurriculumForm(curriculumForm.filter((_, i) => i !== idx))}
                        className="h-9 w-9 inline-flex items-center justify-center rounded-[4px] text-[#9f2323] hover:bg-[#fff0f0] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[12px] font-medium text-[#515866] mb-1">Summary</label>
                      <textarea
                        rows={2}
                        value={mod.summary}
                        onChange={(e) => {
                          const next = [...curriculumForm];
                          next[idx] = { ...mod, summary: e.target.value };
                          setCurriculumForm(next);
                        }}
                        className="w-full rounded-[4px] border border-[#cfd6e4] px-3 py-2 text-[14px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-[#515866] mb-1">Practical Exercise</label>
                      <textarea
                        rows={2}
                        value={mod.practicalLab}
                        onChange={(e) => {
                          const next = [...curriculumForm];
                          next[idx] = { ...mod, practicalLab: e.target.value };
                          setCurriculumForm(next);
                        }}
                        className="w-full rounded-[4px] border border-[#cfd6e4] px-3 py-2 text-[14px]"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: SCHEDULE */}
        {activeTab === 'schedule' && (
          <div className="mt-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-[14px] text-[#515866]">
                Edit timetable entries for May 8 and May 9, 2027.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setScheduleForm([
                      ...scheduleForm,
                      {
                        id: `sch-${Date.now()}`,
                        day: 1,
                        order: scheduleForm.length + 1,
                        timeRange: '16:30 – 17:00',
                        session: 'New Session',
                        description: 'Session description.',
                        facilitator: 'TBC',
                        isBreak: false,
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#dfe3ec] bg-white px-3.5 py-2 text-[13.5px] font-medium text-[#171622] hover:bg-[#ebeef4] cursor-pointer"
                >
                  <Plus className="h-4 w-4" /> Add Row
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    void authedPut('/api/admin/schedule', { schedule: scheduleForm }, 'Schedule saved.')
                  }
                  className="rounded-[4px] bg-[#3f80c1] px-5 py-2 text-[14px] font-semibold text-white hover:bg-[#326ea9] disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Schedule'}
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {scheduleForm.map((row, idx) => (
                <div key={row.id} className="rounded-[6px] border border-[#dfe3ec] bg-white p-4 grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
                  <select
                    value={row.day}
                    onChange={(e) => {
                      const next = [...scheduleForm];
                      next[idx] = { ...row, day: Number(e.target.value) === 2 ? 2 : 1 };
                      setScheduleForm(next);
                    }}
                    className="lg:col-span-1 rounded-[4px] border border-[#cfd6e4] px-2 py-2 text-[13.5px]"
                  >
                    <option value={1}>D1</option>
                    <option value={2}>D2</option>
                  </select>
                  <input
                    type="text"
                    value={row.timeRange}
                    onChange={(e) => {
                      const next = [...scheduleForm];
                      next[idx] = { ...row, timeRange: e.target.value };
                      setScheduleForm(next);
                    }}
                    className="lg:col-span-2 rounded-[4px] border border-[#cfd6e4] px-2.5 py-2 text-[13.5px] font-mono"
                    placeholder="09:00 – 10:00"
                  />
                  <input
                    type="text"
                    value={row.session}
                    onChange={(e) => {
                      const next = [...scheduleForm];
                      next[idx] = { ...row, session: e.target.value };
                      setScheduleForm(next);
                    }}
                    className="lg:col-span-3 rounded-[4px] border border-[#cfd6e4] px-2.5 py-2 text-[13.5px]"
                    placeholder="Session title"
                  />
                  <input
                    type="text"
                    value={row.description}
                    onChange={(e) => {
                      const next = [...scheduleForm];
                      next[idx] = { ...row, description: e.target.value };
                      setScheduleForm(next);
                    }}
                    className="lg:col-span-3 rounded-[4px] border border-[#cfd6e4] px-2.5 py-2 text-[13.5px]"
                    placeholder="Description"
                  />
                  <input
                    type="text"
                    value={row.facilitator}
                    onChange={(e) => {
                      const next = [...scheduleForm];
                      next[idx] = { ...row, facilitator: e.target.value };
                      setScheduleForm(next);
                    }}
                    className="lg:col-span-2 rounded-[4px] border border-[#cfd6e4] px-2.5 py-2 text-[13.5px]"
                    placeholder="Facilitator"
                  />
                  <div className="lg:col-span-1 flex items-center justify-end gap-1">
                    <button
                      type="button"
                      aria-label="Delete schedule row"
                      onClick={() => setScheduleForm(scheduleForm.filter((_, i) => i !== idx))}
                      className="h-9 w-9 inline-flex items-center justify-center rounded-[4px] text-[#9f2323] hover:bg-[#fff0f0] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: INSTRUCTORS */}
        {activeTab === 'instructors' && (
          <div className="mt-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-[14px] text-[#515866]">
                Update the five instructor and mentor profiles once confirmed.
              </p>
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  void authedPut('/api/admin/instructors', { instructors: instructorsForm }, 'Instructors saved.')
                }
                className="rounded-[4px] bg-[#3f80c1] px-5 py-2 text-[14px] font-semibold text-white hover:bg-[#326ea9] disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Instructors'}
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {instructorsForm.map((ins, idx) => (
                <div key={ins.id} className="rounded-[6px] border border-[#dfe3ec] bg-white p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[15px] font-semibold text-[#171622]">Slot {idx + 1}</h3>
                    <label className="inline-flex items-center gap-1.5 text-[13px] text-[#515866] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={ins.isPlaceholder}
                        onChange={(e) => {
                          const next = [...instructorsForm];
                          next[idx] = { ...ins, isPlaceholder: e.target.checked };
                          setInstructorsForm(next);
                        }}
                        className="accent-[#3f80c1]"
                      />
                      Placeholder
                    </label>
                  </div>
                  <input
                    type="text"
                    value={ins.name}
                    placeholder="Full name"
                    onChange={(e) => {
                      const next = [...instructorsForm];
                      next[idx] = { ...ins, name: e.target.value };
                      setInstructorsForm(next);
                    }}
                    className="w-full rounded-[4px] border border-[#cfd6e4] px-3 py-2 text-[14px]"
                  />
                  <input
                    type="text"
                    value={ins.title}
                    placeholder="Professional title"
                    onChange={(e) => {
                      const next = [...instructorsForm];
                      next[idx] = { ...ins, title: e.target.value };
                      setInstructorsForm(next);
                    }}
                    className="w-full rounded-[4px] border border-[#cfd6e4] px-3 py-2 text-[14px]"
                  />
                  <textarea
                    rows={2}
                    value={ins.bio}
                    placeholder="Short biography"
                    onChange={(e) => {
                      const next = [...instructorsForm];
                      next[idx] = { ...ins, bio: e.target.value };
                      setInstructorsForm(next);
                    }}
                    className="w-full rounded-[4px] border border-[#cfd6e4] px-3 py-2 text-[14px]"
                  />
                  <input
                    type="text"
                    value={ins.skills.join(', ')}
                    placeholder="Skills (comma-separated)"
                    onChange={(e) => {
                      const next = [...instructorsForm];
                      next[idx] = {
                        ...ins,
                        skills: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      };
                      setInstructorsForm(next);
                    }}
                    className="w-full rounded-[4px] border border-[#cfd6e4] px-3 py-2 text-[14px]"
                  />
                  <input
                    type="url"
                    value={ins.photoUrl}
                    placeholder="Photo URL (https://...)"
                    onChange={(e) => {
                      const next = [...instructorsForm];
                      next[idx] = { ...ins, photoUrl: e.target.value };
                      setInstructorsForm(next);
                    }}
                    className="w-full rounded-[4px] border border-[#cfd6e4] px-3 py-2 text-[14px]"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: FAQS */}
        {activeTab === 'faqs' && (
          <div className="mt-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-[14px] text-[#515866]">Add, edit, or remove frequently asked questions.</p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setFaqsForm([
                      ...faqsForm,
                      {
                        id: `faq-${Date.now()}`,
                        order: faqsForm.length + 1,
                        question: 'New question?',
                        answer: 'Answer goes here.',
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#dfe3ec] bg-white px-3.5 py-2 text-[13.5px] font-medium text-[#171622] hover:bg-[#ebeef4] cursor-pointer"
                >
                  <Plus className="h-4 w-4" /> Add FAQ
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void authedPut('/api/admin/faqs', { faqs: faqsForm }, 'FAQs saved.')}
                  className="rounded-[4px] bg-[#3f80c1] px-5 py-2 text-[14px] font-semibold text-white hover:bg-[#326ea9] disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save FAQs'}
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {faqsForm.map((faq, idx) => (
                <div key={faq.id} className="rounded-[6px] border border-[#dfe3ec] bg-white p-5 space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) => {
                        const next = [...faqsForm];
                        next[idx] = { ...faq, question: e.target.value };
                        setFaqsForm(next);
                      }}
                      className="flex-1 rounded-[4px] border border-[#cfd6e4] px-3 py-2 text-[14.5px] font-medium"
                    />
                    <button
                      type="button"
                      aria-label="Delete FAQ"
                      onClick={() => setFaqsForm(faqsForm.filter((_, i) => i !== idx))}
                      className="h-10 w-10 inline-flex items-center justify-center rounded-[4px] text-[#9f2323] hover:bg-[#fff0f0] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={faq.answer}
                    onChange={(e) => {
                      const next = [...faqsForm];
                      next[idx] = { ...faq, answer: e.target.value };
                      setFaqsForm(next);
                    }}
                    className="w-full rounded-[4px] border border-[#cfd6e4] px-3 py-2 text-[14px]"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: MESSAGES */}
        {activeTab === 'messages' && (
          <div className="mt-6 rounded-[6px] border border-[#dfe3ec] bg-white divide-y divide-[#dfe3ec]">
            {messagesLoading ? (
              <p className="p-8 text-[15px] text-[#515866]">Loading messages...</p>
            ) : messages.length === 0 ? (
              <p className="p-8 text-[15px] text-[#515866]">No contact messages have been received yet.</p>
            ) : (
              messages.map((msg) => (
                <article key={msg.id} className={`p-6 ${msg.isRead ? 'bg-white' : 'bg-[#f6f9fd]'}`}>
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <h3 className="text-[16px] font-semibold text-[#171622]">{msg.subject}</h3>
                      <p className="mt-0.5 text-[13.5px] text-[#515866]">
                        {msg.name} ·{' '}
                        <a href={`mailto:${msg.email}`} className="text-[#3f80c1] hover:underline">
                          {msg.email}
                        </a>{' '}
                        · {new Date(msg.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void toggleMessageRead(msg)}
                        className="rounded-[4px] border border-[#dfe3ec] bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#171622] hover:bg-[#f4f5f8] cursor-pointer"
                      >
                        {msg.isRead ? 'Mark Unread' : 'Mark Read'}
                      </button>
                      <button
                        type="button"
                        aria-label="Delete message"
                        onClick={() => void deleteMessage(msg.id)}
                        className="h-8 w-8 inline-flex items-center justify-center rounded-[4px] text-[#9f2323] hover:bg-[#fff0f0] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-3 text-[14.5px] leading-[1.65] text-[#353a46] whitespace-pre-wrap">
                    {msg.message}
                  </p>
                </article>
              ))
            )}
          </div>
        )}
      </div>
    </main>
  );
}
