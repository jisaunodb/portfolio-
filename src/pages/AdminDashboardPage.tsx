import { useCallback, useEffect, useState } from 'react';
import {
  Briefcase,
  Code2,
  ExternalLink,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  Moon,
  Plus,
  Settings2,
  Sun,
  UserCog,
  Wrench,
  X,
} from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ToastStack, type ToastItem } from '../components/admin/AdminPrimitives';
import { ExperienceManager } from '../components/admin/ExperienceManager';
import { MessagesManager } from '../components/admin/MessagesManager';
import {
  ProfileManager,
  WhatsAppSettingsManager,
} from '../components/admin/ProfileAndSettingsManager';
import { ProjectsManager } from '../components/admin/ProjectsManager';
import { ServicesManager } from '../components/admin/ServicesManager';
import { SkillsManager } from '../components/admin/SkillsManager';
import { useAuth } from '../context/AuthContext';
import { adminApi, extractApiError } from '../services/api';
import type { ContactMessageItem, DashboardOverview } from '../types/portfolio';

type AdminTab =
  | 'dashboard'
  | 'projects'
  | 'services'
  | 'skills'
  | 'experience'
  | 'messages'
  | 'profile'
  | 'whatsapp';

const ADMIN_THEME_KEY = 'foyzur_admin_theme';

