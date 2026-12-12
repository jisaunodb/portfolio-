export interface CodeTab {
  id: string;
  filename: string;
  tech: string;
  layer: string;
  summary: string;
  lines: Array<{
    text: string;
    highlight?: 'keyword' | 'type' | 'string' | 'fn' | 'comment' | 'plain';
  }>;
}

export interface TimelineItem {
  id: string;
  period: string;
  phase: string;
  title: string;
  description: string;
  focus: string;
}

export interface EditableStat {
  id: string;
  label: string;
  value: string;
  unit: string;
  note: string;
}

export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  description: string;
  capabilities: string[];
  iconName: 'layers' | 'layout' | 'server' | 'shopping-bag' | 'bar-chart' | 'database';
  accent: 'blue' | 'violet' | 'cyan';
}

export interface ArchitectureProject {
  id: string;
  category: 'Full-Stack MERN' | 'E-Commerce' | 'Dashboards & APIs';
  title: string;
  subtitle: string;
  description: string;
  architectureHighlights: string[];
  stack: string[];
  endpoints: Array<{ method: 'GET' | 'POST' | 'PATCH' | 'DELETE'; path: string; purpose: string }>;
  schemaPreview: string[];
}

export const PROFILE = {
  name: 'FOYJUR RAHMAN',
  title: 'MERN Stack Developer | Full-Stack Web Developer',
  availability: 'AVAILABLE FOR PROJECTS',
  intro:
    'I build scalable, modern, and high-performance web applications with clean architecture, intuitive user experiences, and powerful backend systems.',
  email: 'mdjisaun86@gmail.com',
  githubUrl: 'https://github.com/jisaunodb',
  facebookUrl: 'https://www.facebook.com/md.jisaun.3',
  focusAreas: [
    'MERN Stack Development',
    'Full-Stack Web Applications',
    'Frontend Development',
    'Backend Development',
    'REST API Development',
    'Database Design',
    'Authentication & Authorization',
    'Admin Dashboard Development',
    'E-commerce Development',
    'Business Management Systems',
  ],
};

