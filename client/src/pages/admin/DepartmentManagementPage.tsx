import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { organizationService } from '../../services/organizationService.js';
import { Department } from '../../types/organization.js';
import { Card, CardContent } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import { 
  Layers, 
  Plus, 
  Search, 
  Edit3, 
  Power, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle,
  X
} from 'lucide-react';

export const DepartmentManagementPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [filterActive, setFilterActive] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    headOfDepartment: '',
    isActive: true,
  });

  const isActiveParam =
    filterActive === 'all' ? undefined : filterActive === 'active';

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ['departments', search, isActiveParam, page],
    queryFn: () =>
      organizationService.getDepartments({
        search: search || undefined,
        isActive: isActiveParam,
        page,
        limit: 10,
      }),
  });

  const saveMutation = useMutation({
    mutationFn: (payload: typeof formData) => {
      if (editingDept) {
        const id = editingDept.id || (editingDept as any)._id;
        return organizationService.updateDepartment(id, payload);
      }
      return organizationService.createDepartment(payload);
    },
    onSuccess: (dept) => {
      setFeedback({
        type: 'success',
        message: `Department ${dept.name} (${dept.code}) ${editingDept ? 'updated' : 'created'} successfully.`,
      });
      setIsModalOpen(false);
      setEditingDept(null);
      resetForm();
      queryClient.invalidateQueries({ queryKey: ['departments'] });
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
      organizationService.toggleDepartmentStatus(id, isActive),
    onSuccess: (dept) => {
      setFeedback({
        type: 'success',
        message: `Department ${dept.code} ${dept.isActive ? 'activated' : 'deactivated'}.`,
      });
      queryClient.invalidateQueries({ queryKey: ['departments'] });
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
      name: '',
      code: '',
      description: '',
      headOfDepartment: '',
      isActive: true,
    });
  };

  const handleOpenCreate = () => {
    setEditingDept(null);
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (dept: Department) => {
    setEditingDept(dept);
    setFormData({
      name: dept.name,
      code: dept.code,
      description: dept.description || '',
      headOfDepartment: dept.headOfDepartment || '',
      isActive: dept.isActive,
    });
    setIsModalOpen(true);
  };

  const handleToggle = (dept: Department) => {
    const id = dept.id || (dept as any)._id;
    const nextStatus = !dept.isActive;
    const confirmMsg = nextStatus
      ? `Activate department ${dept.code}?`
      : `Are you sure you want to deactivate ${dept.name} (${dept.code})? Academic records will be preserved.`;

    if (window.confirm(confirmMsg)) {
      toggleStatusMutation.mutate({ id, isActive: nextStatus });
    }
  };

  const departments = data?.departments || [];
  const meta = data?.meta;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Layers className="h-6 w-6 text-sky-600" />
            Academic Departments Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Define faculties, department codes, leadership, and operational scopes
          </p>
        </div>
        <Button onClick={handleOpenCreate} className="flex items-center gap-1.5 shadow-sm">
          <Plus className="h-4 w-4" />
          <span>Add Department</span>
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

      {/* Filter & Search Bar */}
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
                placeholder="Search by name or code..."
                className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-xs focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs text-slate-500 font-medium">Status:</span>
              <select
                value={filterActive}
                onChange={(e) => {
                  setFilterActive(e.target.value);
                  setPage(1);
                }}
                className="rounded-md border border-slate-300 py-1.5 px-3 text-xs bg-white text-slate-700 focus:border-sky-500 focus:outline-none"
              >
                <option value="all">All Departments</option>
                <option value="active">Active Only</option>
                <option value="inactive">Inactive Only</option>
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

      {/* Departments Table */}
      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Department Name</th>
                <th className="py-3 px-4">Head of Department</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    <RefreshCw className="h-6 w-6 animate-spin mx-auto text-sky-600 mb-2" />
                    Loading departments...
                  </td>
                </tr>
              )}

              {!isLoading && departments.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">
                    No departments found. Click "Add Department" to create one.
                  </td>
                </tr>
              )}

              {departments.map((dept) => (
                <tr key={dept.id || (dept as any)._id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-slate-900">
                    <span className="bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                      {dept.code}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-800">
                    {dept.name}
                    {dept.description && (
                      <p className="text-[11px] font-normal text-slate-400 truncate max-w-sm">
                        {dept.description}
                      </p>
                    )}
                  </td>
                  <td className="py-3 px-4 text-slate-600">
                    {dept.headOfDepartment || <span className="text-slate-400 italic">Unassigned</span>}
                  </td>
                  <td className="py-3 px-4">
                    <Badge variant={dept.isActive ? 'success' : 'secondary'} className="text-[10px]">
                      {dept.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-right space-x-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleOpenEdit(dept)}
                      className="text-slate-600 hover:text-sky-700 h-7 px-2 text-xs"
                    >
                      <Edit3 className="h-3.5 w-3.5 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggle(dept)}
                      className={`h-7 px-2 text-xs ${
                        dept.isActive
                          ? 'text-red-600 hover:bg-red-50'
                          : 'text-emerald-600 hover:bg-emerald-50'
                      }`}
                    >
                      <Power className="h-3.5 w-3.5 mr-1" />
                      {dept.isActive ? 'Deactivate' : 'Activate'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {meta && meta.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 p-3 text-xs text-slate-500">
            <span>
              Page {meta.page} of {meta.totalPages} ({meta.total} departments)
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
                <Layers className="h-4 w-4 text-sky-600" />
                {editingDept ? 'Edit Department' : 'Create New Department'}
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
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Department Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Department of Software Engineering"
                  required
                  className="w-full rounded-md border border-slate-300 py-2 px-3 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Department Code * (Must be unique within university)
                </label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder="e.g. SE"
                  required
                  className="w-full rounded-md border border-slate-300 py-2 px-3 text-sm font-mono uppercase focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Head of Department / Chair
                </label>
                <input
                  type="text"
                  value={formData.headOfDepartment}
                  onChange={(e) => setFormData({ ...formData, headOfDepartment: e.target.value })}
                  placeholder="e.g. Dr. Ayesha Malik"
                  className="w-full rounded-md border border-slate-300 py-2 px-3 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description / Overview
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Academic research scope and key areas..."
                  rows={3}
                  className="w-full rounded-md border border-slate-300 py-2 px-3 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="deptActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                />
                <label htmlFor="deptActive" className="text-xs text-slate-700 font-medium">
                  Active Department (open for program enrollments)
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
                >
                  {saveMutation.isPending ? 'Saving...' : editingDept ? 'Update Department' : 'Create Department'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
