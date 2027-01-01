import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { Lock } from 'lucide-react';
import { auth, googleProvider, isFirebaseConfigured } from './firebase';
import { DEFAULT_PORTFOLIO } from './data/defaultPortfolio';
import {
  OWNER_EMAIL,
  PortfolioBundle,
  PortfolioEducation,
  PortfolioExperience,
  PortfolioProfile,
  PortfolioProject,
  PortfolioSkillGroup,
} from './types/portfolio';
import {
  deleteEducation,
  deleteExperience,
  deleteProject,
  deleteSkillGroup,
  fetchPortfolioBundle,
  saveEducation,
  saveExperience,
  saveProfile,
  saveProject,
  saveSkillGroup,
  seedPortfolioBundle,
  toggleProfileVisibility,
} from './services/portfolioService';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Preloader } from './components/Preloader';
import { OwnerToolbar } from './components/OwnerToolbar';
import { TerracottaHero } from './components/TerracottaHero';
import { SocialDock } from './components/SocialDock';
import { AboutSection } from './components/AboutSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { Toast, ToastMessage } from './components/Toast';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { MotionBanner } from './components/MotionBanner';

const ProjectModal = lazy(() =>
  import('./components/ProjectModal').then((m) => ({ default: m.ProjectModal })),
);
const OwnerEditorDrawer = lazy(() =>
  import('./components/OwnerEditorDrawer').then((m) => ({ default: m.OwnerEditorDrawer })),
);

function isVerifiedOwner(user: User | null): boolean {
  return Boolean(
    user &&
      user.emailVerified &&
      user.email?.toLowerCase() === OWNER_EMAIL.toLowerCase(),
  );
}

