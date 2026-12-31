import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  fullName: string;
  publicEmail: string;
  hasOwnerBar: boolean;
  onCopyLink: () => void;
}

const NAV_ITEMS = [
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
  { label: 'Skills', href: '#skills' },
  { label: 'Education', href: '#education' },
];

export function Navbar({ fullName, publicEmail, hasOwnerBar, onCopyLink }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const primaryActionHref = publicEmail ? `mailto:${publicEmail}` : undefined;

  return (
    <header
      className={`sticky ${hasOwnerBar ? 'top-11' : 'top-0'} z-30 bg-[#FAFAFA]/92 backdrop-blur-md border-b border-[#E4E4E7]`}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#top"
          className="text-base sm:text-lg font-semibold tracking-tight text-[#09090B] whitespace-nowrap shrink-0"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {fullName || 'Portfolio'}
        </a>

        {/* Zone 2: Concise single-line desktop nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#52525B]"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-[#09090B] hover:underline underline-offset-8 decoration-[#2563EB] decoration-2 transition-colors whitespace-nowrap shrink-0"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action + mobile drawer button */}
        <div className="flex items-center gap-3 shrink-0">
          {primaryActionHref ? (
            <a
              href={primaryActionHref}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-medium text-white bg-[#09090B] rounded-lg hover:bg-[#2563EB] transition-colors whitespace-nowrap shrink-0"
            >
              Get in touch
            </a>
          ) : (
            <button
              type="button"
              onClick={onCopyLink}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-medium text-white bg-[#09090B] rounded-lg hover:bg-[#2563EB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Share Link
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E4E4E7] bg-white text-[#09090B] hover:bg-[#F4F4F5] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down menu */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#E4E4E7] bg-white px-5 py-4 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className="py-3 px-2 text-sm font-medium text-[#09090B] border-b border-[#F4F4F5] last:border-b-0 active:text-[#2563EB]"
            >
              {item.label}
            </a>
          ))}
          {primaryActionHref ? (
            <a
              href={primaryActionHref}
              onClick={() => setMobileMenuOpen(false)}
              className="mt-3 inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 text-sm font-medium text-white bg-[#09090B] rounded-lg hover:bg-[#2563EB] transition-colors"
            >
              Get in touch
            </a>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onCopyLink();
              }}
              className="mt-3 inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 text-sm font-medium text-white bg-[#09090B] rounded-lg hover:bg-[#2563EB] transition-colors cursor-pointer"
            >
              Share Link
            </button>
          )}
        </nav>
      )}
    </header>
  );
}
