import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUniversity extends Document {
  name: string;
  code: string;
  domain: string;
  address?: string;
  contactEmail?: string;
  phoneNumber?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UniversitySchema = new Schema<IUniversity>(
  {
    name: {
      type: String,
      required: [true, 'University name is required'],
      trim: true,
    },
    code: {
      type: String,
      required: [true, 'University code is required'],
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    domain: {
      type: String,
      required: [true, 'University domain is required'],
      lowercase: true,
      trim: true,
      index: true,
    },
    address: {
      type: String,
      trim: true,
    },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
    },
    phoneNumber: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const record = ret as Record<string, any>;
        record.id = record._id.toString();
        delete record.__v;
        return record;
      },
    },
  }
);

export const University: Model<IUniversity> =
  mongoose.models.University || mongoose.model<IUniversity>('University', UniversitySchema);
