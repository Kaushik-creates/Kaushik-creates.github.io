import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, isFirebaseConfigured, OperationType } from '../firebase';
import {
  PORTFOLIO_DOC_ID,
  PortfolioBundle,
  PortfolioEducation,
  PortfolioExperience,
  PortfolioProfile,
  PortfolioProject,
  PortfolioSkillGroup,
} from '../types/portfolio';
import {
  clampString,
  isValidDocumentId,
  sanitizeStringList,
} from '../utils/validation';

export type PortfolioLoadResult =
  | { status: 'loaded'; bundle: PortfolioBundle }
  | { status: 'not_seeded'; bundle: null }
  | { status: 'private'; bundle: null };

function requireDb() {
  if (!db) {
    throw new Error('Cloud database is not configured.');
  }
  return db;
}

function profileDocRef() {
  return doc(requireDb(), 'portfolios', PORTFOLIO_DOC_ID);
}

function subCollectionRef(sub: 'projects' | 'experiences' | 'skills' | 'education') {
  return collection(requireDb(), 'portfolios', PORTFOLIO_DOC_ID, sub);
}

function normalizeProfile(raw: Record<string, unknown>): PortfolioProfile {
  return {
    fullName: typeof raw.fullName === 'string' ? raw.fullName : '',
    headline: typeof raw.headline === 'string' ? raw.headline : '',
    bio: typeof raw.bio === 'string' ? raw.bio : '',
    location: typeof raw.location === 'string' ? raw.location : '',
    availability: typeof raw.availability === 'string' ? raw.availability : '',
    heroImageUrl: typeof raw.heroImageUrl === 'string' ? raw.heroImageUrl : '',
    heroImageAlt: typeof raw.heroImageAlt === 'string' ? raw.heroImageAlt : '',
    publicEmail: typeof raw.publicEmail === 'string' ? raw.publicEmail : '',
    githubUrl: typeof raw.githubUrl === 'string' ? raw.githubUrl : '',
    linkedinUrl: typeof raw.linkedinUrl === 'string' ? raw.linkedinUrl : '',
    websiteUrl: typeof raw.websiteUrl === 'string' ? raw.websiteUrl : '',
    metricOneValue: typeof raw.metricOneValue === 'string' ? raw.metricOneValue : '',
    metricOneLabel: typeof raw.metricOneLabel === 'string' ? raw.metricOneLabel : '',
    metricTwoValue: typeof raw.metricTwoValue === 'string' ? raw.metricTwoValue : '',
    metricTwoLabel: typeof raw.metricTwoLabel === 'string' ? raw.metricTwoLabel : '',
    metricThreeValue: typeof raw.metricThreeValue === 'string' ? raw.metricThreeValue : '',
    metricThreeLabel: typeof raw.metricThreeLabel === 'string' ? raw.metricThreeLabel : '',
    isPublic: raw.isPublic === true,
    ownerUid: typeof raw.ownerUid === 'string' ? raw.ownerUid : undefined,
  };
}

function buildProfilePayload(profile: PortfolioProfile) {
  return {
    fullName: clampString(profile.fullName, 100),
    headline: clampString(profile.headline, 160),
    bio: clampString(profile.bio, 1200),
    location: clampString(profile.location || '', 100),
    availability: clampString(profile.availability || '', 100),
    heroImageUrl: clampString(profile.heroImageUrl || '', 500),
    heroImageAlt: clampString(profile.heroImageAlt || '', 160),
    publicEmail: clampString(profile.publicEmail || '', 160),
    githubUrl: clampString(profile.githubUrl || '', 300),
    linkedinUrl: clampString(profile.linkedinUrl || '', 300),
    websiteUrl: clampString(profile.websiteUrl || '', 300),
    metricOneValue: clampString(profile.metricOneValue || '', 40),
    metricOneLabel: clampString(profile.metricOneLabel || '', 60),
    metricTwoValue: clampString(profile.metricTwoValue || '', 40),
    metricTwoLabel: clampString(profile.metricTwoLabel || '', 60),
    metricThreeValue: clampString(profile.metricThreeValue || '', 40),
    metricThreeLabel: clampString(profile.metricThreeLabel || '', 60),
    isPublic: Boolean(profile.isPublic),
  };
}

