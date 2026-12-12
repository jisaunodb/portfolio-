import { Experience } from '../models/Experience.js';
import { Profile } from '../models/Profile.js';
import { Service } from '../models/Service.js';
import { Settings } from '../models/Settings.js';
import { Skill } from '../models/Skill.js';

export const DEFAULT_PORTFOLIO_STATS = [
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

export const DEFAULT_PUBLIC_PROFILE = {
  fullName: 'FOYJUR RAHMAN',
  professionalTitle: 'MERN Stack Developer | Full-Stack Web Developer',
  profilePicture: { url: '', publicId: '' },
  shortIntroduction:
    'I build scalable, modern, and high-performance web applications with clean architecture, intuitive user experiences, and powerful backend systems.',
  aboutDescription:
    'I focus on building scalable, maintainable, and user-friendly applications—bridging thoughtful frontend craft with dependable backend engineering across the full MERN stack.',
  email: 'mdjisaun86@gmail.com',
  location: 'Remote / Worldwide',
  githubUrl: 'https://github.com/jisaunodb',
  linkedinUrl: '',
  facebookUrl: 'https://www.facebook.com/md.jisaun.3',
  whatsappNumber: '8801873992652',
  resumePdfUrl: '',
  availabilityStatus: 'AVAILABLE FOR PROJECTS',
  portfolioStats: DEFAULT_PORTFOLIO_STATS,
};

export const DEFAULT_PUBLIC_SETTINGS = {
  whatsappNumber: '8801873992652',
  whatsappEnabled: true,
  whatsappDefaultMessage:
    'Hello FOYJUR RAHMAN, I visited your portfolio and would like to discuss a project.',
};

export const DEFAULT_SERVICES_SEED = [
  {
    name: 'MERN Stack Development',
    icon: 'layers',
    shortDescription:
      'Full-stack web applications using MongoDB, Express.js, React.js, and Node.js.',
    detailedDescription:
      'Complete end-to-end engineering from data modeling and REST API design to responsive React interfaces and production deployment.',
    keyFeatures: ['End-to-End Architecture', 'Unified Data Flow', 'Production Deployment'],
    technologies: ['MongoDB', 'Express.js', 'React', 'Node.js'],
    displayOrder: 1,
    isActive: true,
  },
  {
    name: 'Frontend Development',
    icon: 'layout',
    shortDescription:
      'Responsive, modern, and interactive interfaces using React, JavaScript, Tailwind CSS, and modern frontend technologies.',
    detailedDescription:
      'Component-driven interfaces built with accessibility, crisp typography, smooth motion, and fast client rendering.',
    keyFeatures: ['Component Systems', 'Accessible Layouts', 'Fast Client Performance'],
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
    displayOrder: 2,
    isActive: true,
  },
  {
    name: 'Backend Development',
    icon: 'server',
    shortDescription:
      'Scalable REST APIs, server-side architecture, business logic, and secure backend systems.',
    detailedDescription:
      'Modular MVC Express services with strict validation, JWT authorization, rate limiting, and structured error handling.',
    keyFeatures: ['RESTful Endpoints', 'Middleware Pipelines', 'Input Validation'],
    technologies: ['Node.js', 'Express.js', 'JWT', 'REST APIs'],
    displayOrder: 3,
    isActive: true,
  },
  {
    name: 'E-commerce Development',
    icon: 'shopping-bag',
    shortDescription:
      'Complete e-commerce solutions with product management, shopping carts, orders, payment integration, and admin dashboards.',
    detailedDescription:
      'Storefronts and vendor consoles engineered with server-validated checkout totals, inventory management, and order tracking.',
    keyFeatures: ['Catalog & Cart Logic', 'Checkout & Payments', 'Order Tracking'],
    technologies: ['MERN Stack', 'Payment Webhooks', 'Admin Console'],
    displayOrder: 4,
    isActive: true,
  },
  {
    name: 'Admin Dashboard & Management Systems',
    icon: 'bar-chart',
    shortDescription:
      'Custom dashboards, role-based access, analytics, and business management applications.',
    detailedDescription:
      'Operational SaaS dashboards with clean data tables, role-based access control, analytics summaries, and workflow automation.',
    keyFeatures: ['Role-Based Access', 'Operational Analytics', 'Inventory & Workflows'],
    technologies: ['React', 'Node.js', 'MongoDB', 'PostgreSQL'],
    displayOrder: 5,
    isActive: true,
  },
  {
    name: 'API Integration & Database Management',
    icon: 'database',
    shortDescription:
      'Third-party API integration, MongoDB, PostgreSQL, authentication, and database optimization.',
    detailedDescription:
      'Schema modeling, query indexing, webhook synchronization, and third-party API integrations built for reliability.',
    keyFeatures: ['MongoDB & PostgreSQL', 'External Webhooks', 'Query Indexing'],
    technologies: ['MongoDB', 'PostgreSQL', 'Mongoose', 'Cloudinary'],
    displayOrder: 6,
    isActive: true,
  },
];

export const DEFAULT_SKILLS_SEED = [
  {
    name: 'React.js',
    icon: 'atom',
    category: 'Frontend Development',
    shortDescription: 'Modular UI architecture, hooks, state management, and routing.',
    displayOrder: 1,
    isActive: true,
  },
  {
    name: 'Tailwind CSS',
    icon: 'palette',
    category: 'Frontend Development',
    shortDescription: 'Design systems, responsive grids, and accessible dark/light theming.',
    displayOrder: 2,
    isActive: true,
  },
  {
    name: 'Node.js',
    icon: 'cpu',
    category: 'Backend Development',
    shortDescription: 'Event-driven server applications, streams, and async service pipelines.',
    displayOrder: 3,
    isActive: true,
  },
  {
    name: 'Express.js',
    icon: 'server',
    category: 'Backend Development',
    shortDescription: 'Structured REST APIs, middleware security, and MVC controllers.',
    displayOrder: 4,
    isActive: true,
  },
  {
    name: 'MongoDB',
    icon: 'database',
    category: 'Database',
    shortDescription: 'Document modeling, Mongoose schemas, aggregation, and indexing.',
    displayOrder: 5,
    isActive: true,
  },
  {
    name: 'PostgreSQL',
    icon: 'table',
    category: 'Database',
    shortDescription: 'Relational schema design, foreign-key integrity, and SQL optimization.',
    displayOrder: 6,
    isActive: true,
  },
  {
    name: 'JavaScript & TypeScript',
    icon: 'code',
    category: 'Programming Languages',
    shortDescription: 'Type-safe full-stack engineering across client and server runtimes.',
    displayOrder: 7,
    isActive: true,
  },
  {
    name: 'Git, GitHub & Postman',
    icon: 'wrench',
    category: 'Tools & Technologies',
    shortDescription: 'Version control workflows, API contract testing, and Cloudinary media.',
    displayOrder: 8,
    isActive: true,
  },
  {
    name: 'Vercel & Render',
    icon: 'cloud',
    category: 'Deployment & DevOps',
    shortDescription: 'Environment hardening, CORS configuration, and production releases.',
    displayOrder: 9,
    isActive: true,
  },
];

export const DEFAULT_EXPERIENCES_SEED = [
  {
    title: 'Semantic UI & Component Engineering',
    organization: 'Frontend Architecture Focus',
    startDate: 'Phase 01',
    endDate: 'Foundation',
    description:
      'Built a strong foundation in modern JavaScript, responsive CSS architecture, and component-driven React interfaces focused on accessibility, speed, and intuitive user journeys.',
    isCurrent: false,
    displayOrder: 1,
  },
  {
    title: 'REST APIs, Databases & Auth Systems',
    organization: 'Backend & Data Engineering',
    startDate: 'Phase 02',
    endDate: 'Backend Core',
    description:
      'Expanded deep into Node.js, Express.js, MongoDB, and PostgreSQL—designing normalized and document schemas, secure JWT authentication, and role-based access middleware.',
    isCurrent: false,
    displayOrder: 2,
  },
  {
    title: 'E-Commerce & Management Systems',
    organization: 'Full-Stack MERN Development',
    startDate: 'Phase 03',
    endDate: 'Present',
    description:
      'Combining frontend craft and backend reliability into complete MERN platforms: multi-role admin dashboards, inventory and order pipelines, payment integrations, and analytics.',
    isCurrent: true,
    displayOrder: 3,
  },
];

export async function ensureInitialContentSeeded(): Promise<void> {
  const [existingProfile, existingSettings, serviceCount, skillCount, expCount] = await Promise.all([
    Profile.findOne({ singletonKey: 'primary' }),
    Settings.findOne({ singletonKey: 'primary' }),
    Service.countDocuments(),
    Skill.countDocuments(),
    Experience.countDocuments(),
  ]);

  if (!existingProfile) {
    await Profile.create({ singletonKey: 'primary', ...DEFAULT_PUBLIC_PROFILE });
  } else {
    let profileChanged = false;
    if (existingProfile.fullName === 'Foyzur Rahman') {
      existingProfile.fullName = DEFAULT_PUBLIC_PROFILE.fullName;
      profileChanged = true;
    }
    if (existingProfile.email === 'contact@foyzurrahman.dev' || !existingProfile.email) {
      existingProfile.email = DEFAULT_PUBLIC_PROFILE.email;
      profileChanged = true;
    }
    if (existingProfile.facebookUrl === 'https://facebook.com' || !existingProfile.facebookUrl) {
      existingProfile.facebookUrl = DEFAULT_PUBLIC_PROFILE.facebookUrl;
      profileChanged = true;
    }
    if (existingProfile.githubUrl === 'https://github.com' || !existingProfile.githubUrl) {
      existingProfile.githubUrl = DEFAULT_PUBLIC_PROFILE.githubUrl;
      profileChanged = true;
    }
    if (!existingProfile.whatsappNumber) {
      existingProfile.whatsappNumber = DEFAULT_PUBLIC_PROFILE.whatsappNumber;
      profileChanged = true;
    }
    if (!Array.isArray(existingProfile.portfolioStats) || existingProfile.portfolioStats.length === 0) {
      existingProfile.portfolioStats = DEFAULT_PORTFOLIO_STATS;
      profileChanged = true;
    }
    if (profileChanged) {
      await existingProfile.save();
    }
  }

  if (!existingSettings) {
    await Settings.create({ singletonKey: 'primary', ...DEFAULT_PUBLIC_SETTINGS });
  } else if (!existingSettings.whatsappNumber && !existingSettings.whatsappEnabled) {
    existingSettings.whatsappNumber = DEFAULT_PUBLIC_SETTINGS.whatsappNumber;
    existingSettings.whatsappEnabled = true;
    if (
      !existingSettings.whatsappDefaultMessage ||
      existingSettings.whatsappDefaultMessage.includes('Hello Foyzur,')
    ) {
      existingSettings.whatsappDefaultMessage = DEFAULT_PUBLIC_SETTINGS.whatsappDefaultMessage;
    }
    await existingSettings.save();
  }

  if (serviceCount === 0) {
    await Service.insertMany(DEFAULT_SERVICES_SEED);
  }
  if (skillCount === 0) {
    await Skill.insertMany(DEFAULT_SKILLS_SEED);
  }
  if (expCount === 0) {
    await Experience.insertMany(DEFAULT_EXPERIENCES_SEED);
  }
}
