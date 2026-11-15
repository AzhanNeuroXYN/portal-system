import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export enum VoucherStatus {
  UNPAID = 'UNPAID',
  PAID = 'PAID',
  OVERDUE = 'OVERDUE',
}

export interface IFeeVoucher extends Document {
  _id: Types.ObjectId;
  studentId: Types.ObjectId;
  semesterId: Types.ObjectId;
  programId?: Types.ObjectId;
  feeStructureId?: Types.ObjectId;
  universityId: Types.ObjectId;
  voucherNumber: string;
  totalAmount: number;
  tuitionFee: number;
  labFee: number;
  libraryFee: number;
  examFee: number;
  issueDate: Date;
  dueDate: Date;
  status: VoucherStatus;
  paymentDate?: Date;
  paidAmount?: number;
  paymentMethod?: string;
  bankReference?: string;
  remarks?: string;
  createdAt: Date;
  updatedAt: Date;
}

const FeeVoucherSchema = new Schema<IFeeVoucher>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student reference is required'],
      index: true,
    },
    semesterId: {
      type: Schema.Types.ObjectId,
      ref: 'AcademicSemester',
      required: [true, 'Semester reference is required'],
      index: true,
    },
    programId: {
      type: Schema.Types.ObjectId,
      ref: 'Program',
      index: true,
    },
    feeStructureId: {
      type: Schema.Types.ObjectId,
      ref: 'FeeStructure',
      index: true,
    },
    universityId: {
      type: Schema.Types.ObjectId,
      ref: 'University',
      required: [true, 'University reference is required'],
      index: true,
    },
    voucherNumber: {
      type: String,
      required: [true, 'Voucher number is required'],
      unique: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    totalAmount: {
      type: Number,
      required: [true, 'Total amount is required'],
      min: [0, 'Total amount cannot be negative'],
    },
    tuitionFee: {
      type: Number,
      default: 0,
      min: 0,
    },
    labFee: {
      type: Number,
      default: 0,
      min: 0,
    },
    libraryFee: {
      type: Number,
      default: 0,
      min: 0,
    },
    examFee: {
      type: Number,
      default: 0,
      min: 0,
    },
    issueDate: {
      type: Date,
      default: Date.now,
      required: true,
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
    },
    status: {
      type: String,
      enum: Object.values(VoucherStatus),
      default: VoucherStatus.UNPAID,
      index: true,
    },
    paymentDate: {
      type: Date,
    },
    paidAmount: {
      type: Number,
      min: 0,
    },
    paymentMethod: {
      type: String,
      trim: true,
    },
    bankReference: {
      type: String,
      trim: true,
    },
    remarks: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Unique compound index: One voucher per student per semester
FeeVoucherSchema.index({ studentId: 1, semesterId: 1 }, { unique: true });
FeeVoucherSchema.index({ universityId: 1, status: 1 });
FeeVoucherSchema.index({ universityId: 1, semesterId: 1 });
FeeVoucherSchema.index({ universityId: 1, voucherNumber: 1 });

export const FeeVoucher: Model<IFeeVoucher> =
  mongoose.models.FeeVoucher || mongoose.model<IFeeVoucher>('FeeVoucher', FeeVoucherSchema);