export const HERO_CODE_TABS: CodeTab[] = [
  {
    id: 'express',
    filename: 'server.ts',
    tech: 'Express.js',
    layer: 'REST API Layer',
    summary: 'Modular Express gateway with rate limiting, structured validation, and typed route handlers.',
    lines: [
      { text: "import express from 'express';", highlight: 'keyword' },
      { text: "import { protect, requireRole } from './middleware/auth';", highlight: 'keyword' },
      { text: "import { orderRouter } from './routes/orders';", highlight: 'keyword' },
      { text: '', highlight: 'plain' },
      { text: 'const app = express();', highlight: 'fn' },
      { text: 'app.use(express.json({ limit: "1mb" }));', highlight: 'plain' },
      { text: '', highlight: 'plain' },
      { text: "app.use('/api/v1/orders', protect, orderRouter);", highlight: 'string' },
      { text: "app.get('/api/v1/admin/metrics', protect, requireRole('admin'), getMetrics);", highlight: 'fn' },
    ],
  },
  {
    id: 'mongodb',
    filename: 'OrderModel.ts',
    tech: 'MongoDB',
    layer: 'Database Schema',
    summary: 'Indexed Mongoose schema engineered for high-throughput e-commerce and audit queries.',
    lines: [
      { text: "import { Schema, model } from 'mongoose';", highlight: 'keyword' },
      { text: '', highlight: 'plain' },
      { text: 'const orderSchema = new Schema({', highlight: 'type' },
      { text: '  customerId: { type: Schema.Types.ObjectId, ref: "User", index: true },', highlight: 'plain' },
      { text: '  lineItems: [{ sku: String, qty: Number, unitPrice: Number }],', highlight: 'plain' },
      { text: '  status: { type: String, enum: ["pending", "paid", "fulfilled"] },', highlight: 'string' },
      { text: '  totalCents: { type: Number, required: true }', highlight: 'plain' },
      { text: '}, { timestamps: true });', highlight: 'plain' },
      { text: 'export const Order = model("Order", orderSchema);', highlight: 'fn' },
    ],
  },
  {
    id: 'react',
    filename: 'Dashboard.tsx',
    tech: 'React',
    layer: 'Frontend Interface',
    summary: 'Responsive React interface with optimistic updates, role-guarded views, and clean state flow.',
    lines: [
      { text: "import { useRevenueQuery } from '@/hooks/useRevenueQuery';", highlight: 'keyword' },
      { text: '', highlight: 'plain' },
      { text: 'export function OperationsBoard({ range }: { range: "7d" | "30d" }) {', highlight: 'fn' },
      { text: '  const { data, isLoading } = useRevenueQuery(range);', highlight: 'plain' },
      { text: '  if (isLoading) return <BoardSkeleton />;', highlight: 'keyword' },
      { text: '  return (', highlight: 'plain' },
      { text: '    <section className="grid gap-6 lg:grid-cols-3">', highlight: 'type' },
      { text: '      <LedgerTable entries={data.settlements} />', highlight: 'string' },
      { text: '    </section>', highlight: 'type' },
      { text: '  );', highlight: 'plain' },
      { text: '}', highlight: 'plain' },
    ],
  },
  {
    id: 'node',
    filename: 'authMiddleware.ts',
    tech: 'Node.js',
    layer: 'Auth & Security',
    summary: 'Stateless JWT verification paired with fine-grained role-based access control.',
    lines: [
      { text: "import jwt from 'jsonwebtoken';", highlight: 'keyword' },
      { text: "import type { Request, Response, NextFunction } from 'express';", highlight: 'keyword' },
      { text: '', highlight: 'plain' },
      { text: 'export function requireRole(...roles: string[]) {', highlight: 'fn' },
      { text: '  return (req: Request, res: Response, next: NextFunction) => {', highlight: 'plain' },
      { text: '    const userRole = req.auth?.role;', highlight: 'plain' },
      { text: '    if (!userRole || !roles.includes(userRole)) {', highlight: 'keyword' },
      { text: '      return res.status(403).json({ error: "Access denied" });', highlight: 'string' },
      { text: '    }', highlight: 'plain' },
      { text: '    return next();', highlight: 'keyword' },
      { text: '  };', highlight: 'plain' },
      { text: '}', highlight: 'plain' },
    ],
  },
];

export const TERMINAL_PRESETS: Record<string, string[]> = {
  'stack --inspect': [
    'Runtime: Node.js + TypeScript',
    'API Framework: Express.js (REST / RBAC / Validation)',
    'Databases: MongoDB (Aggregation) + PostgreSQL (Relational)',
    'Client: React.js + Tailwind CSS + Modular State',
  ],
  'routes --verify': [
    'POST   /api/v1/auth/login          -> JWT + Refresh Rotation',
    'GET    /api/v1/products            -> Indexed Paginated Query',
    'POST   /api/v1/orders              -> Atomic Inventory Transaction',
    'GET    /api/v1/admin/analytics     -> Role-Protected Aggregation',
  ],
  'arch --principles': [
    '1. Separation of concerns across controller, service, and repository layers',
    '2. Predictable schema validation before database writes',
    '3. Responsive UI with accessible contrast and low interaction latency',
  ],
};

