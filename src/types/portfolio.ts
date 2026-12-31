export const OWNER_EMAIL = 'kaushikjain2004@gmail.com';
export const PORTFOLIO_DOC_ID = 'main';

export interface PortfolioProfile {
  fullName: string;
  headline: string;
  bio: string;
  location: string;
  availability: string;
  heroImageUrl: string;
  heroImageAlt: string;
  publicEmail: string;
  githubUrl: string;
  linkedinUrl: string;
  websiteUrl: string;
  metricOneValue: string;
  metricOneLabel: string;
  metricTwoValue: string;
  metricTwoLabel: string;
  metricThreeValue: string;
  metricThreeLabel: string;
  isPublic: boolean;
  ownerUid?: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  category: string;
  year: string;
  role: string;
  summary: string;
  details: string;
  highlights: string[];
  technologies: string[];
  imageUrl: string;
  liveUrl: string;
  repoUrl: string;
  featured: boolean;
  sortOrder: number;
  ownerUid?: string;
}

export interface PortfolioExperience {
  id: string;
  role: string;
  organization: string;
  location: string;
  period: string;
  summary: string;
  highlights: string[];
  sortOrder: number;
  ownerUid?: string;
}

export interface PortfolioSkillGroup {
  id: string;
  groupName: string;
  description: string;
  items: string[];
  sortOrder: number;
  ownerUid?: string;
}

export interface PortfolioEducation {
  id: string;
  degree: string;
  institution: string;
  location: string;
  period: string;
  notes: string;
  sortOrder: number;
  ownerUid?: string;
}

export interface PortfolioBundle {
  profile: PortfolioProfile;
  projects: PortfolioProject[];
  experiences: PortfolioExperience[];
  skills: PortfolioSkillGroup[];
  education: PortfolioEducation[];
}
