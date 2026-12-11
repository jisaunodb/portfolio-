import mongoose, { Schema, type Document } from 'mongoose';

export interface IExperience extends Document {
  title: string;
  organization: string;
  startDate: string;
  endDate: string;
  description: string;
  isCurrent: boolean;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const experienceSchema = new Schema<IExperience>(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    organization: { type: String, required: true, trim: true, maxlength: 140 },
    startDate: { type: String, required: true, trim: true, maxlength: 40 },
    endDate: { type: String, default: '', trim: true, maxlength: 40 },
    description: { type: String, required: true, trim: true, maxlength: 1500 },
    isCurrent: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0, index: true },
  },
  { timestamps: true },
);

experienceSchema.index({ displayOrder: 1, createdAt: -1 });

export const Experience =
  mongoose.models.Experience || mongoose.model<IExperience>('Experience', experienceSchema);
