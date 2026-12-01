import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface ISemesterCourse {
  _id?: Types.ObjectId;
  courseCode: string;
  courseTitle: string;
  creditHours: number;
  marks?: number;
  gradeLetter: string;
  gradePoints: number;
  qualityPoints: number;
  isExcludedFromGpa?: boolean;
}

export interface IStudentSemesterRecord extends Document {
  _id: Types.ObjectId;
  studentId: Types.ObjectId;
  universityId: Types.ObjectId;
  semesterName: string;
  semesterNumber?: number;
  academicYear?: string;
  courses: ISemesterCourse[];
  sgpa: number;
  totalCredits: number;
  semesterCredits: number;
  earnedCredits: number;
  qualityPoints: number;
  createdAt: Date;
  updatedAt: Date;
}

const SemesterCourseSchema = new Schema<ISemesterCourse>(
  {
    courseCode: {
      type: String,
      required: [true, 'Course code is required'],
      trim: true,
      uppercase: true,
    },
    courseTitle: {
      type: String,
      required: [true, 'Course title is required'],
      trim: true,
    },
    creditHours: {
      type: Number,
      required: [true, 'Credit hours are required'],
      min: [1, 'Credit hours must be at least 1'],
      max: [6, 'Credit hours cannot exceed 6'],
    },
    marks: {
      type: Number,
      min: [0, 'Marks cannot be negative'],
      max: [100, 'Marks cannot exceed 100'],
    },
    gradeLetter: {
      type: String,
      required: [true, 'Grade letter is required'],
      trim: true,
      uppercase: true,
    },
    gradePoints: {
      type: Number,
      required: [true, 'Grade point is required'],
      min: [0, 'Grade point cannot be negative'],
      max: [4.0, 'Grade point cannot exceed 4.0'],
    },
    qualityPoints: {
      type: Number,
      required: true,
      default: 0,
    },
    isExcludedFromGpa: {
      type: Boolean,
      default: false,
    },
  },
  { _id: true }
);

const StudentSemesterRecordSchema = new Schema<IStudentSemesterRecord>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student ID reference is required'],
      index: true,
    },
    universityId: {
      type: Schema.Types.ObjectId,
      ref: 'University',
      required: [true, 'University ID reference is required'],
      index: true,
    },
    semesterName: {
      type: String,
      required: [true, 'Semester name is required'],
      trim: true,
    },
    semesterNumber: {
      type: Number,
      default: 1,
    },
    academicYear: {
      type: String,
      trim: true,
    },
    courses: [SemesterCourseSchema],
    sgpa: {
      type: Number,
      required: true,
      default: 0.0,
      min: 0.0,
      max: 4.0,
    },
    totalCredits: {
      type: Number,
      required: true,
      default: 0,
    },
    semesterCredits: {
      type: Number,
      required: true,
      default: 0,
    },
    earnedCredits: {
      type: Number,
      required: true,
      default: 0,
    },
    qualityPoints: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const record = ret as Record<string, any>;
        record.id = record._id.toString();
        record.studentId = record.studentId?.toString();
        record.universityId = record.universityId?.toString();
        delete record.__v;
        return record;
      },
    },
  }
);

StudentSemesterRecordSchema.index({ studentId: 1, universityId: 1 });
StudentSemesterRecordSchema.index({ studentId: 1, semesterName: 1 });

export const StudentSemesterRecord: Model<IStudentSemesterRecord> =
  mongoose.models.StudentSemesterRecord ||
  mongoose.model<IStudentSemesterRecord>('StudentSemesterRecord', StudentSemesterRecordSchema);
