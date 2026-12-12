import mongoose, { Schema, type Document } from 'mongoose';

export interface ISettings extends Document {
  singletonKey: string;
  whatsappNumber: string;
  whatsappEnabled: boolean;
  whatsappDefaultMessage: string;
  jwtSigningSecret?: string;
  createdAt: Date;
  updatedAt: Date;
}

const settingsSchema = new Schema<ISettings>(
  {
    singletonKey: { type: String, default: 'primary', unique: true },
    whatsappNumber: { type: String, default: '8801873992652', trim: true, maxlength: 30 },
    whatsappEnabled: { type: Boolean, default: true },
    whatsappDefaultMessage: {
      type: String,
      default: 'Hello FOYJUR RAHMAN, I visited your portfolio and would like to discuss a project.',
      trim: true,
      maxlength: 400,
    },
    jwtSigningSecret: {
      type: String,
      default: '',
      select: false,
    },
  },
  { timestamps: true },
);

export const Settings =
  mongoose.models.Settings || mongoose.model<ISettings>('Settings', settingsSchema);
