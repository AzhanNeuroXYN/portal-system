import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { organizationService } from '../../services/organizationService.js';
import { Program, DegreeLevel } from '../../types/organization.js';
import { Card, CardContent } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import { 
  GraduationCap, 
  Plus, 
  Search, 
  Edit3, 
  Power, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle,
  X,
  BookOpen
} from 'lucide-react';

export const ProgramManagementPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [selectedDeptId, setSelectedDeptId] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProg, setEditingProg] = useState<Program | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    departmentId: '',
    name: '',
    code: '',
    degreeLevel: 'BS' as DegreeLevel,
    durationYears: 4,
    totalSemesters: 8,
    totalCreditHours: 134,
    description: '',
    isActive: true,
  });

  // Query Departments for dropdown selector
  const { data: deptData } = useQuery({
    queryKey: ['departmentsActive'],
    queryFn: () => organizationService.getDepartments({ isActive: true, limit: 100 }),
  });

  const activeDepartments = deptData?.departments || [];

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ['programs', search, selectedDeptId, selectedLevel, page],
    queryFn: () =>
      organizationService.getPrograms({
        search: search || undefined,
        departmentId: selectedDeptId === 'all' ? undefined : selectedDeptId,
        degreeLevel: selectedLevel === 'all' ? undefined : (selectedLevel as DegreeLevel),
        page,
        limit: 10,
      }),
  });

  const saveMutation = useMutation({
    mutationFn: (payload: typeof formData) => {
      if (editingProg) {
        const id = editingProg.id || (editingProg as any)._id;
        return organizationService.updateProgram(id, payload);
      }
      return organizationService.createProgram(payload);
    },
    onSuccess: (prog) => {
      setFeedback({
        type: 'success',
        message: `Degree program ${prog.name} (${prog.code}) ${editingProg ? 'updated' : 'created'} successfully.`,
      });
      setIsModalOpen(false);
      setEditingProg(null);
      resetForm();
      queryClient.invalidateQueries({ queryKey: ['programs'] });
      setTimeout(() => setFeedback(null), 4000);
    },
    onError: (err: any) => {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Operation failed',
      });
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      organizationService.toggleProgramStatus(id, isActive),
    onSuccess: (prog) => {
      setFeedback({
        type: 'success',
        message: `Program ${prog.code} ${prog.isActive ? 'activated' : 'deactivated'}.`,
      });
      queryClient.invalidateQueries({ queryKey: ['programs'] });
      setTimeout(() => setFeedback(null), 4000);
    },
    onError: (err: any) => {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Status update failed',
      });
    },
  });

  const resetForm = () => {
    setFormData({
      departmentId: activeDepartments[0]?.id || (activeDepartments[0] as any)?._id || '',
      name: '',
      code: '',
      degreeLevel: 'BS',
      durationYears: 4,
      totalSemesters: 8,
      totalCreditHours: 134,
      description: '',
      isActive: true,
    });
  };

  const handleOpenCreate = () => {
    setEditingProg(null);
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (prog: Program) => {
    setEditingProg(prog);
    const deptId =
      typeof prog.departmentId === 'object'
        ? prog.departmentId.id || (prog.departmentId as any)._id
        : prog.departmentId;

    setFormData({
      departmentId: deptId || '',
      name: prog.name,
      code: prog.code,
      degreeLevel: prog.degreeLevel,
      durationYears: prog.durationYears,
      totalSemesters: prog.totalSemesters,
      totalCreditHours: prog.totalCreditHours,
      description: prog.description || '',
      isActive: prog.isActive,
    });
    setIsModalOpen(true);
  };

  const handleToggle = (prog: Program) => {
    const id = prog.id || (prog as any)._id;
    const nextStatus = !prog.isActive;
    toggleStatusMutation.mutate({ id, isActive: nextStatus });
  };

  const programs = data?.programs || [];
  const meta = data?.meta;

  const getLevelBadgeColor = (level: DegreeLevel) => {
    switch (level) {
      case 'BS':
        return 'border-sky-300 text-sky-800 bg-sky-50';
      case 'MS':
      case 'MPHIL':
        return 'border-indigo-300 text-indigo-800 bg-indigo-50';
      case 'PHD':
        return 'border-purple-300 text-purple-800 bg-purple-50';
      default:
        return 'border-slate-300 text-slate-800 bg-slate-50';
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-indigo-600" />
            Degree Programs Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Configure academic degree programs, graduation criteria, duration, and departmental relationships
          </p>
        </div>
        <Button onClick={handleOpenCreate} className="flex items-center gap-1.5 shadow-sm bg-indigo-600 hover:bg-indigo-700">
          <Plus className="h-4 w-4" />
          <span>Add Program</span>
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
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search program by name or code..."
                className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-xs focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              {/* Department Filter */}
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-slate-500 font-medium">Dept:</span>
                <select
                  value={selectedDeptId}
                  onChange={(e) => {
                    setSelectedDeptId(e.target.value);
                    setPage(1);
                  }}
                  className="rounded-md border border-slate-300 py-1.5 px-2.5 text-xs bg-white text-slate-700 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="all">All Departments</option>
                  {activeDepartments.map((d) => (
                    <option key={d.id || (d as any)._id} value={d.id || (d as any)._id}>
                      {d.code} - {d.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Degree Level Filter */}
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-slate-500 font-medium">Level:</span>
                <select
                  value={selectedLevel}
                  onChange={(e) => {
                    setSelectedLevel(e.target.value);
                    setPage(1);
                  }}
                  className="rounded-md border border-slate-300 py-1.5 px-2.5 text-xs bg-white text-slate-700 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="all">All Levels</option>
                  <option value="BS">BS (Undergraduate)</option>
                  <option value="MS">MS / MPhil</option>
                  <option value="PHD">Ph.D.</option>
                  <option value="ASSOCIATE">Associate</option>
                </select>
              </div>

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

      {/* Program Table */}
      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Degree Program</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Level</th>
                <th className="py-3 px-4">Structure</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    <RefreshCw className="h-6 w-6 animate-spin mx-auto text-indigo-600 mb-2" />
                    Loading degree programs...
                  </td>
                </tr>
              )}

              {!isLoading && programs.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No degree programs found. Click "Add Program" to register one.
                  </td>
                </tr>
              )}

              {programs.map((prog) => {
                const deptName =
                  typeof prog.departmentId === 'object' && prog.departmentId
                    ? `${prog.departmentId.code} - ${prog.departmentId.name}`
                    : 'Department Assigned';

                return (
                  <tr key={prog.id || (prog as any)._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">
                      <span className="bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                        {prog.code}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      {prog.name}
                      {prog.description && (
                        <p className="text-[11px] font-normal text-slate-400 truncate max-w-xs">
                          {prog.description}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-600 font-medium">{deptName}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded border text-[10px] font-bold ${getLevelBadgeColor(
                          prog.degreeLevel
                        )}`}
                      >
                        {prog.degreeLevel}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      <div>
                        {prog.durationYears} Years ({prog.totalSemesters} Semesters)
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {prog.totalCreditHours} Credit Hours
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={prog.isActive ? 'success' : 'secondary'} className="text-[10px]">
                        {prog.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenEdit(prog)}
                        className="text-slate-600 hover:text-indigo-700 h-7 px-2 text-xs"
                      >
                        <Edit3 className="h-3.5 w-3.5 mr-1" />
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleToggle(prog)}
                        className={`h-7 px-2 text-xs ${
                          prog.isActive
                            ? 'text-red-600 hover:bg-red-50'
                            : 'text-emerald-600 hover:bg-emerald-50'
                        }`}
                      >
                        <Power className="h-3.5 w-3.5 mr-1" />
                        {prog.isActive ? 'Deactivate' : 'Activate'}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {meta && meta.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 p-3 text-xs text-slate-500">
            <span>
              Page {meta.page} of {meta.totalPages} ({meta.total} programs)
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
          <div className="w-full max-w-xl rounded-xl bg-white shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-indigo-600" />
                {editingProg ? 'Edit Degree Program' : 'Register Degree Program'}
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
              className="p-5 space-y-3.5 overflow-y-auto"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Parent Department *
                </label>
                <select
                  value={formData.departmentId}
                  onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                  required
                  className="w-full rounded-md border border-slate-300 py-2 px-3 text-sm bg-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="" disabled>Select Department</option>
                  {activeDepartments.map((d) => (
                    <option key={d.id || (d as any)._id} value={d.id || (d as any)._id}>
                      {d.code} - {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Program Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. BS Artificial Intelligence"
                    required
                    className="w-full rounded-md border border-slate-300 py-2 px-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Program Code * (e.g. BSAI)
                  </label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    placeholder="e.g. BSAI"
                    required
                    className="w-full rounded-md border border-slate-300 py-2 px-3 text-sm font-mono uppercase focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Degree Level *
                  </label>
                  <select
                    value={formData.degreeLevel}
                    onChange={(e) => setFormData({ ...formData, degreeLevel: e.target.value as DegreeLevel })}
                    className="w-full rounded-md border border-slate-300 py-2 px-2 text-xs bg-white focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="BS">BS</option>
                    <option value="MS">MS</option>
                    <option value="MPHIL">MPhil</option>
                    <option value="PHD">Ph.D.</option>
                    <option value="ASSOCIATE">Associate</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Duration (Yrs) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={7}
                    value={formData.durationYears}
                    onChange={(e) => setFormData({ ...formData, durationYears: parseInt(e.target.value, 10) })}
                    required
                    className="w-full rounded-md border border-slate-300 py-2 px-3 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Semesters *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={14}
                    value={formData.totalSemesters}
                    onChange={(e) => setFormData({ ...formData, totalSemesters: parseInt(e.target.value, 10) })}
                    required
                    className="w-full rounded-md border border-slate-300 py-2 px-3 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Credit Hours *
                  </label>
                  <input
                    type="number"
                    min={30}
                    max={250}
                    value={formData.totalCreditHours}
                    onChange={(e) => setFormData({ ...formData, totalCreditHours: parseInt(e.target.value, 10) })}
                    required
                    className="w-full rounded-md border border-slate-300 py-2 px-3 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Program Overview / Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2}
                  placeholder="Degree objectives, eligibility criteria, and academic scope..."
                  className="w-full rounded-md border border-slate-300 py-2 px-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="progActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <label htmlFor="progActive" className="text-xs text-slate-700 font-medium">
                  Active Degree Program (Open for Student Enrollment)
                </label>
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
                  className="bg-indigo-600 hover:bg-indigo-700"
                >
                  {saveMutation.isPending ? 'Saving...' : editingProg ? 'Update Program' : 'Create Program'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