export function AdminDashboardPage() {
  const { admin, loading: authLoading, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem(ADMIN_THEME_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [recentMessages, setRecentMessages] = useState<ContactMessageItem[]>([]);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [overviewError, setOverviewError] = useState('');
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Quick-add modal triggers passed to child managers
  const [projectCreateTrigger, setProjectCreateTrigger] = useState(0);
  const [serviceCreateTrigger, setServiceCreateTrigger] = useState(0);
  const [skillCreateTrigger, setSkillCreateTrigger] = useState(0);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(ADMIN_THEME_KEY, theme);
    } catch {
      // Ignore storage error
    }
  }, [theme]);

  const notify = useCallback((type: 'success' | 'error', message: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const loadOverview = useCallback(async () => {
    setOverviewLoading(true);
    setOverviewError('');
    try {
      const data = await adminApi.getOverview();
      setOverview(data.overview);
      setRecentMessages(data.recentMessages);
    } catch (err) {
      const msg = extractApiError(err, 'Unable to load dashboard overview.');
      setOverviewError(msg);
      notify('error', msg);
    } finally {
      setOverviewLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    if (admin) {
      loadOverview();
    }
  }, [admin, loadOverview]);

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#07090F] text-sm text-slate-400">
        Verifying administrator session...
      </div>
    );
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const handleQuickAdd = (tab: 'projects' | 'services' | 'skills') => {
    setActiveTab(tab);
    setTimeout(() => {
      if (tab === 'projects') setProjectCreateTrigger((n) => n + 1);
      if (tab === 'services') setServiceCreateTrigger((n) => n + 1);
      if (tab === 'skills') setSkillCreateTrigger((n) => n + 1);
    }, 50);
  };

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'projects', label: 'Manage Projects', icon: FolderKanban },
    { id: 'services', label: 'Manage Services', icon: Wrench },
    { id: 'skills', label: 'Manage Skills', icon: Code2 },
    { id: 'experience', label: 'Manage Experience', icon: Briefcase },
    { id: 'messages', label: 'Contact Messages', icon: Mail },
    { id: 'profile', label: 'Profile Settings', icon: UserCog },
    { id: 'whatsapp', label: 'WhatsApp Settings', icon: MessageCircle },
  ];

  const currentTabTitle =
    navItems.find((n) => n.id === activeTab)?.label || 'Dashboard';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#07090F] dark:text-[#E6EAF2] transition-colors">
      <div className="flex min-h-screen">
        {/* Mobile Backdrop */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          />
        )}

        {/* Sidebar (256px) */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0B0E17] transition-transform duration-200 lg:static lg:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex h-16 items-center justify-between border-b border-slate-200 dark:border-white/[0.08] px-5">
            <span className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-white">
              Portfolio Admin
            </span>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="rounded p-1 text-slate-500 lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav aria-label="Admin navigation" className="flex-1 space-y-1 p-3 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg px-3.5 py-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#3B82F6] text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05] hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span className="inline-flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'messages' &&
                    overview &&
                    overview.unreadMessages > 0 && (
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          active ? 'text-white' : 'text-[#3B82F6] dark:text-[#60A5FA]'
                        }`}
                      >
                        {overview.unreadMessages}
                      </span>
                    )}
                </button>
              );
            })}
          </nav>

          {/* 9. Logout */}
          <div className="border-t border-slate-200 dark:border-white/[0.08] p-3">
            <div className="mb-2 px-3 text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {admin.email}
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-400 transition-colors hover:bg-rose-50 dark:hover:bg-rose-500/10"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        {/* Main Content Viewport */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Header */}
          <header className="sticky top-0 z-20 flex h-14 sm:h-16 items-center justify-between gap-2 sm:gap-4 border-b border-slate-200 dark:border-white/[0.08] bg-white/90 dark:bg-[#0B0E17]/90 px-4 sm:px-6 backdrop-blur-md">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 lg:hidden shrink-0"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 truncate">
                <span className="hidden sm:inline">Admin</span>
                <span className="hidden sm:inline" aria-hidden="true">/</span>
                <span className="font-semibold text-slate-900 dark:text-white truncate">
                  {currentTabTitle}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
                aria-label="Toggle dark or light theme"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/12 px-2.5 sm:px-3 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.05] whitespace-nowrap shrink-0"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-3.5 w-3.5 text-amber-400" />
                    <span className="hidden sm:inline">Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5 text-slate-700" />
                    <span className="hidden sm:inline">Dark</span>
                  </>
                )}
              </button>

              <Link
                to="/"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/12 px-2.5 sm:px-3 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.05] whitespace-nowrap shrink-0"
              >
                <span className="hidden sm:inline">View Portfolio</span>
                <span className="sm:hidden">Portfolio</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </header>

          {/* Content Body */}
          <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
            <div className="mb-5 sm:mb-6">
              <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {currentTabTitle}
              </h1>
            </div>

            {activeTab === 'dashboard' && (
              <div className="space-y-8">
                {overviewError && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-5 py-3.5 text-xs text-amber-800 dark:text-amber-200">
                    <span>{overviewError}</span>
                    <button
                      type="button"
                      onClick={loadOverview}
                      className="rounded-lg bg-amber-500/20 px-3 py-1.5 font-semibold text-amber-900 dark:text-amber-100 hover:bg-amber-500/30"
                    >
                      Retry Connection
                    </button>
                  </div>
                )}
                {/* KPI Cards */}
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    {
                      label: 'Total Projects',
                      value: overview?.totalProjects ?? 0,
                      sub: `${overview?.publishedProjects ?? 0} published`,
                      icon: FolderKanban,
                    },
                    {
                      label: 'Total Services',
                      value: overview?.totalServices ?? 0,
                      sub: `${overview?.activeServices ?? 0} active`,
                      icon: Wrench,
                    },
                    {
                      label: 'Total Skills',
                      value: overview?.totalSkills ?? 0,
                      sub: `${overview?.activeSkills ?? 0} active`,
                      icon: Code2,
                    },
                    {
                      label: 'Total Messages',
                      value: overview?.totalMessages ?? 0,
                      sub: `${overview?.unreadMessages ?? 0} unread`,
                      icon: Mail,
                    },
                  ].map((card) => {
                    const Icon = card.icon;
                    return (
                      <div
                        key={card.label}
                        className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0D111C] p-5"
                      >
                        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-medium">{card.label}</span>
                          <Icon className="h-4 w-4 text-[#3B82F6]" />
                        </div>
                        <div className="mt-3 font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                          {overviewLoading ? '—' : card.value}
                        </div>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {card.sub}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Quick Actions */}
                <div className="flex flex-col gap-3 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0D111C] p-4 sm:p-5 sm:flex-row sm:flex-wrap sm:items-center">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 sm:mr-2">
                    Quick Actions:
                  </span>
                  <div className="grid grid-cols-1 min-[440px]:grid-cols-2 sm:flex sm:flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleQuickAdd('projects')}
                      className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2563EB]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Quick Add Project</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickAdd('services')}
                      className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/15 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-[#3B82F6]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Quick Add Service</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickAdd('skills')}
                      className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/15 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-[#3B82F6]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Quick Add Skill</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('profile')}
                      className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/15 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-[#3B82F6]"
                    >
                      <UserCog className="h-3.5 w-3.5" />
                      <span>Profile &amp; Stats</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('whatsapp')}
                      className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/15 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-[#3B82F6]"
                    >
                      <Settings2 className="h-3.5 w-3.5" />
                      <span>WhatsApp Config</span>
                    </button>
                  </div>
                </div>

                {/* Recent Contact Messages */}
                <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0D111C]">
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] px-4 py-3.5 sm:px-6 sm:py-4">
                    <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                      Recent Contact Messages
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('messages')}
                      className="text-xs font-semibold text-[#3B82F6] hover:underline"
                    >
                      Open Inbox
                    </button>
                  </div>

                  {overviewLoading ? (
                    <div className="space-y-3 p-6">
                      {[1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className="h-10 animate-pulse rounded bg-slate-100 dark:bg-white/[0.04]"
                        />
                      ))}
                    </div>
                  ) : recentMessages.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                      No contact messages received yet. Submissions from your public contact form
                      appear here.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                      {recentMessages.map((msg) => (
                        <button
                          key={msg._id}
                          type="button"
                          onClick={() => setActiveTab('messages')}
                          className="flex w-full items-center justify-between gap-3 sm:gap-4 px-4 py-3 sm:px-6 sm:py-3.5 text-left text-xs transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.02]"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 dark:text-white truncate">
                              {msg.fullName} · {msg.subject}
                            </p>
                            <p className="mt-0.5 text-slate-500 dark:text-slate-400 truncate">
                              {msg.email} · {msg.projectType}
                            </p>
                          </div>
                          <div className="shrink-0 text-right">
                            <span
                              className={`capitalize font-medium ${
                                msg.status === 'unread'
                                  ? 'text-[#3B82F6]'
                                  : 'text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {msg.status}
                            </span>
                            <p className="mt-0.5 font-mono text-[11px] text-slate-400 tabular-nums">
                              {new Date(msg.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'projects' && (
              <ProjectsManager
                openCreateTrigger={projectCreateTrigger}
                onNotify={notify}
                onDataChanged={loadOverview}
              />
            )}

            {activeTab === 'services' && (
              <ServicesManager
                openCreateTrigger={serviceCreateTrigger}
                onNotify={notify}
                onDataChanged={loadOverview}
              />
            )}

            {activeTab === 'skills' && (
              <SkillsManager
                openCreateTrigger={skillCreateTrigger}
                onNotify={notify}
                onDataChanged={loadOverview}
              />
            )}

            {activeTab === 'experience' && <ExperienceManager onNotify={notify} />}

            {activeTab === 'messages' && (
              <MessagesManager onNotify={notify} onDataChanged={loadOverview} />
            )}

            {activeTab === 'profile' && <ProfileManager onNotify={notify} />}

            {activeTab === 'whatsapp' && <WhatsAppSettingsManager onNotify={notify} />}
          </main>
        </div>
      </div>

      <ToastStack
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
