import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { feeService } from '../../services/feeService.js';
import { useAuthStore } from '../../store/useAuthStore.js';
import { IFeeVoucher, VoucherStatus } from '../../types/fee.js';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import {
  CreditCard,
  Receipt,
  DollarSign,
  CheckCircle2,
  AlertTriangle,
  Printer,
  RefreshCw,
  X,
  FileText,
  Clock,
  Landmark,
} from 'lucide-react';

export const MyFeeLedgerPage: React.FC = () => {
  const { user } = useAuthStore();
  const [selectedVoucherForChallan, setSelectedVoucherForChallan] = useState<IFeeVoucher | null>(null);

  // Queries
  const {
    data: ledgerData,
    isLoading: isLoadingLedger,
    isRefetching: isRefetchingLedger,
    refetch: refetchLedger,
  } = useQuery({
    queryKey: ['my-fee-ledger'],
    queryFn: () => feeService.getMyFeeLedger(),
  });

  const vouchers = ledgerData?.vouchers || [];
  const totalBilled = ledgerData?.totalBilled || 0;
  const totalPaid = ledgerData?.totalPaid || 0;
  const totalOutstanding = ledgerData?.totalOutstanding || 0;
  const unpaidCount = ledgerData?.unpaidCount || 0;

  const getStatusBadge = (status: VoucherStatus) => {
    switch (status) {
      case 'PAID':
        return (
          <Badge className="bg-emerald-100 text-emerald-800 border-emerald-300 flex items-center gap-1 font-semibold text-xs">
            <CheckCircle2 className="h-3.5 w-3.5" />
            PAID
          </Badge>
        );
      case 'OVERDUE':
        return (
          <Badge className="bg-rose-100 text-rose-800 border-rose-300 flex items-center gap-1 font-semibold text-xs">
            <AlertTriangle className="h-3.5 w-3.5" />
            OVERDUE
          </Badge>
        );
      default:
        return (
          <Badge className="bg-amber-100 text-amber-800 border-amber-300 flex items-center gap-1 font-semibold text-xs">
            <Clock className="h-3.5 w-3.5" />
            UNPAID
          </Badge>
        );
    }
  };

  const handlePrintChallan = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">Student Fee Ledger & Challans</h1>
            <Badge variant="outline" className="text-xs bg-emerald-50 text-emerald-700 border-emerald-200">
              Step 9 Official
            </Badge>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Official financial ledger tracking semester fee assessments, payment receipts, and printable bank deposit challans.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetchLedger()}
            disabled={isLoadingLedger || isRefetchingLedger}
            className="flex items-center gap-1.5 text-xs text-gray-700"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefetchingLedger ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Financial KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border border-gray-200 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Total Billed</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1 font-mono">
                ${totalBilled.toLocaleString()}
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">Cumulative Assessments</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
              <Receipt className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-gray-200 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Total Paid</p>
              <h3 className="text-2xl font-bold text-emerald-700 mt-1 font-mono">
                ${totalPaid.toLocaleString()}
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
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Outstanding</p>
              <h3
                className={`text-2xl font-bold mt-1 font-mono ${
                  totalOutstanding > 0 ? 'text-amber-700' : 'text-gray-900'
                }`}
              >
                ${totalOutstanding.toLocaleString()}
              </h3>
              <p className="text-xs text-amber-600 mt-0.5">Payable Balance</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
              <CreditCard className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-gray-200 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Pending Challans</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1 font-mono">{unpaidCount}</h3>
              <p className="text-xs text-gray-500 mt-0.5">Unpaid Vouchers</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
              <FileText className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Fee Vouchers Roster */}
      <Card className="border border-gray-200 shadow-sm overflow-hidden">
        <CardHeader className="py-4 px-6 border-b border-gray-200 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base font-bold text-gray-900">Fee Challans & Payment History</CardTitle>
            <CardDescription className="text-xs text-gray-500">
              Click "View Challan" to preview and print your official bank payment voucher.
            </CardDescription>
          </div>
          <Badge variant="outline" className="text-xs font-mono">
            {vouchers.length} Vouchers
          </Badge>
        </CardHeader>
        <CardContent className="p-0">
          {isLoadingLedger ? (
            <div className="p-12 text-center text-gray-500">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto text-indigo-600 mb-3" />
              <p className="text-sm font-medium">Loading fee history...</p>
            </div>
          ) : vouchers.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <Receipt className="h-10 w-10 mx-auto text-gray-400 mb-2" />
              <p className="text-sm font-semibold text-gray-800">No Fee Vouchers Issued</p>
              <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                No fee vouchers have been generated for your student account yet. When the Accounts Department issues semester challans, they will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 border-b border-gray-200 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="py-3 px-4">Voucher #</th>
                    <th className="py-3 px-4">Semester Term</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                    <th className="py-3 px-4 text-center">Due Date</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {vouchers.map((v: IFeeVoucher) => (
                    <tr key={v.id || v._id} className="hover:bg-gray-50/60 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-semibold text-xs text-indigo-700">
                        {v.voucherNumber}
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        <p className="font-semibold text-gray-900">{v.semesterId?.name}</p>
                        <p className="text-[11px] text-gray-500">{v.programId?.code || 'Degree Cohort'}</p>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-xs text-gray-900">
                        ${v.totalAmount.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-center text-xs text-gray-600 font-mono">
                        {new Date(v.dueDate).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4 text-center">{getStatusBadge(v.status)}</td>
                      <td className="py-3.5 px-4 text-center">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedVoucherForChallan(v)}
                          className="text-xs flex items-center gap-1.5 h-8 border-indigo-200 text-indigo-700 hover:bg-indigo-50"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          View Challan
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Official Bank Challan Modal View */}
      {selectedVoucherForChallan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
          <Card className="w-full max-w-2xl bg-white shadow-2xl border border-gray-300 my-8">
            <CardHeader className="flex flex-row items-center justify-between border-b border-gray-200 py-3 px-6 bg-slate-50 print:hidden">
              <div className="flex items-center gap-2">
                <Printer className="h-4 w-4 text-indigo-600" />
                <CardTitle className="text-sm font-bold text-gray-900">
                  Official Bank Deposit Challan Preview
                </CardTitle>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  onClick={handlePrintChallan}
                  className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-1.5"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print Challan
                </Button>
                <button
                  onClick={() => setSelectedVoucherForChallan(null)}
                  className="text-gray-400 hover:text-gray-600 p-1"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </CardHeader>

            {/* Printable Bank Challan Document Body */}
            <CardContent className="p-8 space-y-6 text-gray-900 print:p-0">
              {/* University Header */}
              <div className="border-b-2 border-slate-900 pb-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-lg">
                    SU
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold uppercase tracking-tight text-slate-900">
                      Smart University of Sciences & Technology
                    </h2>
                    <p className="text-xs text-gray-600 font-medium">
                      Accounts & Finance Division &bull; Student Fee Voucher
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">
                    Copy Type
                  </span>
                  <Badge className="bg-slate-900 text-white text-xs uppercase font-mono px-2 py-0.5">
                    Student Copy
                  </Badge>
                </div>
              </div>

              {/* Voucher Barcode & Identification Grid */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">
                    Challan / Voucher Number
                  </span>
                  <p className="text-xl font-extrabold font-mono text-indigo-900 tracking-wider">
                    {selectedVoucherForChallan.voucherNumber}
                  </p>
                  <div className="text-[10px] font-mono text-slate-400 mt-1 tracking-widest">
                    ||| | |||| | |||||| || | |||| ||| ||||||| | ||
                  </div>
                </div>

                <div className="sm:text-right space-y-1">
                  <p className="text-xs">
                    <span className="text-gray-500">Issue Date:</span>{' '}
                    <span className="font-mono font-medium">
                      {new Date(selectedVoucherForChallan.issueDate).toLocaleDateString()}
                    </span>
                  </p>
                  <p className="text-xs">
                    <span className="text-gray-500">Due Date:</span>{' '}
                    <span className="font-mono font-bold text-rose-700">
                      {new Date(selectedVoucherForChallan.dueDate).toLocaleDateString()}
                    </span>
                  </p>
                  <p className="text-xs">
                    <span className="text-gray-500">Status:</span>{' '}
                    <span className="font-bold">{selectedVoucherForChallan.status}</span>
                  </p>
                </div>
              </div>

              {/* Student Identification Details */}
              <div className="grid grid-cols-2 gap-4 text-xs border border-gray-200 rounded-xl p-4 bg-white">
                <div>
                  <p className="text-gray-500">Student Name:</p>
                  <p className="font-bold text-gray-900 mt-0.5">
                    {user?.firstName} {user?.lastName}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500">Roll Number / Identifier:</p>
                  <p className="font-mono font-bold text-gray-900 mt-0.5">{user?.identifier || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-gray-500">Degree Program:</p>
                  <p className="font-medium text-gray-900 mt-0.5">
                    {selectedVoucherForChallan.programId?.name || 'Academic Degree Program'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500">Academic Semester:</p>
                  <p className="font-medium text-gray-900 mt-0.5">
                    {selectedVoucherForChallan.semesterId?.name} (
                    {selectedVoucherForChallan.semesterId?.academicYear})
                  </p>
                </div>
              </div>

              {/* Itemized Fee Breakdown Table */}
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-100 text-gray-700 font-bold uppercase tracking-wider">
                    <tr>
                      <th className="py-2.5 px-4">#</th>
                      <th className="py-2.5 px-4">Particulars / Fee Head</th>
                      <th className="py-2.5 px-4 text-right">Amount ($)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    <tr>
                      <td className="py-2.5 px-4 font-mono text-gray-500">01</td>
                      <td className="py-2.5 px-4 font-medium text-gray-900">Tuition Fee</td>
                      <td className="py-2.5 px-4 text-right font-mono font-semibold text-gray-800">
                        ${selectedVoucherForChallan.tuitionFee?.toLocaleString()}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 font-mono text-gray-500">02</td>
                      <td className="py-2.5 px-4 font-medium text-gray-900">Laboratory & Equipment Fee</td>
                      <td className="py-2.5 px-4 text-right font-mono font-semibold text-gray-800">
                        ${(selectedVoucherForChallan.labFee || 0).toLocaleString()}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 font-mono text-gray-500">03</td>
                      <td className="py-2.5 px-4 font-medium text-gray-900">Library & Academic Resources</td>
                      <td className="py-2.5 px-4 text-right font-mono font-semibold text-gray-800">
                        ${(selectedVoucherForChallan.libraryFee || 0).toLocaleString()}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 font-mono text-gray-500">04</td>
                      <td className="py-2.5 px-4 font-medium text-gray-900">Examination & Assessment Dues</td>
                      <td className="py-2.5 px-4 text-right font-mono font-semibold text-gray-800">
                        ${(selectedVoucherForChallan.examFee || 0).toLocaleString()}
                      </td>
                    </tr>
                  </tbody>
                  <tfoot className="bg-slate-50 border-t-2 border-slate-900 font-bold">
                    <tr>
                      <td colSpan={2} className="py-3 px-4 text-right uppercase tracking-wider text-slate-900">
                        Total Amount Payable:
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-sm text-emerald-800 font-extrabold">
                        ${selectedVoucherForChallan.totalAmount.toLocaleString()}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Designated Bank Account Info */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-[11px] text-gray-600 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-gray-800 text-xs">
                  <Landmark className="h-3.5 w-3.5 text-indigo-700" />
                  Designated University Collection Bank:
                </div>
                <p>Bank: <span className="font-semibold text-gray-800">Habib Metropolitan Bank / National University Bank</span></p>
                <p>Account Title: <span className="font-semibold text-gray-800">SmartUni Fee Collection Account</span> &bull; Account #: <span className="font-mono font-bold text-gray-800">0923-0192830192</span></p>
                <p className="text-gray-500 text-[10px] italic">
                  Note: Fee must be deposited on or before the due date. A late surcharge will apply after the deadline.
                </p>
              </div>

              {/* Signature Blocks */}
              <div className="pt-6 border-t border-gray-300 flex justify-between items-end text-xs text-gray-600">
                <div className="text-center">
                  <div className="w-40 border-b border-gray-400 mb-1" />
                  <p>Depositor / Student Signature</p>
                </div>
                <div className="text-center">
                  <div className="w-40 border-b border-gray-400 mb-1" />
                  <p>Bank Cashier / Stamp</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};
