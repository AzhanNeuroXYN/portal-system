import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export enum WorkspaceStatus {
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  ON_HOLD = 'ON_HOLD',
}

export interface IProjectWorkspace extends Document {
  _id: Types.ObjectId;
  proposalId: Types.ObjectId;
  studentId: Types.ObjectId;
  supervisorId: Types.ObjectId;
  universityId: Types.ObjectId;
  status: WorkspaceStatus;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectWorkspaceSchema = new Schema<IProjectWorkspace>(
  {
    proposalId: {
      type: Schema.Types.ObjectId,
      ref: 'FYPProposal',
      required: [true, 'Proposal reference is required'],
      unique: true,
      index: true,
    },
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student reference is required'],
      index: true,
    },
    supervisorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Supervisor reference is required'],
      index: true,
    },
    universityId: {
      type: Schema.Types.ObjectId,
      ref: 'University',
      required: [true, 'University reference is required'],
      index: true,
    },
    status: {
      type: String,
      enum: Object.values(WorkspaceStatus),
      default: WorkspaceStatus.IN_PROGRESS,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const record = ret as Record<string, any>;
        record.id = record._id.toString();
        record.proposalId = record.proposalId?.toString();
        record.studentId = record.studentId?.toString();
        record.supervisorId = record.supervisorId?.toString();
        record.universityId = record.universityId?.toString();
        delete record.__v;
        return record;
      },
    },
  }
);

ProjectWorkspaceSchema.index({ studentId: 1, status: 1 });
ProjectWorkspaceSchema.index({ supervisorId: 1, status: 1 });
ProjectWorkspaceSchema.index({ universityId: 1, status: 1 });

export const ProjectWorkspace: Model<IProjectWorkspace> =
  mongoose.models.ProjectWorkspace ||
  mongoose.model<IProjectWorkspace>('ProjectWorkspace', ProjectWorkspaceSchema);
