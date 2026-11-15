import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export enum MaterialType {
  DOCUMENT = 'DOCUMENT',
  SLIDES = 'SLIDES',
  VIDEO_LINK = 'VIDEO_LINK',
  EXTERNAL_LINK = 'EXTERNAL_LINK',
}

export interface ICourseMaterial extends Document {
  _id: Types.ObjectId;
  courseId: Types.ObjectId;
  uploaderId: Types.ObjectId;
  universityId: Types.ObjectId;
  title: string;
  description?: string;
  materialType: MaterialType;
  fileUrl: string;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CourseMaterialSchema = new Schema<ICourseMaterial>(
  {
    courseId: {
      type: Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course reference is required'],
      index: true,
    },
    uploaderId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Uploader reference is required'],
      index: true,
    },
    universityId: {
      type: Schema.Types.ObjectId,
      ref: 'University',
      required: [true, 'University reference is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Material title is required'],
      trim: true,
      minlength: [3, 'Material title must be at least 3 characters'],
      maxlength: [200, 'Material title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    materialType: {
      type: String,
      enum: Object.values(MaterialType),
      required: [true, 'Material type is required'],
      index: true,
    },
    fileUrl: {
      type: String,
      required: [true, 'File URL or link is required'],
      trim: true,
    },
    isPublished: {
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
        record.courseId = record.courseId?.toString();
        record.uploaderId = record.uploaderId?.toString();
        record.universityId = record.universityId?.toString();
        delete record.__v;
        return record;
      },
    },
  }
);

CourseMaterialSchema.index({ courseId: 1, isPublished: 1 });
CourseMaterialSchema.index({ universityId: 1, courseId: 1 });

export const CourseMaterial: Model<ICourseMaterial> =
  mongoose.models.CourseMaterial ||
  mongoose.model<ICourseMaterial>('CourseMaterial', CourseMaterialSchema);
