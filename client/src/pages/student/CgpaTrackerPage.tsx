import React, { useState, useMemo, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { examinationService } from '../../services/examinationService.js';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  TrendingUp,
  RefreshCw,
  Calculator,
  Plus,
  Trash2,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Sliders,
  Check,
  HelpCircle
} from 'lucide-react';
import { RiphahLogo } from '../../components/common/RiphahLogo.js';

interface SimulatedCourse {
  id: string;
  code: string;
  name: string;
  credits: number;
  gradeGpa: number;
  marks?: number;
}

const GRADE_OPTIONS = [
  { letter: 'A (4.00)', gpa: 4.0 },
  { letter: 'A- (3.70)', gpa: 3.7 },
  { letter: 'B+ (3.30)', gpa: 3.3 },
  { letter: 'B (3.00)', gpa: 3.0 },
  { letter: 'B- (2.70)', gpa: 2.7 },
  { letter: 'C+ (2.50)', gpa: 2.5 },
  { letter: 'C+ (2.30)', gpa: 2.3 },
  { letter: 'C (2.00)', gpa: 2.0 },
  { letter: 'C- (1.70)', gpa: 1.7 },
  { letter: 'D (1.00)', gpa: 1.0 },
  { letter: 'F (0.00)', gpa: 0.0 },
];

export const getNearestGradeLetter = (gpa: number): string => {
  if (gpa >= 4.0) return 'A';
  if (gpa >= 3.7) return 'A-';
  if (gpa >= 3.3) return 'B+';
  if (gpa >= 3.0) return 'B';
  if (gpa >= 2.7) return 'B-';
  if (gpa >= 2.3) return 'C+';
  if (gpa >= 2.0) return 'C';
  if (gpa >= 1.7) return 'C-';
  if (gpa >= 1.0) return 'D';
  return 'F';
};

