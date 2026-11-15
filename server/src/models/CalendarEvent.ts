import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export enum CalendarEventType {
  TODO = 'TODO',
  DEADLINE = 'DEADLINE',
  MEETING = 'MEETING',
  EXAM = 'EXAM',
}

export interface ICalendarEvent extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  universityId: Types.ObjectId;
  title: string;
  description?: string;
  eventDate: Date;
  endTime?: Date;
  eventType: CalendarEventType;
  isCompleted: boolean;
  relatedCourseId?: Types.ObjectId;
  relatedWorkspaceId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const CalendarEventSchema = new Schema<ICalendarEvent>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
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
      required: [true, 'Event title is required'],
      trim: true,
      minlength: [1, 'Title cannot be empty'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    eventDate: {
      type: Date,
      required: [true, 'Event date is required'],
      index: true,
    },
    endTime: {
      type: Date,
    },
    eventType: {
      type: String,
      enum: Object.values(CalendarEventType),
      default: CalendarEventType.TODO,
      index: true,
    },
    isCompleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    relatedCourseId: {
      type: Schema.Types.ObjectId,
      ref: 'Course',
    },
    relatedWorkspaceId: {
      type: Schema.Types.ObjectId,
      ref: 'ProjectWorkspace',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

CalendarEventSchema.index({ userId: 1, eventDate: 1 });
CalendarEventSchema.index({ universityId: 1, userId: 1, eventDate: 1 });
CalendarEventSchema.index({ userId: 1, isCompleted: 1 });

export const CalendarEvent: Model<ICalendarEvent> =
  mongoose.models.CalendarEvent || mongoose.model<ICalendarEvent>('CalendarEvent', CalendarEventSchema);
