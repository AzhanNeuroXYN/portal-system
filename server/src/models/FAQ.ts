import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export enum FAQCategory {
  ADMISSIONS = 'ADMISSIONS',
  FEES = 'FEES',
  ACADEMICS = 'ACADEMICS',
  TECHNICAL = 'TECHNICAL',
  GENERAL = 'GENERAL',
}

export interface IFAQ extends Document {
  _id: Types.ObjectId;
  universityId: Types.ObjectId;
  question: string;
  answer: string;
  category: FAQCategory;
  keywords: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const FAQSchema = new Schema<IFAQ>(
  {
    universityId: {
      type: Schema.Types.ObjectId,
      ref: 'University',
      required: [true, 'University reference is required'],
      index: true,
    },
    question: {
      type: String,
      required: [true, 'FAQ question is required'],
      trim: true,
      minlength: [3, 'Question must be at least 3 characters'],
      maxlength: [300, 'Question cannot exceed 300 characters'],
    },
    answer: {
      type: String,
      required: [true, 'FAQ answer is required'],
      trim: true,
      minlength: [5, 'Answer must be at least 5 characters'],
      maxlength: [3000, 'Answer cannot exceed 3000 characters'],
    },
    category: {
      type: String,
      enum: Object.values(FAQCategory),
      default: FAQCategory.GENERAL,
      index: true,
    },
    keywords: {
      type: [String],
      default: [],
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
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

FAQSchema.index({ universityId: 1, category: 1 });
FAQSchema.index({ universityId: 1, isActive: 1 });
FAQSchema.index({ question: 'text', answer: 'text', keywords: 'text' });

export const FAQ: Model<IFAQ> =
  mongoose.models.FAQ || mongoose.model<IFAQ>('FAQ', FAQSchema);
