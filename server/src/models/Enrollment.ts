import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export enum EnrollmentStatus {
  ENROLLED = 'ENROLLED',
  DROPPED = 'DROPPED',
  COMPLETED = 'COMPLETED',
}

export interface IEnrollment extends Document {
  _id: Types.ObjectId;
  studentId: Types.ObjectId;
  courseId: Types.ObjectId;
  semesterId: Types.ObjectId;
  universityId: Types.ObjectId;
  enrollmentDate: Date;
  status: EnrollmentStatus;
  droppedAt?: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const EnrollmentSchema = new Schema<IEnrollment>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student reference is required'],
      index: true,
    },
    courseId: {
      type: Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course reference is required'],
      index: true,
    },
    semesterId: {
      type: Schema.Types.ObjectId,
      ref: 'AcademicSemester',
      required: [true, 'Semester reference is required'],
      index: true,
    },
    universityId: {
      type: Schema.Types.ObjectId,
      ref: 'University',
      required: [true, 'University reference is required'],
      index: true,
    },
    enrollmentDate: {
      type: Date,
      default: Date.now,
      index: true,
    },
    status: {
      type: String,
      enum: Object.values(EnrollmentStatus),
      default: EnrollmentStatus.ENROLLED,
      index: true,
    },
    droppedAt: {
      type: Date,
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
        record.studentId = record.studentId?.toString();
        record.courseId = record.courseId?.toString();
        record.semesterId = record.semesterId?.toString();
        record.universityId = record.universityId?.toString();
        delete record.__v;
        return record;
      },
    },
  }
);

// Unique compound index: a student can have only one enrollment record per course in a semester
EnrollmentSchema.index(
  { studentId: 1, courseId: 1, semesterId: 1 },
  { unique: true }
);

EnrollmentSchema.index({ universityId: 1, courseId: 1, status: 1 });
EnrollmentSchema.index({ universityId: 1, studentId: 1, status: 1 });
EnrollmentSchema.index({ universityId: 1, semesterId: 1 });

export const Enrollment: Model<IEnrollment> =
  mongoose.models.Enrollment ||
  mongoose.model<IEnrollment>('Enrollment', EnrollmentSchema);