export const TIMELINE_ITEMS: TimelineItem[] = [
  {
    id: 'foundations',
    period: 'Phase 01',
    phase: 'Frontend Architecture',
    title: 'Semantic UI & Component Engineering',
    description:
      'Built a strong foundation in modern JavaScript, responsive CSS architecture, and component-driven React interfaces focused on accessibility, speed, and intuitive user journeys.',
    focus: 'React · JavaScript · Tailwind CSS · Responsive Design',
  },
  {
    id: 'backend',
    period: 'Phase 02',
    phase: 'Server & Data Modeling',
    title: 'REST APIs, Databases & Auth Systems',
    description:
      'Expanded deep into Node.js, Express.js, MongoDB, and PostgreSQL—designing normalized and document schemas, secure JWT authentication, and role-based access middleware.',
    focus: 'Node.js · Express.js · MongoDB · PostgreSQL · JWT RBAC',
  },
  {
    id: 'systems',
    period: 'Phase 03',
    phase: 'Production Business Platforms',
    title: 'E-Commerce & Management Systems',
    description:
      'Combined frontend craft and backend reliability into complete MERN platforms: multi-role admin dashboards, inventory and order pipelines, payment integrations, and analytics.',
    focus: 'Full-Stack MERN · Admin Dashboards · E-Commerce · API Integration',
  },
  {
    id: 'current',
    period: 'Present',
    phase: 'Continuous Evolution',
    title: 'Scalable Architecture & Modern Tooling',
    description:
      'Refining end-to-end engineering practices with TypeScript, modular API gateways, query optimization, and emerging web standards to deliver dependable digital products.',
    focus: 'TypeScript · Clean Architecture · Performance Optimization',
  },
];

// Default career metrics managed from the Admin Dashboard and stored in MongoDB.
export const DEFAULT_EDITABLE_STATS: EditableStat[] = [
  {
    id: 'stat-projects',
    label: 'Completed Projects',
    value: '10',
    unit: '+',
    note: 'Full-stack web applications, APIs & production systems delivered',
  },
  {
    id: 'stat-years',
    label: 'Years Coding',
    value: '2',
    unit: '+',
    note: 'Hands-on full-stack MERN & JavaScript/TypeScript development',
  },
  {
    id: 'stat-tech',
    label: 'Core Technologies',
    value: '15',
    unit: '+',
    note: 'MongoDB, Express, React, Node.js, TypeScript, PostgreSQL & more',
  },
  {
    id: 'stat-clients',
    label: 'Client Service Projects',
    value: '5',
    unit: '+',
    note: 'Custom client solutions, dashboards & full-stack web services',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'mern-stack',
    index: '01.',
    title: 'MERN Stack Development',
    description:
      'Full-stack web applications using MongoDB, Express.js, React.js, and Node.js.',
    capabilities: ['End-to-End Architecture', 'Unified Data Flow', 'Production Deployment'],
    iconName: 'layers',
    accent: 'blue',
  },
  {
    id: 'frontend-dev',
    index: '02.',
    title: 'Frontend Development',
    description:
      'Responsive, modern, and interactive interfaces using React, JavaScript, Tailwind CSS, and modern frontend technologies.',
    capabilities: ['Component Systems', 'Accessible Layouts', 'Fast Client Performance'],
    iconName: 'layout',
    accent: 'cyan',
  },
  {
    id: 'backend-dev',
    index: '03.',
    title: 'Backend Development',
    description:
      'Scalable REST APIs, server-side architecture, business logic, and secure backend systems.',
    capabilities: ['RESTful Endpoints', 'Middleware Pipelines', 'Input Validation'],
    iconName: 'server',
    accent: 'violet',
  },
  {
    id: 'ecommerce-dev',
    index: '04.',
    title: 'E-commerce Development',
    description:
      'Complete e-commerce solutions with product management, shopping carts, orders, payment integration, and admin dashboards.',
    capabilities: ['Catalog & Cart Logic', 'Checkout & Payments', 'Order Tracking'],
    iconName: 'shopping-bag',
    accent: 'blue',
  },
  {
    id: 'admin-dashboards',
    index: '05.',
    title: 'Admin Dashboard & Management Systems',
    description:
      'Custom dashboards, role-based access, analytics, and business management applications.',
    capabilities: ['Role-Based Access', 'Operational Analytics', 'Inventory & Workflows'],
    iconName: 'bar-chart',
    accent: 'violet',
  },
  {
    id: 'api-database',
    index: '06.',
    title: 'API Integration & Database Management',
    description:
      'Third-party API integration, MongoDB, PostgreSQL, authentication, and database optimization.',
    capabilities: ['MongoDB & PostgreSQL', 'External Webhooks', 'Query Indexing'],
    iconName: 'database',
    accent: 'cyan',
  },
];

