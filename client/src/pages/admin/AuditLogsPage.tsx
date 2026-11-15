import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '../../services/analyticsService.js';
import { AuditAction, AuditLogItem, AuditActor } from '../../types/analytics.js';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import {
  Activity,
  RefreshCw,
  Search,
  Filter,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  User,
  Calendar,
  Layers,
} from 'lucide-react';

export const AuditLogsPage: React.FC = () => {
  const [actionFilter, setActionFilter] = useState<AuditAction | ''>('');
  const [targetEntityFilter, setTargetEntityFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState<AuditLogItem | null>(null);

  const {
    data: logsResponse,
    isLoading,
    isRefetching,
    refetch,
  } = useQuery({
    queryKey: ['admin-audit-logs', actionFilter, targetEntityFilter, search, page],
    queryFn: () =>
      analyticsService.getAuditLogs({
        action: actionFilter || undefined,
        targetEntity: targetEntityFilter || undefined,
        search: search || undefined,
        page,
        limit: 15,
      }),
  });

  const getActionBadge = (action: AuditAction) => {
    switch (action) {
      case AuditAction.CREATE:
        return <Badge className="bg-emerald-100 text-emerald-800 border-none font-medium text-xs">CREATE</Badge>;
      case AuditAction.UPDATE:
        return <Badge className="bg-sky-100 text-sky-800 border-none font-medium text-xs">UPDATE</Badge>;
      case AuditAction.DELETE:
        return <Badge className="bg-rose-100 text-rose-800 border-none font-medium text-xs">DELETE</Badge>;
      case AuditAction.LOGIN:
        return <Badge className="bg-purple-100 text-purple-800 border-none font-medium text-xs">LOGIN</Badge>;
      case AuditAction.SYSTEM_ACTION:
        return <Badge className="bg-amber-100 text-amber-800 border-none font-medium text-xs">SYSTEM</Badge>;
      default:
        return <Badge variant="secondary">{action}</Badge>;
    }
  };

  const renderActor = (actor: AuditActor | string) => {
    if (typeof actor === 'object' && actor !== null) {
      return (
        <div>
          <p className="font-semibold text-slate-800 text-xs">
            {actor.firstName} {actor.lastName}
          </p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-[11px] text-slate-400">{actor.email}</span>
            <Badge variant="outline" className="text-[9px] py-0 px-1 border-slate-300">
              {actor.role}
            </Badge>
          </div>
        </div>
      );
    }
    return <span className="text-xs text-slate-500 font-mono">{String(actor).slice(-8)}</span>;
  };

  return (
    <div className="space-y-6 p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              System Audit Logs & Activity Trail
            </h1>
            <Badge className="bg-purple-100 text-purple-800 border-none font-medium text-xs">
              Immutable
            </Badge>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Chronological audit trail of administrative, academic, and financial actions across the university tenant.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isLoading || isRefetching}
            className="flex items-center gap-2 text-slate-600"
          >
            <RefreshCw className={`h-4 w-4 ${isRefetching ? 'animate-spin text-sky-600' : ''}`} />
            <span>{isRefetching ? 'Refreshing...' : 'Refresh'}</span>
          </Button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <Card className="border-slate-200 shadow-sm">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search entity or metadata..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-sky-500"
              />
            </div>

            {/* Action Filter */}
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-slate-400 shrink-0" />
              <select
                value={actionFilter}
                onChange={(e) => {
                  setActionFilter(e.target.value as AuditAction | '');
                  setPage(1);
                }}
                className="w-full py-1.5 px-2 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-sky-500 bg-white"
              >
                <option value="">All Actions</option>
                <option value={AuditAction.CREATE}>CREATE</option>
                <option value={AuditAction.UPDATE}>UPDATE</option>
                <option value={AuditAction.DELETE}>DELETE</option>
                <option value={AuditAction.LOGIN}>LOGIN</option>
                <option value={AuditAction.SYSTEM_ACTION}>SYSTEM ACTION</option>
              </select>
            </div>

            {/* Target Entity Filter */}
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-slate-400 shrink-0" />
              <select
                value={targetEntityFilter}
                onChange={(e) => {
                  setTargetEntityFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full py-1.5 px-2 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-sky-500 bg-white"
              >
                <option value="">All Entities</option>
                <option value="Course">Course</option>
                <option value="FeeVoucher">Fee Voucher</option>
                <option value="User">User Account</option>
                <option value="SupportTicket">Support Ticket</option>
                <option value="FYPProposal">FYP Proposal</option>
                <option value="ProjectWorkspace">Project Workspace</option>
              </select>
            </div>

            {/* Reset Filters */}
            <div className="flex items-center justify-end">
              {(actionFilter || targetEntityFilter || search) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setActionFilter('');
                    setTargetEntityFilter('');
                    setSearch('');
                    setPage(1);
                  }}
                  className="text-xs text-rose-600 hover:text-rose-700"
                >
                  Clear Filters
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Audit Logs Table */}
      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <CardHeader className="py-4 px-6 border-b border-slate-100 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
              <Activity className="h-5 w-5 text-sky-600" />
              Activity Ledger
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Showing {logsResponse?.logs?.length || 0} of {logsResponse?.total || 0} recorded events
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <RefreshCw className="h-7 w-7 animate-spin text-sky-600 mb-2" />
              <p className="text-sm font-medium">Loading audit history...</p>
            </div>
          ) : !logsResponse?.logs || logsResponse.logs.length === 0 ? (
            <div className="text-center py-20 text-slate-500">
              <Activity className="h-10 w-10 mx-auto text-slate-300 mb-2" />
              <p className="text-base font-semibold text-slate-700">No audit events found</p>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                No matching system activities match the selected action or search criteria.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/75 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4">Action</th>
                    <th className="py-3 px-4">Entity</th>
                    <th className="py-3 px-4">Target ID</th>
                    <th className="py-3 px-4">Actor</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {logsResponse.logs.map((log) => (
                    <tr key={log._id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          <span>{new Date(log.createdAt).toLocaleString()}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">{getActionBadge(log.action)}</td>
                      <td className="py-3 px-4 font-medium text-slate-800">
                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[11px] font-mono">
                          {log.targetEntity}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">
                        {log.targetId ? String(log.targetId).slice(-8) : '—'}
                      </td>
                      <td className="py-3 px-4">{renderActor(log.actorId)}</td>
                      <td className="py-3 px-4 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedLog(log)}
                          className="text-xs text-sky-600 hover:text-sky-700 hover:bg-sky-50 flex items-center gap-1 ml-auto"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Inspect</span>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Controls */}
          {logsResponse && logsResponse.totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100">
              <span className="text-xs text-slate-500">
                Page {logsResponse.page} of {logsResponse.totalPages}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1 || isLoading}
                  className="text-xs flex items-center gap-1"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Previous</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(logsResponse.totalPages, p + 1))}
                  disabled={page >= logsResponse.totalPages || isLoading}
                  className="text-xs flex items-center gap-1"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Inspect Metadata Dialog */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-sky-600" />
                <h3 className="font-bold text-sm text-slate-800">Audit Log Event Details</h3>
              </div>
              <button
                onClick={() => setSelectedLog(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-md"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400">Action</p>
                  <div className="mt-1">{getActionBadge(selectedLog.action)}</div>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400">Target Entity</p>
                  <p className="font-semibold text-slate-800 mt-1">{selectedLog.targetEntity}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400">Target ID</p>
                  <p className="font-mono text-slate-700 mt-1">{selectedLog.targetId || 'None'}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400">Recorded At</p>
                  <p className="text-slate-700 mt-1">{new Date(selectedLog.createdAt).toLocaleString()}</p>
                </div>
              </div>

              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400 mb-1.5">Actor Info</p>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex items-center gap-3">
                  <div className="p-2 bg-sky-100 text-sky-700 rounded-full">
                    <User className="h-4 w-4" />
                  </div>
                  <div>
                    {typeof selectedLog.actorId === 'object' && selectedLog.actorId !== null ? (
                      <>
                        <p className="font-semibold text-slate-800">
                          {selectedLog.actorId.firstName} {selectedLog.actorId.lastName}
                        </p>
                        <p className="text-[11px] text-slate-500">{selectedLog.actorId.email}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">Role: {selectedLog.actorId.role}</p>
                      </>
                    ) : (
                      <p className="font-mono text-slate-700">{String(selectedLog.actorId)}</p>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400 mb-1.5">Event Metadata Payload</p>
                <pre className="p-3 bg-slate-900 text-emerald-400 rounded-lg overflow-x-auto font-mono text-[11px] leading-relaxed">
                  {JSON.stringify(selectedLog.metadata || {}, null, 2)}
                </pre>
              </div>
            </div>

            <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 flex justify-end">
              <Button size="sm" variant="outline" onClick={() => setSelectedLog(null)} className="text-xs">
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
