import type { LearningOutcome } from '../types.ts';

interface OutcomesSectionProps {
  outcomes: LearningOutcome[];
}

export function OutcomesSection({ outcomes }: OutcomesSectionProps) {
  const ordered = [...outcomes].sort((a, b) => a.order - b.order);

  return (
    <section id="outcomes" className="w-full bg-[#f4f5f8] py-20 sm:py-24 border-b border-[#dfe3ec]">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.15] tracking-[-0.02em] text-[#171622]">
            What You Will Learn
          </h2>
          <p className="mt-4 text-[16px] leading-[1.65] text-[#515866]">
            Twelve foundational competencies structured across two focused days, moving steadily
            from setting up Python to writing and presenting your own beginner project.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {ordered.map((item, index) => (
            <article
              key={item.id}
              className="flex flex-col rounded-[6px] bg-white border border-[#dfe3ec] p-6 transition-transform duration-150 hover:-translate-y-0.5"
            >
              <span className="font-mono text-[13px] font-medium text-[#3f80c1] tabular-nums mb-3">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="text-[17px] font-semibold leading-[1.35] text-[#171622]">
                {item.title}
              </h3>
              <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[#515866]">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
