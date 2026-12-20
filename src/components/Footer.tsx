import type { EventSettings } from '../types.ts';
import { safeExternalUrl, telHref } from '../utils/url.ts';
import { BrandLogo } from './BrandLogo.tsx';

interface FooterProps {
  settings: EventSettings;
  onNavigate: (path: string, hash?: string) => void;
}

export function Footer({ settings, onNavigate }: FooterProps) {
  const socials = [
    { label: 'X', href: safeExternalUrl(settings.socialLinks.x) },
    { label: 'LinkedIn', href: safeExternalUrl(settings.socialLinks.linkedin) },
    { label: 'Instagram', href: safeExternalUrl(settings.socialLinks.instagram) },
    { label: 'GitHub', href: safeExternalUrl(settings.socialLinks.github) },
    { label: 'YouTube', href: safeExternalUrl(settings.socialLinks.youtube) },
  ].filter((item): item is { label: string; href: string } => Boolean(item.href));
  const phoneLink = telHref(settings.contactPhone);
  const whatsappUrl = safeExternalUrl(settings.whatsappGroupUrl);

  return (
    <footer className="w-full bg-[#171622] text-white border-t border-white/10">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
          <div className="md:col-span-5">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              aria-label="ALITETECH Home"
              className="inline-block"
            >
              <BrandLogo variant="dark" />
            </a>
            <p className="mt-5 text-[15px] leading-[1.65] text-[#c5cbd8] max-w-sm">
              {settings.eventName}. Promoting practical Python programming, digital literacy, and
              accessible technology education in Nigeria.
            </p>
            <p className="mt-4 text-[14px] text-[#a7aec0]">
              {settings.locationName}, {settings.locationCity}
            </p>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-[14px] font-semibold text-white mb-4">Workshop</h3>
            <ul className="space-y-2.5 text-[14px] text-[#c5cbd8]">
              {[
                { label: 'About', hash: '#about' },
                { label: 'Outcomes', hash: '#outcomes' },
                { label: 'Curriculum', hash: '#curriculum' },
                { label: 'Schedule', hash: '#schedule' },
                { label: 'Instructors', hash: '#instructors' },
              ].map((link) => (
                <li key={link.hash}>
                  <a
                    href={`/${link.hash}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/', link.hash);
                    }}
                    className="hover:text-white transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-[14px] font-semibold text-white mb-4">Information</h3>
            <ul className="space-y-2.5 text-[14px] text-[#c5cbd8]">
              <li>
                <a
                  href="/#faq"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/', '#faq');
                  }}
                  className="hover:text-white transition-colors"
                >
                  FAQ
                </a>
              </li>
              <li>
                <a
                  href="/code-of-conduct"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/code-of-conduct');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Code of Conduct
                </a>
              </li>
              <li>
                <a
                  href="/#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/', '#contact');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Contact
                </a>
              </li>
              <li>
                <a
                  href="/admin"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/admin');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Event Admin
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-[14px] font-semibold text-white mb-4">Organiser Contact</h3>
            <p className="text-[14px] text-[#c5cbd8]">
              <a
                href={`mailto:${settings.contactEmail}`}
                className="hover:text-white underline underline-offset-4 decoration-white/30"
              >
                {settings.contactEmail}
              </a>
            </p>
            {phoneLink && (
              <p className="mt-2 text-[14px] text-[#c5cbd8]">
                <a
                  href={phoneLink}
                  className="hover:text-white underline underline-offset-4 decoration-white/30 tabular-nums"
                >
                  {settings.contactPhone}
                </a>
              </p>
            )}
            {whatsappUrl && (
              <p className="mt-2 text-[14px] text-[#c5cbd8]">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white underline underline-offset-4 decoration-white/30"
                >
                  Join WhatsApp Group
                </a>
              </p>
            )}
            <p className="mt-3 text-[14px] text-[#a7aec0]">
              {settings.dateLabel} · {settings.registrationFeeLabel} Registration
            </p>

            {socials.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-[14px] text-[#c5cbd8]">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[13px] text-[#a7aec0]">
          <p>&copy; 2027 {settings.organizer}. All rights reserved.</p>
          <p>Learn Python. Build Possibilities.</p>
        </div>
      </div>
    </footer>
  );
}
