import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export enum EmploymentType {
  FULL_TIME = 'FULL_TIME',
  PART_TIME = 'PART_TIME',
  INTERNSHIP = 'INTERNSHIP',
  CONTRACT = 'CONTRACT',
}

export interface IJobPosting extends Document {
  _id: Types.ObjectId;
  postedBy: Types.ObjectId;
  universityId: Types.ObjectId;
  title: string;
  company: string;
  location: string;
  employmentType: EmploymentType;
  description: string;
  requirements?: string[];
  salaryRange?: string;
  applicationUrl: string;
  isActive: boolean;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const JobPostingSchema = new Schema<IJobPosting>(
  {
    postedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Poster reference is required'],
      index: true,
    },
    universityId: {
      type: Schema.Types.ObjectId,
      ref: 'University',
      required: [true, 'University reference is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
      index: true,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      index: true,
    },
    location: {
      type: String,
      required: [true, 'Location or Remote policy is required'],
      trim: true,
    },
    employmentType: {
      type: String,
      enum: Object.values(EmploymentType),
      required: [true, 'Employment type is required'],
      default: EmploymentType.FULL_TIME,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
    },
    requirements: {
      type: [String],
      default: [],
    },
    salaryRange: {
      type: String,
      trim: true,
    },
    applicationUrl: {
      type: String,
      required: [true, 'Application link or contact email is required'],
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    expiresAt: {
      type: Date,
      required: [true, 'Job expiration date is required'],
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

JobPostingSchema.index({ universityId: 1, isActive: 1, expiresAt: 1 });
JobPostingSchema.index({ universityId: 1, employmentType: 1 });
JobPostingSchema.index({ universityId: 1, company: 1 });

export const JobPosting: Model<IJobPosting> =
  mongoose.models.JobPosting || mongoose.model<IJobPosting>('JobPosting', JobPostingSchema);
