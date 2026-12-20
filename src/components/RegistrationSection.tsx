import { ArrowUpRight } from 'lucide-react';
import type { EventSettings } from '../types.ts';
import { safeExternalUrl } from '../utils/url.ts';

interface RegistrationSectionProps {
  settings: EventSettings;
  onRegisterClick: () => void;
  onOpenCodeOfConduct: () => void;
}

export function RegistrationSection({
  settings,
  onRegisterClick,
  onOpenCodeOfConduct,
}: RegistrationSectionProps) {
  const regUrl = settings.registrationOpen ? safeExternalUrl(settings.registrationUrl) : null;
  const whatsappUrl = safeExternalUrl(settings.whatsappGroupUrl);

  return (
    <section id="register" className="w-full bg-[#171622] text-white py-20 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-8">
            <h2 className="text-[clamp(1.85rem,3.6vw,2.85rem)] font-bold leading-[1.12] tracking-[-0.02em] text-white">
              Ready to Start Your Python Journey?
            </h2>
            <p className="mt-5 text-[16.5px] leading-[1.65] text-[#cbd1de] max-w-[60ch]">
              Secure your place at the {settings.eventName}. Registration is completely free, but
              spaces are limited.
            </p>

            {/* Unboxed summary details */}
            <dl className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-6 pt-7 border-t border-white/15">
              <div>
                <dt className="text-[12.5px] text-[#a9b1c2]">Expected Spaces</dt>
                <dd className="mt-1 font-display text-[19px] font-semibold text-white tabular-nums">
                  {settings.expectedParticipants} Participants
                </dd>
              </div>
              <div>
                <dt className="text-[12.5px] text-[#a9b1c2]">Fee</dt>
                <dd className="mt-1 font-display text-[19px] font-semibold text-white">
                  {settings.registrationFeeLabel} Registration
                </dd>
              </div>
              <div>
                <dt className="text-[12.5px] text-[#a9b1c2]">Dates</dt>
                <dd className="mt-1 font-display text-[19px] font-semibold text-white tabular-nums">
                  {settings.dateLabel}
                </dd>
              </div>
              <div>
                <dt className="text-[12.5px] text-[#a9b1c2]">Venue</dt>
                <dd className="mt-1 font-display text-[19px] font-semibold text-white">
                  FUT Minna (In-person)
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-4 flex flex-col items-start lg:items-end gap-4">
            {regUrl ? (
              <a
                href={regUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-[4px] bg-[#3f80c1] px-7 py-3.5 text-[15.5px] font-semibold text-white transition-colors duration-150 hover:bg-[#326ea9] whitespace-nowrap shrink-0"
              >
                <span>Register Now – It&apos;s Free</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : (
              <button
                type="button"
                onClick={onRegisterClick}
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-[4px] bg-[#3f80c1] px-7 py-3.5 text-[15.5px] font-semibold text-white transition-colors duration-150 hover:bg-[#326ea9] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Register Now – It&apos;s Free</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-[4px] border border-white/25 bg-white/5 px-6 py-2.5 text-[14px] font-semibold text-white transition-colors duration-150 hover:bg-white/15 whitespace-nowrap shrink-0"
              >
                <span>Join WhatsApp Group</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}

            <p className="text-[13.5px] text-[#b4bccd] lg:text-right leading-[1.6]">
              Opens the official Google Forms registration page in a new tab.
              <br />
              All attendees agree to our{' '}
              <a
                href="/code-of-conduct"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenCodeOfConduct();
                }}
                className="text-white underline underline-offset-4 decoration-white/40 hover:decoration-white"
              >
                Code of Conduct
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
