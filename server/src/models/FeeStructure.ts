import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IFeeStructure extends Document {
  _id: Types.ObjectId;
  programId: Types.ObjectId;
  semesterId: Types.ObjectId;
  universityId: Types.ObjectId;
  tuitionFee: number;
  labFee: number;
  libraryFee: number;
  examFee: number;
  totalFee: number;
  createdAt: Date;
  updatedAt: Date;
}

const FeeStructureSchema = new Schema<IFeeStructure>(
  {
    programId: {
      type: Schema.Types.ObjectId,
      ref: 'Program',
      required: [true, 'Program reference is required'],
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
    tuitionFee: {
      type: Number,
      required: [true, 'Tuition fee is required'],
      min: [0, 'Tuition fee cannot be negative'],
    },
    labFee: {
      type: Number,
      default: 0,
      min: [0, 'Lab fee cannot be negative'],
    },
    libraryFee: {
      type: Number,
      default: 0,
      min: [0, 'Library fee cannot be negative'],
    },
    examFee: {
      type: Number,
      default: 0,
      min: [0, 'Exam fee cannot be negative'],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual field for totalFee calculation
FeeStructureSchema.virtual('totalFee').get(function (this: IFeeStructure) {
  return (this.tuitionFee || 0) + (this.labFee || 0) + (this.libraryFee || 0) + (this.examFee || 0);
});

// Unique compound index: One fee structure per program per semester
FeeStructureSchema.index({ programId: 1, semesterId: 1 }, { unique: true });
FeeStructureSchema.index({ universityId: 1, programId: 1 });
FeeStructureSchema.index({ universityId: 1, semesterId: 1 });

export const FeeStructure: Model<IFeeStructure> =
  mongoose.models.FeeStructure || mongoose.model<IFeeStructure>('FeeStructure', FeeStructureSchema);