function PortfolioApp() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [preloaderDone, setPreloaderDone] = useState(false);

  const [loading, setLoading] = useState(true);
  const [isPrivate, setIsPrivate] = useState(false);
  const [isSeeded, setIsSeeded] = useState(false);
  const [bundle, setBundle] = useState<PortfolioBundle>(DEFAULT_PORTFOLIO);

  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const ownerAuthenticated = isVerifiedOwner(user);

  const showToast = useCallback((tone: 'success' | 'error', text: string) => {
    const id = Date.now();
    setToast({ id, tone, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3800);
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthReady(true);
      setLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const loadData = useCallback(
    async (isOwnerUser: boolean) => {
      setLoading(true);
      try {
        const result = await fetchPortfolioBundle(isOwnerUser);
        if (result.status === 'loaded') {
          setBundle(result.bundle);
          setIsSeeded(true);
          setIsPrivate(false);
        } else if (result.status === 'not_seeded') {
          setBundle(DEFAULT_PORTFOLIO);
          setIsSeeded(false);
          setIsPrivate(false);
        } else {
          // Non-owner read returned permission-denied (either unpublished or explicitly private)
          setIsSeeded(false);
          setIsPrivate(true);
        }
      } catch {
        setBundle(DEFAULT_PORTFOLIO);
        setIsPrivate(false);
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (!authReady) return;
    void loadData(ownerAuthenticated);
  }, [authReady, ownerAuthenticated, loadData]);

  const handleSignIn = async () => {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      showToast(
        'error',
        'Live owner editing is disabled in this static preview (no Firebase API key configured).',
      );
      return;
    }
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      if (!isVerifiedOwner(credential.user)) {
        showToast('error', 'Signed in in view-only mode. Only the portfolio owner can edit.');
      } else {
        showToast('success', 'Owner access unlocked.');
      }
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (code !== 'auth/popup-closed-by-user') {
        showToast('error', 'Sign-in could not be completed. Please try again.');
      }
    }
  };

  const handleSignOut = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      setEditorOpen(false);
      showToast('success', 'Signed out.');
    } catch {
      showToast('error', 'Could not sign out right now.');
    }
  };

  const handleCopyLink = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('success', 'View-only portfolio link copied.');
    } catch {
      showToast('error', 'Could not copy link automatically. Copy from the address bar.');
    }
  };

  const handlePublishStarter = async (sourceBundle: PortfolioBundle = DEFAULT_PORTFOLIO) => {
    if (!user || !ownerAuthenticated) return;
    setBusy(true);
    try {
      await seedPortfolioBundle(user.uid, sourceBundle);
      setBundle(sourceBundle);
      setIsSeeded(true);
      setIsPrivate(false);
      showToast('success', 'Portfolio published with view-only visitor access.');
    } catch {
      showToast('error', 'Could not publish portfolio right now.');
      throw new Error('Could not publish portfolio.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleVisibility = async (nextPublic?: boolean) => {
    if (!user || !ownerAuthenticated || !isSeeded) return;
    const target = typeof nextPublic === 'boolean' ? nextPublic : !bundle.profile.isPublic;
    setBusy(true);
    try {
      await toggleProfileVisibility(target);
      setBundle((prev) => ({ ...prev, profile: { ...prev.profile, isPublic: target } }));
      showToast(
        'success',
        target ? 'Portfolio link is now public (view-only).' : 'Portfolio link is now private.',
      );
    } catch {
      showToast('error', 'Could not update visibility.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProfile = async (nextProfile: PortfolioProfile) => {
    if (!user || !ownerAuthenticated) return;
    await saveProfile(user.uid, nextProfile, isSeeded);
    setBundle((prev) => ({ ...prev, profile: nextProfile }));
    setIsSeeded(true);
    showToast('success', 'Profile saved.');
  };

  const handleSaveProject = async (project: PortfolioProject, isExisting: boolean) => {
    if (!user || !ownerAuthenticated) return;
    await saveProject(user.uid, project, isExisting);
    setBundle((prev) => {
      const exists = prev.projects.some((p) => p.id === project.id);
      const next = exists
        ? prev.projects.map((p) => (p.id === project.id ? project : p))
        : [...prev.projects, project];
      return { ...prev, projects: next.sort((a, b) => a.sortOrder - b.sortOrder) };
    });
    showToast('success', isExisting ? 'Project updated.' : 'Project added.');
  };

  const handleDeleteProject = async (id: string) => {
    if (!ownerAuthenticated) return;
    await deleteProject(id);
    setBundle((prev) => ({ ...prev, projects: prev.projects.filter((p) => p.id !== id) }));
    if (activeProject?.id === id) setActiveProject(null);
    showToast('success', 'Project deleted.');
  };

  const handleSaveExperience = async (exp: PortfolioExperience, isExisting: boolean) => {
    if (!user || !ownerAuthenticated) return;
    await saveExperience(user.uid, exp, isExisting);
    setBundle((prev) => {
      const exists = prev.experiences.some((item) => item.id === exp.id);
      const next = exists
        ? prev.experiences.map((item) => (item.id === exp.id ? exp : item))
        : [...prev.experiences, exp];
      return { ...prev, experiences: next.sort((a, b) => a.sortOrder - b.sortOrder) };
    });
    showToast('success', isExisting ? 'Experience updated.' : 'Experience added.');
  };

  const handleDeleteExperience = async (id: string) => {
    if (!ownerAuthenticated) return;
    await deleteExperience(id);
    setBundle((prev) => ({
      ...prev,
      experiences: prev.experiences.filter((item) => item.id !== id),
    }));
    showToast('success', 'Experience deleted.');
  };

  const handleSaveSkillGroup = async (group: PortfolioSkillGroup, isExisting: boolean) => {
    if (!user || !ownerAuthenticated) return;
    await saveSkillGroup(user.uid, group, isExisting);
    setBundle((prev) => {
      const exists = prev.skills.some((item) => item.id === group.id);
      const next = exists
        ? prev.skills.map((item) => (item.id === group.id ? group : item))
        : [...prev.skills, group];
      return { ...prev, skills: next.sort((a, b) => a.sortOrder - b.sortOrder) };
    });
    showToast('success', isExisting ? 'Skills updated.' : 'Skill group added.');
  };

  const handleDeleteSkillGroup = async (id: string) => {
    if (!ownerAuthenticated) return;
    await deleteSkillGroup(id);
    setBundle((prev) => ({
      ...prev,
      skills: prev.skills.filter((item) => item.id !== id),
    }));
    showToast('success', 'Skill group deleted.');
  };

  const handleSaveEducation = async (edu: PortfolioEducation, isExisting: boolean) => {
    if (!user || !ownerAuthenticated) return;
    await saveEducation(user.uid, edu, isExisting);
    setBundle((prev) => {
      const exists = prev.education.some((item) => item.id === edu.id);
      const next = exists
        ? prev.education.map((item) => (item.id === edu.id ? edu : item))
        : [...prev.education, edu];
      return { ...prev, education: next.sort((a, b) => a.sortOrder - b.sortOrder) };
    });
    showToast('success', isExisting ? 'Education updated.' : 'Education added.');
  };

  const handleDeleteEducation = async (id: string) => {
    if (!ownerAuthenticated) return;
    await deleteEducation(id);
    setBundle((prev) => ({
      ...prev,
      education: prev.education.filter((item) => item.id !== id),
    }));
    showToast('success', 'Education deleted.');
  };

  if (isPrivate && !ownerAuthenticated && authReady && !loading) {
    return (
      <div className="min-h-screen bg-[#08080A] text-[#F5F0EB] flex items-center justify-center px-6">
        <div className="max-w-md w-full bg-[#0E0E10] border border-[#EA6534]/35 rounded-2xl p-8 sm:p-10 text-center">
          <div className="w-11 h-11 mx-auto rounded-full bg-[#E05A2B]/15 flex items-center justify-center text-[#EA6534]">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="mt-5 text-xl font-bold text-white">This portfolio is private</h1>
          <p className="mt-3 text-sm text-[#A69F99] leading-relaxed">
            Public viewing is currently turned off or not yet published. Sign in as the owner below to publish or manage access.
          </p>
          <div className="mt-7 flex flex-col gap-3">
            {!user ? (
              <button
                type="button"
                onClick={() => void handleSignIn()}
                className="min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-[#E05A2B] hover:bg-[#EA6534] rounded-lg transition-colors cursor-pointer"
              >
                Owner Sign In
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="min-h-[44px] px-5 py-2.5 text-sm font-medium text-white bg-[#141416] border border-white/15 rounded-lg hover:border-[#EA6534] transition-colors cursor-pointer"
              >
                Sign Out
              </button>
            )}
          </div>
        </div>
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#08080A] text-[#F5F0EB] flex flex-col">
      <ScrollProgressBar />
      <Preloader onComplete={() => setPreloaderDone(true)} />

      {/* Lightweight static glow on mobile/tablet; animated orbs on desktop GPUs */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="lg:hidden absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 85% 8%, rgba(234,101,52,0.08), transparent 40%), radial-gradient(circle at 12% 86%, rgba(214,79,34,0.07), transparent 40%)',
          }}
        />
        <motion.div
          animate={{ x: [0, 60, 0], y: [0, -40, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          className="hidden lg:block absolute -top-40 right-[8%] w-[420px] h-[420px] rounded-full bg-[#EA6534]/[0.08] blur-[120px]"
        />
        <motion.div
          animate={{ x: [0, -50, 0], y: [0, 45, 0] }}
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
          className="hidden lg:block absolute bottom-[10%] left-[6%] w-[360px] h-[360px] rounded-full bg-[#D64F22]/[0.07] blur-[110px]"
        />
      </div>

      {ownerAuthenticated && (
        <OwnerToolbar
          isPublic={bundle.profile.isPublic}
          isSeeded={isSeeded}
          isBusy={busy}
          onOpenEditor={() => setEditorOpen(true)}
          onCopyLink={() => void handleCopyLink()}
          onToggleVisibility={() => void handleToggleVisibility()}
          onPublishStarter={() => void handlePublishStarter(DEFAULT_PORTFOLIO)}
          onSignOut={() => void handleSignOut()}
        />
      )}

      <TerracottaHero
        profile={bundle.profile}
        projectCount={bundle.projects.length}
        preloaderDone={preloaderDone}
        hasOwnerBar={ownerAuthenticated}
      />

      <MotionBanner />

      <SocialDock
        linkedinUrl={bundle.profile.linkedinUrl}
        githubUrl={bundle.profile.githubUrl}
        email={bundle.profile.publicEmail}
      />

      <main className="flex-1 bg-[#08080A]">
        <AboutSection
          profile={bundle.profile}
          experiences={bundle.experiences}
          skills={bundle.skills}
          education={bundle.education}
        />
        <ProjectsSection
          projects={bundle.projects}
          onSelectProject={(project) => setActiveProject(project)}
        />
        <ContactSection publicEmail={bundle.profile.publicEmail} />
      </main>

      <Footer
        profile={bundle.profile}
        isSignedIn={Boolean(user)}
        isOwner={ownerAuthenticated}
        onOwnerSignIn={() => void handleSignIn()}
        onSignOut={() => void handleSignOut()}
        onCopyLink={() => void handleCopyLink()}
      />

      <Suspense fallback={null}>
        {activeProject && (
          <ProjectModal
            project={activeProject}
            allProjects={bundle.projects}
            onClose={() => setActiveProject(null)}
            onNavigate={(project) => setActiveProject(project)}
          />
        )}

        {ownerAuthenticated && editorOpen && (
          <OwnerEditorDrawer
            open={editorOpen}
            bundle={bundle}
            isSeeded={isSeeded}
            onClose={() => setEditorOpen(false)}
            onPublishStarter={() => handlePublishStarter(DEFAULT_PORTFOLIO)}
            onSaveProfile={handleSaveProfile}
            onToggleVisibility={handleToggleVisibility}
            onSaveProject={handleSaveProject}
            onDeleteProject={handleDeleteProject}
            onSaveExperience={handleSaveExperience}
            onDeleteExperience={handleDeleteExperience}
            onSaveSkillGroup={handleSaveSkillGroup}
            onDeleteSkillGroup={handleDeleteSkillGroup}
            onSaveEducation={handleSaveEducation}
            onDeleteEducation={handleDeleteEducation}
            onCopyLink={() => void handleCopyLink()}
          />
        )}
      </Suspense>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PortfolioApp />
    </ErrorBoundary>
  );
}
