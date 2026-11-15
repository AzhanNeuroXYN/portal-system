import mongoose, { Schema, Document, Model, Types } from 'mongoose';
import {
  VerificationStatus,
  EmploymentType,
  ProfileVisibility,
} from '../constants/teacher.js';

export interface IAcademicQualification {
  degreeTitle: string;
  institution: string;
  fieldOfStudy: string;
  graduationYear: number;
  country?: string;
}

export interface ITeacherProfile extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  universityId: Types.ObjectId;
  departmentId: Types.ObjectId;
  designation: string;
  employeeId: string;
  profilePhoto?: string;
  professionalSummary?: string;
  academicQualifications: IAcademicQualification[];
  yearsOfExperience?: number;
  employmentType: EmploymentType;
  officeLocation?: string;
  officeHours?: string;
  contactEmail: string;
  contactNumber?: string;
  personalWebsite?: string;
  linkedInUrl?: string;
  googleScholarUrl?: string;
  orcidId?: string;
  profileVisibility: ProfileVisibility;
  verificationStatus: VerificationStatus;
  verificationNotes?: string;
  verifiedBy?: Types.ObjectId;
  verifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AcademicQualificationSchema = new Schema<IAcademicQualification>(
  {
    degreeTitle: { type: String, required: true, trim: true },
    institution: { type: String, required: true, trim: true },
    fieldOfStudy: { type: String, required: true, trim: true },
    graduationYear: { type: Number, required: true },
    country: { type: String, trim: true },
  },
  { _id: false }
);

const TeacherProfileSchema = new Schema<ITeacherProfile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      unique: true,
      index: true,
    },
    universityId: {
      type: Schema.Types.ObjectId,
      ref: 'University',
      required: [true, 'University ID is required'],
      index: true,
    },
    departmentId: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department ID is required'],
      index: true,
    },
    designation: {
      type: String,
      required: [true, 'Academic designation is required'],
      trim: true,
    },
    employeeId: {
      type: String,
      required: [true, 'Employee ID is required'],
      trim: true,
      uppercase: true,
    },
    profilePhoto: {
      type: String,
      trim: true,
    },
    professionalSummary: {
      type: String,
      trim: true,
    },
    academicQualifications: {
      type: [AcademicQualificationSchema],
      default: [],
    },
    yearsOfExperience: {
      type: Number,
      min: 0,
      default: 0,
    },
    employmentType: {
      type: String,
      enum: Object.values(EmploymentType),
      default: EmploymentType.FULL_TIME,
    },
    officeLocation: {
      type: String,
      trim: true,
    },
    officeHours: {
      type: String,
      trim: true,
    },
    contactEmail: {
      type: String,
      required: [true, 'Contact email is required'],
      trim: true,
      lowercase: true,
    },
    contactNumber: {
      type: String,
      trim: true,
    },
    personalWebsite: {
      type: String,
      trim: true,
    },
    linkedInUrl: {
      type: String,
      trim: true,
    },
    googleScholarUrl: {
      type: String,
      trim: true,
    },
    orcidId: {
      type: String,
      trim: true,
    },
    profileVisibility: {
      type: String,
      enum: Object.values(ProfileVisibility),
      default: ProfileVisibility.CAMPUS_ONLY,
      index: true,
    },
    verificationStatus: {
      type: String,
      enum: Object.values(VerificationStatus),
      default: VerificationStatus.PENDING,
      index: true,
    },
    verificationNotes: {
      type: String,
      trim: true,
    },
    verifiedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    verifiedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const record = ret as Record<string, any>;
        record.id = record._id.toString();
        record.userId = record.userId?.toString();
        record.universityId = record.universityId?.toString();
        record.departmentId = record.departmentId?.toString();
        delete record.__v;
        return record;
      },
    },
  }
);

// Unique compound index: Employee ID must be unique within the same university
TeacherProfileSchema.index({ universityId: 1, employeeId: 1 }, { unique: true });
TeacherProfileSchema.index({ universityId: 1, departmentId: 1 });
TeacherProfileSchema.index({ universityId: 1, verificationStatus: 1 });

export const TeacherProfile: Model<ITeacherProfile> =
  mongoose.models.TeacherProfile ||
  mongoose.model<ITeacherProfile>('TeacherProfile', TeacherProfileSchema);
