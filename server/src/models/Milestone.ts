import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export enum MilestoneStatus {
  PENDING = 'PENDING',
  SUBMITTED = 'SUBMITTED',
  APPROVED = 'APPROVED',
  REVISION_REQUIRED = 'REVISION_REQUIRED',
}

export interface IMilestone extends Document {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  universityId: Types.ObjectId;
  title: string;
  description: string;
  dueDate: Date;
  submissionUrl?: string;
  submissionNotes?: string;
  submittedAt?: Date;
  status: MilestoneStatus;
  teacherFeedback?: string;
  reviewedAt?: Date;
  reviewedBy?: Types.ObjectId;
  order?: number;
  createdAt: Date;
  updatedAt: Date;
}

const MilestoneSchema = new Schema<IMilestone>(
  {
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: 'ProjectWorkspace',
      required: [true, 'Workspace reference is required'],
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
      required: [true, 'Milestone title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Milestone description is required'],
      trim: true,
      minlength: [5, 'Description must be at least 5 characters'],
      maxlength: [3000, 'Description cannot exceed 3000 characters'],
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
      index: true,
    },
    submissionUrl: {
      type: String,
      trim: true,
    },
    submissionNotes: {
      type: String,
      trim: true,
    },
    submittedAt: {
      type: Date,
    },
    status: {
      type: String,
      enum: Object.values(MilestoneStatus),
      default: MilestoneStatus.PENDING,
      index: true,
    },
    teacherFeedback: {
      type: String,
      trim: true,
    },
    reviewedAt: {
      type: Date,
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const record = ret as Record<string, any>;
        record.id = record._id.toString();
        record.workspaceId = record.workspaceId?.toString();
        record.universityId = record.universityId?.toString();
        if (record.reviewedBy) record.reviewedBy = record.reviewedBy.toString();
        delete record.__v;
        return record;
      },
    },
  }
);

MilestoneSchema.index({ workspaceId: 1, dueDate: 1 });
MilestoneSchema.index({ workspaceId: 1, status: 1 });

export const Milestone: Model<IMilestone> =
  mongoose.models.Milestone || mongoose.model<IMilestone>('Milestone', MilestoneSchema);
