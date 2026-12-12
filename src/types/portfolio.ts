export interface MediaAsset {
  url: string;
  publicId: string;
}

export interface ProjectItem {
  _id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  thumbnail: MediaAsset;
  screenshots: MediaAsset[];
  technologies: string[];
  category: string;
  liveDemoUrl: string;
  githubUrl: string;
  featured: boolean;
  status: 'published' | 'draft';
  completionDate?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ServiceItem {
  _id?: string;
  name: string;
  icon: string;
  shortDescription: string;
  detailedDescription: string;
  keyFeatures: string[];
  technologies: string[];
  image?: MediaAsset;
  displayOrder: number;
  isActive: boolean;
}

export const SKILL_CATEGORIES = [
  'Frontend Development',
  'Backend Development',
  'Database',
  'Programming Languages',
  'Tools & Technologies',
  'Deployment & DevOps',
] as const;

export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

export interface SkillItem {
  _id?: string;
  name: string;
  icon: string;
  iconImage?: MediaAsset;
  category: SkillCategory;
  shortDescription: string;
  displayOrder: number;
  isActive: boolean;
}

export interface ExperienceItem {
  _id?: string;
  title: string;
  organization: string;
  startDate: string;
  endDate: string;
  description: string;
  isCurrent: boolean;
  displayOrder: number;
}

export interface PortfolioStatItem {
  id: string;
  label: string;
  value: string;
  unit: string;
  note: string;
}

export interface PublicProfile {
  fullName: string;
  professionalTitle: string;
  profilePicture: MediaAsset;
  shortIntroduction: string;
  aboutDescription: string;
  email: string;
  location: string;
  githubUrl: string;
  linkedinUrl: string;
  facebookUrl: string;
  whatsappNumber: string;
  resumePdfUrl: string;
  availabilityStatus: string;
  portfolioStats?: PortfolioStatItem[];
}

export interface PublicSettings {
  whatsappNumber: string;
  whatsappEnabled: boolean;
  whatsappDefaultMessage: string;
}

export interface ContactMessageItem {
  _id: string;
  fullName: string;
  email: string;
  subject: string;
  projectType: string;
  budget: string;
  message: string;
  status: 'unread' | 'read' | 'replied';
  createdAt: string;
  updatedAt: string;
}

export interface DashboardOverview {
  totalProjects: number;
  publishedProjects: number;
  totalServices: number;
  activeServices: number;
  totalSkills: number;
  activeSkills: number;
  totalMessages: number;
  unreadMessages: number;
  totalExperiences: number;
  cloudinaryConfigured: boolean;
}

export interface AdminUser {
  id: string;
  email: string;
  role: 'admin';
}

export interface SetupStatus {
  dbConnected: boolean;
  dbConfigured?: boolean;
  dbIssue?: 'missing_uri' | 'auth_failed' | 'network_timeout' | 'connection_error' | null;
  cloudinaryConfigured: boolean;
  adminConfigured: boolean;
  canBootstrap: boolean;
}
