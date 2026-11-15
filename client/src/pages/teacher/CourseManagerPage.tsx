import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { lmsService } from '../../services/lmsService.js';
import { ICourseMaterial, MaterialType, CreateMaterialPayload } from '../../types/lms.js';
import { Card, CardContent } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import {
  BookOpen,
  Users,
  FileText,
  Plus,
  RefreshCw,
  ArrowLeft,
  ExternalLink,
  Trash2,
  CheckCircle2,
  AlertCircle,
  X,
  Video,
  Presentation,
  Link as LinkIcon,
  Clock,
  Eye,
  EyeOff,
} from 'lucide-react';

export const CourseManagerPage: React.FC = () => {
  const { id: courseId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<'materials' | 'students'>('materials');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Material Form State
  const [formData, setFormData] = useState<Omit<CreateMaterialPayload, 'courseId'>>({
    title: '',
    description: '',
    materialType: 'DOCUMENT' as MaterialType,
    fileUrl: '',
    isPublished: true,
  });

  // Fetch Course Materials & Course Details
  const {
    data: materialsData,
    isLoading: isLoadingMaterials,
  } = useQuery({
    queryKey: ['course-materials', courseId],
    queryFn: () => lmsService.getMaterialsByCourse(courseId!),
    enabled: !!courseId,
  });

  // Fetch Enrolled Students
  const {
    data: enrollmentsData,
    isLoading: isLoadingEnrollments,
  } = useQuery({
    queryKey: ['course-enrollments', courseId],
    queryFn: () => lmsService.getCourseEnrollments(courseId!),
    enabled: !!courseId && activeTab === 'students',
  });

  // Create Material Mutation
  const createMaterialMutation = useMutation({
    mutationFn: (payload: CreateMaterialPayload) => lmsService.createMaterial(payload),
    onSuccess: (material) => {
      queryClient.invalidateQueries({ queryKey: ['course-materials', courseId] });
      setFeedback({
        type: 'success',
        message: `Material '${material.title}' uploaded successfully!`,
      });
      setIsUploadModalOpen(false);
      resetForm();
    },
    onError: (err: any) => {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Failed to upload material',
      });
    },
  });

  // Toggle Publish Mutation
  const togglePublishMutation = useMutation({
    mutationFn: ({ materialId, isPublished }: { materialId: string; isPublished: boolean }) =>
      lmsService.updateMaterial(materialId, { isPublished: !isPublished }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['course-materials', courseId] });
      setFeedback({ type: 'success', message: 'Material visibility updated' });
    },
    onError: (err: any) => {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update visibility',
      });
    },
  });

  // Delete Material Mutation
  const deleteMaterialMutation = useMutation({
    mutationFn: (materialId: string) => lmsService.deleteMaterial(materialId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['course-materials', courseId] });
      setFeedback({ type: 'success', message: 'Material deleted successfully' });
    },
    onError: (err: any) => {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to delete material',
      });
    },
  });

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      materialType: 'DOCUMENT',
      fileUrl: '',
      isPublished: true,
    });
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseId) return;
    createMaterialMutation.mutate({
      ...formData,
      courseId,
    });
  };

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

  const course = materialsData?.course || enrollmentsData?.course;
  const materials = materialsData?.materials || [];
  const enrollments = enrollmentsData?.enrollments || [];

  return (
    <div className="space-y-6">
      {/* Top Navigation */}
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/teacher/courses')}
          className="flex items-center gap-1.5"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Assigned Courses</span>
        </Button>
      </div>

      {/* Course Banner */}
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
                {course?.title || 'Course Manager'}
              </h1>
              <p className="text-sm text-sky-200/90 mt-1">
                {course?.departmentId?.name} • {course?.programId?.name}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2.5 text-center border border-white/10">
                <p className="text-xs text-sky-200">Study Materials</p>
                <p className="text-xl font-bold text-white">{materials.length}</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2.5 text-center border border-white/10">
                <p className="text-xs text-sky-200">Enrolled Students</p>
                <p className="text-xl font-bold text-white">
                  {enrollmentsData?.totalEnrolled ?? course?.enrolledCount ?? 0}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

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

      {/* Tab Controls & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('materials')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              activeTab === 'materials'
                ? 'bg-sky-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileText className="h-4 w-4" />
            <span>Study Materials ({materials.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('students')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              activeTab === 'students'
                ? 'bg-sky-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Enrolled Students</span>
          </button>
        </div>

        {activeTab === 'materials' && (
          <Button
            onClick={() => {
              resetForm();
              setIsUploadModalOpen(true);
            }}
            className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white"
          >
            <Plus className="h-4 w-4" />
            <span>Upload Material</span>
          </Button>
        )}
      </div>

      {/* Tab 1: Course Materials */}
      {activeTab === 'materials' && (
        <div className="space-y-4">
          {isLoadingMaterials ? (
            <div className="p-16 text-center text-slate-500">
              <RefreshCw className="h-6 w-6 animate-spin mx-auto text-sky-600 mb-2" />
              Loading course materials...
            </div>
          ) : materials.length === 0 ? (
            <Card className="border-dashed border-2">
              <CardContent className="p-12 text-center">
                <BookOpen className="h-10 w-10 mx-auto text-slate-300 mb-2" />
                <h3 className="font-semibold text-slate-800">No Materials Uploaded Yet</h3>
                <p className="text-sm text-slate-500 max-w-sm mx-auto mt-1 mb-4">
                  Share slides, lecture videos, reading documents, or code repositories with enrolled students.
                </p>
                <Button
                  onClick={() => setIsUploadModalOpen(true)}
                  className="bg-sky-600 hover:bg-sky-700 text-white text-xs"
                >
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Upload First Material
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {materials.map((mat: ICourseMaterial) => {
                const matId = mat.id || (mat as any)._id;
                return (
                  <Card key={matId} className="hover:shadow-sm transition-all border-slate-200">
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 shrink-0 mt-0.5">
                            {getMaterialIcon(mat.materialType)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                                {mat.materialType.replace('_', ' ')}
                              </span>
                              <Badge
                                variant={mat.isPublished ? 'default' : 'secondary'}
                                className={`text-[10px] py-0 px-1.5 ${
                                  mat.isPublished
                                    ? 'bg-emerald-100 text-emerald-800 border-none'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {mat.isPublished ? 'Published' : 'Draft'}
                              </Badge>
                            </div>
                            <h4 className="font-bold text-slate-900 text-sm mt-1">{mat.title}</h4>
                            {mat.description && (
                              <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                                {mat.description}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              togglePublishMutation.mutate({
                                materialId: matId,
                                isPublished: mat.isPublished,
                              })
                            }
                            title={mat.isPublished ? 'Unpublish (hide from students)' : 'Publish to students'}
                            className="h-8 w-8 p-0 text-slate-500 hover:text-slate-800"
                          >
                            {mat.isPublished ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              if (confirm(`Delete material '${mat.title}'?`)) {
                                deleteMaterialMutation.mutate(matId);
                              }
                            }}
                            title="Delete Material"
                            className="h-8 w-8 p-0 text-rose-500 hover:text-rose-700 hover:bg-rose-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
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
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:text-sky-800 transition-colors"
                        >
                          <span>Open Resource</span>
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
      )}

      {/* Tab 2: Enrolled Students */}
      {activeTab === 'students' && (
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            {isLoadingEnrollments ? (
              <div className="p-16 text-center text-slate-500">
                <RefreshCw className="h-6 w-6 animate-spin mx-auto text-sky-600 mb-2" />
                Loading enrolled students roster...
              </div>
            ) : enrollments.length === 0 ? (
              <div className="p-12 text-center text-slate-500">
                <Users className="h-10 w-10 mx-auto text-slate-300 mb-2" />
                <p className="font-semibold text-slate-700">No students enrolled yet</p>
                <p className="text-sm text-slate-400 mt-1">
                  Students will appear here once they register for this course in their portal.
                </p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 text-xs font-semibold uppercase tracking-wider">
                    <th className="py-3 px-4">Student Name</th>
                    <th className="py-3 px-4">Roll / Student ID</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Semester Term</th>
                    <th className="py-3 px-4">Enrolled Date</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {enrollments.map((enrollment: any) => {
                    const student = enrollment.studentId;
                    const semester = enrollment.semesterId;
                    return (
                      <tr key={enrollment.id || enrollment._id} className="hover:bg-slate-50/50">
                        <td className="py-3.5 px-4 font-semibold text-slate-900">
                          {student?.firstName} {student?.lastName}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-slate-600">
                          {student?.identifier || 'N/A'}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-500">{student?.email}</td>
                        <td className="py-3.5 px-4 text-xs text-slate-700 font-medium">
                          {semester?.name} ({semester?.academicYear})
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-500">
                          {new Date(enrollment.enrollmentDate).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge
                            variant={enrollment.status === 'ENROLLED' ? 'default' : 'secondary'}
                            className={`text-xs ${
                              enrollment.status === 'ENROLLED'
                                ? 'bg-emerald-100 text-emerald-800 border-none'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {enrollment.status}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      )}

      {/* Upload Material Modal */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-slate-200">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-sky-50 text-sky-600 rounded-lg">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-lg">Upload Study Material</h3>
                  <p className="text-xs text-slate-500">Add documents, lecture slides, or video links</p>
                </div>
              </div>
              <button
                onClick={() => setIsUploadModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Material Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lecture 03: Balanced Search Trees"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Material Type *
                </label>
                <select
                  value={formData.materialType}
                  onChange={(e) =>
                    setFormData({ ...formData, materialType: e.target.value as MaterialType })
                  }
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white"
                >
                  <option value="SLIDES">Lecture Presentation (Slides)</option>
                  <option value="DOCUMENT">Reading Notes / PDF Document</option>
                  <option value="VIDEO_LINK">Recorded Lecture (Video Link)</option>
                  <option value="EXTERNAL_LINK">External Code / Reference Resource</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Resource File Link / URL *
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://drive.google.com/... or https://youtu.be/..."
                  value={formData.fileUrl}
                  onChange={(e) => setFormData({ ...formData, fileUrl: e.target.value })}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 font-mono text-xs"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Provide a direct URL to Google Drive, YouTube, OneDrive, or document repository.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description / Topic Overview (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Briefly describe what students will learn from this material..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="matPublished"
                  checked={formData.isPublished}
                  onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                  className="rounded text-sky-600 focus:ring-sky-500 h-4 w-4"
                />
                <label htmlFor="matPublished" className="text-xs font-medium text-slate-700">
                  Publish immediately (visible to all enrolled students)
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsUploadModalOpen(false)}
                  disabled={createMaterialMutation.isPending}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createMaterialMutation.isPending}
                  className="bg-sky-600 hover:bg-sky-700 text-white min-w-[100px]"
                >
                  {createMaterialMutation.isPending ? 'Uploading...' : 'Upload Material'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
