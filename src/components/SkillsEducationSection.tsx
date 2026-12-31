import { PortfolioEducation, PortfolioSkillGroup } from '../types/portfolio';

interface SkillsEducationSectionProps {
  skills: PortfolioSkillGroup[];
  education: PortfolioEducation[];
}

export function SkillsEducationSection({ skills, education }: SkillsEducationSectionProps) {
  return (
    <>
      {/* Skills Section */}
      <section
        id="skills"
        className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 border-t border-[#E4E4E7]"
      >
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#2563EB]">Capabilities</p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-[#09090B]">
            Skills
          </h2>
        </div>

        {skills.length === 0 ? (
          <div className="mt-10 bg-white border border-[#E4E4E7] rounded-2xl p-10 text-center">
            <p className="text-sm text-[#52525B]">Skill groups will appear here.</p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {skills.map((group) => (
              <div
                key={group.id}
                className="bg-white border border-[#E4E4E7] rounded-2xl p-6 sm:p-7 flex flex-col"
              >
                <h3 className="text-lg font-semibold tracking-tight text-[#09090B]">
                  {group.groupName}
                </h3>
                {group.description && (
                  <p className="mt-2 text-sm text-[#52525B] leading-relaxed">
                    {group.description}
                  </p>
                )}
                {group.items.length > 0 && (
                  <p className="mt-5 pt-4 border-t border-[#F4F4F5] text-sm text-[#09090B] leading-[1.8]">
                    {group.items.join(' · ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Education Section */}
      <section
        id="education"
        className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24 border-t border-[#E4E4E7]"
      >
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#2563EB]">Academic Background</p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-[#09090B]">
            Education
          </h2>
        </div>

        {education.length === 0 ? (
          <div className="mt-10 bg-white border border-[#E4E4E7] rounded-2xl p-10 text-center">
            <p className="text-sm text-[#52525B]">Education entries will appear here.</p>
          </div>
        ) : (
          <div className="mt-10 divide-y divide-[#E4E4E7] border-y border-[#E4E4E7]">
            {education.map((edu) => (
              <article
                key={edu.id}
                className="py-8 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-10"
              >
                <div className="md:col-span-4">
                  <p
                    className="text-xs sm:text-sm text-[#52525B] tabular-nums"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {edu.period}
                  </p>
                  {edu.location && <p className="mt-1 text-xs text-[#71717A]">{edu.location}</p>}
                </div>

                <div className="md:col-span-8">
                  <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-[#09090B]">
                    {edu.degree}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-[#52525B]">{edu.institution}</p>
                  {edu.notes && (
                    <p className="mt-3 text-sm sm:text-[15px] text-[#52525B] leading-[1.7] max-w-[65ch]">
                      {edu.notes}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
