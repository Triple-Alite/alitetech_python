import { useState } from 'react';
import type { EventSettings, ScheduleItem } from '../types.ts';

interface ScheduleSectionProps {
  settings: EventSettings;
  schedule: ScheduleItem[];
}

export function ScheduleSection({ settings, schedule }: ScheduleSectionProps) {
  const [activeDay, setActiveDay] = useState<1 | 2>(1);

  const dayItems = schedule
    .filter((item) => item.day === activeDay)
    .sort((a, b) => a.order - b.order);

  return (
    <section id="schedule" className="w-full bg-[#f4f5f8] py-20 sm:py-24 border-b border-[#dfe3ec]">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.15] tracking-[-0.02em] text-[#171622]">
              Workshop Schedule
            </h2>
            <p className="mt-4 text-[16px] leading-[1.65] text-[#515866]">
              {settings.scheduleConfirmed
                ? 'Confirmed session timetable for both workshop days at the Engineering Library, FUT Minna.'
                : 'Sample timetable — final session times and facilitator assignments will be confirmed closer to the workshop.'}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Workshop schedule days"
            className="inline-flex rounded-[4px] bg-white p-1 border border-[#dfe3ec] self-start lg:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeDay === 1}
              onClick={() => setActiveDay(1)}
              className={`rounded-[3px] px-4 py-2 text-[14px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeDay === 1
                  ? 'bg-[#3f80c1] text-white'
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
                  ? 'bg-[#3f80c1] text-white'
                  : 'text-[#515866] hover:text-[#171622]'
              }`}
            >
              Day 2 · May 9
            </button>
          </div>
        </div>

        {/* Clean responsive timetable */}
        <div className="overflow-x-auto rounded-[6px] bg-white border border-[#dfe3ec]">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#dfe3ec] bg-[#fafbfc] text-[13px] font-semibold text-[#515866]">
                <th className="py-3.5 px-5 w-[150px]">Time (WAT)</th>
                <th className="py-3.5 px-5 w-[26%]">Session</th>
                <th className="py-3.5 px-5">Description</th>
                <th className="py-3.5 px-5 w-[210px]">Facilitator</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#dfe3ec] text-[14.5px]">
              {dayItems.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 px-5 text-[#515866]">
                    No schedule entries added for this day yet.
                  </td>
                </tr>
              ) : (
                dayItems.map((row) => (
                  <tr
                    key={row.id}
                    className={row.isBreak ? 'bg-[#f8f9fb] text-[#515866]' : 'bg-white text-[#171622]'}
                  >
                    <td className="py-4 px-5 font-mono text-[13px] font-medium tabular-nums whitespace-nowrap align-top">
                      {row.timeRange}
                    </td>
                    <td className="py-4 px-5 font-semibold align-top">
                      {row.session}
                    </td>
                    <td className="py-4 px-5 text-[#515866] leading-[1.6] align-top">
                      {row.description}
                    </td>
                    <td className="py-4 px-5 text-[14px] text-[#515866] align-top">
                      {row.facilitator}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-[13.5px] text-[#515866]">
          All times are in West Africa Time (WAT, UTC+1).{' '}
          {!settings.scheduleConfirmed && 'Schedule entries remain provisional until confirmed by ALITETECH.'}
        </p>
      </div>
    </section>
  );
}
