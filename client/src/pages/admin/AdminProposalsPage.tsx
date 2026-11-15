import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { proposalService } from '../../services/proposalService.js';
import { IFYPProposal, ProposalStatus } from '../../types/proposal.js';
import { Card, CardContent } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import {
  BrainCircuit,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  Eye,
  X,
  FileCheck,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';

export const AdminProposalsPage: React.FC = () => {
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [page, setPage] = useState<number>(1);
  const [selectedProposal, setSelectedProposal] = useState<IFYPProposal | null>(null);
  const [completeModalOpen, setCompleteModalOpen] = useState<boolean>(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['adminProposals', statusFilter, searchTerm, page],
    queryFn: () =>
      proposalService.getAdminProposals({
        status: statusFilter === 'ALL' ? undefined : (statusFilter as ProposalStatus),
        search: searchTerm || undefined,
        page,
        limit: 10,
      }),
  });

  const proposals = data?.proposals || [];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;

  const completeMutation = useMutation({
    mutationFn: (id: string) => proposalService.completeProposal(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminProposals'] });
      setCompleteModalOpen(false);
      setSelectedProposal(null);
      setActionError(null);
    },
    onError: (err: any) => {
      setActionError(err.response?.data?.message || 'Failed to complete proposal');
    },
  });

  const getStatusBadge = (status: ProposalStatus) => {
    switch (status) {
      case 'PENDING':
        return (
          <Badge variant="warning" className="gap-1">
            <Clock className="h-3 w-3" />
            Pending
          </Badge>
        );
      case 'ACCEPTED':
        return (
          <Badge variant="success" className="gap-1 bg-emerald-600">
            <CheckCircle2 className="h-3 w-3" />
            Accepted
          </Badge>
        );
      case 'REJECTED':
        return (
          <Badge variant="danger" className="gap-1">
            <XCircle className="h-3 w-3" />
            Rejected
          </Badge>
        );
      case 'WITHDRAWN':
        return <Badge variant="outline">Withdrawn</Badge>;
      case 'COMPLETED':
        return (
          <Badge variant="info" className="gap-1 bg-sky-700">
            <FileCheck className="h-3 w-3" />
            Completed
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">University FYP Proposal Governance</h1>
          <p className="text-sm text-slate-500 mt-1">
            Institutional oversight of Final Year Project proposals, supervisor allocations, and AI scores.
          </p>
        </div>

        <Badge variant="outline" className="gap-1 text-slate-600 border-slate-300 bg-white py-1">
          <ShieldCheck className="h-4 w-4 text-sky-600" />
          Strict Tenant Isolation Active
        </Badge>
      </div>

      {/* Filter and Search Bar */}
      <Card className="shadow-sm">
        <CardContent className="pt-5 pb-5">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search proposal titles..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-lg border border-slate-300 pl-10 pr-4 py-2 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
              <Filter className="h-4 w-4 text-slate-400 mr-1" />
              {['ALL', 'PENDING', 'ACCEPTED', 'REJECTED', 'WITHDRAWN', 'COMPLETED'].map((st) => (
                <button
                  key={st}
                  onClick={() => {
                    setStatusFilter(st);
                    setPage(1);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    statusFilter === st
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Error alert */}
      {actionError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
          {actionError}
        </div>
      )}

      {/* Proposals Table */}
      <Card className="shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-600 font-semibold uppercase tracking-wider">
                <th className="px-4 py-3.5">Proposal Title</th>
                <th className="px-4 py-3.5">Student</th>
                <th className="px-4 py-3.5">Target Supervisor</th>
                <th className="px-4 py-3.5">Department</th>
                <th className="px-4 py-3.5">AI Compatibility</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    Loading university proposals...
                  </td>
                </tr>
              ) : proposals.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No proposals match query filters.
                  </td>
                </tr>
              ) : (
                proposals.map((p) => {
                  const score = p.aiAnalysis?.matchingScore ?? 0;
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-4 py-3.5 font-semibold text-slate-900 max-w-xs truncate">
                        {p.title}
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">
                        <div>
                          {p.studentId?.firstName} {p.studentId?.lastName}
                        </div>
                        <div className="text-[11px] text-slate-400">{p.studentId?.identifier || p.studentId?.email}</div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">
                        <div>
                          {p.targetTeacherId?.firstName} {p.targetTeacherId?.lastName}
                        </div>
                        <div className="text-[11px] text-slate-400">{p.targetTeacherId?.email}</div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">
                        {p.departmentId?.name || 'General CS'}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge
                          variant={score >= 70 ? 'success' : score >= 45 ? 'info' : 'warning'}
                          className="font-bold text-[11px]"
                        >
                          {score}% Match
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5">{getStatusBadge(p.status)}</td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedProposal(p)}
                            className="h-8 gap-1 text-slate-600 hover:text-slate-900"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Details
                          </Button>
                          {p.status === 'ACCEPTED' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedProposal(p);
                                setCompleteModalOpen(true);
                              }}
                              className="h-8 text-xs text-sky-700 hover:bg-sky-50 border-sky-300"
                            >
                              Complete
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs text-slate-500">
          <span>
            Showing {proposals.length} of {total} records (Page {page} of {totalPages})
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              className="h-8 w-8 p-0"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
              className="h-8 w-8 p-0"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>

      {/* DETAIL MODAL */}
      {selectedProposal && !completeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <BrainCircuit className="h-5 w-5 text-sky-600" />
                <h3 className="text-base font-bold text-slate-900">Proposal Audit Inspection</h3>
              </div>
              <button
                onClick={() => setSelectedProposal(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <span className="text-[10px] font-semibold text-slate-400 uppercase">Project Title</span>
              <h2 className="text-lg font-bold text-slate-900 mt-0.5">{selectedProposal.title}</h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="rounded-lg bg-slate-50 p-2.5">
                <span className="text-slate-400 block text-[10px]">Student</span>
                <span className="font-semibold text-slate-800">
                  {selectedProposal.studentId?.firstName} {selectedProposal.studentId?.lastName}
                </span>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5">
                <span className="text-slate-400 block text-[10px]">Supervisor</span>
                <span className="font-semibold text-slate-800">
                  {selectedProposal.targetTeacherId?.firstName} {selectedProposal.targetTeacherId?.lastName}
                </span>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5">
                <span className="text-slate-400 block text-[10px]">Department</span>
                <span className="font-semibold text-slate-800">
                  {selectedProposal.departmentId?.name || 'General CS'}
                </span>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5">
                <span className="text-slate-400 block text-[10px]">Status</span>
                <div className="mt-0.5">{getStatusBadge(selectedProposal.status)}</div>
              </div>
            </div>

            {/* AI Analysis View */}
            {selectedProposal.aiAnalysis && (
              <div className="rounded-xl border border-sky-100 bg-sky-50/70 p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sky-950 flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-sky-600" />
                    AI Supervisor Semantic Compatibility
                  </span>
                  <Badge variant="info">Score: {selectedProposal.aiAnalysis.matchingScore}%</Badge>
                </div>

                <p className="text-slate-700 leading-relaxed">
                  {selectedProposal.aiAnalysis.summary}
                </p>

                <div className="flex flex-wrap gap-1 pt-1">
                  {selectedProposal.aiAnalysis.keywords?.map((kw, i) => (
                    <span
                      key={i}
                      className="rounded bg-white px-2 py-0.5 text-[10px] font-medium text-sky-800 border border-sky-200"
                    >
                      #{kw}
                    </span>
                  ))}
                </div>

                <div className="rounded bg-white/90 p-2.5 border border-sky-200 text-slate-700 mt-2">
                  <strong>Rationale: </strong> {selectedProposal.aiAnalysis.matchingExplanation}
                </div>
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div>
                <span className="font-semibold text-slate-700 uppercase tracking-wider text-[10px]">
                  Abstract
                </span>
                <p className="mt-1 text-slate-600 leading-relaxed">{selectedProposal.abstract}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <span className="font-semibold text-slate-700 uppercase tracking-wider text-[10px]">
                    Research Objectives
                  </span>
                  <p className="mt-1 text-slate-600 whitespace-pre-line leading-relaxed">
                    {selectedProposal.objectives}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <span className="font-semibold text-slate-700 uppercase tracking-wider text-[10px]">
                    Methodology
                  </span>
                  <p className="mt-1 text-slate-600 whitespace-pre-line leading-relaxed">
                    {selectedProposal.methodology}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button onClick={() => setSelectedProposal(null)} size="sm">
                Close Inspection
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MARK COMPLETED MODAL */}
      {completeModalOpen && selectedProposal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FileCheck className="h-5 w-5 text-sky-600" />
                Complete FYP Project
              </h3>
              <button
                onClick={() => setCompleteModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-slate-600">
              Confirm marking proposal &ldquo;<strong>{selectedProposal.title}</strong>&rdquo; as{' '}
              <strong>COMPLETED</strong>?
            </p>

            <div className="rounded-lg border border-sky-200 bg-sky-50 p-3 text-sky-900 space-y-1">
              <p className="font-semibold">Capacity Release:</p>
              <p>
                This action records successful project conclusion and releases 1 supervision capacity slot back to supervisor{' '}
                {selectedProposal.targetTeacherId?.firstName} {selectedProposal.targetTeacherId?.lastName}.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCompleteModalOpen(false)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={() => completeMutation.mutate(selectedProposal.id)}
                disabled={completeMutation.isPending}
                className="text-xs bg-sky-600 hover:bg-sky-700 text-white"
              >
                {completeMutation.isPending ? 'Completing...' : 'Confirm Completion'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
