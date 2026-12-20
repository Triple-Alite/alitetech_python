import { ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import type { EventSettings } from '../types.ts';
import { safeExternalUrl, telHref } from '../utils/url.ts';

interface ContactSectionProps {
  settings: EventSettings;
  onOpenCodeOfConduct: () => void;
}

export function ContactSection({ settings, onOpenCodeOfConduct }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const mapsUrl = safeExternalUrl(settings.googleMapsUrl);
  const phoneLink = telHref(settings.contactPhone);
  const whatsappUrl = safeExternalUrl(settings.whatsappGroupUrl);
  const socials = [
    { label: 'X (Twitter)', href: safeExternalUrl(settings.socialLinks.x) },
    { label: 'LinkedIn', href: safeExternalUrl(settings.socialLinks.linkedin) },
    { label: 'Instagram', href: safeExternalUrl(settings.socialLinks.instagram) },
    { label: 'GitHub', href: safeExternalUrl(settings.socialLinks.github) },
    { label: 'YouTube', href: safeExternalUrl(settings.socialLinks.youtube) },
  ].filter((item): item is { label: string; href: string } => Boolean(item.href));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitted(false);

    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (subject.trim().length < 3) {
      setError('Please provide a short subject.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please write at least 10 characters in your message.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
          website,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Could not send your message. Please try again.');
        return;
      }
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setError('Network error while sending message. Please email us directly.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="w-full bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Contact Details */}
          <div className="lg:col-span-5">
            <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.15] tracking-[-0.02em] text-[#171622]">
              Contact {settings.organizer}
            </h2>
            <p className="mt-4 text-[16px] leading-[1.65] text-[#515866]">
              Have a question about the workshop, venue access, accessibility needs, or sponsoring
              learning materials? Send a message using the form or email us directly.
            </p>

            <div className="mt-8 space-y-5 border-t border-[#dfe3ec] pt-7 text-[15px]">
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-[#3f80c1] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#171622]">Email</p>
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="text-[#3f80c1] hover:underline"
                  >
                    {settings.contactEmail}
                  </a>
                </div>
              </div>

              {phoneLink && (
                <div className="flex items-start gap-3">
                  <Phone className="h-5 w-5 text-[#3f80c1] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#171622]">Phone</p>
                    <a
                      href={phoneLink}
                      className="text-[#3f80c1] hover:underline tabular-nums"
                    >
                      {settings.contactPhone}
                    </a>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3">
                <MessageCircle className="h-5 w-5 text-[#3f80c1] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#171622]">WhatsApp Community</p>
                  {whatsappUrl ? (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[#3f80c1] hover:underline"
                    >
                      <span>Join WhatsApp Group</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <p className="mt-0.5 text-[13.5px] text-[#6d7688]">
                      Official WhatsApp group link will be posted here once available.
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-[#3f80c1] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#171622]">Workshop Venue</p>
                  <p className="text-[#515866] leading-[1.6]">
                    {settings.locationName}
                    <br />
                    {settings.locationCity}
                  </p>
                  {mapsUrl ? (
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1.5 text-[14px] font-medium text-[#3f80c1] hover:underline"
                    >
                      <span>Open in Google Maps</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <p className="mt-1 text-[13px] text-[#6d7688]">
                      Verified Google Maps directions link will be posted once confirmed.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-[#dfe3ec]">
              <p className="text-[14px] font-semibold text-[#171622]">Social Channels</p>
              {socials.length > 0 ? (
                <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-[#3f80c1]">
                  {socials.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline"
                    >
                      {s.label}
                    </a>
                  ))}
                </div>
              ) : (
                <p className="mt-1.5 text-[14px] text-[#515866]">
                  Official social media links will be published here once confirmed by ALITETECH.
                </p>
              )}

              <p className="mt-5 text-[14px] text-[#515866]">
                To report an event safety or behaviour concern, review our{' '}
                <a
                  href="/code-of-conduct"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenCodeOfConduct();
                  }}
                  className="font-medium text-[#3f80c1] hover:underline"
                >
                  Code of Conduct
                </a>
                .
              </p>
            </div>
          </div>

          {/* Validated Contact Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-[6px] border border-[#dfe3ec] bg-[#f4f5f8] p-6 sm:p-8 space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="contact-name" className="block text-[14px] font-medium text-[#171622] mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-[4px] border border-[#cfd6e4] bg-white px-3.5 py-2.5 text-[15px] text-[#171622] placeholder:text-[#8690a2] focus:border-[#3f80c1]"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-[14px] font-medium text-[#171622] mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-[4px] border border-[#cfd6e4] bg-white px-3.5 py-2.5 text-[15px] text-[#171622] placeholder:text-[#8690a2] focus:border-[#3f80c1]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-[14px] font-medium text-[#171622] mb-1.5">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Question about the workshop"
                  className="w-full rounded-[4px] border border-[#cfd6e4] bg-white px-3.5 py-2.5 text-[15px] text-[#171622] placeholder:text-[#8690a2] focus:border-[#3f80c1]"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-[14px] font-medium text-[#171622] mb-1.5">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can the ALITETECH team help?"
                  className="w-full rounded-[4px] border border-[#cfd6e4] bg-white px-3.5 py-2.5 text-[15px] text-[#171622] placeholder:text-[#8690a2] focus:border-[#3f80c1] resize-y"
                />
              </div>

              {/* Visually hidden honeypot field */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              {error && (
                <p role="alert" className="rounded-[4px] border border-[#d64545]/40 bg-[#fff5f5] px-4 py-2.5 text-[14px] font-medium text-[#9f2323]">
                  {error}
                </p>
              )}

              {submitted && (
                <p role="status" className="rounded-[4px] border border-[#2f7d4d]/30 bg-[#f2fbf5] px-4 py-2.5 text-[14px] font-medium text-[#1d5b35]">
                  Thank you—your message has been sent to the {settings.organizer} organising team.
                </p>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <p className="text-[13px] text-[#515866]">
                  Messages are stored solely to respond to your enquiry.
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center rounded-[4px] bg-[#171622] px-6 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-[#3f80c1] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
