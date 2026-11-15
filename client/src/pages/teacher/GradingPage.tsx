import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { examinationService } from '../../services/examinationService.js';
import { IResult, BatchSaveResultsPayload } from '../../types/examination.js';
import { Card, CardContent } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import {
  ArrowLeft,
  Save,
  CheckCircle2,
  AlertCircle,
  X,
  RefreshCw,
  Users,
  Calendar,
} from 'lucide-react';

interface StudentGradeRow {
  studentId: string;
  name: string;
  identifier: string;
  email: string;
  marksObtained: number;
  remarks: string;
}

export const GradingPage: React.FC = () => {
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [studentRows, setStudentRows] = useState<StudentGradeRow[]>([]);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Fetch Exam & Results
  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ['exam-results', examId],
    queryFn: () => examinationService.getResultsByExam(examId!),
    enabled: !!examId,
  });

  // Populate row state when data loads
  useEffect(() => {
    if (data?.enrolledStudents) {
      const existingResultsMap = new Map<string, IResult>();
      if (data.results) {
        data.results.forEach((r) => {
          const sId = typeof r.studentId === 'object' ? (r.studentId as any)._id || r.studentId.id : r.studentId;
          existingResultsMap.set(sId, r);
        });
      }

      const rows: StudentGradeRow[] = data.enrolledStudents.map((student: any) => {
        const studentId = student.id || student._id;
        const existing = existingResultsMap.get(studentId);
        return {
          studentId,
          name: `${student.firstName || ''} ${student.lastName || ''}`.trim() || 'Student',
          identifier: student.identifier || 'N/A',
          email: student.email || '',
          marksObtained: existing ? existing.marksObtained : 0,
          remarks: existing?.remarks || '',
        };
      });

      setStudentRows(rows);
    }
  }, [data]);

  // Batch Save Mutation
  const batchSaveMutation = useMutation({
    mutationFn: (payload: BatchSaveResultsPayload) => examinationService.batchSaveResults(payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['exam-results', examId] });
      setFeedback({
        type: 'success',
        message: `Successfully saved marks for ${res.savedCount} student(s)!`,
      });
    },
    onError: (err: any) => {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Failed to save marks',
      });
    },
  });

  const handleMarksChange = (studentId: string, val: number) => {
    setStudentRows((prev) =>
      prev.map((row) => (row.studentId === studentId ? { ...row, marksObtained: val } : row))
    );
  };

  const handleRemarksChange = (studentId: string, val: string) => {
    setStudentRows((prev) =>
      prev.map((row) => (row.studentId === studentId ? { ...row, remarks: val } : row))
    );
  };

  const handleSaveAll = () => {
    if (!examId || studentRows.length === 0) return;
    const maxMarks = data?.exam?.maxMarks || 100;

    // Validate marks bounds
    const invalidRow = studentRows.find(
      (r) => r.marksObtained < 0 || r.marksObtained > maxMarks
    );
    if (invalidRow) {
      setFeedback({
        type: 'error',
        message: `Invalid marks for ${invalidRow.name}: Marks must be between 0 and ${maxMarks}`,
      });
      return;
    }

    batchSaveMutation.mutate({
      examId,
      results: studentRows.map((r) => ({
        studentId: r.studentId,
        marksObtained: Number(r.marksObtained),
        remarks: r.remarks,
      })),
    });
  };

  const exam = data?.exam;
  const course = exam?.courseId as any;
  const maxMarks = exam?.maxMarks || 100;

  const getGradePreview = (marks: number) => {
    const percentage = maxMarks > 0 ? (marks / maxMarks) * 100 : 0;
    if (percentage >= 85) return { letter: 'A', gpa: '4.00', color: 'bg-emerald-100 text-emerald-800' };
    if (percentage >= 80) return { letter: 'A-', gpa: '3.70', color: 'bg-teal-100 text-teal-800' };
    if (percentage >= 75) return { letter: 'B+', gpa: '3.30', color: 'bg-sky-100 text-sky-800' };
    if (percentage >= 70) return { letter: 'B', gpa: '3.00', color: 'bg-blue-100 text-blue-800' };
    if (percentage >= 65) return { letter: 'B-', gpa: '2.70', color: 'bg-indigo-100 text-indigo-800' };
    if (percentage >= 61) return { letter: 'C+', gpa: '2.30', color: 'bg-amber-100 text-amber-800' };
    if (percentage >= 58) return { letter: 'C', gpa: '2.00', color: 'bg-amber-100 text-amber-800' };
    if (percentage >= 55) return { letter: 'C-', gpa: '1.70', color: 'bg-orange-100 text-orange-800' };
    if (percentage >= 50) return { letter: 'D', gpa: '1.00', color: 'bg-orange-100 text-orange-800' };
    return { letter: 'F', gpa: '0.00', color: 'bg-rose-100 text-rose-800' };
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/teacher/exams')}
          className="flex items-center gap-1.5"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Exam Schedule</span>
        </Button>

        <div className="flex items-center gap-2">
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

          <Button
            onClick={handleSaveAll}
            disabled={batchSaveMutation.isPending || studentRows.length === 0}
            className="flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs"
          >
            <Save className="h-4 w-4" />
            <span>{batchSaveMutation.isPending ? 'Saving...' : 'Save All Marks'}</span>
          </Button>
        </div>
      </div>

      {/* Exam Header Card */}
      <Card className="bg-gradient-to-r from-sky-900 to-indigo-900 text-white border-none shadow-md">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="bg-sky-400/20 text-sky-200 border border-sky-400/30 font-mono font-bold text-xs px-2.5 py-0.5 rounded">
                  {course?.code || 'COURSE'}
                </span>
                <span className="text-xs text-sky-200 font-medium">
                  {course?.title}
                </span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                {exam?.title || 'Grading Sheet'}
              </h1>
              <p className="text-sm text-sky-200/90 mt-1 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-sky-300" />
                <span>
                  Date: {exam?.examDate ? new Date(exam.examDate).toLocaleDateString() : 'TBA'}
                </span>
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2.5 text-center border border-white/10">
                <p className="text-xs text-sky-200">Max Marks</p>
                <p className="text-2xl font-black text-white">{maxMarks}</p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2.5 text-center border border-white/10">
                <p className="text-xs text-sky-200">Enrolled Students</p>
                <p className="text-2xl font-black text-white">{studentRows.length}</p>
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

      {/* Grading Data Table */}
      <Card>
        <CardContent className="p-0 overflow-x-auto">
          {isLoading ? (
            <div className="p-16 text-center text-slate-500">
              <RefreshCw className="h-6 w-6 animate-spin mx-auto text-sky-600 mb-2" />
              Loading student roster...
            </div>
          ) : studentRows.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              <Users className="h-10 w-10 mx-auto text-slate-300 mb-2" />
              <h4 className="font-semibold text-slate-800">No Enrolled Students</h4>
              <p className="text-sm text-slate-400 mt-1">
                There are no students currently enrolled in this course offering.
              </p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 text-xs font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Roll / ID</th>
                  <th className="py-3 px-4">Marks Obtained (Max: {maxMarks})</th>
                  <th className="py-3 px-4">Grade Preview</th>
                  <th className="py-3 px-4">Remarks / Evaluation Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {studentRows.map((row) => {
                  const preview = getGradePreview(row.marksObtained);
                  const percentage = maxMarks > 0 ? Math.round((row.marksObtained / maxMarks) * 100) : 0;
                  return (
                    <tr key={row.studentId} className="hover:bg-slate-50/50">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{row.name}</div>
                        <div className="text-xs text-slate-400">{row.email}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-600">
                        {row.identifier}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min={0}
                            max={maxMarks}
                            value={row.marksObtained}
                            onChange={(e) =>
                              handleMarksChange(row.studentId, parseFloat(e.target.value) || 0)
                            }
                            className="w-24 border border-slate-200 rounded-lg px-2.5 py-1.5 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                          />
                          <span className="text-xs text-slate-400 font-medium">/ {maxMarks}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <Badge className={`${preview.color} border-none font-bold text-xs`}>
                            {preview.letter} ({preview.gpa})
                          </Badge>
                          <span className="text-xs text-slate-500 font-medium">{percentage}%</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <input
                          type="text"
                          placeholder="e.g. Excellent work / Needs improvement"
                          value={row.remarks}
                          onChange={(e) => handleRemarksChange(row.studentId, e.target.value)}
                          className="w-full max-w-xs border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
