import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { lmsService } from '../../services/lmsService.js';
import { organizationService } from '../../services/organizationService.js';
import { facultyService } from '../../services/facultyService.js';
import { ICourse, CreateCoursePayload } from '../../types/lms.js';
import { Card, CardContent } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import {
  BookOpen,
  Plus,
  Search,
  Edit3,
  Power,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  X,
  UserCheck,
  GraduationCap,
  Layers,
  Clock,
} from 'lucide-react';

export const AdminCoursesPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState<string>('');
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<ICourse | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Form State
  const [formData, setFormData] = useState<CreateCoursePayload>({
    title: '',
    code: '',
    creditHours: 3,
    departmentId: '',
    programId: '',
    assignedTeacherId: '',
    isActive: true,
  });

  // Queries for select options
  const { data: departmentsData } = useQuery({
    queryKey: ['departments-all'],
    queryFn: () => organizationService.getDepartments({ limit: 100 }),
  });

  const { data: programsData } = useQuery({
    queryKey: ['programs-all', formData.departmentId],
    queryFn: () =>
      organizationService.getPrograms({
        departmentId: formData.departmentId || undefined,
        limit: 100,
      }),
    enabled: true,
  });

  const { data: teachersData } = useQuery({
    queryKey: ['teachers-all'],
    queryFn: () => facultyService.listTeacherProfiles({ limit: 100 }),
  });

  // Main Courses Query
  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ['admin-courses', search, selectedDept, page],
    queryFn: () =>
      lmsService.listCourses({
        search: search || undefined,
        departmentId: selectedDept || undefined,
        page,
        limit: 10,
      }),
  });

  const saveMutation = useMutation({
    mutationFn: (payload: CreateCoursePayload) => {
      if (editingCourse) {
        const id = editingCourse.id || (editingCourse as any)._id;
        return lmsService.updateCourse(id, {
          title: payload.title,
          code: payload.code,
          creditHours: payload.creditHours,
          departmentId: payload.departmentId,
          programId: payload.programId,
          assignedTeacherId: payload.assignedTeacherId || null,
          isActive: payload.isActive,
        });
      }
      return lmsService.createCourse({
        ...payload,
        assignedTeacherId: payload.assignedTeacherId || undefined,
      });
    },
    onSuccess: (course) => {
      queryClient.invalidateQueries({ queryKey: ['admin-courses'] });
      setFeedback({
        type: 'success',
        message: `Course '${course.code} - ${course.title}' successfully ${
          editingCourse ? 'updated' : 'created'
        }!`,
      });
      setIsModalOpen(false);
      resetForm();
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || err.message || 'Operation failed';
      setFeedback({ type: 'error', message: msg });
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, currentStatus }: { id: string; currentStatus: boolean }) =>
      lmsService.updateCourse(id, { isActive: !currentStatus }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-courses'] });
      setFeedback({ type: 'success', message: 'Course status updated successfully' });
    },
    onError: (err: any) => {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to toggle status',
      });
    },
  });

  const resetForm = () => {
    setEditingCourse(null);
    setFormData({
      title: '',
      code: '',
      creditHours: 3,
      departmentId: '',
      programId: '',
      assignedTeacherId: '',
      isActive: true,
    });
  };

  const openCreateModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEditModal = (course: ICourse) => {
    setEditingCourse(course);
    setFormData({
      title: course.title,
      code: course.code,
      creditHours: course.creditHours,
      departmentId:
        typeof course.departmentId === 'object'
          ? (course.departmentId as any)._id || course.departmentId.id
          : course.departmentId,
      programId:
        typeof course.programId === 'object'
          ? (course.programId as any)._id || course.programId.id
          : course.programId,
      assignedTeacherId:
        course.assignedTeacherId && typeof course.assignedTeacherId === 'object'
          ? (course.assignedTeacherId as any)._id || course.assignedTeacherId.id
          : (course.assignedTeacherId as any) || '',
      isActive: course.isActive,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate(formData);
  };

  const departments = departmentsData?.departments || [];
  const programs = programsData?.programs || [];
  const teachers = teachersData?.profiles || [];
  const courses = data?.courses || [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Course Catalog & LMS</h1>
            <Badge variant="default" className="bg-sky-100 text-sky-800 border-none">
              Step 7 LMS
            </Badge>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Create courses, configure credit hours, assign faculty instructors, and supervise institutional offerings.
          </p>
        </div>

        <Button onClick={openCreateModal} className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700">
          <Plus className="h-4 w-4" />
          <span>New Course</span>
        </Button>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-4 rounded-xl border flex items-center justify-between transition-all ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-3">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />
            )}
            <span className="text-sm font-medium">{feedback.message}</span>
          </div>
          <button
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search courses by code or title (e.g. CS-201, Data Structures)..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={selectedDept}
                onChange={(e) => {
                  setSelectedDept(e.target.value);
                  setPage(1);
                }}
                className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white"
              >
                <option value="">All Departments</option>
                {departments.map((dept: any) => (
                  <option key={dept.id || dept._id} value={dept.id || dept._id}>
                    {dept.name} ({dept.code})
                  </option>
                ))}
              </select>

              <Button
                variant="outline"
                size="sm"
                onClick={() => refetch()}
                disabled={isFetching}
                className="flex items-center gap-2"
              >
                <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Refresh</span>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Course Data Table */}
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          {isLoading ? (
            <div className="p-12 text-center text-slate-500">
              <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2 text-sky-600" />
              Loading institutional courses...
            </div>
          ) : courses.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              <BookOpen className="h-10 w-10 mx-auto text-slate-300 mb-2" />
              <p className="font-semibold text-slate-700">No courses found</p>
              <p className="text-sm text-slate-400 mt-1">
                {search || selectedDept
                  ? 'Try clearing your search query or department filter.'
                  : 'Get started by creating your first university course.'}
              </p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-600 text-xs font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Course Info</th>
                  <th className="py-3 px-4">Department & Program</th>
                  <th className="py-3 px-4">Credits</th>
                  <th className="py-3 px-4">Assigned Instructor</th>
                  <th className="py-3 px-4">Enrolled</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {courses.map((course: ICourse) => {
                  const courseId = course.id || (course as any)._id;
                  const teacher = course.assignedTeacherId;
                  return (
                    <tr key={courseId} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{course.code}</div>
                        <div className="text-xs text-slate-500">{course.title}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-xs font-medium text-slate-800">
                          {course.departmentId?.name || 'Department'}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {course.programId?.name || 'Program'}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-700">
                        {course.creditHours} Cr
                      </td>
                      <td className="py-3.5 px-4">
                        {teacher ? (
                          <div className="flex items-center gap-1.5 text-xs text-slate-800 font-medium">
                            <UserCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                            <span>
                              {teacher.firstName} {teacher.lastName}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-amber-600 italic">Unassigned</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant="outline" className="text-xs font-semibold">
                          {course.enrolledCount ?? 0} Students
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge
                          variant={course.isActive ? 'default' : 'secondary'}
                          className={`text-xs ${
                            course.isActive
                              ? 'bg-emerald-100 text-emerald-800 border-none'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {course.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEditModal(course)}
                            title="Edit Course"
                            className="h-8 w-8 p-0 text-slate-600 hover:text-slate-900"
                          >
                            <Edit3 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              toggleStatusMutation.mutate({
                                id: courseId,
                                currentStatus: course.isActive,
                              })
                            }
                            title={course.isActive ? 'Deactivate Course' : 'Activate Course'}
                            className={`h-8 w-8 p-0 ${
                              course.isActive
                                ? 'text-amber-600 hover:text-amber-700'
                                : 'text-emerald-600 hover:text-emerald-700'
                            }`}
                          >
                            <Power className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between p-4 border-t border-slate-100 text-xs text-slate-500">
              <div>
                Showing page {pagination.page} of {pagination.totalPages} ({pagination.total} total courses)
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={pagination.page <= 1}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  disabled={pagination.page >= pagination.totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Course Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-slate-200">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-sky-50 text-sky-600 rounded-lg">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-lg">
                    {editingCourse ? 'Edit Course' : 'Create New Course'}
                  </h3>
                  <p className="text-xs text-slate-500">Enter academic course specifications</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Course Code *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CS-301"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 uppercase font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Credit Hours (1 - 6) *
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="number"
                      required
                      min={1}
                      max={6}
                      value={formData.creditHours}
                      onChange={(e) =>
                        setFormData({ ...formData, creditHours: parseInt(e.target.value, 10) || 1 })
                      }
                      className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Course Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Data Structures and Algorithms"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Academic Department *
                  </label>
                  <div className="relative">
                    <Layers className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <select
                      required
                      value={formData.departmentId}
                      onChange={(e) =>
                        setFormData({ ...formData, departmentId: e.target.value, programId: '' })
                      }
                      className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white"
                    >
                      <option value="">Select Department</option>
                      {departments.map((dept: any) => (
                        <option key={dept.id || dept._id} value={dept.id || dept._id}>
                          {dept.name} ({dept.code})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Degree Program *
                  </label>
                  <div className="relative">
                    <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <select
                      required
                      value={formData.programId}
                      onChange={(e) => setFormData({ ...formData, programId: e.target.value })}
                      className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white"
                    >
                      <option value="">Select Program</option>
                      {programs.map((prog: any) => (
                        <option key={prog.id || prog._id} value={prog.id || prog._id}>
                          {prog.name} ({prog.code})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Assigned Teacher / Instructor
                </label>
                <div className="relative">
                  <UserCheck className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <select
                    value={formData.assignedTeacherId || ''}
                    onChange={(e) => setFormData({ ...formData, assignedTeacherId: e.target.value })}
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white"
                  >
                    <option value="">-- None (Unassigned) --</option>
                    {teachers.map((prof: any) => {
                      const user = prof.userId;
                      const teacherUserId = user?.id || user?._id || prof.userId;
                      return (
                        <option key={prof.id || prof._id} value={teacherUserId}>
                          {user?.firstName} {user?.lastName} ({prof.designation || 'Faculty'}) -{' '}
                          {prof.employeeId || 'No ID'}
                        </option>
                      );
                    })}
                  </select>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Assigned faculty members will receive manager permissions to upload lectures, slides, and syllabus files.
                </p>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="rounded text-sky-600 focus:ring-sky-500 h-4 w-4"
                />
                <label htmlFor="isActive" className="text-xs font-medium text-slate-700">
                  Course is active and open for enrollment
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                  disabled={saveMutation.isPending}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="bg-sky-600 hover:bg-sky-700 text-white min-w-[100px]"
                >
                  {saveMutation.isPending ? 'Saving...' : editingCourse ? 'Save Changes' : 'Create Course'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
