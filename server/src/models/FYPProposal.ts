import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export enum ProposalStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
  WITHDRAWN = 'WITHDRAWN',
  COMPLETED = 'COMPLETED',
}

export interface IAIAnalysis {
  summary: string;
  keywords: string[];
  matchingScore: number;
  matchingExplanation: string;
  analyzedAt: Date;
  provider: string;
}

export interface IFYPProposal extends Document {
  _id: Types.ObjectId;
  studentId: Types.ObjectId;
  targetTeacherId: Types.ObjectId;
  universityId: Types.ObjectId;
  departmentId?: Types.ObjectId;
  programId?: Types.ObjectId;
  academicSemesterId?: Types.ObjectId;
  title: string;
  abstract: string;
  objectives: string;
  methodology: string;
  status: ProposalStatus;
  rejectionReason?: string;
  aiAnalysis: IAIAnalysis;
  reviewedAt?: Date;
  reviewedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const AIAnalysisSchema = new Schema<IAIAnalysis>(
  {
    summary: { type: String, required: true },
    keywords: { type: [String], default: [] },
    matchingScore: { type: Number, required: true, min: 0, max: 100 },
    matchingExplanation: { type: String, required: true },
    analyzedAt: { type: Date, default: Date.now },
    provider: { type: String, required: true, default: 'deterministic-fallback' },
  },
  { _id: false }
);

const FYPProposalSchema = new Schema<IFYPProposal>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student reference is required'],
    },
    targetTeacherId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Target teacher reference is required'],
      index: true,
    },
    universityId: {
      type: Schema.Types.ObjectId,
      ref: 'University',
      required: [true, 'University reference is required'],
      index: true,
    },
    departmentId: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
      index: true,
    },
    programId: {
      type: Schema.Types.ObjectId,
      ref: 'Program',
      index: true,
    },
    academicSemesterId: {
      type: Schema.Types.ObjectId,
      ref: 'AcademicSemester',
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Proposal title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    abstract: {
      type: String,
      required: [true, 'Proposal abstract is required'],
      trim: true,
      minlength: [20, 'Abstract must be at least 20 characters'],
      maxlength: [4000, 'Abstract cannot exceed 4000 characters'],
    },
    objectives: {
      type: String,
      required: [true, 'Research objectives are required'],
      trim: true,
      minlength: [10, 'Objectives must be at least 10 characters'],
      maxlength: [3000, 'Objectives cannot exceed 3000 characters'],
    },
    methodology: {
      type: String,
      required: [true, 'Research methodology is required'],
      trim: true,
      minlength: [10, 'Methodology must be at least 10 characters'],
      maxlength: [3000, 'Methodology cannot exceed 3000 characters'],
    },
    status: {
      type: String,
      enum: Object.values(ProposalStatus),
      default: ProposalStatus.PENDING,
      index: true,
    },
    rejectionReason: {
      type: String,
      trim: true,
    },
    aiAnalysis: {
      type: AIAnalysisSchema,
      required: true,
    },
    reviewedAt: {
      type: Date,
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const record = ret as Record<string, any>;
        record.id = record._id.toString();
        record.studentId = record.studentId?.toString();
        record.targetTeacherId = record.targetTeacherId?.toString();
        record.universityId = record.universityId?.toString();
        if (record.departmentId) record.departmentId = record.departmentId.toString();
        if (record.programId) record.programId = record.programId.toString();
        if (record.academicSemesterId) record.academicSemesterId = record.academicSemesterId.toString();
        if (record.reviewedBy) record.reviewedBy = record.reviewedBy.toString();
        delete record.__v;
        return record;
      },
    },
  }
);

// Database-level enforcement of Single Active Proposal Rule
// A student can only have ONE proposal with status PENDING or ACCEPTED at any given time.
FYPProposalSchema.index(
  { studentId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: [ProposalStatus.PENDING, ProposalStatus.ACCEPTED] },
    },
  }
);

// Composite query indexes for high performance
FYPProposalSchema.index({ universityId: 1, status: 1 });
FYPProposalSchema.index({ targetTeacherId: 1, status: 1 });
FYPProposalSchema.index({ universityId: 1, departmentId: 1 });
FYPProposalSchema.index({ studentId: 1, createdAt: -1 });

export const FYPProposal: Model<IFYPProposal> =
  mongoose.models.FYPProposal || mongoose.model<IFYPProposal>('FYPProposal', FYPProposalSchema);
