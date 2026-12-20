import { Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import type { FaqItem } from '../types.ts';

interface FaqSectionProps {
  faqs: FaqItem[];
}

export function FaqSection({ faqs }: FaqSectionProps) {
  const ordered = [...faqs].sort((a, b) => a.order - b.order);
  const [openId, setOpenId] = useState<string | null>(ordered[0]?.id ?? null);

  return (
    <section id="faq" className="w-full bg-[#f4f5f8] py-20 sm:py-24 border-b border-[#dfe3ec]">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-4">
            <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.15] tracking-[-0.02em] text-[#171622]">
              Frequently Asked Questions
            </h2>
            <p className="mt-4 text-[15.5px] leading-[1.65] text-[#515866]">
              Quick answers about eligibility, laptops, venue access, materials, and how free
              registration works.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-[#dfe3ec] border-t border-b border-[#dfe3ec]">
            {ordered.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div key={faq.id} className="bg-transparent">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${faq.id}`}
                      onClick={() => setOpenId(isOpen ? null : faq.id)}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left text-[16.5px] font-semibold text-[#171622] hover:text-[#3f80c1] transition-colors cursor-pointer"
                    >
                      <span>{faq.question}</span>
                      <span className="shrink-0 text-[#515866]" aria-hidden="true">
                        {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                      </span>
                    </button>
                  </h3>
                  {isOpen && (
                    <div
                      id={`faq-panel-${faq.id}`}
                      className="pb-5 pr-8 text-[15px] leading-[1.7] text-[#515866]"
                    >
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
