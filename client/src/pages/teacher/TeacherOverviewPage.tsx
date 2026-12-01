import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore.js';
import { facultyService } from '../../services/facultyService.js';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/card.js';
import { Badge } from '../../components/ui/badge.js';
import { Button } from '../../components/ui/button.js';
import { 
  GraduationCap, 
  Lightbulb, 
  BookOpen, 
  FolderGit2, 
  UserCheck2, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Building,
  Sparkles,
  BrainCircuit
} from 'lucide-react';
import { RiphahLogo } from '../../components/common/RiphahLogo.js';

export const TeacherOverviewPage: React.FC = () => {
  const { user } = useAuthStore();

  const { data, isLoading } = useQuery({
    queryKey: ['myTeacherProfile'],
    queryFn: facultyService.getMyTeacherProfile,
  });

  const profile = data?.profile;
  const supervisor = data?.supervisor;
  const dept = profile?.departmentId as any;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Riphah Navy Blue & Gold 2-Column Split Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-amber-400/35 bg-gradient-to-br from-[#071D40] via-[#0B2A5B] to-[#05162E] text-white shadow-2xl p-6 sm:p-8 animate-fade-in">
        <div className="absolute -top-16 -right-16 w-60 h-60 bg-amber-400/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Left Column: Faculty Info & Status */}
          <div className="md:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <RiphahLogo variant="icon" size="sm" />
              <Badge variant="outline" className="text-amber-300 border-amber-400/40 bg-slate-900/60 font-serif">
                👨‍🏫 Riphah Faculty Portal
              </Badge>
              {profile?.verificationStatus === 'VERIFIED' ? (
                <Badge className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1 text-[10px]">
                  <CheckCircle2 className="h-3 w-3" /> Profile Verified
                </Badge>
              ) : profile?.verificationStatus === 'REJECTED' ? (
                <Badge className="bg-rose-500/20 text-rose-300 border border-rose-500/30 flex items-center gap-1 text-[10px]">
                  <AlertCircle className="h-3 w-3" /> Verification Rejected
                </Badge>
              ) : (
                <Badge className="bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1 text-[10px]">
                  <Clock className="h-3 w-3" /> Verification Pending
                </Badge>
              )}
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-black tracking-tight text-white">
                Welcome, <span className="text-[#F5B727]">{profile?.designation ? `${profile.designation} ` : 'Prof. '}{user?.firstName} {user?.lastName}</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-200 mt-1 font-serif italic">
                Riphah International University &bull; Academic & Research Supervision
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-200">
              <div className="bg-black/35 px-3 py-1.5 rounded-xl border border-white/10 flex items-center gap-2">
                <span className="text-slate-400">Department:</span>
                <strong className="text-amber-300">{dept?.name || 'Academic Faculty'}</strong>
              </div>
              <div className="bg-black/35 px-3 py-1.5 rounded-xl border border-white/10 flex items-center gap-2">
                <span className="text-slate-400">Employee ID:</span>
                <code className="font-mono text-slate-200">{profile?.employeeId || user?.identifier || 'RIU-FAC'}</code>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-2.5">
              <Link to="/teacher/profile">
                <Button size="sm" className="bg-[#F5B727] hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 border-none transition-all duration-300 hover:scale-105">
                  <UserCheck2 className="h-3.5 w-3.5" /> {profile ? 'Edit Academic Profile' : 'Initialize Profile'}
                </Button>
              </Link>
              <Link to="/teacher/proposals">
                <Button size="sm" variant="outline" className="bg-white/10 hover:bg-white/20 text-white border-white/25 text-xs">
                  Review FYP Proposals
                </Button>
              </Link>
              <Link to="/teacher/courses">
                <Button size="sm" variant="ghost" className="text-slate-200 hover:text-white hover:bg-white/10 text-xs">
                  My Courses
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
                  alt="Riphah University Faculty"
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

      {/* Live Operational Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Academic Degrees */}
        <Card className="border-slate-200 shadow-sm hover:shadow transition-shadow">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Qualifications
              </CardDescription>
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                <GraduationCap className="h-5 w-5" />
              </div>
            </div>
            <CardTitle className="text-2xl font-black text-slate-800">
              {isLoading ? '...' : profile?.academicQualifications?.length ?? 0}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">Degrees Listed</span>
              <Link to="/teacher/profile" className="text-emerald-600 font-semibold hover:underline flex items-center gap-0.5">
                Manage <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Metric 2: Research Areas */}
        <Card className="border-slate-200 shadow-sm hover:shadow transition-shadow">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Expertise & Interests
              </CardDescription>
              <div className="p-2 rounded-lg bg-teal-50 text-teal-600">
                <Lightbulb className="h-5 w-5" />
              </div>
            </div>
            <CardTitle className="text-2xl font-black text-slate-800">
              {isLoading ? '...' : data?.expertiseCount ?? 0}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">Specializations</span>
              <Link to="/teacher/expertise" className="text-teal-600 font-semibold hover:underline flex items-center gap-0.5">
                Manage <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Metric 3: Publications */}
        <Card className="border-slate-200 shadow-sm hover:shadow transition-shadow">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Publications
              </CardDescription>
              <div className="p-2 rounded-lg bg-sky-50 text-sky-600">
                <BookOpen className="h-5 w-5" />
              </div>
            </div>
            <CardTitle className="text-2xl font-black text-slate-800">
              {isLoading ? '...' : data?.publicationsCount ?? 0}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">Papers & Books</span>
              <Link to="/teacher/publications" className="text-sky-600 font-semibold hover:underline flex items-center gap-0.5">
                Manage <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Metric 4: Supervisor Status */}
        <Card className="border-slate-200 shadow-sm hover:shadow transition-shadow">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Supervisor Status
              </CardDescription>
              <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
                <UserCheck2 className="h-5 w-5" />
              </div>
            </div>
            <CardTitle className="text-base font-bold text-slate-800 truncate">
              {isLoading
                ? '...'
                : supervisor?.isAvailableForSupervision
                ? 'Available for FYP'
                : 'Not Available'}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex items-center justify-between text-xs">
              <span className="text-emerald-700 font-medium">
                Capacity: {supervisor?.currentSupervisionLoad ?? 0} / {supervisor?.maximumSupervisionCapacity ?? 5}
              </span>
              <Link to="/teacher/supervisor-settings" className="text-purple-600 font-semibold hover:underline flex items-center gap-0.5">
                Settings <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Faculty Management Hub Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* Module 1: Teacher Profile & Degrees */}
        <Card className="border-slate-200 shadow-sm hover:border-emerald-300 transition-all flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-700">
                <GraduationCap className="h-6 w-6" />
              </div>
              <Badge variant="outline" className="text-emerald-700 border-emerald-200">
                Module 1
              </Badge>
            </div>
            <CardTitle className="text-base font-bold text-slate-800 mt-2">
              Academic Profile & Qualifications
            </CardTitle>
            <CardDescription className="text-xs">
              Designation, years of experience, office hours, personal website, and degree records.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            <Link to="/teacher/profile">
              <Button variant="outline" className="w-full text-xs border-emerald-200 text-emerald-700 hover:bg-emerald-50">
                Edit Profile & Degrees <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Module 2: Research Expertise */}
        <Card className="border-slate-200 shadow-sm hover:border-teal-300 transition-all flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="p-2.5 rounded-xl bg-teal-100 text-teal-700">
                <Lightbulb className="h-6 w-6" />
              </div>
              <Badge variant="outline" className="text-teal-700 border-teal-200">
                Module 2
              </Badge>
            </div>
            <CardTitle className="text-base font-bold text-slate-800 mt-2">
              Research Expertise & Tags
            </CardTitle>
            <CardDescription className="text-xs">
              Define your core research interests, category classifications, and proficiency levels.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            <Link to="/teacher/expertise">
              <Button variant="outline" className="w-full text-xs border-teal-200 text-teal-700 hover:bg-teal-50">
                Manage Expertise ({data?.expertiseCount ?? 0}) <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Module 3A: Publications */}
        <Card className="border-slate-200 shadow-sm hover:border-sky-300 transition-all flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="p-2.5 rounded-xl bg-sky-100 text-sky-700">
                <BookOpen className="h-6 w-6" />
              </div>
              <Badge variant="outline" className="text-sky-700 border-sky-200">
                Module 3
              </Badge>
            </div>
            <CardTitle className="text-base font-bold text-slate-800 mt-2">
              Research Publications
            </CardTitle>
            <CardDescription className="text-xs">
              Add journals, conference proceedings, books, DOIs, and submit for admin verification.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            <Link to="/teacher/publications">
              <Button variant="outline" className="w-full text-xs border-sky-200 text-sky-700 hover:bg-sky-50">
                Manage Publications ({data?.publicationsCount ?? 0}) <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Module 3B: Projects */}
        <Card className="border-slate-200 shadow-sm hover:border-indigo-300 transition-all flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="p-2.5 rounded-xl bg-indigo-100 text-indigo-700">
                <FolderGit2 className="h-6 w-6" />
              </div>
              <Badge variant="outline" className="text-indigo-700 border-indigo-200">
                Module 3
              </Badge>
            </div>
            <CardTitle className="text-base font-bold text-slate-800 mt-2">
              Research Projects & Grants
            </CardTitle>
            <CardDescription className="text-xs">
              Manage ongoing and completed sponsored research projects and funding sources.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            <Link to="/teacher/projects">
              <Button variant="outline" className="w-full text-xs border-indigo-200 text-indigo-700 hover:bg-indigo-50">
                Manage Projects ({data?.projectsCount ?? 0}) <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Module 4: Supervisor Availability */}
        <Card className="border-slate-200 shadow-sm hover:border-purple-300 transition-all flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="p-2.5 rounded-xl bg-purple-100 text-purple-700">
                <UserCheck2 className="h-6 w-6" />
              </div>
              <Badge variant="outline" className="text-purple-700 border-purple-200">
                Module 4
              </Badge>
            </div>
            <CardTitle className="text-base font-bold text-slate-800 mt-2">
              Supervisor Availability Settings
            </CardTitle>
            <CardDescription className="text-xs">
              Configure FYP supervision availability, maximum student capacity, and preferred topics.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            <Link to="/teacher/supervisor-settings">
              <Button variant="outline" className="w-full text-xs border-purple-200 text-purple-700 hover:bg-purple-50">
                Configure Availability <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Module 5: FYP Proposal Reviews */}
        <Card className="border-sky-200 shadow-sm hover:border-sky-400 transition-all flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="p-2.5 rounded-xl bg-sky-100 text-sky-700">
                <BrainCircuit className="h-6 w-6" />
              </div>
              <Badge variant="outline" className="text-sky-700 border-sky-300 bg-sky-50">
                Step 5 Active
              </Badge>
            </div>
            <CardTitle className="text-base font-bold text-slate-800 mt-2">
              Proposal Inquiries & Reviews
            </CardTitle>
            <CardDescription className="text-xs">
              Review incoming student submissions with real-time AI suitability analysis and atomic capacity management.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            <Link to="/teacher/proposals">
              <Button className="w-full text-xs bg-sky-600 hover:bg-sky-700 text-white">
                Review Received Proposals <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Module 6: Supervised Workspaces & Milestones */}
        <Card className="border-indigo-200 shadow-sm hover:border-indigo-400 transition-all flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="p-2.5 rounded-xl bg-indigo-100 text-indigo-700">
                <FolderGit2 className="h-6 w-6" />
              </div>
              <Badge variant="outline" className="text-indigo-700 border-indigo-300 bg-indigo-50">
                Step 6 Active
              </Badge>
            </div>
            <CardTitle className="text-base font-bold text-slate-800 mt-2">
              Supervised Workspaces & Milestones
            </CardTitle>
            <CardDescription className="text-xs">
              Assign project sprint deliverables, review student submissions with feedback, and schedule check-in meetings.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            <Link to="/teacher/workspaces">
              <Button className="w-full text-xs bg-indigo-600 hover:bg-indigo-700 text-white">
                Open Supervision Hub <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Module 7: Assigned Courses & Academic LMS */}
        <Card className="border-sky-200 shadow-sm hover:border-sky-400 transition-all flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="p-2.5 rounded-xl bg-sky-100 text-sky-700">
                <BookOpen className="h-6 w-6" />
              </div>
              <Badge variant="outline" className="text-sky-700 border-sky-300 bg-sky-50">
                Step 7 Active
              </Badge>
            </div>
            <CardTitle className="text-base font-bold text-slate-800 mt-2">
              Assigned Courses & LMS
            </CardTitle>
            <CardDescription className="text-xs">
              Upload study materials, manage lecture slides and video links, and monitor enrolled student rosters.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            <Link to="/teacher/courses">
              <Button className="w-full text-xs bg-sky-600 hover:bg-sky-700 text-white">
                Manage Courses & Materials <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Student Directory Preview */}
        <Card className="border-slate-200 shadow-sm hover:border-slate-400 transition-all flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="p-2.5 rounded-xl bg-slate-100 text-slate-700">
                <Building className="h-6 w-6" />
              </div>
              <Badge variant="secondary" className="text-slate-600">
                Directory
              </Badge>
            </div>
            <CardTitle className="text-base font-bold text-slate-800 mt-2">
              Public Supervisor Directory
            </CardTitle>
            <CardDescription className="text-xs">
              View how students and campus faculty see your profile in the live directory explorer.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            <Link to="/supervisors">
              <Button variant="outline" className="w-full text-xs border-slate-300 text-slate-700 hover:bg-slate-50">
                Browse Faculty Directory <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Footer Navigation */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
        <span className="flex items-center gap-1.5">
          <Sparkles className="h-4 w-4 text-emerald-600" />
          Step 4 Faculty Profiles & Research Engine Operational
        </span>
        <Link to="/" className="text-emerald-700 font-semibold hover:underline flex items-center gap-1">
          Back to Portal Overview <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
};
