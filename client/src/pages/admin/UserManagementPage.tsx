import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userService } from '../../services/userService.js';
import { UserRole } from '../../types/auth.js';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import { 
  Users, 
  Search, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  UserCheck, 
  UserX,
  Filter,
  RefreshCw,
  Mail
} from 'lucide-react';

export const UserManagementPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [approvalFilter, setApprovalFilter] = useState<string>('ALL');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Fetch users with filters
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['adminUsers', { searchTerm, roleFilter, approvalFilter }],
    queryFn: () =>
      userService.listUsers({
        search: searchTerm || undefined,
        role: roleFilter !== 'ALL' ? roleFilter : undefined,
        isApproved:
          approvalFilter === 'PENDING'
            ? false
            : approvalFilter === 'APPROVED'
            ? true
            : undefined,
        limit: 100,
      }),
  });

  // Approve User Mutation
  const approveMutation = useMutation({
    mutationFn: (userId: string) => userService.approveUser(userId),
    onSuccess: (approvedUser) => {
      setFeedback({
        type: 'success',
        message: `Account for ${approvedUser.firstName} ${approvedUser.lastName} (${approvedUser.email}) has been approved successfully!`,
      });
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
      setTimeout(() => setFeedback(null), 5000);
    },
    onError: (err: any) => {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Failed to approve user',
      });
    },
  });

  const users = data?.users || [];

  // Summary Metrics
  const totalCount = data?.meta?.total ?? users.length;
  const pendingCount = users.filter((u) => !u.isApproved).length;
  const approvedCount = users.filter((u) => u.isApproved).length;

  const getRoleBadgeVariant = (role: UserRole) => {
    switch (role) {
      case 'ADMIN':
        return 'destructive';
      case 'TEACHER':
        return 'success';
      case 'STUDENT':
      default:
        return 'default';
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-sky-950 p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-slate-800">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-sky-200 border-sky-400/40 bg-sky-950/40">
                🛡️ Administrative Control
              </Badge>
              <Badge className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Gatekeeper Workflow
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-2.5">
              <Users className="h-7 w-7 text-sky-400" />
              User Directory & Account Approvals
            </h1>
            <p className="text-xs sm:text-sm text-sky-200 max-w-2xl leading-relaxed">
              Review, verify, and approve new student and faculty registrations before granting them access to courses, examinations, and university workspaces.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isFetching}
              className="bg-white/10 hover:bg-white/20 text-white border-white/20 text-xs flex items-center gap-1.5"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`} />
              <span>{isFetching ? 'Refreshing...' : 'Refresh List'}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-slate-200 shadow-sm dark:border-slate-800">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Total Users
              </CardDescription>
              <div className="p-2 rounded-lg bg-sky-50 text-sky-600 dark:bg-sky-950 dark:text-sky-300">
                <Users className="h-4 w-4" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold text-slate-800 dark:text-slate-100">
              {isLoading ? '...' : totalCount}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Enrolled students, faculty, and admins</p>
          </CardContent>
        </Card>

        <Card className="border-amber-200 bg-amber-50/40 shadow-sm dark:border-amber-900/60 dark:bg-amber-950/20">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                Pending Approval
              </CardDescription>
              <div className="p-2 rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300">
                <Clock className="h-4 w-4" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold text-amber-900 dark:text-amber-200">
              {isLoading ? '...' : pendingCount}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-[11px] text-amber-800 dark:text-amber-300 font-medium">Awaiting administrator verification</p>
          </CardContent>
        </Card>

        <Card className="border-emerald-200 bg-emerald-50/40 shadow-sm dark:border-emerald-900/60 dark:bg-emerald-950/20">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Active & Approved
              </CardDescription>
              <div className="p-2 rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold text-emerald-900 dark:text-emerald-200">
              {isLoading ? '...' : approvedCount}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-[11px] text-emerald-800 dark:text-emerald-300 font-medium">Full portal authorization granted</p>
          </CardContent>
        </Card>
      </div>

      {/* Feedback Alert */}
      {feedback && (
        <div
          className={`p-4 rounded-xl flex items-center justify-between shadow-sm border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-800'
              : 'bg-rose-50 text-rose-900 border-rose-200 dark:bg-rose-950/40 dark:text-rose-200 dark:border-rose-800'
          }`}
        >
          <div className="flex items-center gap-3">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 dark:text-emerald-400" />
            ) : (
              <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 dark:text-rose-400" />
            )}
            <span className="text-xs sm:text-sm font-medium">{feedback.message}</span>
          </div>
          <button
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs px-2"
          >
            ✕
          </button>
        </div>
      )}

      {/* Controls & Filter Toolbar */}
      <Card className="border-slate-200 shadow-sm dark:border-slate-800">
        <CardContent className="p-4 space-y-3">
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search by name, university email, or identifier..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            {/* Approval Filter Tabs */}
            <div className="flex rounded-lg border border-slate-200 p-1 bg-slate-100 dark:border-slate-800 dark:bg-slate-800 w-full md:w-auto shrink-0">
              <button
                onClick={() => setApprovalFilter('ALL')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  approvalFilter === 'ALL'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                All Status
              </button>
              <button
                onClick={() => setApprovalFilter('PENDING')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  approvalFilter === 'PENDING'
                    ? 'bg-amber-500 text-white shadow-sm'
                    : 'text-amber-700 hover:text-amber-900 dark:text-amber-400'
                }`}
              >
                <Clock className="h-3 w-3" />
                Pending ({pendingCount})
              </button>
              <button
                onClick={() => setApprovalFilter('APPROVED')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  approvalFilter === 'APPROVED'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                Approved
              </button>
            </div>

            {/* Role Filter */}
            <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
              <Filter className="h-4 w-4 text-slate-400" />
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="rounded-lg border border-slate-300 py-1.5 px-3 text-xs bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="ALL">All Roles</option>
                <option value="STUDENT">Students</option>
                <option value="TEACHER">Faculty / Teachers</option>
                <option value="ADMIN">Administrators</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Users Table / List */}
      <Card className="border-slate-200 shadow-sm overflow-hidden dark:border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px] dark:bg-slate-900/60 dark:border-slate-800 dark:text-slate-400">
              <tr>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Role & ID</th>
                <th className="py-3 px-4">Registered On</th>
                <th className="py-3 px-4 text-center">Approval Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2 text-sky-500" />
                    Loading user records...
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-rose-500">
                    <AlertCircle className="h-6 w-6 mx-auto mb-2" />
                    {error instanceof Error ? error.message : 'Failed to load user directory'}
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    <UserX className="h-8 w-8 mx-auto mb-2 text-slate-300" />
                    No users found matching your criteria.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr
                    key={u.id}
                    className={`hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors ${
                      !u.isApproved ? 'bg-amber-50/20 dark:bg-amber-950/10' : ''
                    }`}
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-sky-100 text-sky-800 flex items-center justify-center font-bold text-xs shrink-0 dark:bg-sky-950 dark:text-sky-300 border border-sky-300 dark:border-sky-800">
                          {u.firstName?.[0] || 'U'}
                          {u.lastName?.[0] || ''}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-slate-100">
                            {u.firstName} {u.lastName}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {u.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="space-y-1">
                        <Badge
                          variant={getRoleBadgeVariant(u.role) as any}
                          className="text-[10px] py-0 px-1.5"
                        >
                          {u.role}
                        </Badge>
                        {u.identifier && (
                          <p className="text-[11px] text-slate-500 font-mono dark:text-slate-400">
                            {u.identifier}
                          </p>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-4 text-slate-500 dark:text-slate-400 text-xs">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}
                    </td>

                    <td className="py-3 px-4 text-center">
                      {u.isApproved ? (
                        <Badge
                          variant="outline"
                          className="bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800 inline-flex items-center gap-1 text-[11px]"
                        >
                          <CheckCircle2 className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                          Approved
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="bg-amber-50 text-amber-900 border-amber-300 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800 inline-flex items-center gap-1 text-[11px]"
                        >
                          <Clock className="h-3 w-3 text-amber-600 dark:text-amber-400 animate-pulse" />
                          Pending Approval
                        </Badge>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right">
                      {!u.isApproved ? (
                        <Button
                          size="sm"
                          onClick={() => approveMutation.mutate(u.id)}
                          disabled={approveMutation.isPending}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-sm flex items-center gap-1.5 ml-auto"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>{approveMutation.isPending ? 'Approving...' : 'Approve'}</span>
                        </Button>
                      ) : (
                        <span className="text-xs text-slate-400 dark:text-slate-500 font-medium flex items-center justify-end gap-1">
                          <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
                          Verified
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
