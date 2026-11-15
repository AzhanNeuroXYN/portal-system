import mongoose, { Schema, Document, Model, Types } from 'mongoose';
import { ProjectStatus, VerificationStatus } from '../constants/teacher.js';

export interface IResearchProject extends Document {
  _id: Types.ObjectId;
  universityId: Types.ObjectId;
  teacherProfileId: Types.ObjectId;
  userId: Types.ObjectId;
  title: string;
  description: string;
  researchArea: string;
  role: string;
  fundingOrganization?: string;
  startDate: Date;
  endDate?: Date;
  status: ProjectStatus;
  projectUrl?: string;
  verificationStatus: VerificationStatus;
  verificationNotes?: string;
  verifiedBy?: Types.ObjectId;
  verifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ResearchProjectSchema = new Schema<IResearchProject>(
  {
    universityId: {
      type: Schema.Types.ObjectId,
      ref: 'University',
      required: [true, 'University association is required'],
      index: true,
    },
    teacherProfileId: {
      type: Schema.Types.ObjectId,
      ref: 'TeacherProfile',
      required: [true, 'Teacher profile association is required'],
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User association is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Project description is required'],
      trim: true,
    },
    researchArea: {
      type: String,
      required: [true, 'Research area is required'],
      trim: true,
      index: true,
    },
    role: {
      type: String,
      required: [true, 'Role in project is required (e.g. Principal Investigator, Co-PI)'],
      trim: true,
    },
    fundingOrganization: {
      type: String,
      trim: true,
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
    },
    status: {
      type: String,
      enum: Object.values(ProjectStatus),
      default: ProjectStatus.ONGOING,
      index: true,
    },
    projectUrl: {
      type: String,
      trim: true,
    },
    verificationStatus: {
      type: String,
      enum: Object.values(VerificationStatus),
      default: VerificationStatus.PENDING,
      index: true,
    },
    verificationNotes: {
      type: String,
      trim: true,
    },
    verifiedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    verifiedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const record = ret as Record<string, any>;
        record.id = record._id.toString();
        record.universityId = record.universityId?.toString();
        record.teacherProfileId = record.teacherProfileId?.toString();
        record.userId = record.userId?.toString();
        delete record.__v;
        return record;
      },
    },
  }
);

ResearchProjectSchema.index({ teacherProfileId: 1, title: 1 });
ResearchProjectSchema.index({ universityId: 1, status: 1 });
ResearchProjectSchema.index({ universityId: 1, verificationStatus: 1 });

export const ResearchProject: Model<IResearchProject> =
  mongoose.models.ResearchProject ||
  mongoose.model<IResearchProject>('ResearchProject', ResearchProjectSchema);
