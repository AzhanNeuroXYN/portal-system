import mongoose, { Schema, Document, Model, Types } from 'mongoose';
import { DegreeLevel } from './Program.js';
import { VerificationStatus } from '../constants/teacher.js';

export interface ISupervisorProfile extends Document {
  _id: Types.ObjectId;
  universityId: Types.ObjectId;
  teacherProfileId: Types.ObjectId;
  userId: Types.ObjectId;
  departmentId: Types.ObjectId;
  isAvailableForSupervision: boolean;
  eligibleDegreeLevels: DegreeLevel[];
  supervisionAreas: string[];
  maximumSupervisionCapacity: number;
  currentSupervisionLoad: number;
  preferredResearchTopics: string[];
  supervisorStatus: VerificationStatus;
  isActive: boolean;
  verificationNotes?: string;
  verifiedBy?: Types.ObjectId;
  verifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const SupervisorProfileSchema = new Schema<ISupervisorProfile>(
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
      unique: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User association is required'],
      unique: true,
      index: true,
    },
    departmentId: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department association is required'],
      index: true,
    },
    isAvailableForSupervision: {
      type: Boolean,
      default: true,
      index: true,
    },
    eligibleDegreeLevels: {
      type: [String],
      enum: Object.values(DegreeLevel),
      default: [DegreeLevel.BS, DegreeLevel.MS],
    },
    supervisionAreas: {
      type: [String],
      default: [],
    },
    maximumSupervisionCapacity: {
      type: Number,
      default: 5,
      min: 1,
      max: 20,
    },
    currentSupervisionLoad: {
      type: Number,
      default: 0,
      min: 0,
    },
    preferredResearchTopics: {
      type: [String],
      default: [],
    },
    supervisorStatus: {
      type: String,
      enum: Object.values(VerificationStatus),
      default: VerificationStatus.VERIFIED,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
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
        record.departmentId = record.departmentId?.toString();
        delete record.__v;
        return record;
      },
    },
  }
);

SupervisorProfileSchema.index({ universityId: 1, isAvailableForSupervision: 1 });
SupervisorProfileSchema.index({ universityId: 1, departmentId: 1 });
SupervisorProfileSchema.index({ universityId: 1, eligibleDegreeLevels: 1 });
SupervisorProfileSchema.index({
  supervisionAreas: 'text',
  preferredResearchTopics: 'text',
});

export const SupervisorProfile: Model<ISupervisorProfile> =
  mongoose.models.SupervisorProfile ||
  mongoose.model<ISupervisorProfile>('SupervisorProfile', SupervisorProfileSchema);
