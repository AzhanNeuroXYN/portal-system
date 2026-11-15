import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export enum DegreeLevel {
  ASSOCIATE = 'ASSOCIATE',
  BS = 'BS',
  MS = 'MS',
  MPHIL = 'MPHIL',
  PHD = 'PHD',
  OTHER = 'OTHER',
}

export interface IProgram extends Document {
  _id: Types.ObjectId;
  universityId: Types.ObjectId;
  departmentId: Types.ObjectId;
  name: string;
  code: string;
  degreeLevel: DegreeLevel;
  durationYears: number;
  totalSemesters: number;
  totalCreditHours: number;
  description?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProgramSchema = new Schema<IProgram>(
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
    name: {
      type: String,
      required: [true, 'Degree program name is required'],
      trim: true,
    },
    code: {
      type: String,
      required: [true, 'Program code is required'],
      uppercase: true,
      trim: true,
    },
    degreeLevel: {
      type: String,
      enum: Object.values(DegreeLevel),
      required: [true, 'Degree level is required'],
      index: true,
    },
    durationYears: {
      type: Number,
      required: [true, 'Duration in years is required'],
      min: [1, 'Duration must be at least 1 year'],
      max: [7, 'Duration cannot exceed 7 years'],
    },
    totalSemesters: {
      type: Number,
      required: [true, 'Total semesters is required'],
      min: [1, 'Must have at least 1 semester'],
      max: [14, 'Total semesters cannot exceed 14'],
    },
    totalCreditHours: {
      type: Number,
      required: [true, 'Total credit hours is required'],
      min: [30, 'Credit hours must be at least 30'],
      max: [250, 'Credit hours cannot exceed 250'],
    },
    description: {
      type: String,
      trim: true,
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
        delete record.__v;
        return record;
      },
    },
  }
);

// Program code must be unique within a university
ProgramSchema.index({ universityId: 1, code: 1 }, { unique: true });
ProgramSchema.index({ universityId: 1, departmentId: 1 });
ProgramSchema.index({ universityId: 1, isActive: 1 });

export const Program: Model<IProgram> =
  mongoose.models.Program || mongoose.model<IProgram>('Program', ProgramSchema);
