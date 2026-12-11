import mongoose, { Schema, type Document } from 'mongoose';

export interface IContactMessage extends Document {
  fullName: string;
  email: string;
  subject: string;
  projectType: string;
  budget: string;
  message: string;
  status: 'unread' | 'read' | 'replied';
  ipHash?: string;
  createdAt: Date;
  updatedAt: Date;
}

const contactMessageSchema = new Schema<IContactMessage>(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    subject: { type: String, required: true, trim: true, maxlength: 180 },
    projectType: { type: String, required: true, trim: true, maxlength: 120 },
    budget: { type: String, default: '', trim: true, maxlength: 80 },
    message: { type: String, required: true, trim: true, maxlength: 4000 },
    status: {
      type: String,
      enum: ['unread', 'read', 'replied'],
      default: 'unread',
      index: true,
    },
    ipHash: { type: String, select: false },
  },
  { timestamps: true },
);

contactMessageSchema.index({ status: 1, createdAt: -1 });

export const ContactMessage =
  mongoose.models.ContactMessage ||
  mongoose.model<IContactMessage>('ContactMessage', contactMessageSchema);
