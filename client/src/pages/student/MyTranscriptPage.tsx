import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { examinationService } from '../../services/examinationService.js';
import { useAuthStore } from '../../store/useAuthStore.js';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Printer,
  RefreshCw,
  FileText,
  HelpCircle,
  Sparkles,
  Calculator,
  ArrowRight
} from 'lucide-react';
import { RiphahLogo } from '../../components/common/RiphahLogo.js';

export const MyTranscriptPage: React.FC = () => {
  const { user } = useAuthStore();
  const [showGradingScale, setShowGradingScale] = useState(false);
  const [activeTab, setActiveTab] = useState<'official-transcript' | 'continuous-results'>('official-transcript');

  // Query live verified transcript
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

  const currentCgpa = transcript?.overallCgpa ?? transcript?.cgpa ?? 0.0;
  const totalEarnedCredits = transcript?.totalEarnedCredits ?? transcript?.totalCreditsEarned ?? 0;
  const totalAttemptedCredits = transcript?.totalCreditsAttempted ?? totalEarnedCredits;
  const completedSemesters = transcript?.semesters || [];

  const handlePrint = () => {
    window.print();
  };

  const getStandingBadge = (standing: string) => {
    if (standing.includes("Dean's")) {
      return (
        <Badge className="bg-amber-500 text-slate-950 font-bold flex items-center gap-1.5 px-3 py-1 text-xs font-serif shadow-sm">
          <Sparkles className="h-3.5 w-3.5" />
          {standing}
        </Badge>
      );
    }
    return (
      <Badge className="bg-emerald-600 text-white flex items-center gap-1.5 px-3 py-1 text-xs font-semibold">
        <CheckCircle2 className="h-3.5 w-3.5" />
        {standing}
      </Badge>
    );
  };

  const getGradeBadgeColor = (letter: string) => {
    if (letter.startsWith('A')) return 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700';
    if (letter.startsWith('B')) return 'bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-700';
    if (letter.startsWith('C')) return 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-700';
    if (letter.startsWith('D')) return 'bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-700';
    return 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-700';
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12 animate-fade-in">
      {/* 
        On-Screen Header & Action Controls (Hidden on Print) 
      */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800 print:hidden">
        <div>
          <div className="flex items-center gap-2">
            <RiphahLogo variant="icon" size="sm" />
            <h1 className="text-2xl font-serif font-bold tracking-tight text-slate-900 dark:text-white">
              Official Academic Transcript
            </h1>
            <Badge variant="outline" className="text-xs bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-700 font-serif">
              Controller of Examinations
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Complete certified record of semester GPA, cumulative CGPA, and course quality points.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <Link to="/student/cgpa-tracker">
            <Button size="sm" variant="outline" className="border-amber-400/50 text-amber-800 hover:bg-amber-50 dark:text-amber-300 dark:border-amber-600/50 dark:hover:bg-amber-950/30 text-xs flex items-center gap-1.5 font-semibold">
              <Calculator className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              <span>CGPA Simulator</span>
            </Button>
          </Link>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowGradingScale(!showGradingScale)}
            className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            {showGradingScale ? 'Hide Scale' : 'HEC Scale'}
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
            className="flex items-center gap-1.5 text-xs bg-[#F5B727] hover:bg-amber-400 text-slate-950 font-bold shadow-md transition-all duration-200 hover:scale-105"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Official Transcript
          </Button>
        </div>
      </div>

      {/* 
        On-Screen Student Summary Banner (Hidden on Print) 
      */}
      <div className="rounded-2xl border border-amber-400/35 bg-gradient-to-br from-[#071D40] via-[#0B2A5B] to-[#05162E] text-white shadow-xl p-6 print:hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <RiphahLogo variant="icon" size="lg" />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl sm:text-2xl font-serif font-black text-white">
                  {transcript?.student?.name || `${user?.firstName} ${user?.lastName}`}
                </h2>
                {transcript && getStandingBadge(transcript.academicStanding)}
              </div>
              <p className="text-xs text-amber-300 font-serif">
                {transcript?.student?.program || 'Bachelor of Science in Computer Science (BSCS)'}
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300 pt-1">
                <div>
                  <span className="text-slate-400">Roll Number:</span>{' '}
                  <span className="font-mono text-white font-bold">{transcript?.student?.rollNumber || user?.identifier || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-400">Required Credits:</span>{' '}
                  <span className="font-mono text-white font-bold">{transcript?.creditsRequired || 130} cr</span>
                </div>
                <div>
                  <span className="text-slate-400">Earned Credits:</span>{' '}
                  <span className="font-mono text-emerald-300 font-bold">{totalEarnedCredits} cr</span>
                </div>
                <div>
                  <span className="text-slate-400">Remaining:</span>{' '}
                  <span className="font-mono text-amber-300 font-bold">{transcript?.remainingCredits ?? Math.max(0, 130 - totalEarnedCredits)} cr</span>
                </div>
                <div>
                  <span className="text-slate-400">Department:</span> {transcript?.student?.department || 'Department of Computer Science'}
                </div>
              </div>
            </div>
          </div>

          {/* Prominent CGPA Badge */}
          <div className="sm:text-right bg-white/10 backdrop-blur-md rounded-2xl px-5 py-3 border border-amber-400/30">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 block font-serif">
              Cumulative CGPA
            </span>
            <div className="flex items-baseline sm:justify-end gap-1 mt-0.5">
              <span className="text-3xl sm:text-4xl font-extrabold text-[#F5B727] font-mono">
                {currentCgpa > 0 ? currentCgpa.toFixed(2) : '0.00'}
              </span>
              <span className="text-xs text-slate-300 font-medium">/ 4.00</span>
            </div>
            <span className="text-[10px] text-slate-300 block mt-1">
              Total Credits: {totalEarnedCredits} cr
            </span>
          </div>
        </div>
      </div>

      {/* 
        Print Only: Official University Letterhead & Header 
      */}
      <div className="hidden print:block border-b-2 border-slate-900 pb-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img src="/images/riphah-logo.png" alt="Riphah Logo" className="h-20 w-20 object-contain" />
            <div>
              <h1 className="text-2xl font-serif font-black tracking-widest text-slate-950 uppercase">
                RIPHAH INTERNATIONAL UNIVERSITY
              </h1>
              <p className="text-xs font-serif italic text-amber-800">
                Learning Today, Leading Tomorrow.
              </p>
              <p className="text-xs text-slate-700 font-semibold mt-0.5">
                OFFICE OF THE CONTROLLER OF EXAMINATIONS &bull; OFFICIAL ACADEMIC TRANSCRIPT
              </p>
            </div>
          </div>
          <div className="text-right text-xs">
            <p className="font-mono font-bold text-slate-900">VERIFIED OFFICIAL DOCUMENT</p>
            <p className="text-[10px] text-slate-600">Issued under authority of Registrar</p>
            <p className="text-[10px] text-slate-500 mt-1">Date: {new Date().toLocaleDateString()}</p>
          </div>
        </div>

        {/* Student Credential Grid for Printed Transcript */}
        <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1.5 p-3 rounded-lg border border-slate-400 text-xs text-slate-800 bg-slate-50">
          <div>
            <span className="font-bold">Student Name:</span> {transcript?.student?.name || `${user?.firstName} ${user?.lastName}`}
          </div>
          <div>
            <span className="font-bold">Roll / Registration No:</span>{' '}
            <span className="font-mono font-bold">{transcript?.student?.rollNumber || user?.identifier || 'N/A'}</span>
          </div>
          <div>
            <span className="font-bold">Degree Program:</span> {transcript?.student?.program || 'Bachelor of Science in Computer Science (BSCS)'}
          </div>
          <div>
            <span className="font-bold">Department:</span> {transcript?.student?.department || 'Department of Computer Science'}
          </div>
          <div>
            <span className="font-bold">Credits Required:</span> {transcript?.creditsRequired || 130} cr
          </div>
          <div>
            <span className="font-bold">Credits Earned / Remaining:</span>{' '}
            <span className="font-mono font-bold">{totalEarnedCredits} cr / {transcript?.remainingCredits ?? Math.max(0, 130 - totalEarnedCredits)} cr</span>
          </div>
          <div>
            <span className="font-bold">Cumulative CGPA:</span>{' '}
            <span className="font-mono font-bold text-sm">{currentCgpa.toFixed(2)} / 4.00</span>
          </div>
          <div>
            <span className="font-bold">Academic Standing:</span> {transcript?.academicStanding || 'Good Standing'}
          </div>
        </div>
      </div>

      {/* 
        HEC Grading Scale Reference (Collapsible on Screen, Hidden on Print) 
      */}
      {showGradingScale && (
        <Card className="border border-amber-300/40 bg-amber-50/50 dark:bg-slate-900 dark:border-amber-500/30 print:hidden animate-fade-in">
          <CardHeader className="py-3 px-4 border-b border-amber-200/50 dark:border-slate-800">
            <CardTitle className="text-sm font-serif font-bold text-slate-900 dark:text-amber-200 flex items-center gap-2">
              <HelpCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              Higher Education Commission (HEC) Official Grading System
            </CardTitle>
            <CardDescription className="text-xs">
              Quality Points = Credit Hours × Grade Point | SGPA = Total Quality Points / Semester Credits
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4">
            <div className="grid grid-cols-2 sm:grid-cols-5 md:grid-cols-10 gap-2 text-center text-xs">
              <div className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <p className="font-bold text-emerald-700 dark:text-emerald-400">A</p>
                <p className="font-mono font-semibold">4.00</p>
                <p className="text-[10px] text-slate-500">≥ 85%</p>
              </div>
              <div className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <p className="font-bold text-emerald-700 dark:text-emerald-400">A-</p>
                <p className="font-mono font-semibold">3.70</p>
                <p className="text-[10px] text-slate-500">80–84%</p>
              </div>
              <div className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <p className="font-bold text-sky-700 dark:text-sky-400">B+</p>
                <p className="font-mono font-semibold">3.30</p>
                <p className="text-[10px] text-slate-500">75–79%</p>
              </div>
              <div className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <p className="font-bold text-sky-700 dark:text-sky-400">B</p>
                <p className="font-mono font-semibold">3.00</p>
                <p className="text-[10px] text-slate-500">70–74%</p>
              </div>
              <div className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <p className="font-bold text-sky-700 dark:text-sky-400">B-</p>
                <p className="font-mono font-semibold">2.70</p>
                <p className="text-[10px] text-slate-500">65–69%</p>
              </div>
              <div className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <p className="font-bold text-amber-700 dark:text-amber-400">C+</p>
                <p className="font-mono font-semibold">2.30</p>
                <p className="text-[10px] text-slate-500">61–64%</p>
              </div>
              <div className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <p className="font-bold text-amber-700 dark:text-amber-400">C</p>
                <p className="font-mono font-semibold">2.00</p>
                <p className="text-[10px] text-slate-500">58–60%</p>
              </div>
              <div className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <p className="font-bold text-amber-700 dark:text-amber-400">C-</p>
                <p className="font-mono font-semibold">1.70</p>
                <p className="text-[10px] text-slate-500">55–57%</p>
              </div>
              <div className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <p className="font-bold text-orange-700 dark:text-orange-400">D</p>
                <p className="font-mono font-semibold">1.00</p>
                <p className="text-[10px] text-slate-500">50–54%</p>
              </div>
              <div className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <p className="font-bold text-rose-700 dark:text-rose-400">F</p>
                <p className="font-mono font-semibold">0.00</p>
                <p className="text-[10px] text-slate-500">&lt; 50%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 
        On-Screen Tabs Switcher (Hidden on Print) 
      */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-2 print:hidden dark:border-slate-800">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('official-transcript')}
            className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-all ${
              activeTab === 'official-transcript'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            <Award className="h-4 w-4" />
            Official Transcript (Semester Breakdown)
          </button>
          <button
            onClick={() => setActiveTab('continuous-results')}
            className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-all ${
              activeTab === 'continuous-results'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            <FileText className="h-4 w-4" />
            Examination Marks & Feedback
          </button>
        </div>

        <Link to="/student/cgpa-tracker" className="hidden sm:inline-flex items-center gap-1 text-xs text-amber-700 dark:text-amber-400 font-semibold hover:underline">
          <span>Go to CGPA Simulator</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* 
        TAB 1: Official Transcript by Semester 
      */}
      {activeTab === 'official-transcript' && (
        <div className="space-y-6">
          {isLoadingTranscript ? (
            <div className="p-16 text-center text-slate-500">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto text-amber-600 mb-3" />
              <p className="text-sm font-medium">Retrieving academic transcript and computing weighted GPA...</p>
            </div>
          ) : transcriptError ? (
            <div className="p-8 text-center bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 dark:bg-rose-950/40 dark:border-rose-800">
              <p className="font-bold text-sm">Failed to load transcript data</p>
              <p className="text-xs mt-1">Please ensure you are authenticated and enrolled in courses.</p>
              <Button size="sm" onClick={() => refetchTranscript()} className="mt-3 text-xs">
                Try Again
              </Button>
            </div>
          ) : completedSemesters.length === 0 ? (
            <Card className="border border-dashed border-slate-300 dark:border-slate-800">
              <CardContent className="p-16 text-center space-y-3">
                <div className="h-12 w-12 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center mx-auto">
                  <Award className="h-6 w-6" />
                </div>
                <h3 className="text-base font-bold font-serif text-slate-900 dark:text-white">No Finalized Grades Found</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                  You do not have any saved semester records yet. Use the interactive CGPA Tracker & Simulator to enter and save your semester grades!
                </p>
                <Link to="/student/cgpa-tracker">
                  <Button size="sm" className="bg-[#F5B727] hover:bg-amber-400 text-slate-950 font-bold text-xs mt-2">
                    Open CGPA Tracker & Record Semester
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            completedSemesters.map((sem, sIdx) => (
              <div
                key={sem.id || sem._id || sem.semesterId || sIdx}
                className="rounded-2xl border border-slate-200 bg-white dark:bg-slate-900 dark:border-slate-800 shadow-sm overflow-hidden print:border-slate-800 print:shadow-none print:rounded-none"
              >
                {/* Semester Title Bar */}
                <div className="bg-slate-50 dark:bg-slate-850 px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 print:bg-slate-100">
                  <div className="flex items-center gap-2.5">
                    <span className="h-7 w-7 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 font-serif font-bold text-xs flex items-center justify-center">
                      {sIdx + 1}
                    </span>
                    <div>
                      <h3 className="text-sm sm:text-base font-serif font-bold text-slate-900 dark:text-white">
                        {sem.semesterName || sem.semester?.name || `Semester ${sIdx + 1}`} {sem.academicYear || sem.semester?.academicYear || ''}
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Courses: {sem.courses?.length || 0} &bull; Attempted: {sem.totalCredits || sem.semesterCredits || 0} cr &bull; Earned: {sem.earnedCredits || sem.totalCredits || 0} cr
                      </p>
                    </div>
                  </div>

                  {/* SGPA Badge */}
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-semibold text-slate-400 block">Semester GPA</span>
                      <span className="text-lg font-mono font-bold text-amber-600 dark:text-amber-400">
                        {sem.sgpa.toFixed(2)}
                      </span>
                    </div>
                    <Badge className="bg-[#071D40] text-amber-300 border border-amber-400/40 text-xs px-2.5 py-1 font-mono font-bold">
                      SGPA: {sem.sgpa.toFixed(2)}
                    </Badge>
                  </div>
                </div>

                {/* Courses Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold uppercase tracking-wider print:bg-slate-200 print:text-black">
                      <tr>
                        <th className="py-2.5 px-4">Course Code</th>
                        <th className="py-2.5 px-4">Course Title</th>
                        <th className="py-2.5 px-4 text-center">Cr. Hrs</th>
                        <th className="py-2.5 px-4 text-center">Score %</th>
                        <th className="py-2.5 px-4 text-center">Grade</th>
                        <th className="py-2.5 px-4 text-center">Grade Point</th>
                        <th className="py-2.5 px-4 text-center">Quality Points</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800 print:text-black">
                      {sem.courses.map((course, cIdx) => (
                        <tr key={course.gradeId || course.courseCode || course.code || cIdx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                          <td className="py-3 px-4 font-mono font-bold text-sky-800 dark:text-sky-400 text-xs">
                            {course.courseCode || course.code || 'N/A'}
                          </td>
                          <td className="py-3 px-4 font-medium text-slate-900 dark:text-slate-100">
                            {course.courseTitle || course.title || 'Course'}
                          </td>
                          <td className="py-3 px-4 text-center font-mono">{course.creditHours}</td>
                          <td className="py-3 px-4 text-center font-mono">
                            {course.totalMarks || course.marks ? `${(course.totalMarks || course.marks)!.toFixed(1)}%` : 'N/A'}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getGradeBadgeColor(course.gradeLetter)}`}>
                              {course.gradeLetter}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center font-mono font-semibold">{(course.gradePoints || course.gpa || 0).toFixed(2)}</td>
                          <td className="py-3 px-4 text-center font-mono font-bold text-slate-900 dark:text-amber-300">
                            {(course.qualityPoints || (course.gradePoints || course.gpa || 0) * course.creditHours).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-slate-50 dark:bg-slate-850/80 font-bold text-xs text-slate-800 dark:text-slate-200 border-t border-slate-200 dark:border-slate-800 print:bg-slate-100 print:text-black">
                      <tr>
                        <td colSpan={2} className="py-3 px-4 text-right">
                          Semester Totals:
                        </td>
                        <td className="py-3 px-4 text-center font-mono">{sem.totalCredits || sem.semesterCredits || 0} Cr</td>
                        <td colSpan={3} className="py-3 px-4 text-right">
                          Semester SGPA:
                        </td>
                        <td className="py-3 px-4 text-center font-mono text-amber-600 dark:text-amber-400">
                          {sem.sgpa.toFixed(2)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            ))
          )}

          {/* 
            Cumulative Summary Box 
          */}
          {completedSemesters.length > 0 && (
            <div className="rounded-2xl border-2 border-amber-400/40 bg-gradient-to-r from-amber-50 via-white to-amber-100/40 p-6 shadow-md dark:from-slate-900 dark:via-slate-900 dark:to-amber-950/20 dark:border-amber-500/30">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h4 className="font-serif font-black text-slate-950 dark:text-amber-200 text-base">
                    Cumulative Academic Summary
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Calculated across {completedSemesters.length} completed semesters and {transcript?.totalCoursesCompleted ?? 0} courses.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-6 text-xs text-slate-700 dark:text-slate-300 font-medium">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Attempted Credits</span>
                    <span className="font-mono font-bold text-sm text-slate-900 dark:text-white">{totalAttemptedCredits}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Earned Credits</span>
                    <span className="font-mono font-bold text-sm text-emerald-600 dark:text-emerald-400">{totalEarnedCredits}</span>
                  </div>
                  <div className="border-l border-slate-300 pl-4 dark:border-slate-700">
                    <span className="text-amber-700 dark:text-amber-400 block text-[10px] uppercase font-bold">Overall CGPA</span>
                    <span className="font-mono font-black text-xl text-slate-950 dark:text-[#F5B727]">
                      {currentCgpa.toFixed(2)} / 4.00
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 
        TAB 2: Continuous Assessment / Exam Results (Quizzes, Midterms) 
      */}
      {activeTab === 'continuous-results' && (
        <Card className="border border-slate-200 shadow-sm dark:border-slate-800">
          <CardHeader className="py-4 px-6 border-b border-slate-200 dark:border-slate-800 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-serif font-bold text-slate-900 dark:text-white">
                Individual Examination Scores & Instructor Remarks
              </CardTitle>
              <CardDescription className="text-xs">
                Scores recorded across course quizzes, midterms, and lab assignments.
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
              Refresh
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            {isLoadingResults ? (
              <div className="p-12 text-center text-slate-500">
                <RefreshCw className="h-6 w-6 animate-spin mx-auto text-amber-600 mb-2" />
                <p className="text-xs">Loading exam marks...</p>
              </div>
            ) : examResults.length === 0 ? (
              <div className="p-12 text-center text-slate-400">
                <FileText className="h-10 w-10 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No Continuous Assessment Records</p>
                <p className="text-xs text-slate-500 mt-1">
                  Individual exam scores will be displayed here as course instructors grade midterm and lab evaluations.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Exam Title</th>
                      <th className="py-3 px-4 text-center">Date</th>
                      <th className="py-3 px-4 text-center">Score / Max</th>
                      <th className="py-3 px-4 text-center">Percentage</th>
                      <th className="py-3 px-4">Instructor Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {examResults.map((res) => {
                      const examObj = typeof res.examId === 'object' ? (res.examId as any) : null;
                      const maxMarks = examObj?.maxMarks || 100;
                      const pct = Math.round((res.marksObtained / maxMarks) * 100);

                      return (
                        <tr key={res.id || res._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                          <td className="py-3 px-4">
                            <p className="font-semibold text-slate-900 dark:text-slate-100">{examObj?.title || 'Examination'}</p>
                            {examObj?.description && (
                              <p className="text-[11px] text-slate-500 truncate max-w-xs">{examObj.description}</p>
                            )}
                          </td>
                          <td className="py-3 px-4 text-center text-slate-500">
                            {examObj?.examDate ? new Date(examObj.examDate).toLocaleDateString() : 'N/A'}
                          </td>
                          <td className="py-3 px-4 text-center font-mono font-semibold text-slate-900 dark:text-white">
                            {res.marksObtained} / {maxMarks}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full font-bold font-mono text-[10px] border ${
                                pct >= 80
                                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300'
                                  : pct >= 60
                                  ? 'bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-950/60 dark:text-sky-300'
                                  : pct >= 50
                                  ? 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300'
                                  : 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300'
                              }`}
                            >
                              {pct}%
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-400 italic">
                            {res.remarks || 'Satisfactory performance'}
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

      {/* 
        Official Signature Block for Printed Transcripts 
      */}
      <div className="hidden print:block pt-12 border-t-2 border-slate-900 text-xs text-slate-800">
        <div className="flex justify-between items-end">
          <div className="space-y-1">
            <p className="font-bold uppercase tracking-wider text-slate-950 font-serif">Riphah International University</p>
            <p>Verification Code: {`RIU-TR-${currentCgpa.toFixed(2)}-${(user?.identifier || 'STD').toUpperCase()}`}</p>
            <p className="text-[10px] text-slate-600">This official transcript is computer-generated and verified by the Registrar.</p>
          </div>
          <div className="text-center space-y-1">
            <div className="border-b border-slate-800 w-52 mb-2" />
            <p className="font-serif font-bold text-slate-900">Controller of Examinations</p>
            <p className="text-[10px] text-slate-600">Riphah International University</p>
          </div>
        </div>
      </div>
    </div>
  );
};
