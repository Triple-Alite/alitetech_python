import { User } from 'lucide-react';
import { useState } from 'react';
import type { InstructorProfile } from '../types.ts';
import { safeExternalUrl } from '../utils/url.ts';

interface InstructorsSectionProps {
  instructors: InstructorProfile[];
}

function InstructorAvatar({ instructor }: { instructor: InstructorProfile }) {
  const [imgFailed, setImgFailed] = useState(false);
  const validPhoto = safeExternalUrl(instructor.photoUrl);

  if (validPhoto && !imgFailed) {
    return (
      <div className="aspect-[4/3] w-full overflow-hidden rounded-t-[6px] bg-[#f4f5f8]">
        <img
          src={validPhoto}
          alt={instructor.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-top"
        />
      </div>
    );
  }

  return (
    <div
      className="aspect-[4/3] w-full rounded-t-[6px] bg-[#f4f5f8] border-b border-[#dfe3ec] flex flex-col items-center justify-center gap-2 text-[#515866]"
      aria-label={`Photograph placeholder for ${instructor.name}`}
    >
      <div className="h-14 w-14 rounded-full border border-[#cfd6e4] bg-white flex items-center justify-center text-[#3f80c1]">
        <User className="h-6 w-6" aria-hidden="true" />
      </div>
      <span className="font-mono text-[12px] text-[#6d7688] tabular-nums">
        Slot {String(instructor.order).padStart(2, '0')} · Photo TBC
      </span>
    </div>
  );
}

export function InstructorsSection({ instructors }: InstructorsSectionProps) {
  const ordered = [...instructors].sort((a, b) => a.order - b.order);

  return (
    <section id="instructors" className="w-full bg-white py-20 sm:py-24 border-b border-[#dfe3ec]">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.15] tracking-[-0.02em] text-[#171622]">
            Instructors &amp; Mentors
          </h2>
          <p className="mt-4 text-[16px] leading-[1.65] text-[#515866]">
            Five instructors and mentors will guide participants through live explanations,
            environment setup, debugging labs, and project reviews. Official names, biographies, and
            photographs will be published here once confirmed.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {ordered.map((instructor) => (
            <article
              key={instructor.id}
              className="flex flex-col rounded-[6px] border border-[#dfe3ec] bg-white overflow-hidden"
            >
              <InstructorAvatar instructor={instructor} />
              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-[18px] font-semibold text-[#171622]">
                  {instructor.name}
                </h3>
                <p className="mt-1 text-[14px] font-medium text-[#3f80c1]">
                  {instructor.title}
                </p>
                <p className="mt-3 text-[14.5px] leading-[1.6] text-[#515866] flex-1">
                  {instructor.bio}
                </p>
                {instructor.skills.length > 0 && (
                  <p className="mt-4 pt-4 border-t border-[#dfe3ec] text-[13px] font-medium text-[#515866]">
                    {instructor.skills.join(' · ')}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
