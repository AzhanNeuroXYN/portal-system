import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IExam extends Document {
  _id: Types.ObjectId;
  courseId: Types.ObjectId;
  teacherId: Types.ObjectId;
  universityId: Types.ObjectId;
  title: string;
  maxMarks: number;
  examDate: Date;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ExamSchema = new Schema<IExam>(
  {
    courseId: {
      type: Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course reference is required'],
      index: true,
    },
    teacherId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Teacher reference is required'],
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
      required: [true, 'Exam title is required (e.g. Midterm, Final, Quiz 1)'],
      trim: true,
      minlength: [2, 'Exam title must be at least 2 characters'],
      maxlength: [150, 'Exam title cannot exceed 150 characters'],
    },
    maxMarks: {
      type: Number,
      required: [true, 'Maximum marks is required'],
      min: [1, 'Maximum marks must be at least 1'],
      max: [500, 'Maximum marks cannot exceed 500'],
    },
    examDate: {
      type: Date,
      required: [true, 'Exam date is required'],
      index: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const record = ret as Record<string, any>;
        record.id = record._id.toString();
        record.courseId = record.courseId?.toString();
        record.teacherId = record.teacherId?.toString();
        record.universityId = record.universityId?.toString();
        delete record.__v;
        return record;
      },
    },
  }
);

ExamSchema.index({ courseId: 1, examDate: -1 });
ExamSchema.index({ universityId: 1, courseId: 1 });

export const Exam: Model<IExam> =
  mongoose.models.Exam || mongoose.model<IExam>('Exam', ExamSchema);
