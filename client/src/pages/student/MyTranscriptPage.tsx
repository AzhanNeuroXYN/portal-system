import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { examinationService } from '../../services/examinationService.js';
import { useAuthStore } from '../../store/useAuthStore.js';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  GraduationCap,
  Printer,
  RefreshCw,
  TrendingUp,
  FileText,
  HelpCircle,
  Sparkles,
} from 'lucide-react';

export const MyTranscriptPage: React.FC = () => {
  const { user } = useAuthStore();
  const [showGradingScale, setShowGradingScale] = useState(false);
  const [activeTab, setActiveTab] = useState<'transcript' | 'continuous-results'>('transcript');

  // Queries
  const {
    data: transcript,
    isLoading: isLoadingTranscript,
    isRefetching: isRefetchingTranscript,
    refetch: refetchTranscript,
    error: transcriptError,
  } = useQuery({
    queryKey: ['my-transcript'],
    queryFn: () => examinationService.getMyTranscript(),
  });

  const {
    data: examResults = [],
    isLoading: isLoadingResults,
    refetch: refetchResults,
  } = useQuery({
    queryKey: ['my-exam-results'],
    queryFn: () => examinationService.getMyResults(),
    enabled: activeTab === 'continuous-results',
  });

  const getStandingBadge = (standing: string) => {
    switch (standing) {
      case "Dean's Honor List":
        return (
          <Badge className="bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 px-3 py-1 text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5" />
            Dean's Honor List
          </Badge>
        );
      case 'Good Standing':
        return (
          <Badge className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1.5 px-3 py-1 text-xs font-semibold">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Good Standing
          </Badge>
        );
      case 'Academic Warning':
        return (
          <Badge className="bg-amber-600 hover:bg-amber-700 text-white flex items-center gap-1.5 px-3 py-1 text-xs font-semibold">
            <AlertTriangle className="h-3.5 w-3.5" />
            Academic Warning
          </Badge>
        );
      case 'Academic Probation':
        return (
          <Badge className="bg-rose-600 hover:bg-rose-700 text-white flex items-center gap-1.5 px-3 py-1 text-xs font-semibold">
            <AlertTriangle className="h-3.5 w-3.5" />
            Academic Probation
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="text-gray-700 border-gray-300">
            {standing}
          </Badge>
        );
    }
  };

  const getGradeBadgeColor = (letter: string) => {
    if (letter.startsWith('A')) return 'bg-emerald-100 text-emerald-800 border-emerald-300';
    if (letter.startsWith('B')) return 'bg-blue-100 text-blue-800 border-blue-300';
    if (letter.startsWith('C')) return 'bg-amber-100 text-amber-800 border-amber-300';
    if (letter.startsWith('D')) return 'bg-orange-100 text-orange-800 border-orange-300';
    return 'bg-rose-100 text-rose-800 border-rose-300';
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">Academic Transcript & CGPA</h1>
            <Badge variant="outline" className="text-xs bg-indigo-50 text-indigo-700 border-indigo-200">
              Step 8 Official
            </Badge>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Official cumulative record of completed semesters, credit hours, grade points, and academic standing.
          </p>
        </div>

        <div className="flex items-center gap-2 print:hidden">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowGradingScale(!showGradingScale)}
            className="flex items-center gap-1.5 text-xs text-gray-700"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            {showGradingScale ? 'Hide Scale' : 'Grading Scale'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetchTranscript()}
            disabled={isLoadingTranscript || isRefetchingTranscript}
            className="flex items-center gap-1.5 text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefetchingTranscript ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button
            size="sm"
            onClick={handlePrint}
            className="flex items-center gap-1.5 text-xs bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Transcript
          </Button>
        </div>
      </div>

      {/* Student Banner Card */}
      <Card className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white border-none shadow-md">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="h-14 w-14 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center shrink-0">
                <GraduationCap className="h-8 w-8 text-indigo-300" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-xl font-bold text-white">
                    {user?.firstName} {user?.lastName}
                  </h2>
                  {transcript && getStandingBadge(transcript.academicStanding)}
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-indigo-200 mt-1.5">
                  <div>
                    <span className="text-indigo-400">Roll/ID:</span>{' '}
                    <span className="font-mono text-white font-medium">{user?.identifier || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-indigo-400">Email:</span> {user?.email}
                  </div>
                  <div>
                    <span className="text-indigo-400">Role:</span> Student Scholar
                  </div>
                </div>
              </div>
            </div>

            {/* Prominent CGPA Badge */}
            <div className="sm:text-right bg-white/10 backdrop-blur-sm rounded-xl px-5 py-3 border border-white/10">
              <span className="text-xs font-medium uppercase tracking-wider text-indigo-200 block">
                Cumulative GPA
              </span>
              <div className="flex items-baseline sm:justify-end gap-1 mt-0.5">
                <span className="text-3xl font-extrabold text-white font-mono">
                  {transcript ? transcript.cgpa.toFixed(2) : '0.00'}
                </span>
                <span className="text-xs text-indigo-300 font-medium">/ 4.00</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPI Overview Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border border-gray-200 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">CGPA</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1 font-mono">
                {transcript ? transcript.cgpa.toFixed(2) : '0.00'}
              </h3>
              <p className="text-xs text-emerald-600 flex items-center gap-1 mt-0.5">
                <TrendingUp className="h-3 w-3" /> Out of 4.00
              </p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
              <Award className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-gray-200 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Earned Credits</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1 font-mono">
                {transcript?.totalCreditsEarned ?? 0}
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Attempted: {transcript?.totalCreditsAttempted ?? 0} cr
              </p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-gray-200 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Completed Courses</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1 font-mono">
                {transcript?.totalCoursesCompleted ?? 0}
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">Finalized Courses</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
              <BookOpen className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-gray-200 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Semesters</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1 font-mono">
                {transcript?.semesters.length ?? 0}
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">Recorded Terms</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
              <Calendar className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Collapsible Grading Scale Reference */}
      {showGradingScale && (
        <Card className="border border-indigo-200 bg-indigo-50/40 shadow-sm animate-in fade-in-50 duration-200">
          <CardHeader className="py-3 px-4 border-b border-indigo-100">
            <CardTitle className="text-sm font-semibold text-indigo-900 flex items-center gap-2">
              <HelpCircle className="h-4 w-4 text-indigo-600" />
              Standard University / HEC Grading Scale & Grade Point Equivalents
            </CardTitle>
            <CardDescription className="text-xs text-indigo-700">
              Course grade is based on cumulative marks: Marks % = (Total Marks Obtained / Total Max Marks) × 100
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4">
            <div className="grid grid-cols-2 sm:grid-cols-5 md:grid-cols-10 gap-2 text-center text-xs">
              <div className="p-2 rounded bg-white border border-gray-200">
                <p className="font-bold text-emerald-700">A</p>
                <p className="text-gray-600">4.00</p>
                <p className="text-[10px] text-gray-400">≥ 85%</p>
              </div>
              <div className="p-2 rounded bg-white border border-gray-200">
                <p className="font-bold text-emerald-700">A-</p>
                <p className="text-gray-600">3.70</p>
                <p className="text-[10px] text-gray-400">80–84%</p>
              </div>
              <div className="p-2 rounded bg-white border border-gray-200">
                <p className="font-bold text-blue-700">B+</p>
                <p className="text-gray-600">3.30</p>
                <p className="text-[10px] text-gray-400">75–79%</p>
              </div>
              <div className="p-2 rounded bg-white border border-gray-200">
                <p className="font-bold text-blue-700">B</p>
                <p className="text-gray-600">3.00</p>
                <p className="text-[10px] text-gray-400">70–74%</p>
              </div>
              <div className="p-2 rounded bg-white border border-gray-200">
                <p className="font-bold text-blue-700">B-</p>
                <p className="text-gray-600">2.70</p>
                <p className="text-[10px] text-gray-400">65–69%</p>
              </div>
              <div className="p-2 rounded bg-white border border-gray-200">
                <p className="font-bold text-amber-700">C+</p>
                <p className="text-gray-600">2.30</p>
                <p className="text-[10px] text-gray-400">61–64%</p>
              </div>
              <div className="p-2 rounded bg-white border border-gray-200">
                <p className="font-bold text-amber-700">C</p>
                <p className="text-gray-600">2.00</p>
                <p className="text-[10px] text-gray-400">58–60%</p>
              </div>
              <div className="p-2 rounded bg-white border border-gray-200">
                <p className="font-bold text-amber-700">C-</p>
                <p className="text-gray-600">1.70</p>
                <p className="text-[10px] text-gray-400">55–57%</p>
              </div>
              <div className="p-2 rounded bg-white border border-gray-200">
                <p className="font-bold text-orange-700">D</p>
                <p className="text-gray-600">1.00</p>
                <p className="text-[10px] text-gray-400">50–54%</p>
              </div>
              <div className="p-2 rounded bg-white border border-gray-200">
                <p className="font-bold text-rose-700">F</p>
                <p className="text-gray-600">0.00</p>
                <p className="text-[10px] text-gray-400">&lt; 50%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabs Switcher */}
      <div className="flex items-center gap-2 border-b border-gray-200 pb-2 print:hidden">
        <button
          onClick={() => setActiveTab('transcript')}
          className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
            activeTab === 'transcript'
              ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
          }`}
        >
          <Award className="h-4 w-4" />
          Official Transcript (By Semester)
        </button>
        <button
          onClick={() => setActiveTab('continuous-results')}
          className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
            activeTab === 'continuous-results'
              ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
          }`}
        >
          <FileText className="h-4 w-4" />
          Exam Marks & Feedback
        </button>
      </div>

      {/* TAB 1: Official Transcript by Semester */}
      {activeTab === 'transcript' && (
        <div className="space-y-6">
          {isLoadingTranscript ? (
            <div className="p-12 text-center text-gray-500">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto text-indigo-600 mb-3" />
              <p className="text-sm font-medium">Computing academic transcript and cumulative GPA...</p>
            </div>
          ) : transcriptError ? (
            <div className="p-8 text-center bg-rose-50 border border-rose-200 rounded-xl text-rose-700">
              <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-rose-500" />
              <p className="font-semibold text-sm">Failed to load transcript data</p>
              <p className="text-xs mt-1">Please ensure you are enrolled in courses and authenticated.</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetchTranscript()}
                className="mt-3 text-xs bg-white text-rose-700 border-rose-300"
              >
                Try Again
              </Button>
            </div>
          ) : !transcript || transcript.semesters.length === 0 ? (
            <Card className="border border-dashed border-gray-300 shadow-none">
              <CardContent className="p-12 text-center">
                <div className="h-12 w-12 rounded-full bg-indigo-50 flex items-center justify-center mx-auto text-indigo-600 mb-3">
                  <Award className="h-6 w-6" />
                </div>
                <h3 className="text-base font-semibold text-gray-900">No Finalized Grades Yet</h3>
                <p className="text-sm text-gray-500 max-w-md mx-auto mt-1.5">
                  Your official grades have not been finalized by your course instructors yet. Once instructors publish final course results, your semester SGPA and cumulative CGPA will appear here automatically.
                </p>
              </CardContent>
            </Card>
          ) : (
            transcript.semesters.map((sem, sIdx) => (
              <Card key={sem.semester._id || sIdx} className="border border-gray-200 shadow-sm overflow-hidden">
                {/* Semester Header */}
                <div className="bg-gradient-to-r from-gray-50 to-indigo-50/30 px-6 py-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-gray-900">{sem.semester.name}</h3>
                      <Badge variant="outline" className="text-xs bg-white text-gray-700 border-gray-300">
                        Academic Year: {sem.semester.academicYear}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Completed Courses: {sem.courses.length} &bull; Attempted Credits: {sem.totalCredits} &bull; Earned Credits: {sem.earnedCredits}
                    </p>
                  </div>

                  {/* Semester SGPA Badge */}
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 block">
                        Semester GPA
                      </span>
                      <span className="text-xl font-bold font-mono text-indigo-700">
                        {sem.sgpa.toFixed(2)}
                      </span>
                    </div>
                    <div className="h-8 w-px bg-gray-300 hidden sm:block" />
                    <Badge className="bg-indigo-600 text-white font-mono text-xs px-2.5 py-1">
                      SGPA: {sem.sgpa.toFixed(2)}
                    </Badge>
                  </div>
                </div>

                {/* Courses Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 border-b border-gray-200 text-xs font-semibold uppercase tracking-wider text-gray-500">
                      <tr>
                        <th className="py-3 px-4">Course Code</th>
                        <th className="py-3 px-4">Course Title</th>
                        <th className="py-3 px-4 text-center">Cr. Hrs</th>
                        <th className="py-3 px-4 text-center">Score %</th>
                        <th className="py-3 px-4 text-center">Grade</th>
                        <th className="py-3 px-4 text-center">Grade Point</th>
                        <th className="py-3 px-4 text-center">Quality Points</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {sem.courses.map((course) => (
                        <tr key={course.gradeId || course.courseId} className="hover:bg-gray-50/60 transition-colors">
                          <td className="py-3.5 px-4 font-mono font-semibold text-indigo-600 text-xs">
                            {course.code}
                          </td>
                          <td className="py-3.5 px-4 font-medium text-gray-900">
                            {course.title}
                          </td>
                          <td className="py-3.5 px-4 text-center font-mono text-gray-700 text-xs">
                            {course.creditHours}
                          </td>
                          <td className="py-3.5 px-4 text-center font-mono text-xs text-gray-800">
                            {course.totalMarks.toFixed(1)}%
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border ${getGradeBadgeColor(
                                course.gradeLetter
                              )}`}
                            >
                              {course.gradeLetter}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-center font-mono font-medium text-gray-800 text-xs">
                            {course.gpa.toFixed(2)}
                          </td>
                          <td className="py-3.5 px-4 text-center font-mono font-semibold text-indigo-900 text-xs">
                            {course.qualityPoints.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-50 font-semibold text-xs text-gray-700 border-t border-gray-200">
                      <tr>
                        <td colSpan={2} className="py-3 px-4 text-right">
                          Semester Totals:
                        </td>
                        <td className="py-3 px-4 text-center font-mono">
                          {sem.totalCredits}
                        </td>
                        <td colSpan={3} className="py-3 px-4 text-right">
                          Semester Quality Points / SGPA:
                        </td>
                        <td className="py-3 px-4 text-center font-mono text-indigo-700 font-bold">
                          {sem.sgpa.toFixed(2)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {/* TAB 2: Continuous Assessment / Exam Marks */}
      {activeTab === 'continuous-results' && (
        <Card className="border border-gray-200 shadow-sm">
          <CardHeader className="py-4 px-6 border-b border-gray-200 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-bold text-gray-900">Individual Examination Results</CardTitle>
              <CardDescription className="text-xs text-gray-500">
                Detailed marks and feedback scored across quizzes, midterms, and final exams.
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetchResults()}
              disabled={isLoadingResults}
              className="text-xs flex items-center gap-1.5"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoadingResults ? 'animate-spin' : ''}`} />
              Refresh Marks
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            {isLoadingResults ? (
              <div className="p-12 text-center text-gray-500">
                <RefreshCw className="h-6 w-6 animate-spin mx-auto text-indigo-600 mb-2" />
                <p className="text-xs">Loading exam marks...</p>
              </div>
            ) : examResults.length === 0 ? (
              <div className="p-12 text-center text-gray-500">
                <FileText className="h-10 w-10 mx-auto text-gray-400 mb-2" />
                <p className="text-sm font-semibold text-gray-800">No Exam Results Recorded</p>
                <p className="text-xs text-gray-500 mt-1">
                  When your instructors conduct and grade individual examinations, your scores will be listed here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 border-b border-gray-200 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    <tr>
                      <th className="py-3 px-4">Exam Title</th>
                      <th className="py-3 px-4 text-center">Date</th>
                      <th className="py-3 px-4 text-center">Score / Max</th>
                      <th className="py-3 px-4 text-center">Percentage</th>
                      <th className="py-3 px-4">Instructor Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {examResults.map((res) => {
                      const examObj = typeof res.examId === 'object' ? (res.examId as any) : null;
                      const maxMarks = examObj?.maxMarks || 100;
                      const pct = Math.round((res.marksObtained / maxMarks) * 100);

                      return (
                        <tr key={res.id || res._id} className="hover:bg-gray-50/60 transition-colors">
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-gray-900 text-xs">
                              {examObj?.title || 'Course Examination'}
                            </p>
                            {examObj?.description && (
                              <p className="text-[11px] text-gray-500 truncate max-w-xs">{examObj.description}</p>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-center text-xs text-gray-600">
                            {examObj?.examDate ? new Date(examObj.examDate).toLocaleDateString() : 'N/A'}
                          </td>
                          <td className="py-3.5 px-4 text-center font-mono text-xs font-semibold text-gray-900">
                            {res.marksObtained} / {maxMarks}
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-xs font-bold font-mono ${
                                pct >= 80
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : pct >= 60
                                  ? 'bg-blue-100 text-blue-800'
                                  : pct >= 50
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {pct}%
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-gray-600 italic">
                            {res.remarks || 'No remarks provided'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Official Footnote for Printed Transcripts */}
      <div className="hidden print:block pt-8 border-t border-gray-300 text-xs text-gray-500">
        <div className="flex justify-between items-end">
          <div>
            <p className="font-semibold text-gray-700">SmartUni Academic Portal & Registrar System</p>
            <p>Generated on: {new Date().toLocaleString()}</p>
            <p>Verification Hash: {transcript ? `TR-${transcript.cgpa}-${Date.now().toString(36).toUpperCase()}` : 'N/A'}</p>
          </div>
          <div className="text-right">
            <div className="border-b border-gray-400 w-48 mb-1" />
            <p className="font-semibold text-gray-700">Controller of Examinations</p>
          </div>
        </div>
      </div>
    </div>
  );
};
