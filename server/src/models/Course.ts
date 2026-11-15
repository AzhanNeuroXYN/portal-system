import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface ICourse extends Document {
  _id: Types.ObjectId;
  universityId: Types.ObjectId;
  departmentId: Types.ObjectId;
  programId: Types.ObjectId;
  title: string;
  code: string;
  creditHours: number;
  assignedTeacherId?: Types.ObjectId;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CourseSchema = new Schema<ICourse>(
  {
    universityId: {
      type: Schema.Types.ObjectId,
      ref: 'University',
      required: [true, 'University association is required'],
      index: true,
    },
    departmentId: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department association is required'],
      index: true,
    },
    programId: {
      type: Schema.Types.ObjectId,
      ref: 'Program',
      required: [true, 'Program association is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Course title is required'],
      trim: true,
      minlength: [3, 'Course title must be at least 3 characters'],
      maxlength: [200, 'Course title cannot exceed 200 characters'],
    },
    code: {
      type: String,
      required: [true, 'Course code is required (e.g. CS-301)'],
      uppercase: true,
      trim: true,
      minlength: [2, 'Course code must be at least 2 characters'],
      maxlength: [20, 'Course code cannot exceed 20 characters'],
    },
    creditHours: {
      type: Number,
      required: [true, 'Credit hours is required'],
      min: [1, 'Credit hours must be at least 1'],
      max: [6, 'Credit hours cannot exceed 6'],
    },
    assignedTeacherId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true,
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
        record.universityId = record.universityId?.toString();
        record.departmentId = record.departmentId?.toString();
        record.programId = record.programId?.toString();
        if (record.assignedTeacherId) {
          record.assignedTeacherId = record.assignedTeacherId.toString();
        }
        delete record.__v;
        return record;
      },
    },
  }
);

// Course code must be unique within a university
CourseSchema.index({ universityId: 1, code: 1 }, { unique: true });
CourseSchema.index({ universityId: 1, departmentId: 1 });
CourseSchema.index({ universityId: 1, programId: 1 });
CourseSchema.index({ universityId: 1, assignedTeacherId: 1 });
CourseSchema.index({ universityId: 1, isActive: 1 });
CourseSchema.index({ title: 'text', code: 'text' });

export const Course: Model<ICourse> =
  mongoose.models.Course || mongoose.model<ICourse>('Course', CourseSchema);
