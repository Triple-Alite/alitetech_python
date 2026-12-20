/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection.tsx';
import { AdminPage } from './components/AdminPage.tsx';
import { CodeOfConductPage } from './components/CodeOfConductPage.tsx';
import { ContactSection } from './components/ContactSection.tsx';
import { CurriculumSection } from './components/CurriculumSection.tsx';
import { FaqSection } from './components/FaqSection.tsx';
import { Footer } from './components/Footer.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { InstructorsSection } from './components/InstructorsSection.tsx';
import { Navbar } from './components/Navbar.tsx';
import { OutcomesSection } from './components/OutcomesSection.tsx';
import { RegistrationModal } from './components/RegistrationModal.tsx';
import { RegistrationSection } from './components/RegistrationSection.tsx';
import { ScheduleSection } from './components/ScheduleSection.tsx';
import { DEFAULT_WORKSHOP_DATA } from './defaultData.ts';
import type { WorkshopPayload } from './types.ts';

function normalizePath(pathname: string): string {
  if (pathname === '/code-of-conduct' || pathname === '/code-of-conduct/') return '/code-of-conduct';
  if (pathname === '/admin' || pathname === '/admin/') return '/admin';
  return '/';
}

export default function App() {
  const [data, setData] = useState<WorkshopPayload>(DEFAULT_WORKSHOP_DATA);
  const [currentPath, setCurrentPath] = useState<string>(() => normalizePath(window.location.pathname));
  const [regModalOpen, setRegModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/event')
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: WorkshopPayload | null) => {
        if (active && payload && payload.settings) {
          setData(payload);
        }
      })
      .catch(() => {
        // Keep bundled workshop defaults if API is momentarily unavailable.
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path: string, hash?: string) => {
    const normalized = normalizePath(path);
    const targetUrl = hash ? `${normalized}${hash}` : normalized;
    window.history.pushState({}, '', targetUrl);
    setCurrentPath(normalized);

    if (hash) {
      window.setTimeout(() => {
        const el = document.querySelector(hash);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleDataUpdated = useCallback((partial: Partial<WorkshopPayload>) => {
    setData((prev) => ({ ...prev, ...partial }));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#171622]">
      <Navbar
        settings={data.settings}
        onNavigate={navigate}
        onRegisterClick={() => setRegModalOpen(true)}
      />

      {currentPath === '/code-of-conduct' ? (
        <CodeOfConductPage
          settings={data.settings}
          onBackHome={() => navigate('/')}
        />
      ) : currentPath === '/admin' ? (
        <AdminPage
          data={data}
          onDataUpdated={handleDataUpdated}
          onBackHome={() => navigate('/')}
        />
      ) : (
        <main className="flex-1">
          <HeroSection
            settings={data.settings}
            onExploreCurriculum={() => navigate('/', '#curriculum')}
            onRegisterClick={() => setRegModalOpen(true)}
          />
          <AboutSection />
          <OutcomesSection outcomes={data.outcomes} />
          <CurriculumSection curriculum={data.curriculum} />
          <ScheduleSection settings={data.settings} schedule={data.schedule} />
          <InstructorsSection instructors={data.instructors} />
          <RegistrationSection
            settings={data.settings}
            onRegisterClick={() => setRegModalOpen(true)}
            onOpenCodeOfConduct={() => navigate('/code-of-conduct')}
          />
          <FaqSection faqs={data.faqs} />
          <ContactSection
            settings={data.settings}
            onOpenCodeOfConduct={() => navigate('/code-of-conduct')}
          />
        </main>
      )}

      <Footer settings={data.settings} onNavigate={navigate} />

      <RegistrationModal
        open={regModalOpen}
        settings={data.settings}
        onClose={() => setRegModalOpen(false)}
        onGoToAdmin={() => navigate('/admin')}
      />
    </div>
  );
}
