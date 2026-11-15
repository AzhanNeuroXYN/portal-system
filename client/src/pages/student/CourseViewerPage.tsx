import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { lmsService } from '../../services/lmsService.js';
import { ICourseMaterial, MaterialType } from '../../types/lms.js';
import { Card, CardContent } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import {
  FileText,
  Video,
  Presentation,
  Link as LinkIcon,
  Clock,
  ArrowLeft,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  FolderOpen,
  UserCheck,
} from 'lucide-react';

export const CourseViewerPage: React.FC = () => {
  const { id: courseId } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [selectedType, setSelectedType] = useState<string>('ALL');

  const {
    data,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: ['student-course-materials', courseId],
    queryFn: () => lmsService.getMaterialsByCourse(courseId!),
    enabled: !!courseId,
  });

  const getMaterialIcon = (type: MaterialType) => {
    switch (type) {
      case 'DOCUMENT':
        return <FileText className="h-5 w-5 text-blue-600" />;
      case 'SLIDES':
        return <Presentation className="h-5 w-5 text-amber-600" />;
      case 'VIDEO_LINK':
        return <Video className="h-5 w-5 text-rose-600" />;
      case 'EXTERNAL_LINK':
        return <LinkIcon className="h-5 w-5 text-emerald-600" />;
      default:
        return <FileText className="h-5 w-5 text-slate-600" />;
    }
  };

  const course = data?.course;
  const materials = data?.materials || [];

  const filteredMaterials =
    selectedType === 'ALL'
      ? materials
      : materials.filter((m: ICourseMaterial) => m.materialType === selectedType);

  if (error) {
    const errorMsg =
      (error as any)?.response?.data?.message ||
      'You are not authorized to view study materials for this course. Please ensure you are enrolled.';

    return (
      <div className="space-y-6">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/student/courses')}
          className="flex items-center gap-1.5"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to My Courses</span>
        </Button>

        <Card className="border-rose-200 bg-rose-50/50">
          <CardContent className="p-8 text-center">
            <AlertCircle className="h-12 w-12 mx-auto text-rose-600 mb-3" />
            <h2 className="text-lg font-bold text-slate-900 mb-1">Access Restricted</h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto mb-4">{errorMsg}</p>
            <Button
              onClick={() => navigate('/student/courses')}
              className="bg-sky-600 hover:bg-sky-700 text-white"
            >
              Browse Available Courses
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/student/courses')}
          className="flex items-center gap-1.5"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to My Courses</span>
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={isFetching}
          className="flex items-center gap-1.5"
        >
          <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </Button>
      </div>

      {/* Course Header Banner */}
      <Card className="bg-gradient-to-r from-sky-900 to-indigo-900 text-white border-none shadow-md">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="bg-sky-400/20 text-sky-200 border border-sky-400/30 font-mono font-bold text-xs px-2.5 py-0.5 rounded">
                  {course?.code || 'COURSE'}
                </span>
                <span className="text-xs text-sky-200 font-medium flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {course?.creditHours} Credit Hours
                </span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                {course?.title || 'Course Repository'}
              </h1>
              <p className="text-sm text-sky-200/90 mt-1">
                {course?.departmentId?.name} • {course?.programId?.name}
              </p>
            </div>

            {course?.assignedTeacherId && (
              <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 border border-white/10 flex items-center gap-3">
                <div className="p-2 bg-emerald-500/20 text-emerald-300 rounded-lg">
                  <UserCheck className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-sky-200">Instructor</p>
                  <p className="text-sm font-bold text-white">
                    {course.assignedTeacherId.firstName} {course.assignedTeacherId.lastName}
                  </p>
                  <p className="text-[11px] text-sky-200/80">{course.assignedTeacherId.email}</p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200">
        {[
          { label: 'All Materials', value: 'ALL' },
          { label: 'Slides', value: 'SLIDES' },
          { label: 'Documents & PDFs', value: 'DOCUMENT' },
          { label: 'Video Lectures', value: 'VIDEO_LINK' },
          { label: 'External Resources', value: 'EXTERNAL_LINK' },
        ].map((tab) => (
          <button
            key={tab.value}
            onClick={() => setSelectedType(tab.value)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              selectedType === tab.value
                ? 'bg-sky-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Materials Grid */}
      {isLoading ? (
        <div className="p-16 text-center text-slate-500">
          <RefreshCw className="h-6 w-6 animate-spin mx-auto text-sky-600 mb-2" />
          Loading course study materials...
        </div>
      ) : filteredMaterials.length === 0 ? (
        <Card className="border-dashed border-2">
          <CardContent className="p-12 text-center text-slate-500">
            <FolderOpen className="h-10 w-10 mx-auto text-slate-300 mb-2" />
            <p className="font-semibold text-slate-700">No materials available in this category</p>
            <p className="text-sm text-slate-400 mt-1">
              Your instructor has not uploaded any study materials for this filter yet.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredMaterials.map((mat: ICourseMaterial) => {
            const matId = mat.id || (mat as any)._id;
            return (
              <Card key={matId} className="hover:shadow-md transition-all border-slate-200">
                <CardContent className="p-5">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 shrink-0 mt-0.5">
                      {getMaterialIcon(mat.materialType)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                          {mat.materialType.replace('_', ' ')}
                        </span>
                        <Badge variant="outline" className="text-[10px] py-0 px-1.5">
                          Verified
                        </Badge>
                      </div>
                      <h3 className="font-bold text-slate-900 text-base mt-1">{mat.title}</h3>
                      {mat.description && (
                        <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">
                          {mat.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">
                      Uploaded {new Date(mat.createdAt).toLocaleDateString()}
                    </span>

                    <a
                      href={mat.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-100 font-semibold text-xs transition-colors"
                    >
                      <span>Open / Download</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
