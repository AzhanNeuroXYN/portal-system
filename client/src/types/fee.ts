export type VoucherStatus = 'UNPAID' | 'PAID' | 'OVERDUE';

export interface IFeeStructure {
  id: string;
  _id?: string;
  programId: {
    _id: string;
    id?: string;
    name: string;
    code: string;
    degreeLevel: string;
  };
  semesterId: {
    _id: string;
    id?: string;
    name: string;
    academicYear: string;
    status: string;
  };
  universityId: string;
  tuitionFee: number;
  labFee: number;
  libraryFee: number;
  examFee: number;
  totalFee: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface IFeeVoucher {
  id: string;
  _id?: string;
  studentId: {
    _id: string;
    id?: string;
    firstName: string;
    lastName: string;
    email: string;
    identifier?: string;
  };
  semesterId: {
    _id: string;
    id?: string;
    name: string;
    academicYear: string;
    status: string;
  };
  programId?: {
    _id: string;
    id?: string;
    name: string;
    code: string;
    degreeLevel: string;
  };
  feeStructureId?: string;
  universityId: string;
  voucherNumber: string;
  totalAmount: number;
  tuitionFee: number;
  labFee: number;
  libraryFee: number;
  examFee: number;
  issueDate: string;
  dueDate: string;
  status: VoucherStatus;
  paymentDate?: string;
  paidAmount?: number;
  paymentMethod?: string;
  bankReference?: string;
  remarks?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface StudentFeeSummary {
  vouchers: IFeeVoucher[];
  totalBilled: number;
  totalPaid: number;
  totalOutstanding: number;
  unpaidCount: number;
}

export interface CreateFeeStructurePayload {
  programId: string;
  semesterId: string;
  tuitionFee: number;
  labFee?: number;
  libraryFee?: number;
  examFee?: number;
}

export interface UpdateFeeStructurePayload {
  tuitionFee?: number;
  labFee?: number;
  libraryFee?: number;
  examFee?: number;
}

export interface GenerateVouchersPayload {
  programId: string;
  semesterId: string;
  dueDate: string;
  studentIds?: string[];
}

export interface RecordPaymentPayload {
  paidAmount?: number;
  paymentDate?: string;
  paymentMethod?: string;
  bankReference?: string;
  remarks?: string;
}

export interface QueryVouchersParams {
  status?: VoucherStatus;
  semesterId?: string;
  programId?: string;
  studentId?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface VouchersListResponse {
  vouchers: IFeeVoucher[];
  total: number;
  page: number;
  totalPages: number;
  metrics: {
    totalBilled: number;
    totalPaid: number;
    totalUnpaid: number;
    totalOverdue: number;
  };
}