function buildProjectPayload(project: PortfolioProject) {
  return {
    title: clampString(project.title, 120),
    category: clampString(project.category, 48),
    year: clampString(project.year, 24),
    role: clampString(project.role || '', 80),
    summary: clampString(project.summary, 320),
    details: clampString(project.details || '', 2000),
    highlights: sanitizeStringList(project.highlights || [], 8, 300),
    technologies: sanitizeStringList(project.technologies || [], 10, 80),
    imageUrl: clampString(project.imageUrl || '', 500),
    liveUrl: clampString(project.liveUrl || '', 300),
    repoUrl: clampString(project.repoUrl || '', 300),
    featured: Boolean(project.featured),
    sortOrder: Math.max(0, Math.min(10000, Math.round(Number(project.sortOrder) || 0))),
  };
}

function buildExperiencePayload(exp: PortfolioExperience) {
  return {
    role: clampString(exp.role, 120),
    organization: clampString(exp.organization, 120),
    location: clampString(exp.location || '', 100),
    period: clampString(exp.period, 60),
    summary: clampString(exp.summary, 800),
    highlights: sanitizeStringList(exp.highlights || [], 8, 300),
    sortOrder: Math.max(0, Math.min(10000, Math.round(Number(exp.sortOrder) || 0))),
  };
}

function buildSkillPayload(skill: PortfolioSkillGroup) {
  return {
    groupName: clampString(skill.groupName, 80),
    description: clampString(skill.description || '', 240),
    items: sanitizeStringList(skill.items || [], 16, 80),
    sortOrder: Math.max(0, Math.min(10000, Math.round(Number(skill.sortOrder) || 0))),
  };
}

function buildEducationPayload(edu: PortfolioEducation) {
  return {
    degree: clampString(edu.degree, 140),
    institution: clampString(edu.institution, 140),
    location: clampString(edu.location || '', 100),
    period: clampString(edu.period, 60),
    notes: clampString(edu.notes || '', 400),
    sortOrder: Math.max(0, Math.min(10000, Math.round(Number(edu.sortOrder) || 0))),
  };
}

function isPermissionDeniedError(error: unknown): boolean {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    return (error as { code?: string }).code === 'permission-denied';
  }
  const msg = error instanceof Error ? error.message : String(error);
  return msg.toLowerCase().includes('permission') || msg.toLowerCase().includes('insufficient');
}

