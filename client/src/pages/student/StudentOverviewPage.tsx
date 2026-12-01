import React from 'react';
import { useAuthStore } from '../../store/useAuthStore.js';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/card.js';
import { Badge } from '../../components/ui/badge.js';
import { Button } from '../../components/ui/button.js';
import { ArrowRight, BookOpen, BrainCircuit, FileText, FolderGit2, Award, CreditCard, Calendar, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { RiphahLogo } from '../../components/common/RiphahLogo.js';

export const StudentOverviewPage: React.FC = () => {
  const { user } = useAuthStore();

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* 
        Unified Riphah Navy Blue Hero Welcome Header
        2-Column Split: Left = Student Greeting & Stats | Right = Framed Portrait
      */}
      <div className="relative overflow-hidden rounded-3xl border border-amber-400/35 bg-gradient-to-br from-[#071D40] via-[#0B2A5B] to-[#05162E] text-white shadow-2xl p-6 sm:p-8">
        {/* Soft Ambient Gold Glow */}
        <div className="absolute -top-16 -right-16 w-60 h-60 bg-amber-400/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Left Column: Greeting & Student Info */}
          <div className="md:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <RiphahLogo variant="icon" size="sm" />
              <Badge variant="outline" className="text-amber-300 border-amber-400/40 bg-slate-900/60 font-serif">
                🎓 Riphah Student Portal
              </Badge>
              <Badge className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-semibold">
                Active Student
              </Badge>
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-black tracking-tight text-white">
                Welcome, <span className="text-[#F5B727]">{user?.firstName} {user?.lastName}</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-200 mt-1 font-serif italic">
                "Learning Today, Leading Tomorrow."
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-200 pt-1">
              <div className="bg-black/35 px-3 py-1.5 rounded-xl border border-white/10 flex items-center gap-2">
                <span className="text-slate-400">Student ID:</span>
                <code className="font-mono text-amber-300 font-bold">{user?.identifier || 'RIU-STD-2026'}</code>
              </div>
              <div className="bg-black/35 px-3 py-1.5 rounded-xl border border-white/10 flex items-center gap-2">
                <span className="text-slate-400">Campus Email:</span>
                <span className="font-mono text-slate-200">{user?.email}</span>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-2.5">
              <Link to="/student/submit-proposal">
                <Button size="sm" className="bg-[#F5B727] hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 border-none transition-all duration-300 hover:scale-105">
                  <BrainCircuit className="h-3.5 w-3.5" /> Submit FYP Proposal
                </Button>
              </Link>
              <Link to="/supervisors">
                <Button size="sm" variant="outline" className="bg-white/10 hover:bg-white/20 text-white border-white/25 text-xs">
                  Browse Supervisors
                </Button>
              </Link>
              <Link to="/student/courses">
                <Button size="sm" variant="ghost" className="text-slate-200 hover:text-white hover:bg-white/10 text-xs">
                  My LMS Courses
                </Button>
              </Link>
            </div>
          </div>

          {/* Right Column: Framed Portrait Banner */}
          <div className="md:col-span-4 flex justify-center md:justify-end">
            <div className="relative group w-full max-w-[280px]">
              <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-amber-400/30 to-amber-500/10 blur-md opacity-75 group-hover:opacity-100 transition duration-300 pointer-events-none" />
              <div className="relative overflow-hidden rounded-2xl border-2 border-amber-400/50 shadow-xl bg-[#071D40] aspect-[4/3] transition-all duration-500 ease-out group-hover:scale-[1.03]">
                <img
                  src="/images/riphah-hero.png"
                  alt="Riphah University Student"
                  className="w-full h-full object-cover object-top opacity-100"
                />
                <div className="absolute bottom-2 left-2 right-2 rounded-lg bg-slate-950/80 backdrop-blur-md border border-amber-400/30 px-2 py-1 text-center">
                  <span className="text-[10px] font-serif font-bold text-amber-300">Riphah International University</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Upgraded Dashboard Action Hub Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card className="border-amber-200/50 shadow-sm dark:border-slate-800 riphah-glass hover:shadow-xl hover:border-amber-400/70 transition-all duration-300 hover:-translate-y-1">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2 text-slate-900 dark:text-white font-serif">
                <BrainCircuit className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                AI Supervisor Matching
              </CardTitle>
              <Badge className="bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300 border-none text-[10px]">
                Active Lock
              </Badge>
            </div>
            <CardDescription className="text-xs">
              FYP Proposal Authoring & Compatibility
            </CardDescription>
          </CardHeader>
          <CardContent className="text-xs text-slate-600 dark:text-slate-400 space-y-3">
            <p>
              Submit your project abstract for AI suitability analysis, keyword extraction, and matching with eligible faculty mentors.
            </p>
            <div className="flex gap-2">
              <Link to="/student/submit-proposal" className="flex-1">
                <Button size="sm" className="w-full bg-[#F5B727] hover:bg-amber-400 text-slate-950 font-bold text-xs">
                  Submit <ArrowRight className="h-3 w-3 ml-1" />
                </Button>
              </Link>
              <Link to="/student/my-proposals" className="flex-1">
                <Button size="sm" variant="outline" className="w-full text-xs">
                  <FileText className="h-3 w-3 mr-1" /> My List
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm dark:border-slate-800 hover:shadow-xl hover:border-amber-400/70 transition-all duration-300 hover:-translate-y-1">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2 text-slate-900 dark:text-white font-serif">
                <FolderGit2 className="h-5 w-5 text-sky-600 dark:text-sky-400" />
                Project Workspace
              </CardTitle>
              <Badge className="bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-300 border-none text-[10px]">
                Milestones
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Sprint Tasks, Deliverables & Meetings
            </CardDescription>
          </CardHeader>
          <CardContent className="text-xs text-slate-600 dark:text-slate-400 space-y-3">
            <p>
              Track approved FYP sprint milestones, upload deliverable submission links, receive supervisor feedback, and join scheduled syncs.
            </p>
            <Link to="/student/workspace">
              <Button size="sm" variant="outline" className="w-full border-sky-300 text-sky-900 hover:bg-sky-50 dark:border-sky-800 dark:text-sky-300 dark:hover:bg-sky-950 text-xs font-semibold">
                Open Workspace <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm dark:border-slate-800 hover:shadow-xl hover:border-amber-400/70 transition-all duration-300 hover:-translate-y-1">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2 text-slate-900 dark:text-white font-serif">
                <BookOpen className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                Academic LMS & Courses
              </CardTitle>
              <Badge className="bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300 border-none text-[10px]">
                Semester LMS
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Lecture Slides, Notes & Videos
            </CardDescription>
          </CardHeader>
          <CardContent className="text-xs text-slate-600 dark:text-slate-400 space-y-3">
            <p>
              Explore registered semester courses, download teacher-uploaded lecture slides and study materials, and access reference video links.
            </p>
            <Link to="/student/courses">
              <Button size="sm" variant="outline" className="w-full border-emerald-300 text-emerald-900 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-950 text-xs font-semibold">
                View My Courses <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Quick Navigation Footer */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link to="/student/cgpa-tracker" className="block">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md hover:border-amber-400/50 transition-all duration-300 hover:-translate-y-0.5 dark:border-slate-800 dark:bg-slate-900 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <TrendingUp className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100 font-serif">CGPA Tracker & Simulator</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Target GPA & What-If tools</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </div>
        </Link>

        <Link to="/student/transcript" className="block">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md hover:border-amber-400/50 transition-all duration-300 hover:-translate-y-0.5 dark:border-slate-800 dark:bg-slate-900 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Award className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100 font-serif">Official Transcript</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Semester grades & PDF print</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </div>
        </Link>

        <Link to="/student/fees" className="block">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md hover:border-amber-400/50 transition-all duration-300 hover:-translate-y-0.5 dark:border-slate-800 dark:bg-slate-900 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CreditCard className="h-5 w-5 text-sky-600 dark:text-sky-400" />
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100 font-serif">Fee Ledger & Challans</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Bank deposit voucher & dues</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </div>
        </Link>

        <Link to="/calendar" className="block">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md hover:border-amber-400/50 transition-all duration-300 hover:-translate-y-0.5 dark:border-slate-800 dark:bg-slate-900 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100 font-serif">Academic Calendar</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Exams, to-dos & meetings</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </div>
        </Link>
      </div>
    </div>
  );
};
