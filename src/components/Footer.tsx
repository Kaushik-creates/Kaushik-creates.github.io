import { Lock } from 'lucide-react';
import { PortfolioProfile } from '../types/portfolio';
import { isSafeHref } from '../utils/validation';

interface FooterProps {
  profile: PortfolioProfile;
  isSignedIn: boolean;
  isOwner: boolean;
  onOwnerSignIn: () => void;
  onSignOut: () => void;
  onCopyLink: () => void;
}

export function Footer({
  profile,
  isSignedIn,
  isOwner,
  onOwnerSignIn,
  onSignOut,
  onCopyLink,
}: FooterProps) {
  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#08080A] pb-20 md:pb-0">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:pl-20 py-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <p
            className="text-sm font-semibold text-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {profile.fullName}
          </p>
          <p className="mt-1 text-xs text-[#A69F99]">
            ©2026 · Aspiring Business Analyst · View-only portfolio
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#A69F99]">
          {profile.publicEmail && (
            <a
              href={`mailto:${profile.publicEmail}`}
              className="hover:text-[#EA6534] transition-colors"
            >
              Email
            </a>
          )}
          {isSafeHref(profile.githubUrl) && (
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#EA6534] transition-colors"
            >
              GitHub
            </a>
          )}
          {isSafeHref(profile.linkedinUrl) && (
            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#EA6534] transition-colors"
            >
              LinkedIn
            </a>
          )}
          <button
            type="button"
            onClick={onCopyLink}
            className="hover:text-[#EA6534] transition-colors cursor-pointer"
          >
            Copy Link
          </button>

          {!isSignedIn ? (
            <button
              type="button"
              onClick={onOwnerSignIn}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
            >
              <Lock className="w-3 h-3" />
              <span>Owner Sign In</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignOut}
              className="hover:text-white transition-colors cursor-pointer"
            >
              {isOwner ? 'Sign Out' : 'Exit Session'}
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
