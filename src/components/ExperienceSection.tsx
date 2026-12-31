import { PortfolioExperience } from '../types/portfolio';

interface ExperienceSectionProps {
  experiences: PortfolioExperience[];
}

export function ExperienceSection({ experiences }: ExperienceSectionProps) {
  return (
    <section
      id="experience"
      className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 border-t border-[#E4E4E7]"
    >
      <div className="max-w-2xl">
        <p className="text-xs font-medium text-[#2563EB]">Career Path</p>
        <h2 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-[#09090B]">
          Experience
        </h2>
      </div>

      {experiences.length === 0 ? (
        <div className="mt-10 bg-white border border-[#E4E4E7] rounded-2xl p-10 text-center">
          <p className="text-sm text-[#52525B]">Experience entries will appear here.</p>
        </div>
      ) : (
        <div className="mt-10 divide-y divide-[#E4E4E7] border-y border-[#E4E4E7]">
          {experiences.map((exp) => (
            <article
              key={exp.id}
              className="py-8 sm:py-10 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-10"
            >
              <div className="md:col-span-4">
                <p
                  className="text-xs sm:text-sm text-[#52525B] tabular-nums"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {exp.period}
                </p>
                {exp.location && <p className="mt-1 text-xs text-[#71717A]">{exp.location}</p>}
              </div>

              <div className="md:col-span-8">
                <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-[#09090B]">
                  {exp.role}
                </h3>
                <p className="mt-1 text-sm font-medium text-[#52525B]">{exp.organization}</p>
                <p className="mt-4 text-sm sm:text-[15px] text-[#52525B] leading-[1.7] max-w-[65ch]">
                  {exp.summary}
                </p>
                {exp.highlights.length > 0 && (
                  <ul className="mt-4 space-y-2 max-w-[65ch]">
                    {exp.highlights.map((item) => (
                      <li
                        key={item}
                        className="text-sm text-[#52525B] leading-relaxed flex gap-3"
                      >
                        <span aria-hidden="true" className="text-[#2563EB] shrink-0">
                          —
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
