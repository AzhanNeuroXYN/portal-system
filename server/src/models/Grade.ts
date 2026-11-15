import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IGrade extends Document {
  _id: Types.ObjectId;
  studentId: Types.ObjectId;
  courseId: Types.ObjectId;
  semesterId: Types.ObjectId;
  universityId: Types.ObjectId;
  totalMarks: number;
  gradeLetter: string;
  gpa: number;
  finalizedBy?: Types.ObjectId;
  finalizedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const GradeSchema = new Schema<IGrade>(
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
    totalMarks: {
      type: Number,
      required: [true, 'Total marks / percentage is required'],
      min: [0, 'Total marks cannot be negative'],
      max: [100, 'Total marks percentage cannot exceed 100'],
    },
    gradeLetter: {
      type: String,
      required: [true, 'Grade letter is required'],
      trim: true,
      uppercase: true,
    },
    gpa: {
      type: Number,
      required: [true, 'GPA quality point is required'],
      min: [0.0, 'GPA cannot be less than 0.00'],
      max: [4.0, 'GPA cannot exceed 4.00'],
    },
    finalizedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    finalizedAt: {
      type: Date,
      default: Date.now,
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
        if (record.finalizedBy) {
          record.finalizedBy = record.finalizedBy.toString();
        }
        delete record.__v;
        return record;
      },
    },
  }
);

// Unique compound index: a student has one final grade record per course
GradeSchema.index({ studentId: 1, courseId: 1 }, { unique: true });
GradeSchema.index({ universityId: 1, studentId: 1 });
GradeSchema.index({ universityId: 1, semesterId: 1 });

export const Grade: Model<IGrade> =
  mongoose.models.Grade || mongoose.model<IGrade>('Grade', GradeSchema);
