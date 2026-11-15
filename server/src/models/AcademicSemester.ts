import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export enum SemesterStatus {
  UPCOMING = 'UPCOMING',
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
}

export interface IAcademicSemester extends Document {
  _id: Types.ObjectId;
  universityId: Types.ObjectId;
  name: string; // e.g. 'Spring', 'Fall', 'Summer'
  academicYear: string; // e.g. '2025-2026'
  semesterNumber?: number;
  startDate: Date;
  endDate: Date;
  registrationStartDate?: Date;
  registrationEndDate?: Date;
  status: SemesterStatus;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AcademicSemesterSchema = new Schema<IAcademicSemester>(
  {
    universityId: {
      type: Schema.Types.ObjectId,
      ref: 'University',
      required: [true, 'University association is required'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Semester term name is required (e.g. Spring, Fall, Summer)'],
      trim: true,
    },
    academicYear: {
      type: String,
      required: [true, 'Academic year is required (e.g. 2025-2026)'],
      trim: true,
    },
    semesterNumber: {
      type: Number,
      min: 1,
      max: 14,
    },
    startDate: {
      type: Date,
      required: [true, 'Semester start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'Semester end date is required'],
    },
    registrationStartDate: {
      type: Date,
    },
    registrationEndDate: {
      type: Date,
    },
    status: {
      type: String,
      enum: Object.values(SemesterStatus),
      default: SemesterStatus.UPCOMING,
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
        delete record.__v;
        return record;
      },
    },
  }
);

// Semester term and academic year must be unique within a university
AcademicSemesterSchema.index(
  { universityId: 1, name: 1, academicYear: 1 },
  { unique: true }
);
AcademicSemesterSchema.index({ universityId: 1, status: 1 });
AcademicSemesterSchema.index({ universityId: 1, isActive: 1 });

export const AcademicSemester: Model<IAcademicSemester> =
  mongoose.models.AcademicSemester ||
  mongoose.model<IAcademicSemester>('AcademicSemester', AcademicSemesterSchema);
