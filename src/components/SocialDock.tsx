import { motion } from 'framer-motion';
import { FileText, Github, Linkedin, Mail } from 'lucide-react';
import {
  EMAIL_ADDRESS,
  GITHUB_URL,
  LINKEDIN_URL,
  RESUME_URL,
} from '../config/portfolioConfig';

interface SocialDockProps {
  linkedinUrl?: string;
  githubUrl?: string;
  email?: string;
}

export function SocialDock({
  linkedinUrl = LINKEDIN_URL,
  githubUrl = GITHUB_URL,
  email = EMAIL_ADDRESS,
}: SocialDockProps) {
  const items = [
    {
      label: 'LinkedIn',
      sub: 'Open profile',
      href: linkedinUrl,
      icon: Linkedin,
      external: true,
      hasPulse: true,
    },
    {
      label: 'GitHub',
      sub: 'View repositories',
      href: githubUrl,
      icon: Github,
      external: true,
      hasPulse: false,
    },
    {
      label: 'Email',
      sub: email,
      href: `mailto:${email}`,
      icon: Mail,
      external: false,
      hasPulse: false,
    },
    {
      label: 'Resume PDF',
      sub: 'Open / download CV',
      href: RESUME_URL,
      icon: FileText,
      external: true,
      hasPulse: false,
    },
  ];

  return (
    <motion.aside
      aria-label="Quick connectivity dock"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.7, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="fixed bottom-4 left-1/2 -translate-x-1/2 md:translate-x-0 md:left-4 md:bottom-auto md:top-1/2 md:-translate-y-1/2 z-40 flex md:flex-col items-center gap-1.5 p-1.5 rounded-2xl bg-[#0E0E10]/90 border border-[#EA6534]/30 backdrop-blur-xl shadow-2xl"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <motion.a
            key={item.label}
            href={item.href}
            target={item.external ? '_blank' : undefined}
            rel={item.external ? 'noopener noreferrer' : undefined}
            whileHover={{ y: -2, scale: 1.06 }}
            whileTap={{ scale: 0.96 }}
            className="group relative w-10 h-10 rounded-xl flex items-center justify-center text-[#F5F0EB]/80 hover:text-white hover:bg-[#E05A2B] transition-colors"
            aria-label={item.label}
          >
            <Icon className="w-4 h-4" />
            {item.hasPulse && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-400 animate-pulse ring-2 ring-[#0E0E10]" />
            )}
            {/* Desktop hover tooltip */}
            <span className="pointer-events-none hidden md:flex flex-col absolute left-13 px-3 py-1.5 rounded-lg bg-[#0E0E10] border border-[#EA6534]/35 text-left opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all whitespace-nowrap shadow-xl">
              <span className="text-xs font-semibold text-white">{item.label}</span>
              <span className="text-[10px] text-[#A69F99]">{item.sub}</span>
            </span>
          </motion.a>
        );
      })}
    </motion.aside>
  );
}
