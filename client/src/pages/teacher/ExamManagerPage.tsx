import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { lmsService } from '../../services/lmsService.js';
import { examinationService } from '../../services/examinationService.js';
import { ICourse } from '../../types/lms.js';
import { IExam, CreateExamPayload } from '../../types/examination.js';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import {
  Award,
  Plus,
  RefreshCw,
  Calendar,
  CheckCircle2,
  AlertCircle,
  X,
  ArrowRight,
  BookOpen,
  Trash2,
  HelpCircle,
} from 'lucide-react';

export const ExamManagerPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFinalizeModalOpen, setIsFinalizeModalOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Form State
  const [formData, setFormData] = useState<Omit<CreateExamPayload, 'courseId'>>({
    title: '',
    maxMarks: 100,
    examDate: new Date().toISOString().split('T')[0],
    description: '',
  });

  // Query: Teacher Assigned Courses
  const { data: courses = [], isLoading: isLoadingCourses } = useQuery({
    queryKey: ['teacher-assigned-courses'],
    queryFn: async () => {
      const data = await lmsService.getAssignedCourses();
      if (data.length > 0 && !selectedCourseId) {
        setSelectedCourseId(data[0].id || (data[0] as any)._id);
      }
      return data;
    },
  });

  // Query: Exams for Selected Course
  const {
    data: examsData,
    isLoading: isLoadingExams,
    isFetching: isFetchingExams,
    refetch: refetchExams,
  } = useQuery({
    queryKey: ['course-exams', selectedCourseId],
    queryFn: () => examinationService.getExamsByCourse(selectedCourseId),
    enabled: !!selectedCourseId,
  });

  // Create Exam Mutation
  const createExamMutation = useMutation({
    mutationFn: (payload: CreateExamPayload) => examinationService.createExam(payload),
    onSuccess: (exam) => {
      queryClient.invalidateQueries({ queryKey: ['course-exams', selectedCourseId] });
      setFeedback({
        type: 'success',
        message: `Examination '${exam.title}' scheduled successfully!`,
      });
      setIsModalOpen(false);
      resetForm();
    },
    onError: (err: any) => {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Failed to schedule exam',
      });
    },
  });

  // Delete Exam Mutation
  const deleteExamMutation = useMutation({
    mutationFn: (examId: string) => examinationService.deleteExam(examId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['course-exams', selectedCourseId] });
      setFeedback({ type: 'success', message: 'Exam deleted successfully.' });
    },
    onError: (err: any) => {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to delete exam',
      });
    },
  });

  // Finalize Grades Mutation
  const finalizeGradesMutation = useMutation({
    mutationFn: (courseId: string) => examinationService.finalizeCourseGrades(courseId),
    onSuccess: (res) => {
      setIsFinalizeModalOpen(false);
      setFeedback({
        type: 'success',
        message: `Course grades finalized for ${res.finalizedCount} student(s)! GPAs calculated and published to transcripts.`,
      });
    },
    onError: (err: any) => {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to finalize course grades',
      });
    },
  });

  const resetForm = () => {
    setFormData({
      title: '',
      maxMarks: 100,
      examDate: new Date().toISOString().split('T')[0],
      description: '',
    });
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId) return;
    createExamMutation.mutate({
      ...formData,
      courseId: selectedCourseId,
    });
  };

  const selectedCourse = courses.find(
    (c: ICourse) => (c.id || (c as any)._id) === selectedCourseId
  );
  const exams = examsData?.exams || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Examinations & Grading</h1>
            <Badge variant="default" className="bg-sky-100 text-sky-800 border-none">
              Step 8 Active
            </Badge>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Schedule exams, input student marks, and calculate cumulative GPAs with the institutional grading engine.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetchExams()}
            disabled={isFetchingExams || !selectedCourseId}
            className="flex items-center gap-1.5"
          >
            <RefreshCw className={`h-4 w-4 ${isFetchingExams ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </Button>

          {selectedCourseId && (
            <Button
              onClick={() => {
                resetForm();
                setIsModalOpen(true);
              }}
              className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white"
            >
              <Plus className="h-4 w-4" />
              <span>Schedule Exam</span>
            </Button>
          )}
        </div>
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

      {/* Course Selector Card */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-sky-50 text-sky-600 rounded-xl">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
                  Select Course Offering
                </label>
                {isLoadingCourses ? (
                  <span className="text-xs text-slate-400">Loading courses...</span>
                ) : courses.length === 0 ? (
                  <span className="text-xs text-amber-600 font-medium">No courses assigned to your account</span>
                ) : (
                  <select
                    value={selectedCourseId}
                    onChange={(e) => setSelectedCourseId(e.target.value)}
                    className="mt-0.5 font-bold text-slate-900 border-none bg-transparent p-0 text-base focus:outline-none cursor-pointer"
                  >
                    {courses.map((course: ICourse) => {
                      const id = course.id || (course as any)._id;
                      return (
                        <option key={id} value={id}>
                          {course.code} — {course.title} ({course.creditHours} Credits)
                        </option>
                      );
                    })}
                  </select>
                )}
              </div>
            </div>

            {selectedCourse && (
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  onClick={() => setIsFinalizeModalOpen(true)}
                  disabled={exams.length === 0 || finalizeGradesMutation.isPending}
                  className="flex items-center gap-2 border-emerald-300 text-emerald-800 bg-emerald-50 hover:bg-emerald-100 text-xs font-semibold"
                >
                  <Award className="h-4 w-4 text-emerald-600" />
                  <span>Finalize Course Grades</span>
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Examinations List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">
            Scheduled Examinations ({exams.length})
          </h3>
          <span className="text-xs text-slate-500">
            Click &apos;Grade Exam&apos; to enter student marks
          </span>
        </div>

        {isLoadingExams ? (
          <div className="p-16 text-center text-slate-500">
            <RefreshCw className="h-6 w-6 animate-spin mx-auto text-sky-600 mb-2" />
            Loading examinations...
          </div>
        ) : exams.length === 0 ? (
          <Card className="border-dashed border-2">
            <CardContent className="p-12 text-center text-slate-500">
              <Award className="h-10 w-10 mx-auto text-slate-300 mb-2" />
              <h4 className="font-semibold text-slate-800">No Exams Scheduled Yet</h4>
              <p className="text-sm text-slate-400 mt-1 mb-4">
                Create midterms, quizzes, and final examinations to evaluate enrolled students.
              </p>
              <Button
                onClick={() => setIsModalOpen(true)}
                className="bg-sky-600 hover:bg-sky-700 text-white text-xs"
              >
                <Plus className="h-3.5 w-3.5 mr-1" />
                Schedule First Exam
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {exams.map((exam: IExam) => {
              const examId = exam.id || (exam as any)._id;
              return (
                <Card
                  key={examId}
                  className="hover:shadow-md transition-all flex flex-col justify-between border-slate-200"
                >
                  <div>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between mb-2">
                        <Badge variant="outline" className="text-xs font-semibold">
                          Max Marks: {exam.maxMarks}
                        </Badge>
                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          <span>{new Date(exam.examDate).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <CardTitle className="text-base font-bold text-slate-900 line-clamp-1">
                        {exam.title}
                      </CardTitle>
                      {exam.description && (
                        <CardDescription className="text-xs line-clamp-2 mt-1">
                          {exam.description}
                        </CardDescription>
                      )}
                    </CardHeader>

                    <CardContent className="pt-0">
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs my-1">
                        <span className="text-slate-500">Grading Status</span>
                        <Badge
                          variant="secondary"
                          className="bg-sky-50 text-sky-800 font-semibold text-[11px]"
                        >
                          {exam.gradedCount ?? 0} Students Graded
                        </Badge>
                      </div>
                    </CardContent>
                  </div>

                  <div className="p-4 pt-0 flex items-center gap-2">
                    <Button
                      onClick={() => navigate(`/teacher/exams/${examId}/grade`)}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-sky-600 hover:bg-sky-700 text-white text-xs"
                    >
                      <span>Grade Exam</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        if (confirm(`Delete exam '${exam.title}' and associated student marks?`)) {
                          deleteExamMutation.mutate(examId);
                        }
                      }}
                      className="h-8 w-8 p-0 text-rose-500 hover:text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Schedule Exam Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-slate-200">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-sky-50 text-sky-600 rounded-lg">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-lg">Schedule Examination</h3>
                  <p className="text-xs text-slate-500">
                    {selectedCourse?.code} • {selectedCourse?.title}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Exam Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Midterm Examination / Quiz 1 / Final Project"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Maximum Marks *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={500}
                    value={formData.maxMarks}
                    onChange={(e) =>
                      setFormData({ ...formData, maxMarks: parseInt(e.target.value, 10) || 100 })
                    }
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Exam Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.examDate}
                    onChange={(e) => setFormData({ ...formData, examDate: e.target.value })}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description / Syllabus Topics (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Enter topics, format (e.g. Multiple choice & coding problems)..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                  disabled={createExamMutation.isPending}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createExamMutation.isPending}
                  className="bg-sky-600 hover:bg-sky-700 text-white min-w-[100px]"
                >
                  {createExamMutation.isPending ? 'Scheduling...' : 'Schedule Exam'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Finalize Grades Confirmation Modal */}
      {isFinalizeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 p-6 space-y-4">
            <div className="flex items-center gap-3 text-emerald-600">
              <div className="p-3 bg-emerald-50 rounded-xl">
                <Award className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-lg">Finalize Course Grades?</h3>
                <p className="text-xs text-slate-500">{selectedCourse?.code} — {selectedCourse?.title}</p>
              </div>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              This will trigger the institutional grading engine to calculate overall percentages across all {exams.length} exams, convert them into final Letter Grades (A, B+, etc.) and Grade Points (4.00, 3.30), and record them to student academic transcripts.
            </p>

            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800 flex items-start gap-2">
              <HelpCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                Please ensure all exam marks have been entered before proceeding.
              </span>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3">
              <Button
                variant="outline"
                onClick={() => setIsFinalizeModalOpen(false)}
                disabled={finalizeGradesMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                onClick={() => finalizeGradesMutation.mutate(selectedCourseId)}
                disabled={finalizeGradesMutation.isPending}
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                {finalizeGradesMutation.isPending ? 'Finalizing Grades...' : 'Confirm & Publish Grades'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
