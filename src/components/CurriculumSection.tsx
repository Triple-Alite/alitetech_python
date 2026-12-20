import { useState } from 'react';
import type { CurriculumModule } from '../types.ts';
import { formatDurationHours } from '../utils/url.ts';

interface CurriculumSectionProps {
  curriculum: CurriculumModule[];
}

export function CurriculumSection({ curriculum }: CurriculumSectionProps) {
  const [activeDay, setActiveDay] = useState<1 | 2>(1);

  const dayModules = curriculum
    .filter((m) => m.day === activeDay)
    .sort((a, b) => a.order - b.order);

  const day1Minutes = curriculum
    .filter((m) => m.day === 1)
    .reduce((acc, m) => acc + m.durationMinutes, 0);
  const day2Minutes = curriculum
    .filter((m) => m.day === 2)
    .reduce((acc, m) => acc + m.durationMinutes, 0);

  const activeMinutes = activeDay === 1 ? day1Minutes : day2Minutes;

  return (
    <section id="curriculum" className="w-full bg-white py-20 sm:py-24 border-b border-[#dfe3ec]">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#dfe3ec]">
          <div className="max-w-2xl">
            <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.15] tracking-[-0.02em] text-[#171622]">
              Two-Day Workshop Curriculum
            </h2>
            <p className="mt-4 text-[16px] leading-[1.65] text-[#515866]">
              Each day delivers more than six hours of structured Python instruction combining short
              live explanations with guided coding labs.
            </p>
          </div>

          {/* Interactive Day Switcher */}
          <div
            role="tablist"
            aria-label="Workshop curriculum days"
            className="inline-flex rounded-[4px] bg-[#f4f5f8] p-1 border border-[#dfe3ec] self-start lg:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeDay === 1}
              onClick={() => setActiveDay(1)}
              className={`rounded-[3px] px-4 py-2 text-[14px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeDay === 1
                  ? 'bg-[#171622] text-white'
                  : 'text-[#515866] hover:text-[#171622]'
              }`}
            >
              Day 1 · May 8
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeDay === 2}
              onClick={() => setActiveDay(2)}
              className={`rounded-[3px] px-4 py-2 text-[14px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeDay === 2
                  ? 'bg-[#171622] text-white'
                  : 'text-[#515866] hover:text-[#171622]'
              }`}
            >
              Day 2 · May 9
            </button>
          </div>
        </div>

        {/* Summary line for active day */}
        <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-[#515866]">
          <span className="font-semibold text-[#171622]">
            {activeDay === 1 ? 'Day 1 — May 8, 2027' : 'Day 2 — May 9, 2027'}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{dayModules.length} modules</span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-[#3f80c1] tabular-nums">
            {formatDurationHours(activeMinutes)} of Python instruction
          </span>
        </div>

        {/* Module rows */}
        <div className="mt-6 divide-y divide-[#dfe3ec] border-t border-b border-[#dfe3ec]">
          {dayModules.length === 0 ? (
            <p className="py-10 text-[15px] text-[#515866]">
              No curriculum modules have been added for this day yet.
            </p>
          ) : (
            dayModules.map((mod, idx) => (
              <div
                key={mod.id}
                className="py-7 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start"
              >
                <div className="lg:col-span-3 flex lg:flex-col items-baseline justify-between lg:justify-start gap-2">
                  <span className="font-mono text-[13px] font-medium text-[#3f80c1] tabular-nums">
                    Module {idx + 1}
                  </span>
                  <span className="font-mono text-[13px] text-[#515866] tabular-nums">
                    {mod.durationMinutes} min ({formatDurationHours(mod.durationMinutes)})
                  </span>
                </div>

                <div className="lg:col-span-5">
                  <h3 className="text-[19px] font-semibold leading-[1.3] text-[#171622]">
                    {mod.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-[1.65] text-[#515866]">{mod.summary}</p>
                </div>

                <div className="lg:col-span-4 space-y-3 text-[14px]">
                  {mod.topics.length > 0 && (
                    <div>
                      <p className="font-medium text-[#171622] mb-1">Key Topics</p>
                      <p className="text-[#515866] leading-[1.6]">
                        {mod.topics.join(' · ')}
                      </p>
                    </div>
                  )}
                  {mod.practicalLab && (
                    <div>
                      <p className="font-medium text-[#171622] mb-1">Practical Exercise</p>
                      <p className="text-[#515866] leading-[1.6]">{mod.practicalLab}</p>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
