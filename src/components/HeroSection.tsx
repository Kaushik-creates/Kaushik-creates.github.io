import { useState } from 'react';
import { ArrowDownRight, Github, Linkedin, Globe, Mail } from 'lucide-react';
import { PortfolioProfile } from '../types/portfolio';
import { isSafeHref } from '../utils/validation';

interface HeroSectionProps {
  profile: PortfolioProfile;
}

export function HeroSection({ profile }: HeroSectionProps) {
  const [imageFailed, setImageFailed] = useState(false);

  const initials = (profile.fullName || 'KJ')
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const metaParts = [profile.location, profile.availability].filter(Boolean);

  const metrics = [
    { value: profile.metricOneValue, label: profile.metricOneLabel },
    { value: profile.metricTwoValue, label: profile.metricTwoLabel },
    { value: profile.metricThreeValue, label: profile.metricThreeLabel },
  ].filter((m) => m.value && m.label);

  const socialLinks = [
    { label: 'GitHub', href: profile.githubUrl, icon: Github },
    { label: 'LinkedIn', href: profile.linkedinUrl, icon: Linkedin },
    { label: 'Website', href: profile.websiteUrl, icon: Globe },
  ].filter((link) => isSafeHref(link.href));

  return (
    <section id="top" className="max-w-6xl mx-auto px-5 sm:px-8 pt-12 sm:pt-20 pb-16 sm:pb-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
        {/* Left typographic column */}
        <div className="lg:col-span-7 flex flex-col justify-center">
          {metaParts.length > 0 && (
            <p className="text-xs sm:text-sm text-[#71717A] mb-5 flex flex-wrap items-center gap-x-2.5 gap-y-1">
              {metaParts.map((part, idx) => (
                <span key={part} className="inline-flex items-center gap-2.5">
                  {idx > 0 && (
                    <span aria-hidden="true" className="text-[#D4D4D8]">
                      ·
                    </span>
                  )}
                  <span>{part}</span>
                </span>
              ))}
            </p>
          )}

          <h1
            className="text-[#09090B] font-semibold tracking-tight leading-[1.08]"
            style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.65rem)' }}
          >
            {profile.headline}
          </h1>

          <p className="mt-6 text-base sm:text-[17px] text-[#52525B] leading-[1.7] max-w-[60ch]">
            {profile.bio}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#projects"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 text-sm font-medium text-white bg-[#2563EB] rounded-lg hover:bg-[#1D4ED8] transition-colors whitespace-nowrap"
            >
              <span>View Projects</span>
              <ArrowDownRight className="w-4 h-4" />
            </a>

            {profile.publicEmail && (
              <a
                href={`mailto:${profile.publicEmail}`}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-medium text-[#09090B] bg-white border border-[#E4E4E7] rounded-lg hover:border-[#09090B] transition-colors whitespace-nowrap"
              >
                <Mail className="w-4 h-4" />
                <span>Email Me</span>
              </a>
            )}
          </div>

          {socialLinks.length > 0 && (
            <div className="mt-7 flex flex-wrap items-center gap-6 text-sm text-[#52525B]">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[#09090B] transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                    <span>{social.label}</span>
                  </a>
                );
              })}
            </div>
          )}
        </div>

        {/* Right visual column matching left height on desktop */}
        <div className="lg:col-span-5">
          <div className="relative h-80 sm:h-[420px] lg:h-full lg:min-h-[420px] lg:max-h-[520px] w-full rounded-2xl overflow-hidden border border-[#E4E4E7] bg-white">
            {profile.heroImageUrl && !imageFailed ? (
              <img
                src={profile.heroImageUrl}
                alt={profile.heroImageAlt || `${profile.fullName} portrait`}
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#F4F4F5] via-[#FAFAFA] to-[#E4E4E7] flex flex-col items-center justify-center p-8 text-center">
                <span
                  className="text-5xl font-semibold tracking-tight text-[#09090B]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {initials}
                </span>
                <span className="mt-2 text-sm text-[#52525B]">{profile.fullName}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Full-width metrics strip below hero split */}
      {metrics.length > 0 && (
        <div className="mt-12 sm:mt-16 pt-8 border-t border-[#E4E4E7] grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
          {metrics.map((metric) => (
            <div key={metric.label}>
              <p
                className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#09090B] tabular-nums"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {metric.value}
              </p>
              <p className="mt-1 text-sm text-[#52525B]">{metric.label}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
