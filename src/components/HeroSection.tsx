import { ArrowRight, Play, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import type { EventSettings } from '../types.ts';
import { safeExternalUrl } from '../utils/url.ts';

interface HeroSectionProps {
  settings: EventSettings;
  onExploreCurriculum: () => void;
  onRegisterClick: () => void;
}

interface PythonSample {
  id: string;
  label: string;
  filename: string;
  lines: Array<{ num: number; code: string; tone?: 'comment' | 'keyword' | 'string' | 'normal' }>;
  output: string[];
}

const PYTHON_SAMPLES: PythonSample[] = [
  {
    id: 'welcome',
    label: 'First Script',
    filename: 'hello_minna.py',
    lines: [
      { num: 1, code: '# Day 1: Variables and formatted strings', tone: 'comment' },
      { num: 2, code: 'workshop = "ALITETECH Python 2027"', tone: 'normal' },
      { num: 3, code: 'venue = "Engineering Library, FUT Minna"', tone: 'normal' },
      { num: 4, code: 'seats = 30', tone: 'normal' },
      { num: 5, code: '', tone: 'normal' },
      { num: 6, code: 'print(f"Welcome to {workshop}")', tone: 'normal' },
      { num: 7, code: 'print(f"Venue: {venue} ({seats} seats)")', tone: 'normal' },
    ],
    output: [
      '$ python3 hello_minna.py',
      'Welcome to ALITETECH Python 2027',
      'Venue: Engineering Library, FUT Minna (30 seats)',
    ],
  },
  {
    id: 'grades',
    label: 'Conditionals',
    filename: 'score_check.py',
    lines: [
      { num: 1, code: '# Day 1: Operators and if / elif / else', tone: 'comment' },
      { num: 2, code: 'def grade(score):', tone: 'keyword' },
      { num: 3, code: '    if score >= 70:', tone: 'keyword' },
      { num: 4, code: '        return "A — Distinction"', tone: 'string' },
      { num: 5, code: '    elif score >= 60:', tone: 'keyword' },
      { num: 6, code: '        return "B — Credit"', tone: 'string' },
      { num: 7, code: '    return "Keep practicing"', tone: 'string' },
      { num: 8, code: '', tone: 'normal' },
      { num: 9, code: 'print("Score 78:", grade(78))', tone: 'normal' },
    ],
    output: [
      '$ python3 score_check.py',
      'Score 78: A — Distinction',
    ],
  },
  {
    id: 'expenses',
    label: 'Capstone',
    filename: 'expense_sum.py',
    lines: [
      { num: 1, code: '# Day 2: Dictionaries and loops', tone: 'comment' },
      { num: 2, code: 'items = {"Notebook": 1500, "Pen": 400, "Lunch": 2200}', tone: 'normal' },
      { num: 3, code: 'total = sum(items.values())', tone: 'normal' },
      { num: 4, code: '', tone: 'normal' },
      { num: 5, code: 'for name, price in items.items():', tone: 'keyword' },
      { num: 6, code: '    print(f"{name:<10} NGN {price:,}")', tone: 'normal' },
      { num: 7, code: 'print(f"Total      NGN {total:,}")', tone: 'normal' },
    ],
    output: [
      '$ python3 expense_sum.py',
      'Notebook   NGN 1,500',
      'Pen        NGN 400',
      'Lunch      NGN 2,200',
      'Total      NGN 4,100',
    ],
  },
];

export function HeroSection({ settings, onExploreCurriculum, onRegisterClick }: HeroSectionProps) {
  const [selectedId, setSelectedId] = useState<string>(PYTHON_SAMPLES[0].id);
  const [hasRun, setHasRun] = useState<boolean>(true);
  const regUrl = settings.registrationOpen ? safeExternalUrl(settings.registrationUrl) : null;

  const activeSample = PYTHON_SAMPLES.find((s) => s.id === selectedId) ?? PYTHON_SAMPLES[0];

  const handleSelect = (id: string) => {
    setSelectedId(id);
    setHasRun(false);
  };

  return (
    <section id="home" className="w-full bg-white border-b border-[#dfe3ec]">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 pt-12 pb-10 sm:pt-16 sm:pb-14 lg:pt-20 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left content column */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-[14px] font-medium text-[#3f80c1] tracking-normal mb-4">
              {settings.organizer} · {settings.theme}
            </p>

            <h1 className="text-[clamp(2.25rem,4.5vw,3.75rem)] font-bold leading-[1.06] tracking-[-0.025em] text-[#171622] max-w-xl">
              Your Python Journey Starts Here.
            </h1>

            <p className="mt-6 text-[16px] sm:text-[17px] leading-[1.65] text-[#515866] max-w-[58ch]">
              Discover the world of programming through practical, hands-on Python training. Join ALITETECH
              for a beginner-friendly workshop designed to help you move from zero programming experience
              to building your first Python projects.
            </p>

            {/* Unboxed metadata row with typographic separators */}
            <div className="mt-6 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[14px] font-medium text-[#171622]">
              <span>{settings.dateLabel}</span>
              <span aria-hidden="true" className="text-[#9aa3b2]">·</span>
              <span>FUT Minna, Niger State</span>
              <span aria-hidden="true" className="text-[#9aa3b2]">·</span>
              <span>Physical Workshop</span>
              <span aria-hidden="true" className="text-[#9aa3b2]">·</span>
              <span>Free Registration</span>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-3.5">
              {regUrl ? (
                <a
                  href={regUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-[4px] bg-[#3f80c1] px-6 py-3 text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-[#326ea9] whitespace-nowrap shrink-0"
                >
                  <span>Register for Free</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={onRegisterClick}
                  className="inline-flex items-center justify-center gap-2 rounded-[4px] bg-[#3f80c1] px-6 py-3 text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-[#326ea9] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Register for Free</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                onClick={onExploreCurriculum}
                className="inline-flex items-center justify-center rounded-[4px] border border-[#dfe3ec] bg-white px-6 py-3 text-[15px] font-semibold text-[#171622] transition-colors duration-150 hover:bg-[#f4f5f8] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore Curriculum
              </button>
            </div>
          </div>

          {/* Right focal visual: Interactive beginner Python lesson preview */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="flex h-full flex-col rounded-[6px] bg-[#171622] text-white border border-[#2a293d] overflow-hidden">
              {/* Editor header bar */}
              <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
                <div className="flex items-center gap-1" role="tablist" aria-label="Python example scripts">
                  {PYTHON_SAMPLES.map((sample) => {
                    const active = sample.id === activeSample.id;
                    return (
                      <button
                        key={sample.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => handleSelect(sample.id)}
                        className={`rounded-[3px] px-2.5 py-1 text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#3f80c1] text-white'
                            : 'text-[#c2c7d4] hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        {sample.label}
                      </button>
                    );
                  })}
                </div>

                <span className="hidden sm:inline font-mono text-[12px] text-[#a6adbd] whitespace-nowrap shrink-0">
                  {activeSample.filename}
                </span>
              </div>

              {/* Code body */}
              <div className="flex-1 overflow-x-auto px-4 py-5 font-mono text-[13px] leading-[1.7]">
                {activeSample.lines.map((line) => (
                  <div key={line.num} className="flex gap-4 whitespace-pre">
                    <span className="w-4 text-right text-[#6b7285] select-none tabular-nums">
                      {line.num}
                    </span>
                    <span
                      className={
                        line.tone === 'comment'
                          ? 'text-[#8ea1b8]'
                          : line.tone === 'keyword'
                          ? 'text-[#89b9ea]'
                          : line.tone === 'string'
                          ? 'text-[#d9e7f5]'
                          : 'text-[#f2f4f8]'
                      }
                    >
                      {line.code || ' '}
                    </span>
                  </div>
                ))}
              </div>

              {/* Interactive Run bar & Output */}
              <div className="border-t border-white/10 bg-[#12111b] px-4 py-3.5">
                <div className="flex items-center justify-between gap-3 mb-2.5">
                  <span className="text-[12px] font-medium text-[#b5bccb]">
                    Sample Output Preview
                  </span>
                  <button
                    type="button"
                    onClick={() => setHasRun(true)}
                    className="inline-flex items-center gap-1.5 rounded-[3px] bg-white/10 px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#3f80c1] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {hasRun ? (
                      <>
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Run Again</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Run Example</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="font-mono text-[12.5px] leading-[1.6] text-[#c7d9ec] min-h-[72px]">
                  {hasRun ? (
                    activeSample.output.map((outLine, idx) => (
                      <div
                        key={idx}
                        className={idx === 0 ? 'text-[#8b93a7]' : 'text-[#eaf2fb]'}
                      >
                        {outLine}
                      </div>
                    ))
                  ) : (
                    <div className="text-[#8b93a7]">
                      Click "Run Example" to inspect the terminal output for {activeSample.filename}.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column facts strip below the hero split */}
        <dl className="mt-12 lg:mt-14 grid grid-cols-2 lg:grid-cols-4 border-t border-[#dfe3ec] pt-8 gap-x-8 gap-y-6">
          <div>
            <dt className="text-[13px] font-medium text-[#515866]">Event Dates</dt>
            <dd className="mt-1 font-display text-[22px] sm:text-[24px] font-bold text-[#171622] tabular-nums">
              {settings.dateLabel}
            </dd>
          </div>
          <div>
            <dt className="text-[13px] font-medium text-[#515866]">Participant Capacity</dt>
            <dd className="mt-1 font-display text-[22px] sm:text-[24px] font-bold text-[#171622] tabular-nums">
              {settings.expectedParticipants} Spaces
            </dd>
          </div>
          <div>
            <dt className="text-[13px] font-medium text-[#515866]">Teaching Team</dt>
            <dd className="mt-1 font-display text-[22px] sm:text-[24px] font-bold text-[#171622] tabular-nums">
              {settings.instructorCount} Instructors &amp; Mentors
            </dd>
          </div>
          <div>
            <dt className="text-[13px] font-medium text-[#515866]">Registration Fee</dt>
            <dd className="mt-1 font-display text-[22px] sm:text-[24px] font-bold text-[#3f80c1]">
              {settings.registrationFeeLabel}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
