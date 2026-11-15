import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { organizationService } from '../../services/organizationService.js';
import { AcademicSemester, SemesterStatus } from '../../types/organization.js';
import { Card, CardContent } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import { 
  Calendar, 
  Plus, 
  Search, 
  Edit3, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle,
  X,
  Clock,
  Check
} from 'lucide-react';

export const SemesterManagementPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSem, setEditingSem] = useState<AcademicSemester | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: 'Spring',
    academicYear: '2026',
    semesterNumber: 1,
    startDate: '',
    endDate: '',
    registrationStartDate: '',
    registrationEndDate: '',
    status: 'UPCOMING' as SemesterStatus,
    isActive: true,
  });

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ['academicSemesters', search, selectedStatus, page],
    queryFn: () =>
      organizationService.getSemesters({
        search: search || undefined,
        status: selectedStatus === 'all' ? undefined : (selectedStatus as SemesterStatus),
        page,
        limit: 10,
      }),
  });

  const saveMutation = useMutation({
    mutationFn: (payload: typeof formData) => {
      if (editingSem) {
        const id = editingSem.id || (editingSem as any)._id;
        return organizationService.updateSemester(id, payload);
      }
      return organizationService.createSemester(payload);
    },
    onSuccess: (sem) => {
      setFeedback({
        type: 'success',
        message: `Academic semester ${sem.name} ${sem.academicYear} ${editingSem ? 'updated' : 'created'} successfully.`,
      });
      setIsModalOpen(false);
      setEditingSem(null);
      resetForm();
      queryClient.invalidateQueries({ queryKey: ['academicSemesters'] });
      queryClient.invalidateQueries({ queryKey: ['universityMe'] });
      setTimeout(() => setFeedback(null), 4000);
    },
    onError: (err: any) => {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Operation failed',
      });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: SemesterStatus }) =>
      organizationService.updateSemesterStatus(id, status),
    onSuccess: (sem) => {
      setFeedback({
        type: 'success',
        message: `Semester ${sem.name} ${sem.academicYear} is now ${sem.status}.`,
      });
      queryClient.invalidateQueries({ queryKey: ['academicSemesters'] });
      queryClient.invalidateQueries({ queryKey: ['universityMe'] });
      setTimeout(() => setFeedback(null), 4000);
    },
    onError: (err: any) => {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Status transition failed',
      });
    },
  });

  const resetForm = () => {
    setFormData({
      name: 'Spring',
      academicYear: '2026',
      semesterNumber: 1,
      startDate: '',
      endDate: '',
      registrationStartDate: '',
      registrationEndDate: '',
      status: 'UPCOMING',
      isActive: true,
    });
  };

  const handleOpenCreate = () => {
    setEditingSem(null);
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (sem: AcademicSemester) => {
    setEditingSem(sem);
    setFormData({
      name: sem.name,
      academicYear: sem.academicYear,
      semesterNumber: sem.semesterNumber || 1,
      startDate: sem.startDate ? new Date(sem.startDate).toISOString().split('T')[0] : '',
      endDate: sem.endDate ? new Date(sem.endDate).toISOString().split('T')[0] : '',
      registrationStartDate: sem.registrationStartDate
        ? new Date(sem.registrationStartDate).toISOString().split('T')[0]
        : '',
      registrationEndDate: sem.registrationEndDate
        ? new Date(sem.registrationEndDate).toISOString().split('T')[0]
        : '',
      status: sem.status,
      isActive: sem.isActive,
    });
    setIsModalOpen(true);
  };

  const handleSetStatus = (sem: AcademicSemester, newStatus: SemesterStatus) => {
    const id = sem.id || (sem as any)._id;
    updateStatusMutation.mutate({ id, status: newStatus });
  };

  const semesters = data?.semesters || [];
  const meta = data?.meta;

  const getStatusBadge = (status: SemesterStatus) => {
    switch (status) {
      case 'ACTIVE':
        return <Badge variant="success" className="text-[10px]">ACTIVE TERM</Badge>;
      case 'UPCOMING':
        return <Badge variant="default" className="text-[10px] bg-sky-500">UPCOMING</Badge>;
      case 'COMPLETED':
        return <Badge variant="secondary" className="text-[10px]">COMPLETED</Badge>;
      default:
        return null;
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Calendar className="h-6 w-6 text-emerald-600" />
            Academic Semesters & Calendar Terms
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Schedule university terms, registration timelines, and enforce single active semester policies
          </p>
        </div>
        <Button onClick={handleOpenCreate} className="flex items-center gap-1.5 shadow-sm bg-emerald-600 hover:bg-emerald-700">
          <Plus className="h-4 w-4" />
          <span>Add Semester</span>
        </Button>
      </div>

      {feedback && (
        <div
          className={`rounded-lg border p-3 text-xs flex items-center gap-2 ${
            feedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          ) : (
            <AlertCircle className="h-4 w-4 text-red-600" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Filter and Search */}
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by term (Spring, Fall) or year..."
                className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-xs focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs text-slate-500 font-medium">Status:</span>
              <select
                value={selectedStatus}
                onChange={(e) => {
                  setSelectedStatus(e.target.value);
                  setPage(1);
                }}
                className="rounded-md border border-slate-300 py-1.5 px-3 text-xs bg-white text-slate-700 focus:border-emerald-500 focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="ACTIVE">Active Term</option>
                <option value="UPCOMING">Upcoming</option>
                <option value="COMPLETED">Completed</option>
              </select>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => refetch()}
                disabled={isFetching}
                className="text-xs"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Semester Table */}
      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Semester Term</th>
                <th className="py-3 px-4">Academic Year</th>
                <th className="py-3 px-4">Semester Duration</th>
                <th className="py-3 px-4">Registration Window</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    <RefreshCw className="h-6 w-6 animate-spin mx-auto text-emerald-600 mb-2" />
                    Loading academic semesters...
                  </td>
                </tr>
              )}

              {!isLoading && semesters.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No academic semesters scheduled. Click "Add Semester" to create one.
                  </td>
                </tr>
              )}

              {semesters.map((sem) => (
                <tr key={sem.id || (sem as any)._id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-900 text-sm">
                    {sem.name}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-700 font-semibold">
                    {sem.academicYear}
                  </td>
                  <td className="py-3 px-4 text-slate-600">
                    <div className="flex items-center gap-1 font-medium">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      <span>{formatDate(sem.startDate)} - {formatDate(sem.endDate)}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-500 text-[11px]">
                    {sem.registrationStartDate ? (
                      <span>{formatDate(sem.registrationStartDate)} - {formatDate(sem.registrationEndDate)}</span>
                    ) : (
                      <span className="italic text-slate-400">Open registration</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {getStatusBadge(sem.status)}
                  </td>
                  <td className="py-3 px-4 text-right space-x-1">
                    {sem.status !== 'ACTIVE' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSetStatus(sem, 'ACTIVE')}
                        className="text-emerald-700 hover:bg-emerald-50 h-7 px-2 text-xs font-semibold"
                        title="Set as Active Semester"
                      >
                        <Check className="h-3.5 w-3.5 mr-1" />
                        Make Active
                      </Button>
                    )}

                    {sem.status === 'ACTIVE' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSetStatus(sem, 'COMPLETED')}
                        className="text-slate-600 hover:bg-slate-100 h-7 px-2 text-xs"
                      >
                        Complete Term
                      </Button>
                    )}

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleOpenEdit(sem)}
                      className="text-slate-600 hover:text-emerald-700 h-7 px-2 text-xs"
                    >
                      <Edit3 className="h-3.5 w-3.5 mr-1" />
                      Edit
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {meta && meta.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 p-3 text-xs text-slate-500">
            <span>
              Page {meta.page} of {meta.totalPages} ({meta.total} semesters)
            </span>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="h-7 text-xs"
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= meta.totalPages}
                onClick={() => setPage(page + 1)}
                className="h-7 text-xs"
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Modal Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <Calendar className="h-4 w-4 text-emerald-600" />
                {editingSem ? 'Edit Academic Semester' : 'Schedule Academic Semester'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 rounded-lg p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveMutation.mutate(formData);
              }}
              className="p-5 space-y-3.5"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Semester Term Name *
                  </label>
                  <select
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full rounded-md border border-slate-300 py-2 px-3 text-sm bg-white focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="Spring">Spring</option>
                    <option value="Summer">Summer</option>
                    <option value="Fall">Fall</option>
                    <option value="Winter">Winter</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Academic Year * (e.g. 2026)
                  </label>
                  <input
                    type="text"
                    value={formData.academicYear}
                    onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                    placeholder="e.g. 2026 or 2025-2026"
                    required
                    className="w-full rounded-md border border-slate-300 py-2 px-3 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Semester Start Date *
                  </label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    required
                    className="w-full rounded-md border border-slate-300 py-2 px-3 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Semester End Date *
                  </label>
                  <input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    required
                    className="w-full rounded-md border border-slate-300 py-2 px-3 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Course Registration Start
                  </label>
                  <input
                    type="date"
                    value={formData.registrationStartDate}
                    onChange={(e) => setFormData({ ...formData, registrationStartDate: e.target.value })}
                    className="w-full rounded-md border border-slate-300 py-2 px-3 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Course Registration End
                  </label>
                  <input
                    type="date"
                    value={formData.registrationEndDate}
                    onChange={(e) => setFormData({ ...formData, registrationEndDate: e.target.value })}
                    className="w-full rounded-md border border-slate-300 py-2 px-3 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Initial Term Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as SemesterStatus })}
                  className="w-full rounded-md border border-slate-300 py-2 px-3 text-sm bg-white focus:border-emerald-500 focus:outline-none"
                >
                  <option value="UPCOMING">Upcoming Term</option>
                  <option value="ACTIVE">Active Term (Enforces single active semester rule)</option>
                  <option value="COMPLETED">Completed Term</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={saveMutation.isPending}
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  {saveMutation.isPending ? 'Saving...' : editingSem ? 'Update Semester' : 'Schedule Semester'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
