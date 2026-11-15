import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { lmsService } from '../../services/lmsService.js';
import { organizationService } from '../../services/organizationService.js';
import { ICourse, IEnrollment } from '../../types/lms.js';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import {
  BookOpen,
  Users,
  Search,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  X,
  Clock,
  ArrowRight,
  LogOut,
  FolderOpen,
  Check,
} from 'lucide-react';

export const StudentCoursesPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<'my-courses' | 'catalog'>('my-courses');
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Queries
  const {
    data: myEnrollments = [],
    isLoading: isLoadingEnrollments,
    refetch: refetchEnrollments,
  } = useQuery({
    queryKey: ['my-enrollments'],
    queryFn: () => lmsService.getMyEnrollments(),
  });

  const {
    data: catalogData,
    isLoading: isLoadingCatalog,
    refetch: refetchCatalog,
  } = useQuery({
    queryKey: ['available-courses', search, selectedDept],
    queryFn: () =>
      lmsService.listCourses({
        search: search || undefined,
        departmentId: selectedDept || undefined,
        isActive: true,
        limit: 50,
      }),
    enabled: activeTab === 'catalog',
  });

  const { data: departmentsData } = useQuery({
    queryKey: ['departments-student-catalog'],
    queryFn: () => organizationService.getDepartments({ limit: 50 }),
    enabled: activeTab === 'catalog',
  });

  // Enroll Mutation
  const enrollMutation = useMutation({
    mutationFn: (courseId: string) => lmsService.enroll({ courseId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-enrollments'] });
      queryClient.invalidateQueries({ queryKey: ['available-courses'] });
      setFeedback({
        type: 'success',
        message: 'Successfully enrolled in course! You can now access all lecture materials.',
      });
      setActiveTab('my-courses');
    },
    onError: (err: any) => {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Enrollment failed',
      });
    },
  });

  // Drop Mutation
  const dropMutation = useMutation({
    mutationFn: (enrollmentId: string) => lmsService.dropEnrollment(enrollmentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-enrollments'] });
      queryClient.invalidateQueries({ queryKey: ['available-courses'] });
      setFeedback({ type: 'success', message: 'Course enrollment dropped.' });
    },
    onError: (err: any) => {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to drop course',
      });
    },
  });

  const activeEnrollments = myEnrollments.filter((e: IEnrollment) => e.status === 'ENROLLED');
  const enrolledCourseIds = new Set(
    activeEnrollments.map((e: IEnrollment) => {
      const crs = e.courseId;
      return crs ? crs.id || (crs as any)._id : null;
    })
  );

  const availableCourses = catalogData?.courses || [];
  const departments = departmentsData?.departments || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Academic LMS & Courses</h1>
            <Badge variant="default" className="bg-sky-100 text-sky-800 border-none">
              Student Portal
            </Badge>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Access study materials, lecture slides, video links, and manage your semester course enrollments.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            if (activeTab === 'my-courses') refetchEnrollments();
            else refetchCatalog();
          }}
          className="flex items-center gap-2 self-start sm:self-auto"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Refresh</span>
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

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        <button
          onClick={() => setActiveTab('my-courses')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
            activeTab === 'my-courses'
              ? 'bg-sky-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FolderOpen className="h-4 w-4" />
          <span>My Enrolled Courses ({activeEnrollments.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('catalog')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
            activeTab === 'catalog'
              ? 'bg-sky-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>Course Catalog & Enrollment</span>
        </button>
      </div>

      {/* Tab 1: My Enrolled Courses */}
      {activeTab === 'my-courses' && (
        <div className="space-y-4">
          {isLoadingEnrollments ? (
            <div className="p-16 text-center text-slate-500">
              <RefreshCw className="h-6 w-6 animate-spin mx-auto text-sky-600 mb-2" />
              Loading your course enrollments...
            </div>
          ) : activeEnrollments.length === 0 ? (
            <Card className="border-dashed border-2">
              <CardContent className="p-12 text-center">
                <BookOpen className="h-10 w-10 mx-auto text-slate-300 mb-2" />
                <h3 className="font-semibold text-slate-800">You are not enrolled in any courses</h3>
                <p className="text-sm text-slate-500 max-w-sm mx-auto mt-1 mb-4">
                  Browse the university course catalog to find active degree requirements and register for classes.
                </p>
                <Button
                  onClick={() => setActiveTab('catalog')}
                  className="bg-sky-600 hover:bg-sky-700 text-white text-xs"
                >
                  Explore Course Catalog
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeEnrollments.map((enrollment: IEnrollment) => {
                const enrollmentId = enrollment.id || (enrollment as any)._id;
                const course = enrollment.courseId;
                const courseId = course?.id || (course as any)?._id;
                const teacher = course?.assignedTeacherId;
                const semester = enrollment.semesterId;

                return (
                  <Card
                    key={enrollmentId}
                    className="hover:shadow-md transition-all flex flex-col justify-between border-slate-200"
                  >
                    <div>
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-100">
                            {course?.code}
                          </span>
                          <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-slate-400" />
                            {course?.creditHours} Credits
                          </span>
                        </div>
                        <CardTitle className="text-base line-clamp-1">{course?.title}</CardTitle>
                        <CardDescription className="text-xs">
                          {course?.departmentId?.name} • {semester?.name} ({semester?.academicYear})
                        </CardDescription>
                      </CardHeader>

                      <CardContent className="pt-0">
                        <div className="py-2.5 px-3 bg-slate-50 rounded-lg border border-slate-100 my-2">
                          <p className="text-[11px] text-slate-400 font-medium">Instructor</p>
                          <p className="text-xs font-bold text-slate-800">
                            {teacher ? `${teacher.firstName} ${teacher.lastName}` : 'Instructor TBA'}
                          </p>
                        </div>
                      </CardContent>
                    </div>

                    <div className="p-4 pt-0 space-y-2">
                      <Button
                        onClick={() => navigate(`/student/courses/${courseId}`)}
                        className="w-full flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-700 text-white"
                      >
                        <FolderOpen className="h-4 w-4" />
                        <span>View Study Materials</span>
                        <ArrowRight className="h-4 w-4 ml-auto" />
                      </Button>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (confirm(`Are you sure you want to drop course '${course?.code}'?`)) {
                            dropMutation.mutate(enrollmentId);
                          }
                        }}
                        className="w-full text-rose-600 hover:text-rose-700 hover:bg-rose-50 text-xs flex items-center justify-center gap-1.5"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Drop Course</span>
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Course Catalog & Enrollment */}
      {activeTab === 'catalog' && (
        <div className="space-y-4">
          {/* Search & Department Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search courses by code or title (e.g. CS-201, Data Structures)..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <select
                  value={selectedDept}
                  onChange={(e) => setSelectedDept(e.target.value)}
                  className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white"
                >
                  <option value="">All Departments</option>
                  {departments.map((dept: any) => (
                    <option key={dept.id || dept._id} value={dept.id || dept._id}>
                      {dept.name} ({dept.code})
                    </option>
                  ))}
                </select>
              </div>
            </CardContent>
          </Card>

          {/* Catalog Grid */}
          {isLoadingCatalog ? (
            <div className="p-16 text-center text-slate-500">
              <RefreshCw className="h-6 w-6 animate-spin mx-auto text-sky-600 mb-2" />
              Loading available courses...
            </div>
          ) : availableCourses.length === 0 ? (
            <Card className="border-dashed border-2">
              <CardContent className="p-12 text-center text-slate-500">
                <BookOpen className="h-10 w-10 mx-auto text-slate-300 mb-2" />
                <p className="font-semibold text-slate-700">No courses match your search criteria</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availableCourses.map((course: ICourse) => {
                const courseId = course.id || (course as any)._id;
                const isEnrolled = enrolledCourseIds.has(courseId);
                const teacher = course.assignedTeacherId;

                return (
                  <Card
                    key={courseId}
                    className="hover:shadow-md transition-all flex flex-col justify-between border-slate-200"
                  >
                    <div>
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-100">
                            {course.code}
                          </span>
                          <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-slate-400" />
                            {course.creditHours} Credits
                          </span>
                        </div>
                        <CardTitle className="text-base line-clamp-1">{course.title}</CardTitle>
                        <CardDescription className="text-xs">
                          {course.departmentId?.name} • {course.programId?.name}
                        </CardDescription>
                      </CardHeader>

                      <CardContent className="pt-0">
                        <div className="py-2.5 px-3 bg-slate-50 rounded-lg border border-slate-100 my-2">
                          <p className="text-[11px] text-slate-400 font-medium">Instructor</p>
                          <p className="text-xs font-bold text-slate-800">
                            {teacher ? `${teacher.firstName} ${teacher.lastName}` : 'Instructor TBA'}
                          </p>
                        </div>
                      </CardContent>
                    </div>

                    <div className="p-4 pt-0">
                      {isEnrolled ? (
                        <div className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-emerald-50 text-emerald-800 rounded-lg font-semibold text-xs border border-emerald-200">
                          <Check className="h-4 w-4 text-emerald-600" />
                          <span>Already Enrolled</span>
                        </div>
                      ) : (
                        <Button
                          onClick={() => enrollMutation.mutate(courseId)}
                          disabled={enrollMutation.isPending}
                          className="w-full flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-700 text-white"
                        >
                          <Users className="h-4 w-4" />
                          <span>{enrollMutation.isPending ? 'Enrolling...' : 'Enroll in Course'}</span>
                        </Button>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
