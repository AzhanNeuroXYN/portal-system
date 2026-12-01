import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore.js';
import { organizationService } from '../../services/organizationService.js';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/card.js';
import { Badge } from '../../components/ui/badge.js';
import { Button } from '../../components/ui/button.js';
import { 
  ShieldCheck, 
  Building2, 
  Layers, 
  GraduationCap, 
  Calendar, 
  ArrowRight, 
  CheckCircle2,
  Globe,
  Mail,
  Phone,
  Settings,
  Sparkles,
  Users,
  BrainCircuit
} from 'lucide-react';
import { RiphahLogo } from '../../components/common/RiphahLogo.js';

export const AdminOverviewPage: React.FC = () => {
  const { user } = useAuthStore();

  const { data, isLoading } = useQuery({
    queryKey: ['universityMe'],
    queryFn: organizationService.getUniversityMe,
  });

  const university = data?.university;
  const stats = data?.stats;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Riphah Navy Blue & Gold 2-Column Split Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-amber-400/35 bg-gradient-to-br from-[#071D40] via-[#0B2A5B] to-[#05162E] text-white shadow-2xl p-6 sm:p-8 animate-fade-in">
        <div className="absolute -top-16 -right-16 w-60 h-60 bg-amber-400/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Left Column: Admin Identity & University Information */}
          <div className="md:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <RiphahLogo variant="icon" size="sm" />
              <Badge variant="outline" className="text-amber-300 border-amber-400/40 bg-slate-900/60 font-serif">
                🛡️ Riphah University Administration
              </Badge>
              {university?.isActive ? (
                <Badge className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-semibold">
                  Tenant Active
                </Badge>
              ) : (
                <Badge className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-semibold">
                  Status Pending
                </Badge>
              )}
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-black tracking-tight text-white">
                {university?.name || 'Riphah International University'} <span className="text-[#F5B727]">Console</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-200 mt-1 font-serif italic">
                Centralized Governance, Role Isolation & Institutional Control
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-200">
              <div className="bg-black/35 px-3 py-1.5 rounded-xl border border-white/10 flex items-center gap-2">
                <span className="text-slate-400">Admin:</span>
                <strong className="text-amber-300">{user?.firstName} {user?.lastName}</strong>
              </div>
              <div className="bg-black/35 px-3 py-1.5 rounded-xl border border-white/10 flex items-center gap-2">
                <span className="text-slate-400">Code:</span>
                <code className="font-mono text-slate-200">{university?.code || 'RIU'}</code>
              </div>
              <div className="bg-black/35 px-3 py-1.5 rounded-xl border border-white/10 flex items-center gap-2">
                <span className="text-slate-400">Domain:</span>
                <span className="font-mono text-slate-200">{university?.domain || 'riphah.edu.pk'}</span>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-2.5">
              <Link to="/admin/users">
                <Button size="sm" className="bg-[#F5B727] hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 border-none transition-all duration-300 hover:scale-105">
                  <Users className="h-3.5 w-3.5" /> User Approvals
                </Button>
              </Link>
              <Link to="/admin/university">
                <Button size="sm" variant="outline" className="bg-white/10 hover:bg-white/20 text-white border-white/25 text-xs">
                  <Settings className="h-3.5 w-3.5 mr-1" /> Configure University
                </Button>
              </Link>
              <Link to="/admin/analytics">
                <Button size="sm" variant="ghost" className="text-slate-200 hover:text-white hover:bg-white/10 text-xs">
                  Financial Analytics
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
                  alt="Riphah International University Administration"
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
        {/* Metric 1: Departments */}
        <Card className="border-slate-200 shadow-sm hover:shadow transition-shadow">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Departments
              </CardDescription>
              <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
                <Layers className="h-5 w-5" />
              </div>
            </div>
            <CardTitle className="text-2xl font-black text-slate-800">
              {isLoading ? '...' : stats?.totalDepartments ?? 0}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex items-center justify-between text-xs">
              <span className="text-emerald-700 font-medium">
                {stats?.activeDepartments ?? 0} Active
              </span>
              <Link to="/admin/departments" className="text-indigo-600 font-semibold hover:underline flex items-center gap-0.5">
                Manage <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Metric 2: Degree Programs */}
        <Card className="border-slate-200 shadow-sm hover:shadow transition-shadow">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Degree Programs
              </CardDescription>
              <div className="p-2 rounded-lg bg-sky-50 text-sky-600">
                <GraduationCap className="h-5 w-5" />
              </div>
            </div>
            <CardTitle className="text-2xl font-black text-slate-800">
              {isLoading ? '...' : stats?.totalPrograms ?? 0}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex items-center justify-between text-xs">
              <span className="text-emerald-700 font-medium">
                {stats?.activePrograms ?? 0} Active
              </span>
              <Link to="/admin/programs" className="text-sky-600 font-semibold hover:underline flex items-center gap-0.5">
                Manage <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Metric 3: Academic Semesters */}
        <Card className="border-slate-200 shadow-sm hover:shadow transition-shadow">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Academic Semesters
              </CardDescription>
              <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
                <Calendar className="h-5 w-5" />
              </div>
            </div>
            <CardTitle className="text-2xl font-black text-slate-800">
              {isLoading ? '...' : stats?.totalSemesters ?? 0}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">
                Terms Configured
              </span>
              <Link to="/admin/semesters" className="text-purple-600 font-semibold hover:underline flex items-center gap-0.5">
                Manage <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Metric 4: Active Term */}
        <Card className="border-slate-200 shadow-sm hover:shadow transition-shadow">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Current Active Term
              </CardDescription>
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-5 w-5" />
              </div>
            </div>
            <CardTitle className="text-base font-bold text-slate-800 truncate">
              {isLoading ? '...' : stats?.activeSemester ? `${stats.activeSemester.name} ${stats.activeSemester.academicYear}` : 'No Active Term'}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex items-center justify-between text-xs">
              <span className="text-xs text-slate-500">
                {stats?.activeSemester ? 'Single Active Enforced' : 'Activate in Semesters'}
              </span>
              <Link to="/admin/semesters" className="text-emerald-700 font-semibold hover:underline flex items-center gap-0.5">
                View <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Admin Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Module 1: University Organization */}
        <Card className="border-slate-200 shadow-sm hover:border-purple-300 transition-all">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-purple-100 text-purple-700">
                  <Building2 className="h-6 w-6" />
                </div>
                <div>
                  <CardTitle className="text-base font-bold text-slate-800">
                    University Profile & Tenant Details
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Institutional metadata, verified email domain, and communication addresses.
                  </CardDescription>
                </div>
              </div>
              <Badge variant="outline" className="text-purple-700 border-purple-200">
                Module 1
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-xs text-slate-600 space-y-1.5 bg-slate-50 p-3 rounded-lg border border-slate-100">
              <div className="flex items-center gap-2">
                <Globe className="h-3.5 w-3.5 text-slate-400" />
                <span>Domain: <strong>{university?.domain || 'Not configured'}</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                <span>Contact Email: <strong>{university?.contactEmail || 'Not configured'}</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-slate-400" />
                <span>Phone: <strong>{university?.phoneNumber || 'Not configured'}</strong></span>
              </div>
            </div>
            <Link to="/admin/university">
              <Button variant="outline" className="w-full text-xs border-purple-200 text-purple-700 hover:bg-purple-50">
                Edit Institutional Profile <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Module 2: Department Management */}
        <Card className="border-slate-200 shadow-sm hover:border-indigo-300 transition-all">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-indigo-100 text-indigo-700">
                  <Layers className="h-6 w-6" />
                </div>
                <div>
                  <CardTitle className="text-base font-bold text-slate-800">
                    Department Management
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Academic faculties, unique departmental codes, and faculty head assignments.
                  </CardDescription>
                </div>
              </div>
              <Badge variant="outline" className="text-indigo-700 border-indigo-200">
                Module 2
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-xs text-slate-600 space-y-1.5 bg-slate-50 p-3 rounded-lg border border-slate-100">
              <p>• Unique department code enforcement per university tenant</p>
              <p>• Referential protection: Deletion blocked if degree programs are attached</p>
              <p>• Real-time search, active/inactive filtering, and pagination</p>
            </div>
            <Link to="/admin/departments">
              <Button variant="outline" className="w-full text-xs border-indigo-200 text-indigo-700 hover:bg-indigo-50">
                Manage Departments ({stats?.totalDepartments ?? 0}) <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Module 3: Degree Programs */}
        <Card className="border-slate-200 shadow-sm hover:border-sky-300 transition-all">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-sky-100 text-sky-700">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <div>
                  <CardTitle className="text-base font-bold text-slate-800">
                    Degree Program Management
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Undergraduate, Graduate, and Doctoral curricula with credit hour limits.
                  </CardDescription>
                </div>
              </div>
              <Badge variant="outline" className="text-sky-700 border-sky-200">
                Module 3
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-xs text-slate-600 space-y-1.5 bg-slate-50 p-3 rounded-lg border border-slate-100">
              <p>• Degree Levels: Associate, Bachelor, Master, Doctorate, Post-Graduate Diploma</p>
              <p>• Enforced bounds: Duration (1-7 yrs), Credits (30-250), Semesters (1-14)</p>
              <p>• Parent department validation across multi-tenant boundaries</p>
            </div>
            <Link to="/admin/programs">
              <Button variant="outline" className="w-full text-xs border-sky-200 text-sky-700 hover:bg-sky-50">
                Manage Degree Programs ({stats?.totalPrograms ?? 0}) <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Module 4: Academic Semesters */}
        <Card className="border-slate-200 shadow-sm hover:border-emerald-300 transition-all">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-700">
                  <Calendar className="h-6 w-6" />
                </div>
                <div>
                  <CardTitle className="text-base font-bold text-slate-800">
                    Academic Semesters & Calendars
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Term schedules, registration windows, and Single Active Semester enforcement.
                  </CardDescription>
                </div>
              </div>
              <Badge variant="outline" className="text-emerald-700 border-emerald-200">
                Module 4
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-xs text-slate-600 space-y-1.5 bg-slate-50 p-3 rounded-lg border border-slate-100">
              <p>• Term states: UPCOMING, ACTIVE, COMPLETED, ARCHIVED</p>
              <p>• Strict Single Active Term policy: Automatic conflict detection</p>
              <p>• Chronological date validation for start, end, and course add/drop dates</p>
            </div>
            <Link to="/admin/semesters">
              <Button variant="outline" className="w-full text-xs border-emerald-200 text-emerald-700 hover:bg-emerald-50">
                Manage Semesters ({stats?.totalSemesters ?? 0}) <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Faculty & Research Verification Hub (Step 4) */}
      <div className="rounded-2xl border border-purple-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Users className="h-5 w-5 text-purple-600" />
              Faculty Governance & Verification Hub (Step 4)
            </h2>
            <p className="text-xs text-slate-500">
              Review teacher qualifications, verify publication records, and manage supervisor directory exposure.
            </p>
          </div>
          <Badge className="bg-purple-100 text-purple-800 border-purple-200">
            Step 4 Operational
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link to="/admin/teachers" className="p-4 rounded-xl border border-slate-200 hover:border-purple-300 hover:shadow-sm transition-all bg-slate-50/50 block">
            <h3 className="text-xs font-bold text-slate-800 flex items-center justify-between">
              Teacher Profiles <ArrowRight className="h-3 w-3 text-purple-600" />
            </h3>
            <p className="text-[11px] text-slate-500 mt-1">
              Review academic degrees, designation, and verify teacher credentials.
            </p>
          </Link>

          <Link to="/admin/publications" className="p-4 rounded-xl border border-slate-200 hover:border-purple-300 hover:shadow-sm transition-all bg-slate-50/50 block">
            <h3 className="text-xs font-bold text-slate-800 flex items-center justify-between">
              Verify Publications <ArrowRight className="h-3 w-3 text-purple-600" />
            </h3>
            <p className="text-[11px] text-slate-500 mt-1">
              Verify DOIs, citations, and approve faculty research publications.
            </p>
          </Link>

          <Link to="/admin/supervisors" className="p-4 rounded-xl border border-slate-200 hover:border-purple-300 hover:shadow-sm transition-all bg-slate-50/50 block">
            <h3 className="text-xs font-bold text-slate-800 flex items-center justify-between">
              Supervisor Directory <ArrowRight className="h-3 w-3 text-purple-600" />
            </h3>
            <p className="text-[11px] text-slate-500 mt-1">
              Control directory visibility and manage intake capacity.
            </p>
          </Link>
        </div>
      </div>

      {/* FYP Proposals & AI Matching Governance (Step 5) */}
      <div className="rounded-2xl border border-sky-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <BrainCircuit className="h-5 w-5 text-sky-600" />
              FYP Proposal Oversight & AI Compatibility Engine (Step 5)
            </h2>
            <p className="text-xs text-slate-500">
              Institutional monitoring of student proposals, AI matching scores, 1:1 active lock enforcement, and project completions.
            </p>
          </div>
          <Badge className="bg-sky-100 text-sky-800 border-sky-200">
            Step 5 Operational
          </Badge>
        </div>

        <div className="flex items-center justify-between p-4 rounded-xl border border-sky-100 bg-sky-50/40">
          <div className="space-y-0.5">
            <h4 className="text-sm font-semibold text-sky-950">Campus-Wide FYP Proposal Roster</h4>
            <p className="text-xs text-sky-800/80">
              Inspect student submissions across all departments, track acceptance statuses, audit AI matching explanations, and authorize completions.
            </p>
          </div>
          <Link to="/admin/proposals">
            <Button size="sm" className="bg-sky-600 hover:bg-sky-700 text-white gap-1.5 text-xs">
              Open Proposal Hub <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Security & Multi-Tenancy Architecture Guarantee */}
      <Card className="border-purple-100 bg-purple-50/40 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-bold flex items-center gap-2 text-purple-900">
            <ShieldCheck className="h-4 w-4 text-purple-600" />
            Step 3 Multi-Tenant Academic Isolation Guarantees
          </CardTitle>
        </CardHeader>
        <CardContent className="text-xs text-slate-600 space-y-2">
          <p>
            <strong>Strict Tenant Enclosure:</strong> Every query and mutation is automatically filtered by <code className="bg-purple-100 text-purple-900 px-1 py-0.5 rounded font-mono">req.user.universityId</code>. University administrators cannot view, edit, or delete departments, programs, or semesters belonging to another institutional tenant.
          </p>
          <p>
            <strong>Integrity Protection:</strong> Deleting a department is safeguarded by an active referential check that prevents deleting any department with registered degree programs.
          </p>
          <p>
            <strong>Roadmap Alignment:</strong> With Step 3 complete, the foundational academic hierarchy is in place to support <strong>Step 4 (Teacher Expertise & Research Profiles)</strong> and subsequent modules.
          </p>
        </CardContent>
      </Card>

      {/* Footer Navigation */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
        <span className="flex items-center gap-1.5">
          <Sparkles className="h-4 w-4 text-purple-600" />
          Step 3 (University Organization & Academic Hierarchy) Fully Operational
        </span>
        <Link to="/" className="text-purple-700 font-semibold hover:underline flex items-center gap-1">
          Back to Portal Home <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
};
