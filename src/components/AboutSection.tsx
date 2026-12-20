export function AboutSection() {
  return (
    <section id="about" className="w-full bg-white py-20 sm:py-24 border-b border-[#dfe3ec]">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left editorial lead */}
          <div className="lg:col-span-5">
            <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.15] tracking-[-0.02em] text-[#171622]">
              Built for True Beginners, Grounded in Practice.
            </h2>
            <p className="mt-5 text-[16px] leading-[1.7] text-[#515866]">
              No previous programming experience is required. Whether you have never written a line of
              code or you are simply curious about how software works, this workshop starts at the
              very beginning and guides every participant step by step.
            </p>
            <p className="mt-4 text-[15px] leading-[1.65] text-[#515866]">
              Hosted at the Engineering Library, Federal University of Technology, Minna, the
              programme intentionally limits attendance to 30 learners supported by 5 instructors and
              mentors so questions are answered calmly and directly.
            </p>
          </div>

          {/* Right structured explanation */}
          <div className="lg:col-span-7 divide-y divide-[#dfe3ec] border-t border-b border-[#dfe3ec]">
            <div className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6">
              <h3 className="sm:col-span-4 text-[16px] font-semibold text-[#171622]">
                What Python Is
              </h3>
              <p className="sm:col-span-8 text-[15px] leading-[1.65] text-[#515866]">
                Python is a general-purpose programming language known for clear, readable syntax
                that reads close to everyday English. It powers web applications, automation tools,
                data analysis pipelines, scientific computing, and educational software worldwide.
              </p>
            </div>

            <div className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6">
              <h3 className="sm:col-span-4 text-[16px] font-semibold text-[#171622]">
                Why Learning Matters
              </h3>
              <p className="sm:col-span-8 text-[15px] leading-[1.65] text-[#515866]">
                Understanding how to break problems into clear instructions strengthens analytical
                thinking across engineering, business, research, and education. Python removes
                unnecessary syntax barriers so learners focus on solving real problems.
              </p>
            </div>

            <div className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6">
              <h3 className="sm:col-span-4 text-[16px] font-semibold text-[#171622]">
                Who Should Attend
              </h3>
              <p className="sm:col-span-8 text-[15px] leading-[1.65] text-[#515866]">
                Beginners of all ages—secondary and university students, graduates, educators, and
                non-technical professionals—inside or outside FUT Minna who want a structured,
                in-person introduction to programming.
              </p>
            </div>

            <div className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6">
              <h3 className="sm:col-span-4 text-[16px] font-semibold text-[#171622]">
                Why ALITETECH
              </h3>
              <p className="sm:col-span-8 text-[15px] leading-[1.65] text-[#515866]">
                ALITETECH is organising this free educational initiative to expand digital literacy,
                lower the barrier to practical technology education in Niger State, and connect
                aspiring builders in Nigeria with hands-on mentorship.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
