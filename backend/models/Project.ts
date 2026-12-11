import mongoose, { Schema, type Document } from 'mongoose';

export interface MediaAsset {
  url: string;
  publicId: string;
}

export interface IProject extends Document {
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
  completionDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const mediaSchema = new Schema<MediaAsset>(
  {
    url: { type: String, default: '' },
    publicId: { type: String, default: '' },
  },
  { _id: false },
);

const projectSchema = new Schema<IProject>(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 160,
    },
    shortDescription: { type: String, required: true, trim: true, maxlength: 360 },
    fullDescription: { type: String, required: true, trim: true, maxlength: 8000 },
    thumbnail: { type: mediaSchema, default: () => ({ url: '', publicId: '' }) },
    screenshots: { type: [mediaSchema], default: [] },
    technologies: { type: [String], default: [] },
    category: { type: String, required: true, trim: true, maxlength: 80 },
    liveDemoUrl: { type: String, default: '', trim: true },
    githubUrl: { type: String, default: '', trim: true },
    featured: { type: Boolean, default: false, index: true },
    status: {
      type: String,
      enum: ['published', 'draft'],
      default: 'draft',
      index: true,
    },
    completionDate: { type: Date },
  },
  { timestamps: true },
);

projectSchema.index({ status: 1, featured: -1, completionDate: -1, createdAt: -1 });

export const Project = mongoose.models.Project || mongoose.model<IProject>('Project', projectSchema);
