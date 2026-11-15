import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { feeService } from '../../services/feeService.js';
import { organizationService } from '../../services/organizationService.js';
import { Program, AcademicSemester } from '../../types/organization.js';
import {
  IFeeVoucher,
  VoucherStatus,
  GenerateVouchersPayload,
  RecordPaymentPayload,
} from '../../types/fee.js';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import {
  Plus,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertCircle,
  X,
  Calendar,
  DollarSign,
  AlertTriangle,
  Receipt,
} from 'lucide-react';

export const AccountsDashboardPage: React.FC = () => {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<VoucherStatus | ''>('');
  const [semesterFilter, setSemesterFilter] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Modals
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [selectedVoucherForPay, setSelectedVoucherForPay] = useState<IFeeVoucher | null>(null);

  // Form States
  const [generateForm, setGenerateForm] = useState<GenerateVouchersPayload>({
    programId: '',
    semesterId: '',
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  });

  const [payForm, setPayForm] = useState<RecordPaymentPayload>({
    paidAmount: 0,
    paymentDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'BANK_TRANSFER',
    bankReference: '',
    remarks: '',
  });

  // Queries
  const {
    data: vouchersResponse,
    isLoading: isLoadingVouchers,
    isRefetching: isRefetchingVouchers,
    refetch: refetchVouchers,
  } = useQuery({
    queryKey: ['vouchers-list', statusFilter, semesterFilter, search],
    queryFn: () =>
      feeService.listVouchers({
        status: statusFilter || undefined,
        semesterId: semesterFilter || undefined,
        search: search || undefined,
        limit: 50,
      }),
  });

  const { data: programsData } = useQuery({
    queryKey: ['programs-options'],
    queryFn: () => organizationService.getPrograms({ limit: 100 }),
  });

  const { data: semestersData } = useQuery({
    queryKey: ['semesters-options'],
    queryFn: () => organizationService.getSemesters({ limit: 100 }),
  });

  const programs = programsData?.programs || [];
  const semesters = semestersData?.semesters || [];
  const vouchers = vouchersResponse?.vouchers || [];
  const metrics = vouchersResponse?.metrics || {
    totalBilled: 0,
    totalPaid: 0,
    totalUnpaid: 0,
    totalOverdue: 0,
  };

  // Mutations
  const generateMutation = useMutation({
    mutationFn: (payload: GenerateVouchersPayload) => feeService.generateVouchers(payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['vouchers-list'] });
      setIsGenerateModalOpen(false);
      setFeedback({
        type: 'success',
        message: `Successfully generated ${data.generatedCount} new fee voucher(s)! (${data.existingCount} already existed).`,
      });
    },
    onError: (err: any) => {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to generate fee vouchers',
      });
    },
  });

  const payMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: RecordPaymentPayload }) =>
      feeService.recordPayment(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vouchers-list'] });
      setIsPayModalOpen(false);
      setSelectedVoucherForPay(null);
      setFeedback({ type: 'success', message: 'Payment recorded and voucher marked as PAID!' });
    },
    onError: (err: any) => {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to record payment',
      });
    },
  });

  const handleOpenPayModal = (voucher: IFeeVoucher) => {
    setSelectedVoucherForPay(voucher);
    setPayForm({
      paidAmount: voucher.totalAmount,
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMethod: 'BANK_TRANSFER',
      bankReference: '',
      remarks: '',
    });
    setIsPayModalOpen(true);
  };

  const handleGenerateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!generateForm.programId || !generateForm.semesterId || !generateForm.dueDate) {
      setFeedback({ type: 'error', message: 'Please select program, semester, and due date.' });
      return;
    }
    generateMutation.mutate(generateForm);
  };

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVoucherForPay) return;
    payMutation.mutate({
      id: selectedVoucherForPay.id || selectedVoucherForPay._id!,
      payload: {
        ...payForm,
        paidAmount: Number(payForm.paidAmount),
      },
    });
  };

  const getStatusBadge = (status: VoucherStatus) => {
    switch (status) {
      case 'PAID':
        return (
          <Badge className="bg-emerald-100 text-emerald-800 border-emerald-300 flex items-center gap-1 font-semibold text-[11px]">
            <CheckCircle2 className="h-3 w-3" />
            PAID
          </Badge>
        );
      case 'OVERDUE':
        return (
          <Badge className="bg-rose-100 text-rose-800 border-rose-300 flex items-center gap-1 font-semibold text-[11px]">
            <AlertTriangle className="h-3 w-3" />
            OVERDUE
          </Badge>
        );
      default:
        return (
          <Badge className="bg-amber-100 text-amber-800 border-amber-300 flex items-center gap-1 font-semibold text-[11px]">
            <Calendar className="h-3 w-3" />
            UNPAID
          </Badge>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">Accounts & Fee Management</h1>
            <Badge variant="outline" className="text-xs bg-emerald-50 text-emerald-700 border-emerald-200">
              Step 9 Official
            </Badge>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Accounts console for bulk issuing student fee challans, tracking receipts, and managing university receivables.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetchVouchers()}
            disabled={isLoadingVouchers || isRefetchingVouchers}
            className="flex items-center gap-1.5 text-xs text-gray-700"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefetchingVouchers ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button
            size="sm"
            onClick={() => setIsGenerateModalOpen(true)}
            className="flex items-center gap-1.5 text-xs bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Bulk Issue Challans
          </Button>
        </div>
      </div>

      {/* Feedback Alert */}
      {feedback && (
        <div
          className={`p-4 rounded-xl flex items-center justify-between text-sm ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="text-gray-400 hover:text-gray-600">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Financial KPI Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border border-gray-200 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Total Billed</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1 font-mono">
                ${metrics.totalBilled.toLocaleString()}
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">Total Receivables</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
              <Receipt className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-gray-200 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Total Collected</p>
              <h3 className="text-2xl font-bold text-emerald-700 mt-1 font-mono">
                ${metrics.totalPaid.toLocaleString()}
              </h3>
              <p className="text-xs text-emerald-600 flex items-center gap-1 mt-0.5">
                <CheckCircle2 className="h-3 w-3" /> Cleared Dues
              </p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
              <DollarSign className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-gray-200 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Pending Dues</p>
              <h3 className="text-2xl font-bold text-amber-700 mt-1 font-mono">
                ${metrics.totalUnpaid.toLocaleString()}
              </h3>
              <p className="text-xs text-amber-600 mt-0.5">Awaiting Payment</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
              <Calendar className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-gray-200 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Overdue Dues</p>
              <h3 className="text-2xl font-bold text-rose-700 mt-1 font-mono">
                ${metrics.totalOverdue.toLocaleString()}
              </h3>
              <p className="text-xs text-rose-600 flex items-center gap-1 mt-0.5">
                <AlertTriangle className="h-3 w-3" /> Past Deadline
              </p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-rose-50 flex items-center justify-center text-rose-600">
              <AlertCircle className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as VoucherStatus | '')}
            className="text-xs border border-gray-300 rounded-lg px-3 py-1.5 bg-white text-gray-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="">All Statuses</option>
            <option value="UNPAID">UNPAID (Pending)</option>
            <option value="PAID">PAID (Cleared)</option>
            <option value="OVERDUE">OVERDUE</option>
          </select>

          {/* Semester Filter */}
          <select
            value={semesterFilter}
            onChange={(e) => setSemesterFilter(e.target.value)}
            className="text-xs border border-gray-300 rounded-lg px-3 py-1.5 bg-white text-gray-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="">All Semesters</option>
            {semesters.map((s: AcademicSemester) => (
              <option key={s.id || (s as any)._id} value={s.id || (s as any)._id}>
                {s.name} ({s.academicYear})
              </option>
            ))}
          </select>

          {(statusFilter || semesterFilter || search) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setStatusFilter('');
                setSemesterFilter('');
                setSearch('');
              }}
              className="text-xs text-gray-500 hover:text-gray-900 h-8 px-2"
            >
              Reset Filters
            </Button>
          )}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search Voucher # or remarks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs border border-gray-300 rounded-lg pl-9 pr-3 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Vouchers Table */}
      <Card className="border border-gray-200 shadow-sm overflow-hidden">
        <CardHeader className="py-4 px-6 border-b border-gray-200 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base font-bold text-gray-900">Student Fee Vouchers (Challans)</CardTitle>
            <CardDescription className="text-xs text-gray-500">
              List of generated fee vouchers with due dates, payment status, and clearance controls.
            </CardDescription>
          </div>
          <Badge variant="outline" className="text-xs font-mono">
            {vouchers.length} Records
          </Badge>
        </CardHeader>
        <CardContent className="p-0">
          {isLoadingVouchers ? (
            <div className="p-12 text-center text-gray-500">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto text-indigo-600 mb-3" />
              <p className="text-sm font-medium">Loading vouchers roster...</p>
            </div>
          ) : vouchers.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <Receipt className="h-10 w-10 mx-auto text-gray-400 mb-2" />
              <p className="text-sm font-semibold text-gray-800">No Vouchers Found</p>
              <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                No fee vouchers match your query. Click "Bulk Issue Challans" to generate fee vouchers for enrolled cohorts.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 border-b border-gray-200 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="py-3 px-4">Voucher Number</th>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Program / Term</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                    <th className="py-3 px-4 text-center">Due Date</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {vouchers.map((v: IFeeVoucher) => (
                    <tr key={v.id || v._id} className="hover:bg-gray-50/60 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-semibold text-xs text-indigo-700">
                        {v.voucherNumber}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-gray-900 text-xs">
                          {v.studentId?.firstName} {v.studentId?.lastName}
                        </p>
                        <p className="text-[11px] font-mono text-gray-400">
                          {v.studentId?.identifier || v.studentId?.email}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-gray-700">
                        <p className="font-medium text-gray-900">{v.programId?.code || 'Degree'}</p>
                        <p className="text-[11px] text-gray-400">{v.semesterId?.name}</p>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-xs text-gray-900">
                        ${v.totalAmount.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-center text-xs text-gray-600 font-mono">
                        {new Date(v.dueDate).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4 text-center">{getStatusBadge(v.status)}</td>
                      <td className="py-3.5 px-4 text-center">
                        {v.status !== 'PAID' ? (
                          <Button
                            size="sm"
                            onClick={() => handleOpenPayModal(v)}
                            className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white h-7 px-2.5 font-medium"
                          >
                            Mark as PAID
                          </Button>
                        ) : (
                          <div className="text-[11px] font-mono text-gray-400">
                            Cleared ({v.paymentDate ? new Date(v.paymentDate).toLocaleDateString() : 'Paid'})
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Bulk Generate Vouchers Modal */}
      {isGenerateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <Card className="w-full max-w-lg bg-white shadow-xl border border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between border-b border-gray-100 py-4 px-6">
              <div>
                <CardTitle className="text-base font-bold text-gray-900">
                  Bulk Issue Fee Vouchers (Challans)
                </CardTitle>
                <CardDescription className="text-xs text-gray-500">
                  Automatically generate challans for enrolled students using the configured fee structure.
                </CardDescription>
              </div>
              <button
                onClick={() => setIsGenerateModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </CardHeader>
            <form onSubmit={handleGenerateSubmit}>
              <CardContent className="p-6 space-y-4">
                {/* Program Select */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Degree Program <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={generateForm.programId}
                    onChange={(e) => setGenerateForm({ ...generateForm, programId: e.target.value })}
                    required
                    className="w-full text-xs border border-gray-300 rounded-lg p-2.5 bg-white text-gray-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="">Select Target Degree Program...</option>
                    {programs.map((p: Program) => (
                      <option key={p.id || (p as any)._id} value={p.id || (p as any)._id}>
                        {p.code} — {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Semester Select */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Academic Semester <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={generateForm.semesterId}
                    onChange={(e) => setGenerateForm({ ...generateForm, semesterId: e.target.value })}
                    required
                    className="w-full text-xs border border-gray-300 rounded-lg p-2.5 bg-white text-gray-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="">Select Billing Semester...</option>
                    {semesters.map((s: AcademicSemester) => (
                      <option key={s.id || (s as any)._id} value={s.id || (s as any)._id}>
                        {s.name} ({s.academicYear})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Due Date */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Payment Due Date <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={generateForm.dueDate}
                    onChange={(e) => setGenerateForm({ ...generateForm, dueDate: e.target.value })}
                    required
                    className="w-full text-xs border border-gray-300 rounded-lg p-2 font-mono text-gray-800"
                  />
                  <p className="text-[11px] text-gray-400 mt-1">
                    Vouchers unpaid after this date will automatically transition to OVERDUE status.
                  </p>
                </div>
              </CardContent>

              <div className="flex items-center justify-end gap-2 border-t border-gray-100 py-3 px-6 bg-gray-50/50 rounded-b-lg">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsGenerateModalOpen(false)}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={generateMutation.isPending}
                  className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                  {generateMutation.isPending ? 'Generating Vouchers...' : 'Generate & Issue Vouchers'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Record Payment Modal */}
      {isPayModalOpen && selectedVoucherForPay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <Card className="w-full max-w-md bg-white shadow-xl border border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between border-b border-gray-100 py-4 px-6">
              <div>
                <CardTitle className="text-base font-bold text-gray-900">Record Fee Payment</CardTitle>
                <CardDescription className="text-xs text-gray-500">
                  Mark voucher #{selectedVoucherForPay.voucherNumber} as cleared.
                </CardDescription>
              </div>
              <button
                onClick={() => setIsPayModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </CardHeader>
            <form onSubmit={handlePaySubmit}>
              <CardContent className="p-6 space-y-4">
                {/* Voucher Info Banner */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs space-y-1">
                  <p>
                    <span className="text-gray-500">Student:</span>{' '}
                    <span className="font-semibold text-gray-800">
                      {selectedVoucherForPay.studentId?.firstName} {selectedVoucherForPay.studentId?.lastName}
                    </span>
                  </p>
                  <p>
                    <span className="text-gray-500">Total Due:</span>{' '}
                    <span className="font-mono font-bold text-emerald-700">
                      ${selectedVoucherForPay.totalAmount.toLocaleString()}
                    </span>
                  </p>
                </div>

                {/* Paid Amount */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Amount Paid ($) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={payForm.paidAmount}
                    onChange={(e) => setPayForm({ ...payForm, paidAmount: Number(e.target.value) })}
                    required
                    className="w-full text-xs border border-gray-300 rounded-lg p-2 font-mono text-gray-900"
                  />
                </div>

                {/* Payment Date */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Date of Payment <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={payForm.paymentDate}
                    onChange={(e) => setPayForm({ ...payForm, paymentDate: e.target.value })}
                    required
                    className="w-full text-xs border border-gray-300 rounded-lg p-2 font-mono text-gray-900"
                  />
                </div>

                {/* Payment Method */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Payment Method</label>
                  <select
                    value={payForm.paymentMethod}
                    onChange={(e) => setPayForm({ ...payForm, paymentMethod: e.target.value })}
                    className="w-full text-xs border border-gray-300 rounded-lg p-2 bg-white text-gray-800"
                  >
                    <option value="BANK_TRANSFER">Bank Direct Deposit / Transfer</option>
                    <option value="CASH">Cash at University Cashier Desk</option>
                    <option value="ONLINE_CARD">Online Credit/Debit Card</option>
                    <option value="CHEQUE">Bank Pay Order / Cheque</option>
                  </select>
                </div>

                {/* Bank Reference */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Bank Reference / Receipt #
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. TXN-892348 or Challan Deposit Receipt #"
                    value={payForm.bankReference}
                    onChange={(e) => setPayForm({ ...payForm, bankReference: e.target.value })}
                    className="w-full text-xs border border-gray-300 rounded-lg p-2 text-gray-900"
                  />
                </div>
              </CardContent>

              <div className="flex items-center justify-end gap-2 border-t border-gray-100 py-3 px-6 bg-gray-50/50 rounded-b-lg">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsPayModalOpen(false)}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={payMutation.isPending}
                  className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {payMutation.isPending ? 'Processing...' : 'Confirm Payment'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
};
