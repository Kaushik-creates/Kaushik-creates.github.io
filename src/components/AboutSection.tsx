import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Award, GraduationCap, Briefcase, BadgeCheck, FileText } from 'lucide-react';
import { RESUME_URL } from '../config/portfolioConfig';
import { ACHIEVEMENTS, CERTIFICATIONS, SERVICES } from '../data/defaultPortfolio';
import { AnimatedCounter } from './AnimatedCounter';
import {
  PortfolioEducation,
  PortfolioExperience,
  PortfolioProfile,
  PortfolioSkillGroup,
} from '../types/portfolio';

interface AboutSectionProps {
  profile: PortfolioProfile;
  experiences: PortfolioExperience[];
  skills: PortfolioSkillGroup[];
  education: PortfolioEducation[];
}

export function AboutSection({ profile, experiences, skills, education }: AboutSectionProps) {
  const expRef = useRef<HTMLDivElement>(null);
  const eduRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress: expProgress } = useScroll({
    target: expRef,
    offset: ['start 80%', 'end 55%'],
  });
  const expLineScale = useSpring(expProgress, { stiffness: 120, damping: 24 });

  const { scrollYProgress: eduProgress } = useScroll({
    target: eduRef,
    offset: ['start 80%', 'end 55%'],
  });
  const eduLineScale = useSpring(eduProgress, { stiffness: 120, damping: 24 });

  const metrics = [
    { value: profile.metricOneValue, label: profile.metricOneLabel },
    { value: profile.metricTwoValue, label: profile.metricTwoLabel },
    { value: profile.metricThreeValue, label: profile.metricThreeLabel },
  ].filter((m) => m.value && m.label);

  return (
    <div className="relative z-10 bg-[#08080A] text-[#F5F0EB]">
      {/* About & Career Objective */}
      <section
        id="about"
        className="max-w-6xl mx-auto px-5 sm:px-8 lg:pl-20 py-20 sm:py-28 border-t border-white/10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5"
          >
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#EA6534]">
              01 · About Me
            </p>
            <h2 className="mt-3 text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.05]">
              Turning raw data into clear business decisions.
            </h2>
            <p className="mt-5 text-sm text-[#A69F99]">
              {profile.location} · {profile.availability}
            </p>
            <motion.a
              href={RESUME_URL}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="mt-7 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#E05A2B] hover:bg-[#EA6534] rounded-lg transition-colors shadow-[0_8px_24px_rgba(224,90,43,0.22)]"
            >
              <FileText className="w-4 h-4" />
              <span>View / Download Resume</span>
            </motion.a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="p-6 sm:p-8 rounded-2xl bg-[#0E0E10] border border-[#EA6534]/20">
              <p className="text-base sm:text-[17px] text-[#F5F0EB]/90 leading-[1.75]">
                {profile.bio}
              </p>
            </div>

            {metrics.length > 0 && (
              <div
                className={`grid grid-cols-1 gap-4 ${
                  metrics.length === 1
                    ? 'sm:grid-cols-1'
                    : metrics.length === 2
                      ? 'sm:grid-cols-2'
                      : 'sm:grid-cols-3'
                }`}
              >
                {metrics.map((metric, idx) => (
                  <motion.div
                    key={metric.label}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                    whileHover={{ y: -4 }}
                    className="p-5 rounded-xl bg-[#0E0E10] border border-white/10 hover:border-[#EA6534]/45 transition-colors"
                  >
                    <p
                      className="text-2xl sm:text-3xl font-bold text-[#EA6534] tabular-nums"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      <AnimatedCounter value={metric.value} />
                    </p>
                    <p className="mt-1 text-xs text-[#A69F99]">{metric.label}</p>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* Internship Experience */}
        <div id="experience" className="mt-20 pt-16 border-t border-white/10">
          <div className="flex items-center gap-3 mb-8">
            <Briefcase className="w-5 h-5 text-[#EA6534]" />
            <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Internship Experience
            </h3>
          </div>

          <div ref={expRef} className="relative pl-6 sm:pl-9 space-y-5">
            {/* Scroll-linked drawing vertical timeline spine */}
            <div aria-hidden="true" className="absolute left-[7px] sm:left-[9px] top-2 bottom-2 w-px bg-white/10" />
            <motion.div
              aria-hidden="true"
              style={{ scaleY: expLineScale }}
              className="origin-top absolute left-[7px] sm:left-[9px] top-2 bottom-2 w-[2px] bg-gradient-to-b from-[#EA6534] via-[#E05A2B] to-[#FFD2B0]"
            />
            {experiences.map((exp, idx) => (
              <motion.article
                key={exp.id}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -3, x: 3 }}
                className="relative p-6 sm:p-7 rounded-2xl bg-[#0E0E10] border border-white/10 hover:border-[#EA6534]/50 transition-colors grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[22px] sm:-left-[31px] top-8 w-3 h-3 rounded-full bg-[#08080A] border-2 border-[#EA6534] shadow-[0_0_12px_rgba(234,101,52,0.75)]"
                />
                <div className="md:col-span-3">
                  <p className="font-mono text-xs sm:text-sm text-[#EA6534] tabular-nums">
                    {exp.period}
                  </p>
                  <p className="mt-1 text-xs text-[#A69F99]">{exp.organization}</p>
                </div>
                <div className="md:col-span-9">
                  <h4 className="text-lg sm:text-xl font-semibold text-white">{exp.role}</h4>
                  <p className="mt-2 text-sm text-[#A69F99] leading-relaxed">{exp.summary}</p>
                  {exp.highlights.length > 0 && (
                    <ul className="mt-4 space-y-2">
                      {exp.highlights.map((bullet) => (
                        <li key={bullet} className="text-sm text-[#F5F0EB]/85 flex gap-3 leading-relaxed">
                          <span aria-hidden="true" className="text-[#EA6534] shrink-0">
                            —
                          </span>
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        </div>

        {/* Core Skills Matrix */}
        <div id="skills" className="mt-20 pt-16 border-t border-white/10">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#EA6534]">
            Technical & Analytical Stack
          </p>
          <h3 className="mt-2 text-2xl sm:text-3xl font-bold text-white tracking-tight mb-8">
            Core Skills
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {skills.map((group, idx) => (
              <motion.div
                key={group.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.07, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -4 }}
                className="p-6 rounded-2xl bg-[#0E0E10] border border-white/10 hover:border-[#EA6534]/45 transition-colors flex flex-col"
              >
                <h4 className="text-base font-semibold text-white">{group.groupName}</h4>
                {group.description && (
                  <p className="mt-2 text-xs text-[#A69F99] leading-relaxed">{group.description}</p>
                )}
                <p className="mt-4 pt-4 border-t border-white/10 text-sm text-[#F5F0EB]/90 leading-[1.8]">
                  {group.items.join(' · ')}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Education Timeline */}
        <div id="education" className="mt-20 pt-16 border-t border-white/10">
          <div className="flex items-center gap-3 mb-8">
            <GraduationCap className="w-5 h-5 text-[#EA6534]" />
            <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Education</h3>
          </div>

          <div ref={eduRef} className="relative pl-6 sm:pl-9 divide-y divide-white/10 border-y border-white/10">
            <div aria-hidden="true" className="absolute left-[7px] sm:left-[9px] top-3 bottom-3 w-px bg-white/10" />
            <motion.div
              aria-hidden="true"
              style={{ scaleY: eduLineScale }}
              className="origin-top absolute left-[7px] sm:left-[9px] top-3 bottom-3 w-[2px] bg-gradient-to-b from-[#EA6534] via-[#E05A2B] to-[#FFD2B0]"
            />
            {education.map((edu, idx) => (
              <motion.article
                key={edu.id}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="relative py-6 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[21px] sm:-left-[30px] top-8 w-2.5 h-2.5 rounded-full bg-[#EA6534] shadow-[0_0_10px_rgba(234,101,52,0.7)]"
                />
                <div className="md:col-span-3">
                  <p className="font-mono text-xs sm:text-sm text-[#EA6534] tabular-nums">
                    {edu.period}
                  </p>
                  {edu.location && <p className="mt-1 text-xs text-[#A69F99]">{edu.location}</p>}
                </div>
                <div className="md:col-span-9">
                  <h4 className="text-base sm:text-lg font-semibold text-white">{edu.degree}</h4>
                  <p className="mt-0.5 text-sm text-[#F5F0EB]/80">{edu.institution}</p>
                  {edu.notes && (
                    <p className="mt-2 text-xs sm:text-sm text-[#A69F99] leading-relaxed">
                      {edu.notes}
                    </p>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        </div>

        {/* Certifications & Achievements side by side */}
        <div className="mt-20 pt-16 border-t border-white/10 grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div>
            <div className="flex items-center gap-2.5 mb-6">
              <BadgeCheck className="w-5 h-5 text-[#EA6534]" />
              <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Certifications
              </h3>
            </div>
            <div className="space-y-3">
              {CERTIFICATIONS.map((cert, idx) => (
                <motion.div
                  key={cert.title}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.4, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  whileHover={{ x: 4 }}
                  className="p-4 rounded-xl bg-[#0E0E10] border border-white/10 hover:border-[#EA6534]/40 transition-colors flex items-start justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-medium text-white">{cert.title}</p>
                    <p className="mt-0.5 text-xs text-[#A69F99]">{cert.issuer}</p>
                  </div>
                  <span className="font-mono text-[11px] text-[#EA6534] whitespace-nowrap shrink-0 tabular-nums">
                    {cert.date}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2.5 mb-6">
              <Award className="w-5 h-5 text-[#EA6534]" />
              <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Achievements & Activities
              </h3>
            </div>
            <div className="space-y-3">
              {ACHIEVEMENTS.map((ach, idx) => (
                <motion.div
                  key={ach.title}
                  initial={{ opacity: 0, x: 12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.4, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                  whileHover={{ x: 4 }}
                  className="p-4 rounded-xl bg-[#0E0E10] border border-white/10 hover:border-[#EA6534]/40 transition-colors flex items-start justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-medium text-white">{ach.title}</p>
                    <p className="mt-0.5 text-xs text-[#A69F99]">{ach.org}</p>
                  </div>
                  <span className="font-mono text-[11px] text-[#EA6534] whitespace-nowrap shrink-0 tabular-nums">
                    {ach.date}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Services (03) */}
      <section
        id="services"
        className="max-w-6xl mx-auto px-5 sm:px-8 lg:pl-20 py-16 sm:py-24 border-t border-white/10"
      >
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#EA6534]">
          02 · Services (03)
        </p>
        <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-white">
          How I Add Value
        </h2>
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
          {SERVICES.map((svc, idx) => (
            <motion.div
              key={svc.index}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -5 }}
              className="p-7 rounded-2xl bg-[#0E0E10] border border-white/10 hover:border-[#EA6534]/50 transition-colors flex flex-col justify-between"
            >
              <div>
                <span className="font-mono text-xs text-[#EA6534]">{svc.index}</span>
                <h3 className="mt-3 text-xl font-semibold text-white">{svc.title}</h3>
                <p className="mt-3 text-sm text-[#A69F99] leading-relaxed">{svc.description}</p>
              </div>
              <p className="mt-6 pt-4 border-t border-white/10 text-xs text-[#F5F0EB]/75">
                {svc.deliverables}
              </p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
