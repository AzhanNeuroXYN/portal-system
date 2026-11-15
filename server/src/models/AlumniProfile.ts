import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IAlumniProfile extends Document {
  _id: Types.ObjectId;
  studentId: Types.ObjectId;
  universityId: Types.ObjectId;
  graduationYear: number;
  degreeCompleted: string;
  currentCompany: string;
  currentRole: string;
  linkedInUrl?: string;
  isPublic: boolean;
  bio?: string;
  skills: string[];
  createdAt: Date;
  updatedAt: Date;
}

const AlumniProfileSchema = new Schema<IAlumniProfile>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student/Alumni reference is required'],
      unique: true,
      index: true,
    },
    universityId: {
      type: Schema.Types.ObjectId,
      ref: 'University',
      required: [true, 'University reference is required'],
      index: true,
    },
    graduationYear: {
      type: Number,
      required: [true, 'Graduation year is required'],
      min: [1970, 'Graduation year must be valid (>= 1970)'],
      max: [2050, 'Graduation year must be realistic (<= 2050)'],
      index: true,
    },
    degreeCompleted: {
      type: String,
      required: [true, 'Degree completed is required'],
      trim: true,
    },
    currentCompany: {
      type: String,
      required: [true, 'Current company or organization is required'],
      trim: true,
      index: true,
    },
    currentRole: {
      type: String,
      required: [true, 'Current role or job title is required'],
      trim: true,
    },
    linkedInUrl: {
      type: String,
      trim: true,
    },
    isPublic: {
      type: Boolean,
      default: true,
      index: true,
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [1000, 'Bio cannot exceed 1000 characters'],
    },
    skills: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

AlumniProfileSchema.index({ universityId: 1, isPublic: 1 });
AlumniProfileSchema.index({ universityId: 1, graduationYear: -1 });
AlumniProfileSchema.index({ universityId: 1, currentCompany: 1 });

export const AlumniProfile: Model<IAlumniProfile> =
  mongoose.models.AlumniProfile || mongoose.model<IAlumniProfile>('AlumniProfile', AlumniProfileSchema);
