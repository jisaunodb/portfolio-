import axios from 'axios';
import type {
  AdminUser,
  ContactMessageItem,
  DashboardOverview,
  ExperienceItem,
  MediaAsset,
  ProjectItem,
  PublicProfile,
  PublicSettings,
  ServiceItem,
  SetupStatus,
  SkillItem,
} from '../types/portfolio';

const RAW_API_BASE =
  (import.meta.env.VITE_API_URL as string | undefined)?.trim().replace(/\/+$/, '') || '';

function resolveApiBase(): string {
  if (typeof window === 'undefined') return RAW_API_BASE;
  if (!RAW_API_BASE) return '';
  if (RAW_API_BASE === window.location.origin) return '';

  // AI Studio preview serves frontend and Express backend together on the same .run.app origin
  if (window.location.hostname.endsWith('.run.app')) {
    return '';
  }

  const isLocalHostBrowser =
    window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  const pointsToLocalHost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(RAW_API_BASE);

  if (!isLocalHostBrowser && pointsToLocalHost) {
    return '';
  }

  return RAW_API_BASE;
}

const API_BASE = resolveApiBase();

export const apiClient = axios.create({
  baseURL: API_BASE,
  timeout: 20000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
});

apiClient.interceptors.request.use((config) => {
  if (config.data instanceof FormData && config.headers) {
    if (typeof config.headers.delete === 'function') {
      config.headers.delete('Content-Type');
    } else {
      delete (config.headers as Record<string, unknown>)['Content-Type'];
    }
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      typeof window !== 'undefined' &&
      axios.isAxiosError(error) &&
      error.response?.status === 401
    ) {
      const requestUrl = String(error.config?.url || '');
      if (requestUrl.includes('/api/admin/')) {
        window.dispatchEvent(new CustomEvent('admin:unauthorized'));
      }
    }
    return Promise.reject(error);
  },
);

export function normalizeUrlInput(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)) {
    return trimmed;
  }
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/|$|\?|#)/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

export function extractApiError(err: unknown, fallback = 'Request failed.'): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { error?: string; message?: string } | undefined;
    if (data?.error || data?.message) {
      return data.error || data.message || fallback;
    }
    if (err.response) {
      if (err.response.status === 401) {
        return 'Your admin session expired. Please sign in again.';
      }
      if (err.response.status === 404) {
        return 'API endpoint not found (404). Make sure the backend API deployment is active.';
      }
      if (err.response.status === 413) {
        return 'Image file is too large for upload (max 4 MB). Please compress or resize the image.';
      }
      if (err.response.status >= 500) {
        return `Server error (${err.response.status}). Check your backend logs and database connection.`;
      }
      return `Request error (${err.response.status}). Please try again.`;
    }
    if (err.code === 'ERR_NETWORK' || !err.response) {
      const target = API_BASE || (typeof window !== 'undefined' ? window.location.origin : 'same-origin');
      if (RAW_API_BASE && API_BASE) {
        return `Unable to reach the configured API (${target}). If frontend and backend are hosted together on Vercel, remove VITE_API_URL and redeploy.`;
      }
      return `Unable to reach the server API (${target}). Please make sure the latest code is deployed and /api/health is accessible (and check Vercel Deployment Protection if using a preview URL).`;
    }
    return err.message || fallback;
  }
  if (err instanceof Error) return err.message;
  return fallback;
}

// Public Read-Only & Contact APIs
export const publicApi = {
  getProfile: async () => {
    const { data } = await apiClient.get<{ profile: PublicProfile; source: string }>('/api/profile');
    return data;
  },
  getSettings: async () => {
    const { data } = await apiClient.get<{ settings: PublicSettings; source: string }>(
      '/api/settings/public',
    );
    return data;
  },
  getServices: async () => {
    const { data } = await apiClient.get<{ services: ServiceItem[]; source: string }>(
      '/api/services',
    );
    return data;
  },
  getSkills: async () => {
    const { data } = await apiClient.get<{ skills: SkillItem[]; source: string }>('/api/skills');
    return data;
  },
  getExperiences: async () => {
    const { data } = await apiClient.get<{ experiences: ExperienceItem[]; source: string }>(
      '/api/experiences',
    );
    return data;
  },
  getProjects: async () => {
    const { data } = await apiClient.get<{ projects: ProjectItem[]; source: string }>(
      '/api/projects',
    );
    return data;
  },
  getProjectBySlug: async (slug: string) => {
    const { data } = await apiClient.get<{ project: ProjectItem }>(
      `/api/projects/${encodeURIComponent(slug)}`,
    );
    return data;
  },
  submitContact: async (payload: {
    fullName: string;
    email: string;
    subject: string;
    projectType: string;
    budget?: string;
    message: string;
    website?: string;
  }) => {
    const { data } = await apiClient.post<{ message: string }>('/api/contact', payload);
    return data;
  },
};

// Auth APIs
export const authApi = {
  getSetupStatus: async () => {
    const { data } = await apiClient.get<SetupStatus>('/api/auth/setup-status');
    return data;
  },
  bootstrap: async (payload: { email: string; password: string }) => {
    const { data } = await apiClient.post<{ admin: AdminUser }>('/api/auth/bootstrap', payload);
    return data;
  },
  login: async (payload: { email: string; password: string }) => {
    const { data } = await apiClient.post<{ admin: AdminUser }>('/api/auth/login', payload);
    return data;
  },
  logout: async () => {
    await apiClient.post('/api/auth/logout');
  },
  me: async () => {
    const { data } = await apiClient.get<{ admin: AdminUser }>('/api/auth/me');
    return data;
  },
};

