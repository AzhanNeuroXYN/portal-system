import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { feeService } from '../../services/feeService.js';
import { organizationService } from '../../services/organizationService.js';
import { Program, AcademicSemester } from '../../types/organization.js';
import { IFeeStructure, CreateFeeStructurePayload } from '../../types/fee.js';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import {
  CreditCard,
  Plus,
  RefreshCw,
  Layers,
  Calendar,
  CheckCircle2,
  AlertCircle,
  X,
  Trash2,
} from 'lucide-react';

export const FeeStructuresPage: React.FC = () => {
  const queryClient = useQueryClient();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProgramFilter, setSelectedProgramFilter] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Form State
  const [formData, setFormData] = useState<CreateFeeStructurePayload>({
    programId: '',
    semesterId: '',
    tuitionFee: 50000,
    labFee: 5000,
    libraryFee: 2000,
    examFee: 3000,
  });

  // Queries
  const {
    data: feeStructures = [],
    isLoading: isLoadingStructures,
    isRefetching: isRefetchingStructures,
    refetch: refetchStructures,
  } = useQuery({
    queryKey: ['fee-structures', selectedProgramFilter],
    queryFn: () =>
      feeService.listFeeStructures({
        programId: selectedProgramFilter || undefined,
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

  // Mutations
  const createMutation = useMutation({
    mutationFn: (payload: CreateFeeStructurePayload) => feeService.createFeeStructure(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fee-structures'] });
      setIsModalOpen(false);
      setFormData({
        programId: '',
        semesterId: '',
        tuitionFee: 50000,
        labFee: 5000,
        libraryFee: 2000,
        examFee: 3000,
      });
      setFeedback({ type: 'success', message: 'Fee structure configured successfully!' });
    },
    onError: (err: any) => {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to configure fee structure',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => feeService.deleteFeeStructure(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fee-structures'] });
      setFeedback({ type: 'success', message: 'Fee structure removed successfully!' });
    },
    onError: (err: any) => {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to delete fee structure',
      });
    },
  });

  const calculatedTotal =
    (Number(formData.tuitionFee) || 0) +
    (Number(formData.labFee) || 0) +
    (Number(formData.libraryFee) || 0) +
    (Number(formData.examFee) || 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.programId || !formData.semesterId) {
      setFeedback({ type: 'error', message: 'Please select both degree program and academic semester.' });
      return;
    }
    createMutation.mutate({
      ...formData,
      tuitionFee: Number(formData.tuitionFee),
      labFee: Number(formData.labFee) || 0,
      libraryFee: Number(formData.libraryFee) || 0,
      examFee: Number(formData.examFee) || 0,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">Academic Fee Structures</h1>
            <Badge variant="outline" className="text-xs bg-emerald-50 text-emerald-700 border-emerald-200">
              Step 9 Official
            </Badge>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Configure institutional tuition, laboratory, library, and examination fees per degree program and semester.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetchStructures()}
            disabled={isLoadingStructures || isRefetchingStructures}
            className="flex items-center gap-1.5 text-xs text-gray-700"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefetchingStructures ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button
            size="sm"
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 text-xs bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Configure Fee Structure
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

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 bg-white p-3.5 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-semibold text-gray-600">
          <Layers className="h-4 w-4 text-indigo-600" />
          Filter Program:
        </div>
        <select
          value={selectedProgramFilter}
          onChange={(e) => setSelectedProgramFilter(e.target.value)}
          className="text-xs border border-gray-300 rounded-lg px-3 py-1.5 bg-white text-gray-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        >
          <option value="">All Degree Programs</option>
          {programs.map((p: Program) => (
            <option key={p.id || (p as any)._id} value={p.id || (p as any)._id}>
              {p.code} — {p.name}
            </option>
          ))}
        </select>
        {selectedProgramFilter && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelectedProgramFilter('')}
            className="text-xs text-gray-500 hover:text-gray-900 h-8 px-2"
          >
            Clear Filter
          </Button>
        )}
      </div>

      {/* Fee Structures Table */}
      <Card className="border border-gray-200 shadow-sm overflow-hidden">
        <CardHeader className="py-4 px-6 border-b border-gray-200 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base font-bold text-gray-900">Configured Fee Schedules</CardTitle>
            <CardDescription className="text-xs text-gray-500">
              Active fee structures used by the voucher generation engine for student billing.
            </CardDescription>
          </div>
          <Badge variant="outline" className="text-xs font-mono">
            {feeStructures.length} Structures
          </Badge>
        </CardHeader>
        <CardContent className="p-0">
          {isLoadingStructures ? (
            <div className="p-12 text-center text-gray-500">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto text-indigo-600 mb-3" />
              <p className="text-sm font-medium">Loading fee structures...</p>
            </div>
          ) : feeStructures.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <CreditCard className="h-10 w-10 mx-auto text-gray-400 mb-2" />
              <p className="text-sm font-semibold text-gray-800">No Fee Structures Defined</p>
              <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                No fee structures match the selected filter. Click "Configure Fee Structure" to define tuition and fee dues for a program and semester.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 border-b border-gray-200 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="py-3 px-4">Program</th>
                    <th className="py-3 px-4">Semester Term</th>
                    <th className="py-3 px-4 text-right">Tuition</th>
                    <th className="py-3 px-4 text-right">Lab</th>
                    <th className="py-3 px-4 text-right">Library</th>
                    <th className="py-3 px-4 text-right">Exam</th>
                    <th className="py-3 px-4 text-right">Total Payable</th>
                    <th className="py-3 px-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {feeStructures.map((f: IFeeStructure) => {
                    const total =
                      (f.tuitionFee || 0) + (f.labFee || 0) + (f.libraryFee || 0) + (f.examFee || 0);
                    return (
                      <tr key={f.id || f._id} className="hover:bg-gray-50/60 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <Badge className="font-mono text-xs bg-indigo-50 text-indigo-700 border-indigo-200">
                              {f.programId?.code || 'PRG'}
                            </Badge>
                            <div>
                              <p className="font-semibold text-gray-900 text-xs">{f.programId?.name}</p>
                              <p className="text-[11px] text-gray-400">{f.programId?.degreeLevel}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5 text-xs text-gray-700">
                            <Calendar className="h-3.5 w-3.5 text-gray-400" />
                            <span className="font-medium">{f.semesterId?.name}</span>
                            <span className="text-gray-400">({f.semesterId?.academicYear})</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono text-xs text-gray-700">
                          ${f.tuitionFee?.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono text-xs text-gray-600">
                          ${(f.labFee || 0).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono text-xs text-gray-600">
                          ${(f.libraryFee || 0).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono text-xs text-gray-600">
                          ${(f.examFee || 0).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono text-xs font-bold text-emerald-700">
                          ${total.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              if (confirm('Are you sure you want to delete this fee structure?')) {
                                deleteMutation.mutate(f.id || f._id!);
                              }
                            }}
                            className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 h-8 w-8 p-0"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Configure Fee Structure Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <Card className="w-full max-w-lg bg-white shadow-xl border border-gray-200">
            <CardHeader className="flex flex-row items-center justify-between border-b border-gray-100 py-4 px-6">
              <div>
                <CardTitle className="text-base font-bold text-gray-900">
                  Configure Academic Fee Structure
                </CardTitle>
                <CardDescription className="text-xs text-gray-500">
                  Set mandatory semester fees for the selected program cohort.
                </CardDescription>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </CardHeader>
            <form onSubmit={handleSubmit}>
              <CardContent className="p-6 space-y-4">
                {/* Program Select */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Degree Program <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formData.programId}
                    onChange={(e) => setFormData({ ...formData, programId: e.target.value })}
                    required
                    className="w-full text-xs border border-gray-300 rounded-lg p-2.5 bg-white text-gray-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="">Select Degree Program...</option>
                    {programs.map((p: Program) => (
                      <option key={p.id || (p as any)._id} value={p.id || (p as any)._id}>
                        {p.code} — {p.name} ({p.degreeLevel})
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
                    value={formData.semesterId}
                    onChange={(e) => setFormData({ ...formData, semesterId: e.target.value })}
                    required
                    className="w-full text-xs border border-gray-300 rounded-lg p-2.5 bg-white text-gray-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="">Select Academic Semester...</option>
                    {semesters.map((s: AcademicSemester) => (
                      <option key={s.id || (s as any)._id} value={s.id || (s as any)._id}>
                        {s.name} ({s.academicYear}) &bull; {s.status}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Fee Breakdown Inputs */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Tuition Fee ($) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.tuitionFee}
                      onChange={(e) => setFormData({ ...formData, tuitionFee: Number(e.target.value) })}
                      required
                      className="w-full text-xs border border-gray-300 rounded-lg p-2 font-mono text-gray-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Laboratory Fee ($)</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.labFee}
                      onChange={(e) => setFormData({ ...formData, labFee: Number(e.target.value) })}
                      className="w-full text-xs border border-gray-300 rounded-lg p-2 font-mono text-gray-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Library Fee ($)</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.libraryFee}
                      onChange={(e) => setFormData({ ...formData, libraryFee: Number(e.target.value) })}
                      className="w-full text-xs border border-gray-300 rounded-lg p-2 font-mono text-gray-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Examination Fee ($)</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.examFee}
                      onChange={(e) => setFormData({ ...formData, examFee: Number(e.target.value) })}
                      className="w-full text-xs border border-gray-300 rounded-lg p-2 font-mono text-gray-900"
                    />
                  </div>
                </div>

                {/* Live Calculated Total Banner */}
                <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3 flex items-center justify-between">
                  <span className="text-xs font-semibold text-indigo-900">Total Semester Fee:</span>
                  <span className="text-lg font-bold font-mono text-indigo-700">
                    ${calculatedTotal.toLocaleString()}
                  </span>
                </div>
              </CardContent>

              <div className="flex items-center justify-end gap-2 border-t border-gray-100 py-3 px-6 bg-gray-50/50 rounded-b-lg">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsModalOpen(false)}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={createMutation.isPending}
                  className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                  {createMutation.isPending ? 'Saving...' : 'Save Fee Structure'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
};
