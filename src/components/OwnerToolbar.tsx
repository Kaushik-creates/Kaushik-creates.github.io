import { Globe, Link2, Lock, LogOut, Pencil, UploadCloud } from 'lucide-react';

interface OwnerToolbarProps {
  isPublic: boolean;
  isSeeded: boolean;
  isBusy: boolean;
  onOpenEditor: () => void;
  onCopyLink: () => void;
  onToggleVisibility: () => void;
  onPublishStarter: () => void;
  onSignOut: () => void;
}

export function OwnerToolbar({
  isPublic,
  isSeeded,
  isBusy,
  onOpenEditor,
  onCopyLink,
  onToggleVisibility,
  onPublishStarter,
  onSignOut,
}: OwnerToolbarProps) {
  return (
    <div className="sticky top-0 z-40 h-11 bg-[#09090B] text-white border-b border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 h-full flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-white/80 min-w-0">
          <span className="font-medium text-white whitespace-nowrap">Owner Mode</span>
          <span aria-hidden="true" className="hidden sm:inline text-white/40">
            ·
          </span>
          <span className="hidden sm:inline truncate">
            {isSeeded
              ? isPublic
                ? 'Visitors can view only'
                : 'Link is private'
              : 'Draft template — not published yet'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {!isSeeded ? (
            <button
              type="button"
              onClick={onPublishStarter}
              disabled={isBusy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-md transition-colors whitespace-nowrap disabled:opacity-60 cursor-pointer"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              <span>{isBusy ? 'Publishing...' : 'Publish'}</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onToggleVisibility}
                disabled={isBusy}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-white/10 hover:bg-white/20 text-white rounded-md transition-colors whitespace-nowrap disabled:opacity-60 cursor-pointer"
              >
                {isPublic ? <Globe className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                <span>{isPublic ? 'Public' : 'Private'}</span>
              </button>
              <button
                type="button"
                onClick={onCopyLink}
                className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-white/10 hover:bg-white/20 text-white rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>Copy Link</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onOpenEditor}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white text-[#09090B] hover:bg-[#E4E4E7] rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Edit</span>
          </button>

          <button
            type="button"
            onClick={onSignOut}
            aria-label="Sign out"
            className="inline-flex items-center justify-center p-1.5 text-white/75 hover:text-white rounded-md hover:bg-white/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