// Admin Protected CRUD APIs
export const adminApi = {
  getOverview: async () => {
    const { data } = await apiClient.get<{
      overview: DashboardOverview;
      recentMessages: ContactMessageItem[];
    }>('/api/admin/overview');
    return data;
  },

  // Projects
  listProjects: async () => {
    const { data } = await apiClient.get<{ projects: ProjectItem[] }>('/api/admin/projects');
    return data.projects;
  },
  createProject: async (payload: Omit<ProjectItem, '_id' | 'createdAt' | 'updatedAt'>) => {
    const { data } = await apiClient.post<{ project: ProjectItem }>('/api/admin/projects', payload);
    return data.project;
  },
  updateProject: async (id: string, payload: Partial<ProjectItem>) => {
    const { data } = await apiClient.put<{ project: ProjectItem }>(
      `/api/admin/projects/${id}`,
      payload,
    );
    return data.project;
  },
  deleteProject: async (id: string) => {
    await apiClient.delete(`/api/admin/projects/${id}`);
  },

  // Services
  listServices: async () => {
    const { data } = await apiClient.get<{ services: ServiceItem[] }>('/api/admin/services');
    return data.services;
  },
  createService: async (payload: Omit<ServiceItem, '_id'>) => {
    const { data } = await apiClient.post<{ service: ServiceItem }>('/api/admin/services', payload);
    return data.service;
  },
  updateService: async (id: string, payload: Partial<ServiceItem>) => {
    const { data } = await apiClient.put<{ service: ServiceItem }>(
      `/api/admin/services/${id}`,
      payload,
    );
    return data.service;
  },
  deleteService: async (id: string) => {
    await apiClient.delete(`/api/admin/services/${id}`);
  },

  // Skills
  listSkills: async () => {
    const { data } = await apiClient.get<{ skills: SkillItem[] }>('/api/admin/skills');
    return data.skills;
  },
  createSkill: async (payload: Omit<SkillItem, '_id'>) => {
    const { data } = await apiClient.post<{ skill: SkillItem }>('/api/admin/skills', payload);
    return data.skill;
  },
  updateSkill: async (id: string, payload: Partial<SkillItem>) => {
    const { data } = await apiClient.put<{ skill: SkillItem }>(`/api/admin/skills/${id}`, payload);
    return data.skill;
  },
  deleteSkill: async (id: string) => {
    await apiClient.delete(`/api/admin/skills/${id}`);
  },

  // Experiences
  listExperiences: async () => {
    const { data } = await apiClient.get<{ experiences: ExperienceItem[] }>(
      '/api/admin/experiences',
    );
    return data.experiences;
  },
  createExperience: async (payload: Omit<ExperienceItem, '_id'>) => {
    const { data } = await apiClient.post<{ experience: ExperienceItem }>(
      '/api/admin/experiences',
      payload,
    );
    return data.experience;
  },
  updateExperience: async (id: string, payload: Partial<ExperienceItem>) => {
    const { data } = await apiClient.put<{ experience: ExperienceItem }>(
      `/api/admin/experiences/${id}`,
      payload,
    );
    return data.experience;
  },
  deleteExperience: async (id: string) => {
    await apiClient.delete(`/api/admin/experiences/${id}`);
  },

  // Messages
  listMessages: async (params?: { status?: string; search?: string; sort?: 'newest' | 'oldest' }) => {
    const { data } = await apiClient.get<{ messages: ContactMessageItem[] }>(
      '/api/admin/messages',
      { params },
    );
    return data.messages;
  },
  updateMessageStatus: async (id: string, status: ContactMessageItem['status']) => {
    const { data } = await apiClient.patch<{ message: ContactMessageItem }>(
      `/api/admin/messages/${id}`,
      { status },
    );
    return data.message;
  },
  deleteMessage: async (id: string) => {
    await apiClient.delete(`/api/admin/messages/${id}`);
  },

  // Profile
  getProfile: async () => {
    const { data } = await apiClient.get<{ profile: PublicProfile }>('/api/admin/profile');
    return data.profile;
  },
  updateProfile: async (payload: Partial<PublicProfile>) => {
    const { data } = await apiClient.put<{ profile: PublicProfile }>(
      '/api/admin/profile',
      payload,
    );
    return data.profile;
  },

  // Settings
  getSettings: async () => {
    const { data } = await apiClient.get<{ settings: PublicSettings }>('/api/admin/settings');
    return data.settings;
  },
  updateSettings: async (payload: Partial<PublicSettings>) => {
    const { data } = await apiClient.put<{ settings: PublicSettings }>(
      '/api/admin/settings',
      payload,
    );
    return data.settings;
  },

  // Cloudinary Upload
  uploadImage: async (file: File, folder: 'projects' | 'profile' | 'services' | 'skills') => {
    if (file.size > 4 * 1024 * 1024) {
      throw new Error('Image file must be 4 MB or smaller. Please compress or resize it first.');
    }
    const formData = new FormData();
    formData.append('image', file);
    formData.append('folder', folder);
    const { data } = await apiClient.post<MediaAsset>('/api/admin/upload', formData, {
      timeout: 60000,
      headers: {
        'X-Requested-With': 'XMLHttpRequest',
      },
    });
    return data;
  },
};