export async function fetchPortfolioBundle(isOwnerUser: boolean): Promise<PortfolioLoadResult> {
  if (!isFirebaseConfigured || !db) {
    return { status: 'not_seeded', bundle: null };
  }
  const path = `portfolios/${PORTFOLIO_DOC_ID}`;
  let profileSnap;
  try {
    profileSnap = await getDoc(profileDocRef());
  } catch (error) {
    if (!isOwnerUser && isPermissionDeniedError(error)) {
      return { status: 'private', bundle: null };
    }
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (!profileSnap.exists()) {
    return { status: isOwnerUser ? 'not_seeded' : 'private', bundle: null };
  }

  const profile = normalizeProfile(profileSnap.data() as Record<string, unknown>);

  try {
    const [projSnap, expSnap, skillSnap, eduSnap] = await Promise.all([
      getDocs(query(subCollectionRef('projects'), orderBy('sortOrder', 'asc'), limit(50))),
      getDocs(query(subCollectionRef('experiences'), orderBy('sortOrder', 'asc'), limit(30))),
      getDocs(query(subCollectionRef('skills'), orderBy('sortOrder', 'asc'), limit(20))),
      getDocs(query(subCollectionRef('education'), orderBy('sortOrder', 'asc'), limit(20))),
    ]);

    const projects: PortfolioProject[] = projSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || ''),
        category: String(data.category || ''),
        year: String(data.year || ''),
        role: String(data.role || ''),
        summary: String(data.summary || ''),
        details: String(data.details || ''),
        highlights: Array.isArray(data.highlights) ? data.highlights.map(String) : [],
        technologies: Array.isArray(data.technologies) ? data.technologies.map(String) : [],
        imageUrl: String(data.imageUrl || ''),
        liveUrl: String(data.liveUrl || ''),
        repoUrl: String(data.repoUrl || ''),
        featured: Boolean(data.featured),
        sortOrder: Number(data.sortOrder) || 0,
        ownerUid: typeof data.ownerUid === 'string' ? data.ownerUid : undefined,
      };
    });

    const experiences: PortfolioExperience[] = expSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        role: String(data.role || ''),
        organization: String(data.organization || ''),
        location: String(data.location || ''),
        period: String(data.period || ''),
        summary: String(data.summary || ''),
        highlights: Array.isArray(data.highlights) ? data.highlights.map(String) : [],
        sortOrder: Number(data.sortOrder) || 0,
        ownerUid: typeof data.ownerUid === 'string' ? data.ownerUid : undefined,
      };
    });

    const skills: PortfolioSkillGroup[] = skillSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        groupName: String(data.groupName || ''),
        description: String(data.description || ''),
        items: Array.isArray(data.items) ? data.items.map(String) : [],
        sortOrder: Number(data.sortOrder) || 0,
        ownerUid: typeof data.ownerUid === 'string' ? data.ownerUid : undefined,
      };
    });

    const education: PortfolioEducation[] = eduSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        degree: String(data.degree || ''),
        institution: String(data.institution || ''),
        location: String(data.location || ''),
        period: String(data.period || ''),
        notes: String(data.notes || ''),
        sortOrder: Number(data.sortOrder) || 0,
        ownerUid: typeof data.ownerUid === 'string' ? data.ownerUid : undefined,
      };
    });

    return {
      status: 'loaded',
      bundle: { profile, projects, experiences, skills, education },
    };
  } catch (error) {
    if (!isOwnerUser && isPermissionDeniedError(error)) {
      return { status: 'private', bundle: null };
    }
    handleFirestoreError(error, OperationType.LIST, `${path}/*`);
  }
}

