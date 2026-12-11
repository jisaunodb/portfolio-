import mongoose, { Schema, type Document } from 'mongoose';

export interface ISettings extends Document {
  singletonKey: string;
  whatsappNumber: string;
  whatsappEnabled: boolean;
  whatsappDefaultMessage: string;
  createdAt: Date;
  updatedAt: Date;
}

const settingsSchema = new Schema<ISettings>(
  {
    singletonKey: { type: String, default: 'primary', unique: true },
    whatsappNumber: { type: String, default: '', trim: true, maxlength: 30 },
    whatsappEnabled: { type: Boolean, default: false },
    whatsappDefaultMessage: {
      type: String,
      default: 'Hello Foyzur, I visited your portfolio and would like to discuss a project.',
      trim: true,
      maxlength: 400,
    },
  },
  { timestamps: true },
);

export const Settings =
  mongoose.models.Settings || mongoose.model<ISettings>('Settings', settingsSchema);
