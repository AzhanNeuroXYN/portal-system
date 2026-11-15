import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { lmsService } from '../../services/lmsService.js';
import { ICourse } from '../../types/lms.js';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import {
  BookOpen,
  Users,
  FileText,
  Clock,
  ArrowRight,
  RefreshCw,
  FolderGit2,
} from 'lucide-react';

export const TeacherCoursesPage: React.FC = () => {
  const navigate = useNavigate();

  const { data: courses = [], isLoading, isFetching, refetch } = useQuery({
    queryKey: ['teacher-assigned-courses'],
    queryFn: () => lmsService.getAssignedCourses(),
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Assigned Courses & LMS</h1>
            <Badge variant="default" className="bg-sky-100 text-sky-800 border-none">
              Instructor Hub
            </Badge>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Manage course materials, upload lecture slides, and monitor enrolled student rosters.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={isFetching}
          className="flex items-center gap-2 self-start sm:self-auto"
        >
          <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </Button>
      </div>

      {/* Courses Grid */}
      {isLoading ? (
        <div className="p-16 text-center text-slate-500">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto text-sky-600 mb-3" />
          <p className="font-medium text-slate-700">Loading your assigned courses...</p>
        </div>
      ) : courses.length === 0 ? (
        <Card className="border-dashed border-2">
          <CardContent className="p-12 text-center">
            <BookOpen className="h-12 w-12 mx-auto text-slate-300 mb-3" />
            <h3 className="text-lg font-semibold text-slate-800">No Courses Assigned Yet</h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto mt-1">
              You are currently not designated as the instructor for any active courses. Contact your department administrator to assign course offerings.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course: ICourse) => {
            const courseId = course.id || (course as any)._id;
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
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        <span>{course.creditHours} Credits</span>
                      </div>
                    </div>
                    <CardTitle className="text-base line-clamp-1">{course.title}</CardTitle>
                    <CardDescription className="text-xs">
                      {course.departmentId?.name} • {course.programId?.name}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="pt-0">
                    <div className="grid grid-cols-2 gap-3 py-3 border-y border-slate-100 my-2">
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                          <Users className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-400">Enrolled</p>
                          <p className="text-sm font-bold text-slate-800">
                            {course.enrolledCount ?? 0} Students
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                          <FileText className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs text-slate-400">Materials</p>
                          <p className="text-sm font-bold text-slate-800">
                            {course.materialCount ?? 0} Files
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </div>

                <div className="p-4 pt-0">
                  <Button
                    onClick={() => navigate(`/teacher/courses/${courseId}`)}
                    className="w-full flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-700 text-white"
                  >
                    <FolderGit2 className="h-4 w-4" />
                    <span>Manage Course & Materials</span>
                    <ArrowRight className="h-4 w-4 ml-auto" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
