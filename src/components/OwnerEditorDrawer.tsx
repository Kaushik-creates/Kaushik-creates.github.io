import { useEffect, useState } from 'react';
import {
  Check,
  Globe,
  Link2,
  Lock,
  Plus,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  PortfolioBundle,
  PortfolioEducation,
  PortfolioExperience,
  PortfolioProfile,
  PortfolioProject,
  PortfolioSkillGroup,
} from '../types/portfolio';
import {
  createSlugId,
  parseCommaList,
  parseMultilineList,
  validateOptionalEmail,
  validateOptionalMediaUrl,
  validateOptionalUrl,
} from '../utils/validation';

type EditorTab = 'profile' | 'projects' | 'experience' | 'skills' | 'education' | 'sharing';

interface OwnerEditorDrawerProps {
  open: boolean;
  bundle: PortfolioBundle;
  isSeeded: boolean;
  onClose: () => void;
  onPublishStarter: () => Promise<void>;
  onSaveProfile: (profile: PortfolioProfile) => Promise<void>;
  onToggleVisibility: (isPublic: boolean) => Promise<void>;
  onSaveProject: (project: PortfolioProject, isExisting: boolean) => Promise<void>;
  onDeleteProject: (id: string) => Promise<void>;
  onSaveExperience: (exp: PortfolioExperience, isExisting: boolean) => Promise<void>;
  onDeleteExperience: (id: string) => Promise<void>;
  onSaveSkillGroup: (group: PortfolioSkillGroup, isExisting: boolean) => Promise<void>;
  onDeleteSkillGroup: (id: string) => Promise<void>;
  onSaveEducation: (edu: PortfolioEducation, isExisting: boolean) => Promise<void>;
  onDeleteEducation: (id: string) => Promise<void>;
  onCopyLink: () => void;
}

const TABS: { id: EditorTab; label: string }[] = [
  { id: 'profile', label: 'Profile' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'sharing', label: 'Sharing' },
];

const inputClass =
  'w-full px-3.5 py-2.5 text-sm text-[#09090B] bg-white border border-[#E4E4E7] rounded-lg focus:border-[#2563EB] focus:outline-none transition-colors';
const labelClass = 'block text-xs font-medium text-[#52525B] mb-1.5';