export const ARCHITECTURE_PROJECTS: ArchitectureProject[] = [
  {
    id: 'commerce-core',
    category: 'E-Commerce',
    title: 'Multi-Vendor Commerce & Order Engine',
    subtitle: 'E-Commerce Architecture · MERN Stack',
    description:
      'A full-stack storefront and vendor operations platform engineered around atomic cart state, server-validated checkout pricing, payment webhook verification, and an executive fulfillment dashboard.',
    architectureHighlights: [
      'Server-side price & stock verification before payment intent creation',
      'Indexed MongoDB product catalog supporting faceted filtering and search',
      'Separate customer checkout flow and role-restricted vendor admin console',
    ],
    stack: ['React', 'Tailwind CSS', 'Node.js', 'Express.js', 'MongoDB'],
    endpoints: [
      { method: 'GET', path: '/api/v1/catalog/products', purpose: 'Paginated catalog with category & price filters' },
      { method: 'POST', path: '/api/v1/checkout/session', purpose: 'Server-validated cart calculation & payment init' },
      { method: 'PATCH', path: '/api/v1/admin/orders/:id', purpose: 'Role-protected fulfillment status transition' },
    ],
    schemaPreview: ['users (role, addresses)', 'products (sku, stock, priceCents)', 'orders (items[], paymentStatus)'],
  },
  {
    id: 'business-ops-suite',
    category: 'Dashboards & APIs',
    title: 'Enterprise Admin & Business Management Suite',
    subtitle: 'Role-Based Dashboard · Full-Stack System',
    description:
      'Centralized internal management system for tracking operations, staff permissions, client records, and real-time reporting with strict JWT authentication and audit logging.',
    architectureHighlights: [
      'Hierarchical RBAC middleware guarding routes by department and privilege',
      'PostgreSQL relational tables with clean foreign-key constraints and reporting views',
      'Modular React dashboard workspace with filterable tables and exportable summaries',
    ],
    stack: ['React', 'TypeScript', 'Express.js', 'PostgreSQL', 'JWT Auth'],
    endpoints: [
      { method: 'POST', path: '/api/v1/auth/refresh', purpose: 'HTTP-only refresh token rotation' },
      { method: 'GET', path: '/api/v1/reports/summary', purpose: 'Aggregated KPI breakdowns by date range' },
      { method: 'POST', path: '/api/v1/team/permissions', purpose: 'Granular role assignment by admin' },
    ],
    schemaPreview: ['accounts (email, passwordHash, role)', 'workspaces (ownerId, settings)', 'audit_logs (actorId, action, timestamp)'],
  },
  {
    id: 'api-gateway-hub',
    category: 'Full-Stack MERN',
    title: 'Scalable SaaS Workspace & API Integration Core',
    subtitle: 'MERN Application · External API Pipeline',
    description:
      'Full-stack web application uniting a clean customer portal with an Express.js integration layer that synchronizes third-party billing, notifications, and database records reliably.',
    architectureHighlights: [
      'Idempotent webhook receivers preventing duplicate processing on network retries',
      'Clean service-layer separation isolating business rules from HTTP transport',
      'Optimized React client with debounced queries and structured error boundaries',
    ],
    stack: ['MongoDB', 'Express.js', 'React', 'Node.js', 'REST APIs'],
    endpoints: [
      { method: 'POST', path: '/api/v1/integrations/sync', purpose: 'Queued external API synchronization' },
      { method: 'GET', path: '/api/v1/workspace/activity', purpose: 'Cursor-paginated event timeline' },
      { method: 'DELETE', path: '/api/v1/tokens/:id', purpose: 'Immediate API credential revocation' },
    ],
    schemaPreview: ['workspaces (plan, apiKeys)', 'sync_jobs (provider, status, payload)', 'notifications (userId, readAt)'],
  },
];
