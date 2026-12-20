import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { EventSettings } from '../types.ts';
import { safeExternalUrl } from '../utils/url.ts';
import { BrandLogo } from './BrandLogo.tsx';

interface NavbarProps {
  settings: EventSettings;
  onNavigate: (path: string, hash?: string) => void;
  onRegisterClick: () => void;
}

const NAV_LINKS = [
  { label: 'About', hash: '#about' },
  { label: 'Curriculum', hash: '#curriculum' },
  { label: 'Schedule', hash: '#schedule' },
  { label: 'FAQ', hash: '#faq' },
  { label: 'Contact', hash: '#contact' },
];

export function Navbar({ settings, onNavigate, onRegisterClick }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const regUrl = settings.registrationOpen ? safeExternalUrl(settings.registrationUrl) : null;

  const handleNav = (path: string, hash?: string) => {
    setMobileOpen(false);
    onNavigate(path, hash);
  };

  return (
    <header className="sticky top-0 z-40 h-[68px] w-full bg-white/95 backdrop-blur-sm border-b border-[#dfe3ec]">
      <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand mark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNav('/');
          }}
          aria-label="ALITETECH Python Beginners Workshop 2027 Home"
          className="inline-flex items-center whitespace-nowrap shrink-0 py-1"
        >
          <BrandLogo variant="light" />
        </a>

        {/* Zone 2: Primary navigation links (5 concise single-line links) */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-[15px] font-medium text-[#515866]"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.hash}
              href={`/${item.hash}`}
              onClick={(e) => {
                e.preventDefault();
                handleNav('/', item.hash);
              }}
              className="whitespace-nowrap shrink-0 py-1 transition-colors duration-150 hover:text-[#171622]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          {regUrl ? (
            <a
              href={regUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center justify-center rounded-[4px] bg-[#3f80c1] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors duration-150 hover:bg-[#326ea9] whitespace-nowrap shrink-0"
            >
              Register for Free
            </a>
          ) : (
            <button
              type="button"
              onClick={onRegisterClick}
              className="hidden sm:inline-flex items-center justify-center rounded-[4px] bg-[#3f80c1] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors duration-150 hover:bg-[#326ea9] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Register for Free
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex md:hidden h-11 w-11 items-center justify-center rounded-[4px] text-[#171622] hover:bg-[#f4f5f8] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="md:hidden border-b border-[#dfe3ec] bg-white shadow-sm">
          <nav aria-label="Mobile navigation" className="mx-auto max-w-[1200px] px-4 py-4 flex flex-col gap-1">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                handleNav('/');
              }}
              className="py-3 px-2 text-[15px] font-medium text-[#171622] hover:bg-[#f4f5f8] rounded-[4px]"
            >
              Home
            </a>
            {NAV_LINKS.map((item) => (
              <a
                key={item.hash}
                href={`/${item.hash}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav('/', item.hash);
                }}
                className="py-3 px-2 text-[15px] font-medium text-[#171622] hover:bg-[#f4f5f8] rounded-[4px]"
              >
                {item.label}
              </a>
            ))}
            <a
              href="/code-of-conduct"
              onClick={(e) => {
                e.preventDefault();
                handleNav('/code-of-conduct');
              }}
              className="py-3 px-2 text-[15px] font-medium text-[#515866] hover:bg-[#f4f5f8] rounded-[4px]"
            >
              Code of Conduct
            </a>
            <div className="pt-3 mt-2 border-t border-[#dfe3ec]">
              {regUrl ? (
                <a
                  href={regUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="flex w-full items-center justify-center rounded-[4px] bg-[#3f80c1] px-5 py-3 text-[15px] font-semibold text-white hover:bg-[#326ea9]"
                >
                  Register for Free
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onRegisterClick();
                  }}
                  className="flex w-full items-center justify-center rounded-[4px] bg-[#3f80c1] px-5 py-3 text-[15px] font-semibold text-white hover:bg-[#326ea9] cursor-pointer"
                >
                  Register for Free
                </button>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