export const CgpaTrackerPage: React.FC = () => {
  const [expandedSemester, setExpandedSemester] = useState<string | null>(null);

  // Target What-If Simulator States
  const [targetCgpa, setTargetCgpa] = useState<number>(3.8);
  const [upcomingCredits, setUpcomingCredits] = useState<number>(15);

  // Semester Persistence States
  const [semesterName, setSemesterName] = useState<string>('Semester No 1 (Fall 2024)');
  const [semesterNumber, setSemesterNumber] = useState<number>(1);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveFeedback, setSaveFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Planned Course-by-Course Simulator States
  const [simulatedCourses, setSimulatedCourses] = useState<SimulatedCourse[]>([
    { id: '1', code: 'CS-301', name: 'Software Project Management', credits: 3, gradeGpa: 4.0, marks: 88 },
    { id: '2', code: 'CS-302', name: 'Information Security', credits: 3, gradeGpa: 3.7, marks: 82 },
    { id: '3', code: 'CS-303', name: 'Cloud Computing Architecture', credits: 3, gradeGpa: 3.7, marks: 83 },
    { id: '4', code: 'CS-304', name: 'Mobile Application Development', credits: 3, gradeGpa: 4.0, marks: 90 },
    { id: '5', code: 'CS-305', name: 'Professional Ethics in Computing', credits: 3, gradeGpa: 4.0, marks: 92 },
  ]);

  // Query live transcript data
  const {
    data: transcript,
    isLoading,
    isRefetching,
    refetch,
  } = useQuery({
    queryKey: ['my-transcript'],
    queryFn: () => examinationService.getMyTranscript(),
  });

  const currentCgpa = transcript?.overallCgpa ?? transcript?.cgpa ?? 0.0;
  const totalEarnedCredits = transcript?.totalEarnedCredits ?? transcript?.totalCreditsEarned ?? 0;
  const totalAttemptedCredits = transcript?.totalCreditsAttempted ?? totalEarnedCredits;
  const completedSemesters = transcript?.semesters || [];
  const latestSemester = completedSemesters.length > 0 ? completedSemesters[completedSemesters.length - 1] : null;

  // Auto-align semester name with completedSemesters count on load
  useEffect(() => {
    if (completedSemesters.length > 0) {
      const nextNum = completedSemesters.length + 1;
      setSemesterNumber(nextNum);
      setSemesterName(`Semester No ${nextNum} (${new Date().getFullYear()})`);
    } else {
      setSemesterNumber(1);
      setSemesterName('Semester No 1 (Fall 2024)');
    }
  }, [completedSemesters.length]);

  // Toggle semester expansion
  const toggleSemester = (semId: string) => {
    setExpandedSemester((prev) => (prev === semId ? null : semId));
  };

  // What-If Math 1: Required SGPA to hit target CGPA
  const requiredSgpaAnalysis = useMemo(() => {
    if (upcomingCredits <= 0) return { requiredSgpa: 0, isPossible: false, delta: 0 };
    const currentQualityPoints = currentCgpa * totalAttemptedCredits;
    const targetTotalCredits = totalAttemptedCredits + upcomingCredits;
    const requiredTotalQualityPoints = targetCgpa * targetTotalCredits;
    const neededPoints = requiredTotalQualityPoints - currentQualityPoints;
    const rawReq = neededPoints / upcomingCredits;
    const requiredSgpa = Math.round(rawReq * 100) / 100;
    const isPossible = requiredSgpa >= 0.0 && requiredSgpa <= 4.0;
    const delta = Math.round((targetCgpa - currentCgpa) * 100) / 100;

    return { requiredSgpa, isPossible, delta };
  }, [currentCgpa, totalAttemptedCredits, targetCgpa, upcomingCredits]);

  // What-If Math 2: Course-by-Course Simulated Results
  const simulationResults = useMemo(() => {
    let simQualityPoints = 0;
    let simCredits = 0;

    for (const c of simulatedCourses) {
      simQualityPoints += c.gradeGpa * c.credits;
      simCredits += c.credits;
    }

    const simSgpa = simCredits > 0 ? Math.round((simQualityPoints / simCredits) * 100) / 100 : 0.0;

    const newTotalCredits = totalAttemptedCredits + simCredits;
    const newTotalQualityPoints = currentCgpa * totalAttemptedCredits + simQualityPoints;
    const newProjectedCgpa =
      newTotalCredits > 0 ? Math.round((newTotalQualityPoints / newTotalCredits) * 100) / 100 : currentCgpa;
    const cgpaGain = Math.round((newProjectedCgpa - currentCgpa) * 100) / 100;

    return {
      simSgpa,
      simCredits,
      newProjectedCgpa,
      cgpaGain,
    };
  }, [simulatedCourses, currentCgpa, totalAttemptedCredits]);

  const addSimCourse = () => {
    const newId = String(Date.now());
    const nextIdx = simulatedCourses.length + 1;
    setSimulatedCourses((prev) => [
      ...prev,
      { id: newId, code: `CS-${310 + nextIdx}`, name: `Elective Course ${nextIdx}`, credits: 3, gradeGpa: 3.7 },
    ]);
  };

  const removeSimCourse = (id: string) => {
    setSimulatedCourses((prev) => prev.filter((c) => c.id !== id));
  };

  const updateSimCourse = (id: string, field: keyof SimulatedCourse, value: any) => {
    setSimulatedCourses((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: value } : c))
    );
  };

  // Handle Save Semester Record to Backend
  const handleSaveSemester = async () => {
    if (!semesterName.trim()) {
      setSaveFeedback({ type: 'error', message: 'Please specify a semester name or term label.' });
      return;
    }
    if (simulatedCourses.length === 0) {
      setSaveFeedback({ type: 'error', message: 'Please enter at least one course for this semester.' });
      return;
    }

    try {
      setIsSaving(true);
      setSaveFeedback(null);

      await examinationService.saveSemester({
        semesterName: semesterName.trim(),
        semesterNumber,
        courses: simulatedCourses.map((c, i) => ({
          courseCode: c.code?.trim().toUpperCase() || `CS-${300 + i + 1}`,
          courseTitle: c.name?.trim() || `Course ${i + 1}`,
          creditHours: c.credits,
          gradePoints: c.gradeGpa,
          gradeLetter: getNearestGradeLetter(c.gradeGpa),
          marks: c.marks,
        })),
      });

      setSaveFeedback({
        type: 'success',
        message: `Successfully saved "${semesterName}" with ${simulationResults.simCredits} Credit Hours and SGPA ${simulationResults.simSgpa.toFixed(2)} to your official transcript!`,
      });

      await refetch();
    } catch (err: any) {
      setSaveFeedback({
        type: 'error',
        message: err?.response?.data?.message || err?.message || 'Failed to save semester record.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Handle Delete Semester Record
  const handleDeleteSemester = async (semId: string, name: string) => {
    if (
      !window.confirm(
        `Are you sure you want to delete "${name}" from your transcript? Cumulative CGPA and credit totals will be recalculated immediately.`
      )
    ) {
      return;
    }

    try {
      await examinationService.deleteSemester(semId);
      await refetch();
      setSaveFeedback({
        type: 'success',
        message: `Deleted "${name}" from transcript. Cumulative metrics updated.`,
      });
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to delete semester record');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-12">
      {/* 
        Top Riphah Navy Blue & Gold Header Banner 
      */}
      <div className="relative overflow-hidden rounded-3xl border border-amber-400/35 bg-gradient-to-br from-[#071D40] via-[#0B2A5B] to-[#05162E] text-white shadow-2xl p-6 sm:p-8">
        <div className="absolute -top-16 -right-16 w-60 h-60 bg-amber-400/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <RiphahLogo variant="icon" size="sm" />
              <Badge variant="outline" className="text-amber-300 border-amber-400/40 bg-slate-900/60 font-serif">
                🎓 Academic Performance Engine
              </Badge>
              <Badge className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px]">
                {transcript?.academicStanding || 'Good Standing'}
              </Badge>
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-black tracking-tight text-white">
                CGPA Tracker & <span className="text-[#F5B727]">What-If Simulator</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-200 mt-1 font-serif italic">
                Riphah International University &bull; Student Academic Intelligence Hub
              </p>
            </div>

            <p className="text-xs text-slate-300 max-w-xl">
              Track your semester grade point averages (SGPA), visualize academic growth trends, and simulate future grades to plan your target graduation honors.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isLoading || isRefetching}
              className="bg-white/10 hover:bg-white/20 text-white border-white/25 text-xs flex items-center gap-1.5"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isRefetching ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Link to="/student/transcript">
              <Button
                size="sm"
                className="bg-[#F5B727] hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 border-none transition-all duration-300 hover:scale-105"
              >
                <Award className="h-3.5 w-3.5" />
                <span>Official Transcript</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* 
        Key Performance Indicators (KPI Cards)
      */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* KPI 1: Overall CGPA */}
        <Card className="border-amber-400/40 shadow-sm bg-gradient-to-br from-white via-amber-50/30 to-amber-100/20 dark:from-slate-900 dark:via-slate-900/90 dark:to-amber-950/20 dark:border-amber-500/30 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 font-serif">
                Overall CGPA
              </span>
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <Award className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-3xl sm:text-4xl font-serif font-black text-slate-900 dark:text-white font-mono">
                {currentCgpa > 0 ? currentCgpa.toFixed(2) : '0.00'}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">/ 4.00</span>
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              <Sparkles className="h-3 w-3" />
              <span>{transcript?.academicStanding || 'In Good Standing'}</span>
            </div>
          </CardContent>
        </Card>

        {/* KPI 2: Latest Semester SGPA */}
        <Card className="border-slate-200 shadow-sm dark:border-slate-800 hover:shadow-lg hover:border-amber-400/50 transition-all duration-300 hover:-translate-y-1">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 font-serif">
                Latest SGPA
              </span>
              <div className="p-2 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
                <TrendingUp className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-3xl sm:text-4xl font-serif font-black text-slate-900 dark:text-white font-mono">
                {latestSemester ? latestSemester.sgpa.toFixed(2) : '0.00'}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">/ 4.00</span>
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 truncate">
              {latestSemester?.semester?.name || 'Latest Term'} {latestSemester?.semester?.academicYear || ''}
            </p>
          </CardContent>
        </Card>

        {/* KPI 3: Completed Semesters */}
        <Card className="border-slate-200 shadow-sm dark:border-slate-800 hover:shadow-lg hover:border-amber-400/50 transition-all duration-300 hover:-translate-y-1">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 font-serif">
                Terms Completed
              </span>
              <div className="p-2 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
                <Calendar className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-3xl sm:text-4xl font-serif font-black text-slate-900 dark:text-white font-mono">
                {completedSemesters.length}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Terms</span>
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {transcript?.totalCoursesCompleted ?? 0} Courses Finalized
            </p>
          </CardContent>
        </Card>

        {/* KPI 4: Credit Hours Earned */}
        <Card className="border-slate-200 shadow-sm dark:border-slate-800 hover:shadow-lg hover:border-amber-400/50 transition-all duration-300 hover:-translate-y-1">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 font-serif">
                Earned Credits
              </span>
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <BookOpen className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-3xl sm:text-4xl font-serif font-black text-slate-900 dark:text-white font-mono">
                {totalEarnedCredits}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Credits</span>
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Attempted: {totalAttemptedCredits} Credit Hours
            </p>
          </CardContent>
        </Card>
      </div>

      {/* 
        SGPA Progression & Trend Visualization 
      */}
      <Card className="border-slate-200 shadow-sm dark:border-slate-800">
        <CardHeader className="border-b border-slate-100 dark:border-slate-800/80 pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-lg font-serif font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-amber-500" />
                Semester-by-Semester SGPA Progression
              </CardTitle>
              <CardDescription className="text-xs">
                Term-wise performance progression plotted against HEC Academic Honors threshold (3.50)
              </CardDescription>
            </div>
            <Badge variant="outline" className="border-amber-400/40 text-amber-700 dark:text-amber-300 bg-amber-50/50 dark:bg-amber-950/30 text-xs w-fit">
              Weighted Grade Points
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          {completedSemesters.length === 0 ? (
            <div className="p-12 text-center text-slate-400">
              <HelpCircle className="h-10 w-10 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No Semester History Recorded</p>
              <p className="text-xs text-slate-500 mt-1">Once course instructors finalize term marks, your progression chart will appear here.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Graphical Bar Visualization */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                {completedSemesters.map((sem, idx) => {
                  const sgpa = sem.sgpa;
                  const pct = Math.min(100, Math.round((sgpa / 4.0) * 100));
                  const isHonor = sgpa >= 3.5;

                  return (
                    <div
                      key={sem.semester?._id || idx}
                      className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-900/60 space-y-3 relative overflow-hidden"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-200 font-serif">
                          {sem.semester?.name ? `${sem.semester.name} '${sem.semester.academicYear?.slice(-2)}` : `Sem ${idx + 1}`}
                        </span>
                        <Badge
                          className={`text-[10px] font-mono px-2 py-0.5 border ${
                            isHonor
                              ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-400/40'
                              : 'bg-sky-500/20 text-sky-800 dark:text-sky-300 border-sky-400/40'
                          }`}
                        >
                          SGPA: {sgpa.toFixed(2)}
                        </Badge>
                      </div>

                      {/* Visual Height / Meter Bar */}
                      <div className="h-3 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden p-0.5">
                        <div
                          className={`h-full rounded-full transition-all duration-1000 ${
                            isHonor
                              ? 'bg-gradient-to-r from-amber-400 to-[#F5B727]'
                              : 'bg-gradient-to-r from-sky-500 to-indigo-600'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                        <span>{sem.courses?.length || 0} Courses</span>
                        <span>{sem.totalCredits} Credit Hours</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Benchmarks Footnote */}
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    <span>≥ 3.50 Dean's Honors Benchmark</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
                    <span>≥ 3.00 Good Academic Standing</span>
                  </span>
                </div>
                <span className="font-mono text-[11px]">System CGPA: {currentCgpa.toFixed(2)}</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 
        Interactive "Target CGPA & What-If Calculator" Section
      */}
      <Card className="border-amber-400/40 shadow-md riphah-glass overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-amber-500/10 via-slate-50 to-transparent dark:from-amber-950/20 dark:via-slate-900 dark:to-transparent border-b border-amber-300/30 dark:border-amber-500/20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-lg font-serif font-bold text-slate-900 dark:text-amber-200 flex items-center gap-2">
                <Calculator className="h-5 w-5 text-amber-500" />
                Target CGPA & What-If Simulator
              </CardTitle>
              <CardDescription className="text-xs">
                Simulate upcoming semester grades and calculate the exact SGPA needed to graduate with high honors.
              </CardDescription>
            </div>
            <Badge className="bg-[#F5B727] text-slate-950 font-bold text-xs border-none w-fit">
              Interactive Simulator
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="p-6 space-y-6">
          {/* Mode 1: Fast Target What-If Engine */}
          <div className="p-5 rounded-2xl border border-amber-300/40 bg-white/70 dark:bg-slate-900/60 dark:border-amber-500/25 space-y-4">
            <h3 className="font-serif font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Sliders className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              Mode A: Required SGPA Target Analyzer
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Desired Target CGPA (Max 4.00)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="1.0"
                  max="4.0"
                  value={targetCgpa}
                  onChange={(e) => setTargetCgpa(parseFloat(e.target.value) || 0)}
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-sm font-mono font-bold dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Upcoming Semester Credit Hours
                </label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={upcomingCredits}
                  onChange={(e) => setUpcomingCredits(parseInt(e.target.value, 10) || 0)}
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-sm font-mono font-bold dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Required SGPA in Next Term
                </label>
                <div
                  className={`p-2.5 rounded-xl border font-mono font-bold text-base flex items-center justify-between ${
                    requiredSgpaAnalysis.isPossible
                      ? 'bg-emerald-50 text-emerald-900 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-700'
                      : 'bg-rose-50 text-rose-900 border-rose-300 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-700'
                  }`}
                >
                  <span>{requiredSgpaAnalysis.requiredSgpa.toFixed(2)}</span>
                  <span className="text-xs font-sans font-normal">
                    {requiredSgpaAnalysis.isPossible ? 'Attainable' : 'Exceeds 4.00'}
                  </span>
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400">
              {requiredSgpaAnalysis.isPossible ? (
                <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                  ✓ To raise your CGPA from {currentCgpa.toFixed(2)} to {targetCgpa.toFixed(2)} (+{requiredSgpaAnalysis.delta.toFixed(2)}), you must achieve an average SGPA of {requiredSgpaAnalysis.requiredSgpa.toFixed(2)} in your next {upcomingCredits} credits.
                </span>
              ) : (
                <span className="text-rose-600 dark:text-rose-400 font-medium">
                  ⚠ A target CGPA of {targetCgpa.toFixed(2)} requires an SGPA of {requiredSgpaAnalysis.requiredSgpa.toFixed(2)}, which is mathematically impossible in a single 15-credit term. Set a multi-term milestone or take additional credit hours.
                </span>
              )}
            </p>
          </div>

          {/* Mode 2: Course-by-Course Planned Simulator & Semester Recorder */}
          <div className="space-y-4 pt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-serif font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  Mode B: Semester Course & Grade Entry (Calculate & Save to Transcript)
                </h3>
                <p className="text-xs text-slate-500">
                  Enter your semester courses, credit hours, and grades to compute SGPA and save this semester into your cumulative transcript history.
                </p>
              </div>
              <Button size="sm" onClick={addSimCourse} variant="outline" className="text-xs flex items-center gap-1 shrink-0">
                <Plus className="h-3.5 w-3.5" /> Add Course
              </Button>
            </div>

            {/* Save Feedback Banner */}
            {saveFeedback && (
              <div
                className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-2 animate-fade-in ${
                  saveFeedback.type === 'success'
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-700'
                    : 'bg-rose-50 text-rose-900 border-rose-300 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  {saveFeedback.type === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  ) : (
                    <span className="font-bold text-rose-600">✕</span>
                  )}
                  <span>{saveFeedback.message}</span>
                </div>
                <button
                  onClick={() => setSaveFeedback(null)}
                  className="text-xs text-slate-400 hover:text-slate-600 font-bold p-1"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Semester Metadata Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60">
              <div className="sm:col-span-8">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1 font-serif">
                  Semester Label / Term Name:
                </label>
                <input
                  type="text"
                  value={semesterName}
                  onChange={(e) => setSemesterName(e.target.value)}
                  placeholder="e.g. Semester No 1 (Fall 2024) or Semester No 5 (Fall 2026)"
                  className="w-full rounded-xl border border-slate-300 p-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1 font-serif">
                  Semester Number:
                </label>
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={semesterNumber}
                  onChange={(e) => setSemesterNumber(parseInt(e.target.value, 10) || 1)}
                  className="w-full rounded-xl border border-slate-300 p-2 text-xs font-mono font-bold dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-2.5 px-3 w-32">Course Code</th>
                    <th className="py-2.5 px-3">Course Title</th>
                    <th className="py-2.5 px-3 text-center w-28">Credit Hours</th>
                    <th className="py-2.5 px-3 text-center min-w-[210px]">Grade & Decimal Points</th>
                    <th className="py-2.5 px-3 text-center w-28">Quality Points</th>
                    <th className="py-2.5 px-3 text-center w-12">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {simulatedCourses.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                      <td className="py-2 px-3">
                        <input
                          type="text"
                          value={c.code}
                          onChange={(e) => updateSimCourse(c.id, 'code', e.target.value)}
                          placeholder="e.g. CS-101"
                          className="w-full rounded-lg border border-slate-300 p-1.5 text-xs font-mono font-bold uppercase dark:border-slate-700 dark:bg-slate-800 dark:text-sky-300"
                        />
                      </td>
                      <td className="py-2 px-3">
                        <input
                          type="text"
                          value={c.name}
                          onChange={(e) => updateSimCourse(c.id, 'name', e.target.value)}
                          placeholder="Course Title"
                          className="w-full rounded-lg border border-slate-300 p-1.5 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        />
                      </td>
                      <td className="py-2 px-3 text-center">
                        <select
                          value={c.credits}
                          onChange={(e) => updateSimCourse(c.id, 'credits', parseInt(e.target.value, 10))}
                          className="rounded-lg border border-slate-300 p-1.5 text-xs text-center font-mono dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        >
                          <option value={1}>1 Cr</option>
                          <option value={2}>2 Cr</option>
                          <option value={3}>3 Cr</option>
                          <option value={4}>4 Cr</option>
                          <option value={5}>5 Cr</option>
                          <option value={6}>6 Cr</option>
                        </select>
                      </td>
                      <td className="py-2 px-3 text-center">
                        <div className="flex items-center gap-1.5 justify-center">
                          <select
                            value={GRADE_OPTIONS.some((opt) => opt.gpa === c.gradeGpa) ? c.gradeGpa : 'custom'}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val === 'custom') return;
                              updateSimCourse(c.id, 'gradeGpa', isNaN(parseFloat(val)) ? 0.0 : parseFloat(val));
                            }}
                            className="rounded-lg border border-slate-300 p-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800 dark:text-white max-w-[130px]"
                          >
                            {GRADE_OPTIONS.map((opt) => (
                              <option key={opt.letter} value={opt.gpa}>
                                {opt.letter}
                              </option>
                            ))}
                            <option value="custom">Custom (Decimal)</option>
                          </select>
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              max="4"
                              value={c.gradeGpa}
                              onChange={(e) => {
                                const val = parseFloat(e.target.value);
                                updateSimCourse(c.id, 'gradeGpa', isNaN(val) ? 0.0 : Math.max(0, Math.min(4.0, val)));
                              }}
                              className="w-16 rounded-lg border border-amber-300/80 bg-amber-50/50 p-1.5 text-center font-mono font-bold text-xs text-amber-950 dark:border-amber-500/40 dark:bg-slate-800 dark:text-amber-300 shadow-inner"
                              title="Enter exact fractional grade points (e.g. 2.40, 2.50)"
                            />
                            <span className="text-[10px] text-slate-400 font-mono font-semibold">GPA</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-2 px-3 text-center font-mono font-bold text-slate-800 dark:text-amber-300">
                        {(c.gradeGpa * c.credits).toFixed(2)} QP
                      </td>
                      <td className="py-2 px-3 text-center">
                        <button
                          onClick={() => removeSimCourse(c.id)}
                          className="text-slate-400 hover:text-rose-600 p-1 rounded transition-colors"
                          title="Remove course"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Simulation Results & Save Outcome Strip */}
            <div className="rounded-2xl bg-gradient-to-r from-[#071D40] via-[#0B2A5B] to-[#071D40] text-white p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-lg border border-amber-400/30">
              <div className="space-y-1">
                <p className="text-xs text-amber-300 font-serif font-bold uppercase tracking-wider">
                  Calculated Outcome for {semesterName}
                </p>
                <div className="flex flex-wrap items-baseline gap-4 text-sm">
                  <span>
                    Semester SGPA: <strong className="font-mono text-white text-base">{simulationResults.simSgpa.toFixed(2)}</strong> ({simulationResults.simCredits} credits)
                  </span>
                  <span>•</span>
                  <span>
                    Projected New CGPA:{' '}
                    <strong className="font-mono text-[#F5B727] text-lg">{simulationResults.newProjectedCgpa.toFixed(2)}</strong>
                  </span>
                  <Badge
                    className={`text-xs px-2.5 py-0.5 font-bold ${
                      simulationResults.cgpaGain >= 0
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-rose-500 text-white'
                    }`}
                  >
                    {simulationResults.cgpaGain >= 0 ? `+${simulationResults.cgpaGain.toFixed(2)} CGPA Gain` : `${simulationResults.cgpaGain.toFixed(2)} Impact`}
                  </Badge>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Button
                  onClick={handleSaveSemester}
                  disabled={isSaving || simulatedCourses.length === 0}
                  className="bg-[#F5B727] hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/25 border-none px-4 py-2.5 transition-all duration-300 hover:scale-105"
                >
                  {isSaving ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      <span>Saving Semester...</span>
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Save Semester Result</span>
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 
        Semester-by-Semester Interactive Breakdown
      */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-serif font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-amber-500" />
              Detailed Semester History & Completed Courses
            </h2>
            <p className="text-xs text-slate-500">
              Click any semester to view individual course marks, grades, and quality points. Use the trash icon to remove or re-record a term.
            </p>
          </div>
          <Badge variant="outline" className="text-xs bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300 font-serif">
            {completedSemesters.length} Semesters Recorded
          </Badge>
        </div>

        {completedSemesters.length === 0 ? (
          <Card className="border border-dashed border-slate-300 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
            <CardContent className="p-12 text-center space-y-3">
              <div className="h-12 w-12 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center mx-auto">
                <Award className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold font-serif text-slate-900 dark:text-white">0 Semesters Recorded Yet</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                Enter your semester courses above, specify your Semester Number (e.g. Semester 1), and click <strong>"Save Semester Result"</strong> to record your grades and start tracking your multi-semester CGPA!
              </p>
            </CardContent>
          </Card>
        ) : (
          completedSemesters.map((sem, sIdx) => {
            const semIdentifier = sem.id || sem._id || sem.semesterId || String(sIdx);
            const isExpanded = expandedSemester === semIdentifier;
            const displayName = sem.semesterName || sem.semester?.name || `Semester ${sIdx + 1}`;

            return (
              <Card
                key={semIdentifier}
                className="border border-slate-200/90 shadow-sm dark:border-slate-800 overflow-hidden transition-all duration-200"
              >
                <div
                  onClick={() => toggleSemester(semIdentifier)}
                  className="cursor-pointer p-4 bg-slate-50/80 hover:bg-slate-100/80 dark:bg-slate-900/80 dark:hover:bg-slate-850 flex items-center justify-between transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-sm font-serif">
                      {sIdx + 1}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold font-serif text-slate-900 dark:text-white">
                        {displayName} {sem.academicYear || sem.semester?.academicYear || ''}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {sem.courses?.length || 0} Courses &bull; {sem.totalCredits || sem.semesterCredits || 0} Credits Attempted &bull; {sem.earnedCredits || sem.totalCredits || 0} Credits Earned
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">
                        Term SGPA
                      </span>
                      <span className="font-mono font-bold text-base text-slate-900 dark:text-amber-300">
                        {sem.sgpa.toFixed(2)}
                      </span>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteSemester(semIdentifier, displayName);
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                      title="Delete this semester record"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>

                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-slate-400" />
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="p-0 border-t border-slate-200 dark:border-slate-800">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-100/50 dark:bg-slate-850 text-slate-600 dark:text-slate-400 font-semibold uppercase tracking-wider">
                          <tr>
                            <th className="py-2.5 px-4">Course Code</th>
                            <th className="py-2.5 px-4">Title</th>
                            <th className="py-2.5 px-4 text-center">Credits</th>
                            <th className="py-2.5 px-4 text-center">Score %</th>
                            <th className="py-2.5 px-4 text-center">Grade</th>
                            <th className="py-2.5 px-4 text-center">GPA</th>
                            <th className="py-2.5 px-4 text-center">Quality Points</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                          {sem.courses.map((course, cIdx) => (
                            <tr
                              key={course.gradeId || course.courseCode || course.code || cIdx}
                              className="hover:bg-slate-50/40 dark:hover:bg-slate-800/30"
                            >
                              <td className="py-3 px-4 font-mono font-bold text-sky-700 dark:text-sky-400">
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
                                <Badge variant="outline" className="font-bold text-[10px]">
                                  {course.gradeLetter}
                                </Badge>
                              </td>
                              <td className="py-3 px-4 text-center font-mono">{(course.gradePoints || course.gpa || 0).toFixed(2)}</td>
                              <td className="py-3 px-4 text-center font-mono font-bold text-slate-900 dark:text-amber-300">
                                {(course.qualityPoints || (course.gradePoints || course.gpa || 0) * course.creditHours).toFixed(2)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot className="bg-slate-50/80 dark:bg-slate-850/80 font-bold text-slate-700 dark:text-slate-200 border-t border-slate-200 dark:border-slate-800">
                          <tr>
                            <td colSpan={2} className="py-3 px-4 text-right">
                              Semester Total Credits:
                            </td>
                            <td className="py-3 px-4 text-center font-mono">{sem.totalCredits || sem.semesterCredits || 0}</td>
                            <td colSpan={3} className="py-3 px-4 text-right">
                              Term SGPA:
                            </td>
                            <td className="py-3 px-4 text-center font-mono text-amber-600 dark:text-amber-400">
                              {sem.sgpa.toFixed(2)}
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                )}
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
};
