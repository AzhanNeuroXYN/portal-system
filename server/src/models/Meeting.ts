import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export enum MeetingStatus {
  SCHEDULED = 'SCHEDULED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export interface IMeeting extends Document {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  universityId: Types.ObjectId;
  supervisorId: Types.ObjectId;
  studentId: Types.ObjectId;
  title: string;
  agenda: string;
  scheduledAt: Date;
  meetingLink?: string;
  notes?: string;
  status: MeetingStatus;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const MeetingSchema = new Schema<IMeeting>(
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
    supervisorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Supervisor reference is required'],
      index: true,
    },
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student reference is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Meeting title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    agenda: {
      type: String,
      required: [true, 'Meeting agenda is required'],
      trim: true,
      minlength: [5, 'Agenda must be at least 5 characters'],
      maxlength: [3000, 'Agenda cannot exceed 3000 characters'],
    },
    scheduledAt: {
      type: Date,
      required: [true, 'Scheduled meeting time is required'],
      index: true,
    },
    meetingLink: {
      type: String,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: Object.values(MeetingStatus),
      default: MeetingStatus.SCHEDULED,
      index: true,
    },
    completedAt: {
      type: Date,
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
        record.supervisorId = record.supervisorId?.toString();
        record.studentId = record.studentId?.toString();
        delete record.__v;
        return record;
      },
    },
  }
);

MeetingSchema.index({ workspaceId: 1, scheduledAt: 1 });
MeetingSchema.index({ supervisorId: 1, scheduledAt: 1 });
MeetingSchema.index({ studentId: 1, scheduledAt: 1 });

export const Meeting: Model<IMeeting> =
  mongoose.models.Meeting || mongoose.model<IMeeting>('Meeting', MeetingSchema);