export async function seedPortfolioBundle(ownerUid: string, bundle: PortfolioBundle): Promise<void> {
  const path = `portfolios/${PORTFOLIO_DOC_ID}`;
  try {
    // Write parent document first so subcollection security rules see exists() == true.
    await setDoc(profileDocRef(), {
      ...buildProfilePayload(bundle.profile),
      ownerUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const firestore = requireDb();
    const batch = writeBatch(firestore);
    bundle.projects.forEach((project, idx) => {
      if (!isValidDocumentId(project.id)) return;
      batch.set(doc(firestore, path, 'projects', project.id), {
        ...buildProjectPayload({ ...project, sortOrder: idx }),
        ownerUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    bundle.experiences.forEach((exp, idx) => {
      if (!isValidDocumentId(exp.id)) return;
      batch.set(doc(firestore, path, 'experiences', exp.id), {
        ...buildExperiencePayload({ ...exp, sortOrder: idx }),
        ownerUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    bundle.skills.forEach((skill, idx) => {
      if (!isValidDocumentId(skill.id)) return;
      batch.set(doc(firestore, path, 'skills', skill.id), {
        ...buildSkillPayload({ ...skill, sortOrder: idx }),
        ownerUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    bundle.education.forEach((edu, idx) => {
      if (!isValidDocumentId(edu.id)) return;
      batch.set(doc(firestore, path, 'education', edu.id), {
        ...buildEducationPayload({ ...edu, sortOrder: idx }),
        ownerUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveProfile(
  ownerUid: string,
  profile: PortfolioProfile,
  existsInCloud: boolean,
): Promise<void> {
  const path = `portfolios/${PORTFOLIO_DOC_ID}`;
  try {
    if (existsInCloud) {
      await updateDoc(profileDocRef(), {
        ...buildProfilePayload(profile),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(profileDocRef(), {
        ...buildProfilePayload(profile),
        ownerUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, existsInCloud ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function toggleProfileVisibility(isPublic: boolean): Promise<void> {
  const path = `portfolios/${PORTFOLIO_DOC_ID}`;
  try {
    await updateDoc(profileDocRef(), {
      isPublic: Boolean(isPublic),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveProject(
  ownerUid: string,
  project: PortfolioProject,
  isExisting: boolean,
): Promise<void> {
  const path = `portfolios/${PORTFOLIO_DOC_ID}/projects/${project.id}`;
  try {
    const ref = doc(requireDb(), 'portfolios', PORTFOLIO_DOC_ID, 'projects', project.id);
    if (isExisting) {
      await updateDoc(ref, {
        ...buildProjectPayload(project),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...buildProjectPayload(project),
        ownerUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isExisting ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteProject(projectId: string): Promise<void> {
  const path = `portfolios/${PORTFOLIO_DOC_ID}/projects/${projectId}`;
  try {
    await deleteDoc(doc(requireDb(), 'portfolios', PORTFOLIO_DOC_ID, 'projects', projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveExperience(
  ownerUid: string,
  exp: PortfolioExperience,
  isExisting: boolean,
): Promise<void> {
  const path = `portfolios/${PORTFOLIO_DOC_ID}/experiences/${exp.id}`;
  try {
    const ref = doc(requireDb(), 'portfolios', PORTFOLIO_DOC_ID, 'experiences', exp.id);
    if (isExisting) {
      await updateDoc(ref, {
        ...buildExperiencePayload(exp),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...buildExperiencePayload(exp),
        ownerUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isExisting ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteExperience(experienceId: string): Promise<void> {
  const path = `portfolios/${PORTFOLIO_DOC_ID}/experiences/${experienceId}`;
  try {
    await deleteDoc(doc(requireDb(), 'portfolios', PORTFOLIO_DOC_ID, 'experiences', experienceId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveSkillGroup(
  ownerUid: string,
  skill: PortfolioSkillGroup,
  isExisting: boolean,
): Promise<void> {
  const path = `portfolios/${PORTFOLIO_DOC_ID}/skills/${skill.id}`;
  try {
    const ref = doc(requireDb(), 'portfolios', PORTFOLIO_DOC_ID, 'skills', skill.id);
    if (isExisting) {
      await updateDoc(ref, {
        ...buildSkillPayload(skill),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...buildSkillPayload(skill),
        ownerUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isExisting ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteSkillGroup(skillId: string): Promise<void> {
  const path = `portfolios/${PORTFOLIO_DOC_ID}/skills/${skillId}`;
  try {
    await deleteDoc(doc(requireDb(), 'portfolios', PORTFOLIO_DOC_ID, 'skills', skillId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveEducation(
  ownerUid: string,
  edu: PortfolioEducation,
  isExisting: boolean,
): Promise<void> {
  const path = `portfolios/${PORTFOLIO_DOC_ID}/education/${edu.id}`;
  try {
    const ref = doc(requireDb(), 'portfolios', PORTFOLIO_DOC_ID, 'education', edu.id);
    if (isExisting) {
      await updateDoc(ref, {
        ...buildEducationPayload(edu),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...buildEducationPayload(edu),
        ownerUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isExisting ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteEducation(educationId: string): Promise<void> {
  const path = `portfolios/${PORTFOLIO_DOC_ID}/education/${educationId}`;
  try {
    await deleteDoc(doc(requireDb(), 'portfolios', PORTFOLIO_DOC_ID, 'education', educationId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
