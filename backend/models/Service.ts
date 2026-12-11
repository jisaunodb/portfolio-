import mongoose, { Schema, type Document } from 'mongoose';

export interface IService extends Document {
  name: string;
  icon: string;
  shortDescription: string;
  detailedDescription: string;
  keyFeatures: string[];
  technologies: string[];
  image: {
    url: string;
    publicId: string;
  };
  displayOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const serviceSchema = new Schema<IService>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    icon: { type: String, required: true, trim: true, default: 'layers' },
    shortDescription: { type: String, required: true, trim: true, maxlength: 320 },
    detailedDescription: { type: String, default: '', trim: true, maxlength: 3000 },
    keyFeatures: { type: [String], default: [] },
    technologies: { type: [String], default: [] },
    image: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    displayOrder: { type: Number, default: 0, index: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

serviceSchema.index({ isActive: 1, displayOrder: 1 });

export const Service = mongoose.models.Service || mongoose.model<IService>('Service', serviceSchema);
