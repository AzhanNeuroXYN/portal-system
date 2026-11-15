import mongoose, { Schema, Document, Model, Types } from 'mongoose';
import { ProficiencyLevel } from '../constants/teacher.js';

export interface IResearchExpertise extends Document {
  _id: Types.ObjectId;
  universityId: Types.ObjectId;
  teacherProfileId: Types.ObjectId;
  userId: Types.ObjectId;
  expertiseName: string;
  category: string;
  description?: string;
  proficiencyLevel: ProficiencyLevel;
  researchKeywords: string[];
  createdAt: Date;
  updatedAt: Date;
}

const ResearchExpertiseSchema = new Schema<IResearchExpertise>(
  {
    universityId: {
      type: Schema.Types.ObjectId,
      ref: 'University',
      required: [true, 'University association is required'],
      index: true,
    },
    teacherProfileId: {
      type: Schema.Types.ObjectId,
      ref: 'TeacherProfile',
      required: [true, 'Teacher profile association is required'],
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User association is required'],
      index: true,
    },
    expertiseName: {
      type: String,
      required: [true, 'Expertise name is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Research category is required'],
      trim: true,
      index: true,
    },
    description: {
      type: String,
      trim: true,
    },
    proficiencyLevel: {
      type: String,
      enum: Object.values(ProficiencyLevel),
      default: ProficiencyLevel.INTERMEDIATE,
    },
    researchKeywords: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const record = ret as Record<string, any>;
        record.id = record._id.toString();
        record.universityId = record.universityId?.toString();
        record.teacherProfileId = record.teacherProfileId?.toString();
        record.userId = record.userId?.toString();
        delete record.__v;
        return record;
      },
    },
  }
);

// Prevent duplicate expertise entries for the same teacher
ResearchExpertiseSchema.index(
  { teacherProfileId: 1, expertiseName: 1 },
  { unique: true }
);

ResearchExpertiseSchema.index({ universityId: 1, category: 1 });
ResearchExpertiseSchema.index({
  expertiseName: 'text',
  category: 'text',
  researchKeywords: 'text',
});

export const ResearchExpertise: Model<IResearchExpertise> =
  mongoose.models.ResearchExpertise ||
  mongoose.model<IResearchExpertise>('ResearchExpertise', ResearchExpertiseSchema);
