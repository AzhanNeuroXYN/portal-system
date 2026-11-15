import mongoose, { Schema, Document, Model, Types } from 'mongoose';
import { PublicationType, VerificationStatus } from '../constants/teacher.js';

export interface IResearchPublication extends Document {
  _id: Types.ObjectId;
  universityId: Types.ObjectId;
  teacherProfileId: Types.ObjectId;
  userId: Types.ObjectId;
  title: string;
  publicationType: PublicationType;
  journalOrConference: string;
  publisher?: string;
  publicationYear: number;
  doi?: string;
  publicationUrl?: string;
  authors: string[];
  abstract?: string;
  verificationStatus: VerificationStatus;
  verificationNotes?: string;
  verifiedBy?: Types.ObjectId;
  verifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ResearchPublicationSchema = new Schema<IResearchPublication>(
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
      required: [true, 'Publication title is required'],
      trim: true,
    },
    publicationType: {
      type: String,
      enum: Object.values(PublicationType),
      required: [true, 'Publication type is required'],
      index: true,
    },
    journalOrConference: {
      type: String,
      required: [true, 'Journal or conference name is required'],
      trim: true,
    },
    publisher: {
      type: String,
      trim: true,
    },
    publicationYear: {
      type: Number,
      required: [true, 'Publication year is required'],
    },
    doi: {
      type: String,
      trim: true,
    },
    publicationUrl: {
      type: String,
      trim: true,
    },
    authors: {
      type: [String],
      required: [true, 'At least one author is required'],
      validate: {
        validator: (v: string[]) => Array.isArray(v) && v.length > 0,
        message: 'At least one author is required',
      },
    },
    abstract: {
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

ResearchPublicationSchema.index({ teacherProfileId: 1, title: 1 });
ResearchPublicationSchema.index({ universityId: 1, verificationStatus: 1 });
ResearchPublicationSchema.index({
  title: 'text',
  abstract: 'text',
  journalOrConference: 'text',
});

export const ResearchPublication: Model<IResearchPublication> =
  mongoose.models.ResearchPublication ||
  mongoose.model<IResearchPublication>('ResearchPublication', ResearchPublicationSchema);
