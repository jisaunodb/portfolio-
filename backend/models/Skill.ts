import mongoose, { Schema, type Document } from 'mongoose';

export const SKILL_CATEGORIES = [
  'Frontend Development',
  'Backend Development',
  'Database',
  'Programming Languages',
  'Tools & Technologies',
  'Deployment & DevOps',
] as const;

export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

export interface ISkill extends Document {
  name: string;
  icon: string;
  iconImage: {
    url: string;
    publicId: string;
  };
  category: SkillCategory;
  shortDescription: string;
  displayOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const skillSchema = new Schema<ISkill>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    icon: { type: String, default: 'code', trim: true },
    iconImage: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    category: {
      type: String,
      enum: SKILL_CATEGORIES,
      required: true,
      index: true,
    },
    shortDescription: { type: String, default: '', trim: true, maxlength: 220 },
    displayOrder: { type: Number, default: 0, index: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

skillSchema.index({ isActive: 1, category: 1, displayOrder: 1 });

export const Skill = mongoose.models.Skill || mongoose.model<ISkill>('Skill', skillSchema);
