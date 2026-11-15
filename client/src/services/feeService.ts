import { apiClient } from './apiClient.js';
import { ApiResponse } from '../types/index.js';
import {
  IFeeStructure,
  IFeeVoucher,
  StudentFeeSummary,
  CreateFeeStructurePayload,
  UpdateFeeStructurePayload,
  GenerateVouchersPayload,
  RecordPaymentPayload,
  QueryVouchersParams,
  VouchersListResponse,
} from '../types/fee.js';

export const feeService = {
  // --- Fee Structures ---
  async listFeeStructures(params?: { programId?: string; semesterId?: string }): Promise<IFeeStructure[]> {
    const response = await apiClient.get<ApiResponse<{ feeStructures: IFeeStructure[] }>>('/fees', {
      params,
    });
    return response.data.data!.feeStructures;
  },

  async getFeeStructureById(id: string): Promise<IFeeStructure> {
    const response = await apiClient.get<ApiResponse<{ feeStructure: IFeeStructure }>>(`/fees/${id}`);
    return response.data.data!.feeStructure;
  },

  async createFeeStructure(payload: CreateFeeStructurePayload): Promise<IFeeStructure> {
    const response = await apiClient.post<ApiResponse<{ feeStructure: IFeeStructure }>>('/fees', payload);
    return response.data.data!.feeStructure;
  },

  async updateFeeStructure(id: string, payload: UpdateFeeStructurePayload): Promise<IFeeStructure> {
    const response = await apiClient.patch<ApiResponse<{ feeStructure: IFeeStructure }>>(`/fees/${id}`, payload);
    return response.data.data!.feeStructure;
  },

  async deleteFeeStructure(id: string): Promise<void> {
    await apiClient.delete<ApiResponse<null>>(`/fees/${id}`);
  },

  // --- Fee Vouchers / Challans ---
  async generateVouchers(payload: GenerateVouchersPayload): Promise<{
    totalEligibleStudents: number;
    generatedCount: number;
    existingCount: number;
    vouchers: IFeeVoucher[];
  }> {
    const response = await apiClient.post<
      ApiResponse<{
        totalEligibleStudents: number;
        generatedCount: number;
        existingCount: number;
        vouchers: IFeeVoucher[];
      }>
    >('/vouchers/generate', payload);
    return response.data.data!;
  },

  async recordPayment(voucherId: string, payload: RecordPaymentPayload): Promise<IFeeVoucher> {
    const response = await apiClient.patch<ApiResponse<{ voucher: IFeeVoucher }>>(
      `/vouchers/${voucherId}/pay`,
      payload
    );
    return response.data.data!.voucher;
  },

  async listVouchers(params?: QueryVouchersParams): Promise<VouchersListResponse> {
    const response = await apiClient.get<ApiResponse<VouchersListResponse>>('/vouchers', {
      params,
    });
    return response.data.data!;
  },

  async getVoucherById(id: string): Promise<IFeeVoucher> {
    const response = await apiClient.get<ApiResponse<{ voucher: IFeeVoucher }>>(`/vouchers/${id}`);
    return response.data.data!.voucher;
  },

  async getMyFeeLedger(): Promise<StudentFeeSummary> {
    const response = await apiClient.get<ApiResponse<StudentFeeSummary>>('/vouchers/my');
    return response.data.data!;
  },
};
