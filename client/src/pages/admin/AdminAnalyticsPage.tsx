import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { analyticsService } from '../../services/analyticsService.js';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import {
  TrendingUp,
  Users,
  GraduationCap,
  BookOpen,
  DollarSign,
  LifeBuoy,
  RefreshCw,
  FolderGit2,
  Layers,
  Activity,
  ArrowUpRight,
  ShieldAlert,
} from 'lucide-react';

export const AdminAnalyticsPage: React.FC = () => {
  const {
    data: kpiData,
    isLoading,
    isRefetching,
    refetch,
  } = useQuery({
    queryKey: ['admin-kpi-metrics'],
    queryFn: () => analyticsService.getKpiMetrics(),
    refetchInterval: 30000,
  });

  return (
    <div className="space-y-8 p-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Executive Analytics & Institutional KPIs
            </h1>
            <Badge className="bg-sky-100 text-sky-800 border-none font-medium text-xs">
              Live Aggregate
            </Badge>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Real-time university health metrics, financial collections, academic workload, and compliance telemetry.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isLoading || isRefetching}
            className="flex items-center gap-2 text-slate-600"
          >
            <RefreshCw className={`h-4 w-4 ${isRefetching ? 'animate-spin text-sky-600' : ''}`} />
            <span>{isRefetching ? 'Refreshing...' : 'Refresh Telemetry'}</span>
          </Button>

          <Link to="/admin/audit-logs">
            <Button size="sm" className="bg-sky-600 hover:bg-sky-700 text-white flex items-center gap-1.5">
              <Activity className="h-4 w-4" />
              <span>Audit Logs</span>
            </Button>
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-24 text-slate-400">
          <RefreshCw className="h-8 w-8 animate-spin text-sky-600 mb-3" />
          <p className="text-sm font-medium">Aggregating institutional telemetry...</p>
        </div>
      ) : !kpiData ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center text-rose-700">
          <ShieldAlert className="h-8 w-8 mx-auto mb-2 text-rose-500" />
          <p className="font-semibold">Failed to aggregate institutional KPI metrics</p>
          <p className="text-xs mt-1 text-rose-600">Please check server connectivity or try again.</p>
        </div>
      ) : (
        <>
          {/* Top Level Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Students */}
            <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Total Students
                  </span>
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-3">
                  <div className="text-3xl font-extrabold text-slate-900">
                    {kpiData.academics.totalStudents}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Enrolled across {kpiData.academics.totalDepartments} departments
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Teachers */}
            <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Faculty Roster
                  </span>
                  <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                    <Users className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-3">
                  <div className="text-3xl font-extrabold text-slate-900">
                    {kpiData.academics.totalTeachers}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Supervisors & instructional faculty
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Active Courses */}
            <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Active Courses
                  </span>
                  <div className="p-2 bg-sky-50 text-sky-600 rounded-lg">
                    <BookOpen className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-3">
                  <div className="text-3xl font-extrabold text-slate-900">
                    {kpiData.academics.totalActiveCourses}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {kpiData.academics.totalEnrollments} active course enrollments
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Fee Collection Rate */}
            <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Fee Collection
                  </span>
                  <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                    <DollarSign className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-3">
                  <div className="text-3xl font-extrabold text-slate-900">
                    {kpiData.financials.collectionRate}%
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2 overflow-hidden">
                    <div
                      className={`h-1.5 rounded-full transition-all duration-500 ${
                        kpiData.financials.collectionRate >= 70
                          ? 'bg-emerald-500'
                          : kpiData.financials.collectionRate >= 40
                          ? 'bg-amber-500'
                          : 'bg-rose-500'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(0, kpiData.financials.collectionRate))}%` }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Analytical Grids */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Financial Overview Card */}
            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-emerald-600" />
                    Financial Overview & Fee Ledger
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-500">
                    Aggregated institutional tuition and laboratory assessments
                  </CardDescription>
                </div>
                <Link to="/admin/accounts">
                  <Button variant="ghost" size="sm" className="text-sky-600 hover:text-sky-700 text-xs gap-1">
                    Accounts Hub <ArrowUpRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent className="pt-5 space-y-5">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                    <p className="text-xs text-slate-500 font-medium">Total Billed</p>
                    <p className="text-base font-bold text-slate-800 mt-1">
                      Rs. {kpiData.financials.totalFeesBilled.toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-emerald-50/60 p-3 rounded-lg border border-emerald-100">
                    <p className="text-xs text-emerald-700 font-medium">Total Collected</p>
                    <p className="text-base font-bold text-emerald-800 mt-1">
                      Rs. {kpiData.financials.totalFeesPaid.toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-rose-50/60 p-3 rounded-lg border border-rose-100">
                    <p className="text-xs text-rose-700 font-medium">Total Pending</p>
                    <p className="text-base font-bold text-rose-800 mt-1">
                      Rs. {kpiData.financials.totalPendingFees.toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Progress Bar with Labels */}
                <div>
                  <div className="flex justify-between text-xs text-slate-600 mb-1.5 font-medium">
                    <span>Recovery Performance</span>
                    <span>{kpiData.financials.collectionRate}% Collected</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-emerald-500 h-3 rounded-full transition-all duration-700"
                      style={{ width: `${Math.min(100, Math.max(0, kpiData.financials.collectionRate))}%` }}
                    />
                  </div>
                </div>

                {/* Voucher Status Badges */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <span className="text-slate-500 font-medium">Vouchers Distribution:</span>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-emerald-700 bg-emerald-50 border-emerald-200">
                      Paid: {kpiData.financials.paidVouchers}
                    </Badge>
                    <Badge variant="outline" className="text-amber-700 bg-amber-50 border-amber-200">
                      Unpaid: {kpiData.financials.unpaidVouchers}
                    </Badge>
                    <Badge variant="outline" className="text-rose-700 bg-rose-50 border-rose-200">
                      Overdue: {kpiData.financials.overdueVouchers}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Support Desk & SLA Metrics */}
            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                    <LifeBuoy className="h-5 w-5 text-sky-600" />
                    Help Desk & AI Assistant Telemetry
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-500">
                    Query resolution performance and support ticket backlog
                  </CardDescription>
                </div>
                <Link to="/admin/tickets">
                  <Button variant="ghost" size="sm" className="text-sky-600 hover:text-sky-700 text-xs gap-1">
                    Ticket Triage <ArrowUpRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent className="pt-5 space-y-5">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                    <p className="text-xs text-slate-500 font-medium">Total Tickets</p>
                    <p className="text-base font-bold text-slate-800 mt-1">
                      {kpiData.support.totalTickets}
                    </p>
                  </div>
                  <div className="bg-amber-50/60 p-3 rounded-lg border border-amber-100">
                    <p className="text-xs text-amber-700 font-medium">Active Backlog</p>
                    <p className="text-base font-bold text-amber-800 mt-1">
                      {kpiData.support.activeTickets}
                    </p>
                  </div>
                  <div className="bg-emerald-50/60 p-3 rounded-lg border border-emerald-100">
                    <p className="text-xs text-emerald-700 font-medium">Resolved</p>
                    <p className="text-base font-bold text-emerald-800 mt-1">
                      {kpiData.support.resolvedTickets}
                    </p>
                  </div>
                </div>

                {/* Resolution Rate Progress */}
                <div>
                  <div className="flex justify-between text-xs text-slate-600 mb-1.5 font-medium">
                    <span>Resolution Rate</span>
                    <span>{kpiData.support.resolutionRate}% Resolved</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-sky-500 h-3 rounded-full transition-all duration-700"
                      style={{ width: `${Math.min(100, Math.max(0, kpiData.support.resolutionRate))}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <span className="text-slate-500 font-medium">Status Health:</span>
                  <Badge className="bg-sky-100 text-sky-800 border-none font-normal">
                    {kpiData.support.activeTickets === 0
                      ? 'Inbox Zero (Clean Queue)'
                      : `${kpiData.support.activeTickets} require attention`}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* FYP Research & Innovation Engine */}
            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                    <FolderGit2 className="h-5 w-5 text-indigo-600" />
                    Final Year Projects & Innovation Hub
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-500">
                    Capstones, AI matching milestones, and project completions
                  </CardDescription>
                </div>
                <Link to="/admin/proposals">
                  <Button variant="ghost" size="sm" className="text-indigo-600 hover:text-indigo-700 text-xs gap-1">
                    Proposal Hub <ArrowUpRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent className="pt-5 space-y-4">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                    <p className="text-xs text-slate-500 font-medium">Proposals Submitted</p>
                    <p className="text-lg font-bold text-slate-800 mt-1">
                      {kpiData.researchAndFyp.totalProposals}
                    </p>
                  </div>
                  <div className="bg-indigo-50/60 p-3 rounded-lg border border-indigo-100">
                    <p className="text-xs text-indigo-700 font-medium">In Progress Workspaces</p>
                    <p className="text-lg font-bold text-indigo-800 mt-1">
                      {kpiData.researchAndFyp.activeWorkspaces}
                    </p>
                  </div>
                  <div className="bg-emerald-50/60 p-3 rounded-lg border border-emerald-100">
                    <p className="text-xs text-emerald-700 font-medium">Completed Projects</p>
                    <p className="text-lg font-bold text-emerald-800 mt-1">
                      {kpiData.researchAndFyp.completedWorkspaces}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
                  Sprint milestones, deliverable submissions, and meeting scheduler telemetry are actively tracked per workspace.
                </p>
              </CardContent>
            </Card>

            {/* System Audit & Compliance Hub */}
            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                    <Activity className="h-5 w-5 text-purple-600" />
                    Security Audit & Compliance Telemetry
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-500">
                    Immutable event log of administrative and financial transactions
                  </CardDescription>
                </div>
                <Link to="/admin/audit-logs">
                  <Button variant="ghost" size="sm" className="text-purple-600 hover:text-purple-700 text-xs gap-1">
                    View Logs <ArrowUpRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent className="pt-5 space-y-4">
                <div className="flex items-center justify-between p-4 bg-purple-50/50 rounded-xl border border-purple-100">
                  <div>
                    <span className="text-xs font-semibold text-purple-800 uppercase tracking-wider">
                      Total System Audit Logs
                    </span>
                    <div className="text-3xl font-extrabold text-purple-950 mt-1">
                      {kpiData.system.totalAuditLogs}
                    </div>
                  </div>
                  <Link to="/admin/audit-logs">
                    <Button size="sm" className="bg-purple-600 hover:bg-purple-700 text-white">
                      Inspect Activity
                    </Button>
                  </Link>
                </div>

                <div className="text-xs text-slate-500 space-y-1">
                  <p className="flex items-center gap-2">
                    <Layers className="h-3.5 w-3.5 text-slate-400" />
                    Partitioned strictly by university tenant with actor metadata preservation.
                  </p>
                  <p className="flex items-center gap-2">
                    <Activity className="h-3.5 w-3.5 text-slate-400" />
                    Captures entity mutations across Courses, Fee Vouchers, Users, and System Events.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
};
