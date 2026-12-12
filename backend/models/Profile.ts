import mongoose, { Schema, type Document } from 'mongoose';

export interface PortfolioStatItem {
  id: string;
  label: string;
  value: string;
  unit: string;
  note: string;
}

export interface IProfile extends Document {
  singletonKey: string;
  fullName: string;
  professionalTitle: string;
  profilePicture: {
    url: string;
    publicId: string;
  };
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
  portfolioStats: PortfolioStatItem[];
  createdAt: Date;
  updatedAt: Date;
}

const portfolioStatSchema = new Schema<PortfolioStatItem>(
  {
    id: { type: String, required: true, trim: true, maxlength: 60 },
    label: { type: String, required: true, trim: true, maxlength: 80 },
    value: { type: String, required: true, trim: true, maxlength: 20 },
    unit: { type: String, default: '', trim: true, maxlength: 12 },
    note: { type: String, default: '', trim: true, maxlength: 200 },
  },
  { _id: false },
);

const profileSchema = new Schema<IProfile>(
  {
    singletonKey: { type: String, default: 'primary', unique: true },
    fullName: { type: String, required: true, trim: true, default: 'FOYJUR RAHMAN' },
    professionalTitle: {
      type: String,
      required: true,
      trim: true,
      default: 'MERN Stack Developer | Full-Stack Web Developer',
    },
    profilePicture: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    shortIntroduction: {
      type: String,
      required: true,
      trim: true,
      default:
        'I build scalable, modern, and high-performance web applications with clean architecture, intuitive user experiences, and powerful backend systems.',
    },
    aboutDescription: {
      type: String,
      default:
        'I focus on building scalable, maintainable, and user-friendly applications—bridging thoughtful frontend craft with dependable backend engineering across the full MERN stack.',
      trim: true,
    },
    email: { type: String, default: 'mdjisaun86@gmail.com', trim: true },
    location: { type: String, default: 'Remote / Worldwide', trim: true },
    githubUrl: { type: String, default: 'https://github.com/jisaunodb', trim: true },
    linkedinUrl: { type: String, default: '', trim: true },
    facebookUrl: { type: String, default: 'https://www.facebook.com/md.jisaun.3', trim: true },
    whatsappNumber: { type: String, default: '8801873992652', trim: true },
    resumePdfUrl: { type: String, default: '', trim: true },
    availabilityStatus: { type: String, default: 'AVAILABLE FOR PROJECTS', trim: true },
    portfolioStats: {
      type: [portfolioStatSchema],
      default: () => [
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
      ],
    },
  },
  { timestamps: true },
);

export const Profile = mongoose.models.Profile || mongoose.model<IProfile>('Profile', profileSchema);
