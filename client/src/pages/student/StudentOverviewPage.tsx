import React from 'react';
import { useAuthStore } from '../../store/useAuthStore.js';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/card.js';
import { Badge } from '../../components/ui/badge.js';
import { ShieldCheck, UserCheck, ArrowRight, BookOpen, Users, BrainCircuit, FileText, FolderGit2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export const StudentOverviewPage: React.FC = () => {
  const { user } = useAuthStore();

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-sky-800 to-indigo-900 p-6 sm:p-8 text-white shadow-lg">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <Badge variant="outline" className="text-sky-200 border-sky-400/40 bg-sky-950/40 mb-2">
              🎓 Authenticated Student Session
            </Badge>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome, {user?.firstName} {user?.lastName}
            </h1>
            <p className="text-xs sm:text-sm text-sky-200">
              Student ID: <code className="font-mono bg-sky-950/60 px-1.5 py-0.5 rounded">{user?.identifier || 'N/A'}</code> | Email: {user?.email}
            </p>
          </div>
          <div className="rounded-xl bg-white/10 p-4 border border-white/10 text-right">
            <span className="text-[11px] text-sky-200">Role Authorization</span>
            <p className="text-sm font-bold text-white">STUDENT (Verified)</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card className="border-sky-100 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2 text-slate-800">
              <UserCheck className="h-5 w-5 text-sky-600" />
              Authentication & RBAC
            </CardTitle>
            <CardDescription className="text-xs">
              Step 2 Verification Status
            </CardDescription>
          </CardHeader>
          <CardContent className="text-xs text-slate-600 space-y-2">
            <p className="text-emerald-700 font-semibold flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Role Guard: Student Access Granted
            </p>
            <p>Access Token: In-memory secure JWT</p>
            <p>Refresh Token: HttpOnly SameSite cookie</p>
          </CardContent>
        </Card>

        <Card className="border-sky-200 shadow-sm hover:border-sky-400 transition-all">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2 text-slate-800">
                <Users className="h-5 w-5 text-sky-600" />
                Faculty Supervisor Directory
              </CardTitle>
              <Badge className="bg-sky-100 text-sky-800 border-none text-[10px]">
                Step 4 Active
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Explore Available Research Mentors
            </CardDescription>
          </CardHeader>
          <CardContent className="text-xs text-slate-600 space-y-3">
            <p>
              Browse faculty specializations, verified scholarly publications, and current supervision intake capacities.
            </p>
            <Link to="/supervisors">
              <button className="w-full py-2 px-3 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold flex items-center justify-center gap-1.5 transition-colors">
                Browse Directory <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </Link>
          </CardContent>
        </Card>

        <Card className="border-sky-200 shadow-sm hover:border-sky-400 transition-all">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2 text-slate-800">
                <BrainCircuit className="h-5 w-5 text-sky-600" />
                AI Supervisor Matching
              </CardTitle>
              <Badge className="bg-emerald-100 text-emerald-800 border-none text-[10px]">
                Step 5 Active
              </Badge>
            </div>
            <CardDescription className="text-xs">
              FYP Proposal Authoring & Matching
            </CardDescription>
          </CardHeader>
          <CardContent className="text-xs text-slate-600 space-y-3">
            <p>
              Submit your FYP proposal with real-time AI suitability analysis and track supervisor reviews under Single Active Lock.
            </p>
            <div className="flex gap-2">
              <Link to="/student/submit-proposal" className="flex-1">
                <button className="w-full py-2 px-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold flex items-center justify-center gap-1 transition-colors text-xs">
                  Submit <ArrowRight className="h-3 w-3" />
                </button>
              </Link>
              <Link to="/student/my-proposals" className="flex-1">
                <button className="w-full py-2 px-2.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold flex items-center justify-center gap-1 transition-colors text-xs">
                  <FileText className="h-3 w-3" /> My List
                </button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card className="border-indigo-200 shadow-sm hover:border-indigo-400 transition-all">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2 text-slate-800">
                <FolderGit2 className="h-5 w-5 text-indigo-600" />
                Project Workspace & Milestones
              </CardTitle>
              <Badge className="bg-indigo-100 text-indigo-800 border-none text-[10px]">
                Step 6 Active
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Sprint Tasks, Deliverables & Syncs
            </CardDescription>
          </CardHeader>
          <CardContent className="text-xs text-slate-600 space-y-3">
            <p>
              Track your assigned FYP milestones, upload deliverable submission links, receive teacher reviews, and join scheduled sync meetings.
            </p>
            <Link to="/student/workspace">
              <button className="w-full py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center justify-center gap-1.5 transition-colors text-xs">
                Open My Workspace <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </Link>
          </CardContent>
        </Card>

        <Card className="border-sky-200 shadow-sm hover:border-sky-400 transition-all">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2 text-slate-800">
                <BookOpen className="h-5 w-5 text-sky-600" />
                Academic LMS & Courses
              </CardTitle>
              <Badge className="bg-sky-100 text-sky-800 border-none text-[10px]">
                Step 7 Active
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Courses, Lecture Slides & Materials
            </CardDescription>
          </CardHeader>
          <CardContent className="text-xs text-slate-600 space-y-3">
            <p>
              Browse active degree courses, register for semester offerings, and access lecture slides, PDFs, and video lectures.
            </p>
            <Link to="/student/courses">
              <button className="w-full py-2 px-3 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold flex items-center justify-center gap-1.5 transition-colors text-xs">
                Explore My Courses & LMS <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 flex items-center justify-between text-xs text-slate-600">
        <span>Step 2 Role Verification complete. Full student dashboard will be built in subsequent stages.</span>
        <Link to="/" className="text-sky-600 font-semibold hover:underline flex items-center gap-1">
          Back to System Overview <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
};