export function OwnerEditorDrawer({
  open,
  bundle,
  isSeeded,
  onClose,
  onPublishStarter,
  onSaveProfile,
  onToggleVisibility,
  onSaveProject,
  onDeleteProject,
  onSaveExperience,
  onDeleteExperience,
  onSaveSkillGroup,
  onDeleteSkillGroup,
  onSaveEducation,
  onDeleteEducation,
  onCopyLink,
}: OwnerEditorDrawerProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('profile');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Profile form state
  const [profileDraft, setProfileDraft] = useState<PortfolioProfile>(bundle.profile);

  // Active sub-item editing states
  const [editingProject, setEditingProject] = useState<{
    isExisting: boolean;
    draft: PortfolioProject;
    highlightsText: string;
    techText: string;
  } | null>(null);

  const [editingExp, setEditingExp] = useState<{
    isExisting: boolean;
    draft: PortfolioExperience;
    highlightsText: string;
  } | null>(null);

  const [editingSkill, setEditingSkill] = useState<{
    isExisting: boolean;
    draft: PortfolioSkillGroup;
    itemsText: string;
  } | null>(null);

  const [editingEdu, setEditingEdu] = useState<{
    isExisting: boolean;
    draft: PortfolioEducation;
  } | null>(null);

  useEffect(() => {
    setProfileDraft(bundle.profile);
  }, [bundle.profile, open]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  useEffect(() => {
    setFormError(null);
    setConfirmDeleteId(null);
  }, [activeTab]);

  if (!open) return null;

  const ensureSeededGuard = () => {
    if (!isSeeded) {
      setFormError('Click "Publish Template" first to initialize your cloud portfolio.');
      return false;
    }
    return true;
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!profileDraft.fullName.trim()) return setFormError('Full name is required.');
    if (!profileDraft.headline.trim()) return setFormError('Headline is required.');
    if (!profileDraft.bio.trim()) return setFormError('Bio is required.');

    const err =
      validateOptionalMediaUrl(profileDraft.heroImageUrl, 'Hero image URL') ||
      validateOptionalEmail(profileDraft.publicEmail) ||
      validateOptionalUrl(profileDraft.githubUrl, 'GitHub URL') ||
      validateOptionalUrl(profileDraft.linkedinUrl, 'LinkedIn URL') ||
      validateOptionalUrl(profileDraft.websiteUrl, 'Website URL');

    if (err) return setFormError(err);

    setSaving(true);
    try {
      await onSaveProfile(profileDraft);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Could not save profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject || !ensureSeededGuard()) return;
    setFormError(null);

    const { draft, highlightsText, techText, isExisting } = editingProject;
    if (!draft.title.trim() || !draft.category.trim() || !draft.year.trim() || !draft.summary.trim()) {
      return setFormError('Title, category, year, and summary are required.');
    }

    const err =
      validateOptionalMediaUrl(draft.imageUrl, 'Cover image URL') ||
      validateOptionalUrl(draft.liveUrl, 'Live URL') ||
      validateOptionalUrl(draft.repoUrl, 'Repository URL');
    if (err) return setFormError(err);

    setSaving(true);
    try {
      await onSaveProject(
        {
          ...draft,
          highlights: parseMultilineList(highlightsText, 8),
          technologies: parseCommaList(techText, 10),
        },
        isExisting,
      );
      setEditingProject(null);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Could not save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleExpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExp || !ensureSeededGuard()) return;
    setFormError(null);

    const { draft, highlightsText, isExisting } = editingExp;
    if (!draft.role.trim() || !draft.organization.trim() || !draft.period.trim() || !draft.summary.trim()) {
      return setFormError('Role, organization, period, and summary are required.');
    }

    setSaving(true);
    try {
      await onSaveExperience(
        { ...draft, highlights: parseMultilineList(highlightsText, 8) },
        isExisting,
      );
      setEditingExp(null);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Could not save experience.');
    } finally {
      setSaving(false);
    }
  };

  const handleSkillSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSkill || !ensureSeededGuard()) return;
    setFormError(null);

    const { draft, itemsText, isExisting } = editingSkill;
    if (!draft.groupName.trim()) {
      return setFormError('Group name is required.');
    }

    setSaving(true);
    try {
      await onSaveSkillGroup({ ...draft, items: parseCommaList(itemsText, 16) }, isExisting);
      setEditingSkill(null);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Could not save skill group.');
    } finally {
      setSaving(false);
    }
  };

  const handleEduSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEdu || !ensureSeededGuard()) return;
    setFormError(null);

    const { draft, isExisting } = editingEdu;
    if (!draft.degree.trim() || !draft.institution.trim() || !draft.period.trim()) {
      return setFormError('Degree, institution, and period are required.');
    }

    setSaving(true);
    try {
      await onSaveEducation(draft, isExisting);
      setEditingEdu(null);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Could not save education.');
    } finally {
      setSaving(false);
    }
  };

  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : '';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Edit Portfolio"
      className="fixed inset-0 z-50 flex justify-end bg-[#09090B]/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl h-full bg-[#FAFAFA] border-l border-[#E4E4E7] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-5 sm:px-7 py-4 bg-white border-b border-[#E4E4E7] flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-[#09090B]">Edit Portfolio</h2>
            <p className="text-xs text-[#71717A]">
              Only you can edit. Visitors always see the view-only layout.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E4E4E7] text-[#09090B] hover:bg-[#F4F4F5] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Publish banner when starter isn't seeded yet */}
        {!isSeeded && (
          <div className="px-5 sm:px-7 py-4 bg-[#2563EB]/5 border-b border-[#2563EB]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-[#09090B] leading-relaxed">
              Publish the starter template to your cloud database so your edits and share link go live immediately.
            </p>
            <button
              type="button"
              disabled={saving}
              onClick={async () => {
                setSaving(true);
                setFormError(null);
                try {
                  await onPublishStarter();
                } catch (error) {
                  setFormError(error instanceof Error ? error.message : 'Publish failed.');
                } finally {
                  setSaving(false);
                }
              }}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-lg transition-colors whitespace-nowrap disabled:opacity-60 cursor-pointer shrink-0"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              <span>{saving ? 'Publishing...' : 'Publish Template'}</span>
            </button>
          </div>
        )}

        {/* Tabs */}
        <div className="px-5 sm:px-7 py-3 bg-white border-b border-[#E4E4E7] overflow-x-auto">
          <div className="flex items-center gap-1 min-w-max">
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setEditingProject(null);
                    setEditingExp(null);
                    setEditingSkill(null);
                    setEditingEdu(null);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#09090B] text-white'
                      : 'text-[#52525B] hover:text-[#09090B] hover:bg-[#F4F4F5]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-6">
          {formError && (
            <div className="mb-5 px-4 py-3 text-xs font-medium text-rose-800 bg-rose-50 border border-rose-200 rounded-lg">
              {formError}
            </div>
          )}

          {/* PROFILE TAB */}
          {activeTab === 'profile' && (
            <form onSubmit={handleProfileSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass} htmlFor="pf-name">Full Name</label>
                  <input
                    id="pf-name"
                    type="text"
                    maxLength={100}
                    required
                    value={profileDraft.fullName}
                    onChange={(e) => setProfileDraft({ ...profileDraft, fullName: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="pf-location">Location</label>
                  <input
                    id="pf-location"
                    type="text"
                    maxLength={100}
                    value={profileDraft.location}
                    onChange={(e) => setProfileDraft({ ...profileDraft, location: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass} htmlFor="pf-headline">Headline</label>
                <input
                  id="pf-headline"
                  type="text"
                  maxLength={160}
                  required
                  value={profileDraft.headline}
                  onChange={(e) => setProfileDraft({ ...profileDraft, headline: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="pf-bio">Bio</label>
                <textarea
                  id="pf-bio"
                  rows={4}
                  maxLength={1200}
                  required
                  value={profileDraft.bio}
                  onChange={(e) => setProfileDraft({ ...profileDraft, bio: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="pf-availability">Availability / Status line</label>
                <input
                  id="pf-availability"
                  type="text"
                  maxLength={100}
                  value={profileDraft.availability}
                  onChange={(e) => setProfileDraft({ ...profileDraft, availability: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass} htmlFor="pf-hero-img">Hero / Portrait Image URL</label>
                  <input
                    id="pf-hero-img"
                    type="text"
                    maxLength={500}
                    placeholder="https://... or /src/assets/..."
                    value={profileDraft.heroImageUrl}
                    onChange={(e) => setProfileDraft({ ...profileDraft, heroImageUrl: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="pf-email">Public Contact Email</label>
                  <input
                    id="pf-email"
                    type="email"
                    maxLength={160}
                    value={profileDraft.publicEmail}
                    onChange={(e) => setProfileDraft({ ...profileDraft, publicEmail: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass} htmlFor="pf-github">GitHub URL</label>
                  <input
                    id="pf-github"
                    type="url"
                    maxLength={300}
                    placeholder="https://github.com/..."
                    value={profileDraft.githubUrl}
                    onChange={(e) => setProfileDraft({ ...profileDraft, githubUrl: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="pf-linkedin">LinkedIn URL</label>
                  <input
                    id="pf-linkedin"
                    type="url"
                    maxLength={300}
                    placeholder="https://linkedin.com/in/..."
                    value={profileDraft.linkedinUrl}
                    onChange={(e) => setProfileDraft({ ...profileDraft, linkedinUrl: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="pf-website">Website URL</label>
                  <input
                    id="pf-website"
                    type="url"
                    maxLength={300}
                    placeholder="https://..."
                    value={profileDraft.websiteUrl}
                    onChange={(e) => setProfileDraft({ ...profileDraft, websiteUrl: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#E4E4E7]">
                <p className="text-xs font-medium text-[#09090B] mb-3">Hero Highlight Strip</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <label className={labelClass}>Highlight 1 Value</label>
                    <input
                      type="text"
                      maxLength={40}
                      value={profileDraft.metricOneValue}
                      onChange={(e) => setProfileDraft({ ...profileDraft, metricOneValue: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Highlight 1 Label</label>
                    <input
                      type="text"
                      maxLength={60}
                      value={profileDraft.metricOneLabel}
                      onChange={(e) => setProfileDraft({ ...profileDraft, metricOneLabel: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Highlight 2 Value</label>
                    <input
                      type="text"
                      maxLength={40}
                      value={profileDraft.metricTwoValue}
                      onChange={(e) => setProfileDraft({ ...profileDraft, metricTwoValue: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Highlight 2 Label</label>
                    <input
                      type="text"
                      maxLength={60}
                      value={profileDraft.metricTwoLabel}
                      onChange={(e) => setProfileDraft({ ...profileDraft, metricTwoLabel: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Highlight 3 Value</label>
                    <input
                      type="text"
                      maxLength={40}
                      value={profileDraft.metricThreeValue}
                      onChange={(e) => setProfileDraft({ ...profileDraft, metricThreeValue: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Highlight 3 Label</label>
                    <input
                      type="text"
                      maxLength={60}
                      value={profileDraft.metricThreeLabel}
                      onChange={(e) => setProfileDraft({ ...profileDraft, metricThreeLabel: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>{saving ? 'Saving...' : 'Save Profile'}</span>
                </button>
              </div>
            </form>
          )}

          {/* PROJECTS TAB */}
          {activeTab === 'projects' && !editingProject && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#52525B]">{bundle.projects.length} projects</p>
                <button
                  type="button"
                  onClick={() =>
                    setEditingProject({
                      isExisting: false,
                      draft: {
                        id: createSlugId('proj'),
                        title: '',
                        category: 'Web App',
                        year: String(new Date().getFullYear()),
                        role: '',
                        summary: '',
                        details: '',
                        highlights: [],
                        technologies: [],
                        imageUrl: '',
                        liveUrl: '',
                        repoUrl: '',
                        featured: false,
                        sortOrder: bundle.projects.length,
                      },
                      highlightsText: '',
                      techText: '',
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#09090B] hover:bg-[#2563EB] rounded-lg transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Project</span>
                </button>
              </div>

              <div className="divide-y divide-[#E4E4E7] border border-[#E4E4E7] rounded-xl bg-white overflow-hidden">
                {bundle.projects.map((proj) => (
                  <div key={proj.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#09090B] truncate">{proj.title}</p>
                      <p className="text-xs text-[#71717A]">
                        {proj.category} · {proj.year}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProject({
                            isExisting: true,
                            draft: proj,
                            highlightsText: proj.highlights.join('\n'),
                            techText: proj.technologies.join(', '),
                          })
                        }
                        className="px-3 py-1.5 text-xs font-medium border border-[#E4E4E7] rounded-md hover:border-[#09090B] transition-colors cursor-pointer"
                      >
                        Edit
                      </button>
                      {confirmDeleteId === proj.id ? (
                        <button
                          type="button"
                          onClick={async () => {
                            if (!ensureSeededGuard()) return;
                            setSaving(true);
                            try {
                              await onDeleteProject(proj.id);
                              setConfirmDeleteId(null);
                            } finally {
                              setSaving(false);
                            }
                          }}
                          className="px-3 py-1.5 text-xs font-medium bg-rose-600 text-white rounded-md hover:bg-rose-700 cursor-pointer"
                        >
                          Confirm
                        </button>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Delete ${proj.title}`}
                          onClick={() => setConfirmDeleteId(proj.id)}
                          className="p-1.5 text-[#71717A] hover:text-rose-600 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'projects' && editingProject && (
            <form onSubmit={handleProjectSubmit} className="space-y-4">
              <button
                type="button"
                onClick={() => setEditingProject(null)}
                className="text-xs font-medium text-[#52525B] hover:text-[#09090B] cursor-pointer"
              >
                ← Back to projects
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Title</label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={editingProject.draft.title}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        draft: { ...editingProject.draft, title: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Category</label>
                  <input
                    type="text"
                    required
                    maxLength={48}
                    value={editingProject.draft.category}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        draft: { ...editingProject.draft, category: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Year</label>
                  <input
                    type="text"
                    required
                    maxLength={24}
                    value={editingProject.draft.year}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        draft: { ...editingProject.draft, year: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Role</label>
                  <input
                    type="text"
                    maxLength={80}
                    value={editingProject.draft.role}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        draft: { ...editingProject.draft, role: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Short Summary (shown on card)</label>
                <textarea
                  rows={2}
                  required
                  maxLength={320}
                  value={editingProject.draft.summary}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      draft: { ...editingProject.draft, summary: e.target.value },
                    })
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Full Details (shown in modal)</label>
                <textarea
                  rows={4}
                  maxLength={2000}
                  value={editingProject.draft.details}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      draft: { ...editingProject.draft, details: e.target.value },
                    })
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Key Outcomes (one per line, max 8)</label>
                <textarea
                  rows={3}
                  value={editingProject.highlightsText}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, highlightsText: e.target.value })
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Technologies (comma-separated, max 10)</label>
                <input
                  type="text"
                  value={editingProject.techText}
                  onChange={(e) => setEditingProject({ ...editingProject, techText: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Cover Image URL</label>
                <input
                  type="text"
                  maxLength={500}
                  placeholder="https://... or /src/assets/..."
                  value={editingProject.draft.imageUrl}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      draft: { ...editingProject.draft, imageUrl: e.target.value },
                    })
                  }
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Live Demo URL</label>
                  <input
                    type="url"
                    maxLength={300}
                    placeholder="https://..."
                    value={editingProject.draft.liveUrl}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        draft: { ...editingProject.draft, liveUrl: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Source Repository URL</label>
                  <input
                    type="url"
                    maxLength={300}
                    placeholder="https://github.com/..."
                    value={editingProject.draft.repoUrl}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        draft: { ...editingProject.draft, repoUrl: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Project'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="px-4 py-2.5 text-sm font-medium text-[#52525B] hover:text-[#09090B] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* EXPERIENCE TAB */}
          {activeTab === 'experience' && !editingExp && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#52525B]">{bundle.experiences.length} roles</p>
                <button
                  type="button"
                  onClick={() =>
                    setEditingExp({
                      isExisting: false,
                      draft: {
                        id: createSlugId('exp'),
                        role: '',
                        organization: '',
                        location: '',
                        period: '',
                        summary: '',
                        highlights: [],
                        sortOrder: bundle.experiences.length,
                      },
                      highlightsText: '',
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#09090B] hover:bg-[#2563EB] rounded-lg cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Experience</span>
                </button>
              </div>

              <div className="divide-y divide-[#E4E4E7] border border-[#E4E4E7] rounded-xl bg-white overflow-hidden">
                {bundle.experiences.map((exp) => (
                  <div key={exp.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#09090B] truncate">{exp.role}</p>
                      <p className="text-xs text-[#71717A] truncate">
                        {exp.organization} · {exp.period}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setEditingExp({
                            isExisting: true,
                            draft: exp,
                            highlightsText: exp.highlights.join('\n'),
                          })
                        }
                        className="px-3 py-1.5 text-xs font-medium border border-[#E4E4E7] rounded-md hover:border-[#09090B] cursor-pointer"
                      >
                        Edit
                      </button>
                      {confirmDeleteId === exp.id ? (
                        <button
                          type="button"
                          onClick={async () => {
                            if (!ensureSeededGuard()) return;
                            setSaving(true);
                            try {
                              await onDeleteExperience(exp.id);
                              setConfirmDeleteId(null);
                            } finally {
                              setSaving(false);
                            }
                          }}
                          className="px-3 py-1.5 text-xs font-medium bg-rose-600 text-white rounded-md cursor-pointer"
                        >
                          Confirm
                        </button>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Delete ${exp.role}`}
                          onClick={() => setConfirmDeleteId(exp.id)}
                          className="p-1.5 text-[#71717A] hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'experience' && editingExp && (
            <form onSubmit={handleExpSubmit} className="space-y-4">
              <button
                type="button"
                onClick={() => setEditingExp(null)}
                className="text-xs font-medium text-[#52525B] hover:text-[#09090B] cursor-pointer"
              >
                ← Back to experience
              </button>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Role Title</label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={editingExp.draft.role}
                    onChange={(e) =>
                      setEditingExp({
                        ...editingExp,
                        draft: { ...editingExp.draft, role: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Organization</label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={editingExp.draft.organization}
                    onChange={(e) =>
                      setEditingExp({
                        ...editingExp,
                        draft: { ...editingExp.draft, organization: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Period</label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    placeholder="2025 — Present"
                    value={editingExp.draft.period}
                    onChange={(e) =>
                      setEditingExp({
                        ...editingExp,
                        draft: { ...editingExp.draft, period: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Location</label>
                  <input
                    type="text"
                    maxLength={100}
                    value={editingExp.draft.location}
                    onChange={(e) =>
                      setEditingExp({
                        ...editingExp,
                        draft: { ...editingExp.draft, location: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Summary</label>
                <textarea
                  rows={3}
                  required
                  maxLength={800}
                  value={editingExp.draft.summary}
                  onChange={(e) =>
                    setEditingExp({
                      ...editingExp,
                      draft: { ...editingExp.draft, summary: e.target.value },
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Highlights (one per line, max 8)</label>
                <textarea
                  rows={3}
                  value={editingExp.highlightsText}
                  onChange={(e) => setEditingExp({ ...editingExp, highlightsText: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Role'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingExp(null)}
                  className="px-4 py-2.5 text-sm font-medium text-[#52525B] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* SKILLS TAB */}
          {activeTab === 'skills' && !editingSkill && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#52525B]">{bundle.skills.length} skill groups</p>
                <button
                  type="button"
                  onClick={() =>
                    setEditingSkill({
                      isExisting: false,
                      draft: {
                        id: createSlugId('skill'),
                        groupName: '',
                        description: '',
                        items: [],
                        sortOrder: bundle.skills.length,
                      },
                      itemsText: '',
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#09090B] hover:bg-[#2563EB] rounded-lg cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Group</span>
                </button>
              </div>

              <div className="divide-y divide-[#E4E4E7] border border-[#E4E4E7] rounded-xl bg-white overflow-hidden">
                {bundle.skills.map((skill) => (
                  <div key={skill.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#09090B] truncate">{skill.groupName}</p>
                      <p className="text-xs text-[#71717A] truncate">
                        {skill.items.length} skills
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setEditingSkill({
                            isExisting: true,
                            draft: skill,
                            itemsText: skill.items.join(', '),
                          })
                        }
                        className="px-3 py-1.5 text-xs font-medium border border-[#E4E4E7] rounded-md hover:border-[#09090B] cursor-pointer"
                      >
                        Edit
                      </button>
                      {confirmDeleteId === skill.id ? (
                        <button
                          type="button"
                          onClick={async () => {
                            if (!ensureSeededGuard()) return;
                            setSaving(true);
                            try {
                              await onDeleteSkillGroup(skill.id);
                              setConfirmDeleteId(null);
                            } finally {
                              setSaving(false);
                            }
                          }}
                          className="px-3 py-1.5 text-xs font-medium bg-rose-600 text-white rounded-md cursor-pointer"
                        >
                          Confirm
                        </button>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Delete ${skill.groupName}`}
                          onClick={() => setConfirmDeleteId(skill.id)}
                          className="p-1.5 text-[#71717A] hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'skills' && editingSkill && (
            <form onSubmit={handleSkillSubmit} className="space-y-4">
              <button
                type="button"
                onClick={() => setEditingSkill(null)}
                className="text-xs font-medium text-[#52525B] hover:text-[#09090B] cursor-pointer"
              >
                ← Back to skills
              </button>
              <div>
                <label className={labelClass}>Group Name</label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={editingSkill.draft.groupName}
                  onChange={(e) =>
                    setEditingSkill({
                      ...editingSkill,
                      draft: { ...editingSkill.draft, groupName: e.target.value },
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Short Description</label>
                <input
                  type="text"
                  maxLength={240}
                  value={editingSkill.draft.description}
                  onChange={(e) =>
                    setEditingSkill({
                      ...editingSkill,
                      draft: { ...editingSkill.draft, description: e.target.value },
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Skills (comma-separated, max 16)</label>
                <textarea
                  rows={3}
                  value={editingSkill.itemsText}
                  onChange={(e) => setEditingSkill({ ...editingSkill, itemsText: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Group'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingSkill(null)}
                  className="px-4 py-2.5 text-sm font-medium text-[#52525B] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* EDUCATION TAB */}
          {activeTab === 'education' && !editingEdu && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#52525B]">{bundle.education.length} entries</p>
                <button
                  type="button"
                  onClick={() =>
                    setEditingEdu({
                      isExisting: false,
                      draft: {
                        id: createSlugId('edu'),
                        degree: '',
                        institution: '',
                        location: '',
                        period: '',
                        notes: '',
                        sortOrder: bundle.education.length,
                      },
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#09090B] hover:bg-[#2563EB] rounded-lg cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Education</span>
                </button>
              </div>

              <div className="divide-y divide-[#E4E4E7] border border-[#E4E4E7] rounded-xl bg-white overflow-hidden">
                {bundle.education.map((edu) => (
                  <div key={edu.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#09090B] truncate">{edu.degree}</p>
                      <p className="text-xs text-[#71717A] truncate">
                        {edu.institution} · {edu.period}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingEdu({ isExisting: true, draft: edu })}
                        className="px-3 py-1.5 text-xs font-medium border border-[#E4E4E7] rounded-md hover:border-[#09090B] cursor-pointer"
                      >
                        Edit
                      </button>
                      {confirmDeleteId === edu.id ? (
                        <button
                          type="button"
                          onClick={async () => {
                            if (!ensureSeededGuard()) return;
                            setSaving(true);
                            try {
                              await onDeleteEducation(edu.id);
                              setConfirmDeleteId(null);
                            } finally {
                              setSaving(false);
                            }
                          }}
                          className="px-3 py-1.5 text-xs font-medium bg-rose-600 text-white rounded-md cursor-pointer"
                        >
                          Confirm
                        </button>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Delete ${edu.degree}`}
                          onClick={() => setConfirmDeleteId(edu.id)}
                          className="p-1.5 text-[#71717A] hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'education' && editingEdu && (
            <form onSubmit={handleEduSubmit} className="space-y-4">
              <button
                type="button"
                onClick={() => setEditingEdu(null)}
                className="text-xs font-medium text-[#52525B] hover:text-[#09090B] cursor-pointer"
              >
                ← Back to education
              </button>
              <div>
                <label className={labelClass}>Degree / Program</label>
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={editingEdu.draft.degree}
                  onChange={(e) =>
                    setEditingEdu({
                      ...editingEdu,
                      draft: { ...editingEdu.draft, degree: e.target.value },
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Institution</label>
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={editingEdu.draft.institution}
                  onChange={(e) =>
                    setEditingEdu({
                      ...editingEdu,
                      draft: { ...editingEdu.draft, institution: e.target.value },
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Period</label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    placeholder="2022 — 2026"
                    value={editingEdu.draft.period}
                    onChange={(e) =>
                      setEditingEdu({
                        ...editingEdu,
                        draft: { ...editingEdu.draft, period: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Location</label>
                  <input
                    type="text"
                    maxLength={100}
                    value={editingEdu.draft.location}
                    onChange={(e) =>
                      setEditingEdu({
                        ...editingEdu,
                        draft: { ...editingEdu.draft, location: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Notes / Honors</label>
                <textarea
                  rows={3}
                  maxLength={400}
                  value={editingEdu.draft.notes}
                  onChange={(e) =>
                    setEditingEdu({
                      ...editingEdu,
                      draft: { ...editingEdu.draft, notes: e.target.value },
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Education'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingEdu(null)}
                  className="px-4 py-2.5 text-sm font-medium text-[#52525B] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* SHARING & PERMISSIONS TAB */}
          {activeTab === 'sharing' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#E4E4E7] rounded-2xl p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-base font-semibold text-[#09090B]">
                      View-Only Link Access
                    </h3>
                    <p className="mt-1.5 text-sm text-[#52525B] leading-relaxed">
                      Anyone opening your link can only view your portfolio. Editing is strictly locked to your verified Google account.
                    </p>
                  </div>
                  <div className="shrink-0">
                    {bundle.profile.isPublic ? (
                      <Globe className="w-5 h-5 text-[#2563EB]" />
                    ) : (
                      <Lock className="w-5 h-5 text-[#71717A]" />
                    )}
                  </div>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <button
                    type="button"
                    disabled={saving || !isSeeded}
                    onClick={async () => {
                      if (!ensureSeededGuard()) return;
                      setSaving(true);
                      try {
                        await onToggleVisibility(!bundle.profile.isPublic);
                      } finally {
                        setSaving(false);
                      }
                    }}
                    className={`inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 text-sm font-medium rounded-lg border transition-colors disabled:opacity-60 cursor-pointer ${
                      bundle.profile.isPublic
                        ? 'bg-white border-[#E4E4E7] text-[#09090B] hover:border-[#09090B]'
                        : 'bg-[#2563EB] border-[#2563EB] text-white hover:bg-[#1D4ED8]'
                    }`}
                  >
                    {bundle.profile.isPublic ? (
                      <>
                        <Lock className="w-4 h-4" />
                        <span>Switch to Private</span>
                      </>
                    ) : (
                      <>
                        <Globe className="w-4 h-4" />
                        <span>Make Public (View-Only)</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={onCopyLink}
                    className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 text-sm font-medium bg-[#09090B] text-white rounded-lg hover:bg-[#27272A] transition-colors cursor-pointer"
                  >
                    <Link2 className="w-4 h-4" />
                    <span>Copy Share Link</span>
                  </button>
                </div>

                <div className="mt-5 pt-5 border-t border-[#F4F4F5]">
                  <p className="text-xs font-medium text-[#52525B] mb-2">Current portfolio link</p>
                  <p
                    className="px-3.5 py-2.5 text-xs text-[#09090B] bg-[#FAFAFA] border border-[#E4E4E7] rounded-lg break-all select-all"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {shareUrl}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
