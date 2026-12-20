import { ArrowLeft, Mail, Phone } from 'lucide-react';
import type { EventSettings } from '../types.ts';
import { telHref } from '../utils/url.ts';

interface CodeOfConductPageProps {
  settings: EventSettings;
  onBackHome: () => void;
}

export function CodeOfConductPage({ settings, onBackHome }: CodeOfConductPageProps) {
  const phoneLink = telHref(settings.contactPhone);
  return (
    <main className="w-full bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-[820px] px-4 sm:px-6 lg:px-8">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onBackHome();
          }}
          className="inline-flex items-center gap-2 text-[14px] font-medium text-[#3f80c1] hover:underline mb-8"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Workshop Home</span>
        </a>

        <h1 className="text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.1] tracking-[-0.025em] text-[#171622]">
          Code of Conduct
        </h1>
        <p className="mt-4 text-[16.5px] leading-[1.65] text-[#515866]">
          Applies to all participants, instructors, mentors, volunteers, and organisers attending the{' '}
          {settings.eventName} at {settings.locationName}.
        </p>

        <div className="mt-12 space-y-10 border-t border-[#dfe3ec] pt-10 text-[15.5px] leading-[1.7] text-[#353a46]">
          <section>
            <h2 className="text-[22px] font-bold text-[#171622]">1. Our Commitment</h2>
            <p className="mt-3">
              {settings.organizer} is dedicated to providing a welcoming, safe, and respectful
              learning environment for everyone, regardless of age, gender, gender identity or
              expression, background, ethnicity, religion, disability, academic discipline, or prior
              programming experience. Every attendee deserves the freedom to ask beginner questions
              and learn at their own pace without intimidation or ridicule.
            </p>
          </section>

          <section>
            <h2 className="text-[22px] font-bold text-[#171622]">2. Expected Behaviour</h2>
            <ul className="mt-3 list-disc pl-5 space-y-2">
              <li>Treat fellow participants, mentors, library staff, and guests with patience and respect.</li>
              <li>Use clear, inclusive, and professional language during discussions, labs, and presentations.</li>
              <li>Respect personal boundaries, seating, shared equipment, and the rules of the Engineering Library.</li>
              <li>Give constructive feedback on code and beginner projects—critique ideas thoughtfully, never people.</li>
              <li>Listen attentively when others are asking questions or sharing their work.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-[22px] font-bold text-[#171622]">3. Zero Tolerance for Harassment</h2>
            <p className="mt-3">
              Harassment of any form is strictly prohibited during the workshop, breaks, and any
              official online communication channel associated with the event. Unacceptable behaviour
              includes:
            </p>
            <ul className="mt-3 list-disc pl-5 space-y-2">
              <li>Offensive, demeaning, or discriminatory verbal comments or written messages.</li>
              <li>Intimidation, deliberate disruption of teaching sessions, or persistent unwanted attention.</li>
              <li>Mocking someone&apos;s skill level, questions, laptop, or background.</li>
              <li>Inappropriate physical contact or sharing explicit or offensive imagery.</li>
              <li>Recording or photographing individuals after they have asked not to be recorded.</li>
            </ul>
            <p className="mt-3">
              Organisers may issue a warning or ask any person who violates this Code of Conduct to
              leave the workshop immediately.
            </p>
          </section>

          <section>
            <h2 className="text-[22px] font-bold text-[#171622]">4. Reporting Procedures</h2>
            <p className="mt-3">
              If you experience or witness unacceptable behaviour, or notice any situation that
              affects participant safety or inclusion, please report it right away using either of
              these channels:
            </p>
            <div className="mt-5 rounded-[6px] border border-[#dfe3ec] bg-[#f4f5f8] p-6 space-y-3">
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-[#3f80c1] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#171622]">Official Reporting Email</p>
                  <a
                    href={`mailto:${settings.contactEmail}?subject=Code%20of%20Conduct%20Report%20-%20Python%20Workshop%202027`}
                    className="text-[#3f80c1] hover:underline font-medium"
                  >
                    {settings.contactEmail}
                  </a>
                  <p className="mt-1 text-[14px] text-[#515866]">
                    Include the date/time, location within the venue, a brief description of what
                    happened, and any individuals involved or witnesses if you feel comfortable
                    sharing.
                  </p>
                </div>
              </div>
              {phoneLink && (
                <div className="flex items-start gap-3 pt-2 border-t border-[#dfe3ec]">
                  <Phone className="h-5 w-5 text-[#3f80c1] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#171622]">Organiser Phone Line</p>
                    <a
                      href={phoneLink}
                      className="text-[#3f80c1] hover:underline font-medium tabular-nums"
                    >
                      {settings.contactPhone}
                    </a>
                  </div>
                </div>
              )}
              <p className="text-[14.5px] text-[#353a46] pt-2 border-t border-[#dfe3ec]">
                <strong>In person during the workshop:</strong> Speak privately with any member of
                the {settings.organizer} organising team or an instructor at the check-in desk.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-[22px] font-bold text-[#171622]">5. How Organisers Will Respond</h2>
            <ol className="mt-3 list-decimal pl-5 space-y-2.5">
              <li>
                <strong>Confidentiality:</strong> Reports are handled discreetly and shared only
                with the organisers needed to address the issue safely.
              </li>
              <li>
                <strong>Prompt acknowledgement:</strong> In-person reports receive immediate
                attention; email reports are acknowledged promptly and reviewed before the next
                session whenever possible.
              </li>
              <li>
                <strong>Support first:</strong> Our immediate priority is ensuring the safety and
                well-being of the person raising the concern.
              </li>
              <li>
                <strong>Fair review and action:</strong> Organisers will review relevant details
                impartially and take appropriate action, ranging from a private conversation and
                warning to removal from the event.
              </li>
              <li>
                <strong>No retaliation:</strong> Retaliation against anyone who submits a report in
                good faith will not be tolerated.
              </li>
            </ol>
          </section>

          <section className="pt-8 border-t border-[#dfe3ec] text-[14px] text-[#515866]">
            <p>
              Questions about this Code of Conduct can be sent to{' '}
              <a href={`mailto:${settings.contactEmail}`} className="text-[#3f80c1] hover:underline">
                {settings.contactEmail}
              </a>
              . This policy may be updated before {settings.dateLabel} to reflect venue guidance.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
