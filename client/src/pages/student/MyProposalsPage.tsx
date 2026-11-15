import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { proposalService } from '../../services/proposalService.js';
import { ProposalStatus } from '../../types/proposal.js';
import { Card, CardHeader, CardContent } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import {
  BrainCircuit,
  Calendar,
  AlertCircle,
  Clock,
  CheckCircle2,
  XCircle,
  Archive,
  ChevronDown,
  ChevronUp,
  PlusCircle,
  Trash2,
  Sparkles,
  Info,
} from 'lucide-react';

export const MyProposalsPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [expandedProposalId, setExpandedProposalId] = useState<string | null>(null);
  const [withdrawingProposalId, setWithdrawingProposalId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const { data: proposals = [], isLoading } = useQuery({
    queryKey: ['myProposals'],
    queryFn: () => proposalService.getMyProposals(),
  });

  const withdrawMutation = useMutation({
    mutationFn: (id: string) => proposalService.withdrawProposal(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myProposals'] });
      setWithdrawingProposalId(null);
      setActionError(null);
    },
    onError: (err: any) => {
      setActionError(err.response?.data?.message || 'Failed to withdraw proposal');
    },
  });

  const activeProposal = proposals.find(
    (p) => p.status === 'PENDING' || p.status === 'ACCEPTED'
  );

  const toggleExpand = (id: string) => {
    setExpandedProposalId((prev) => (prev === id ? null : id));
  };

  const getStatusBadge = (status: ProposalStatus) => {
    switch (status) {
      case 'PENDING':
        return (
          <Badge variant="warning" className="gap-1">
            <Clock className="h-3 w-3" />
            Under Review (Pending)
          </Badge>
        );
      case 'ACCEPTED':
        return (
          <Badge variant="success" className="gap-1 bg-emerald-600">
            <CheckCircle2 className="h-3 w-3" />
            Accepted by Supervisor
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
        return (
          <Badge variant="outline" className="gap-1 text-slate-500 border-slate-300">
            <Archive className="h-3 w-3" />
            Withdrawn
          </Badge>
        );
      case 'COMPLETED':
        return (
          <Badge variant="info" className="gap-1 bg-sky-700">
            <CheckCircle2 className="h-3 w-3" />
            Completed FYP
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My FYP Proposals</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track submission status, supervisor reviews, and explainable AI compatibility analysis.
          </p>
        </div>

        <div>
          <Button
            onClick={() => navigate('/student/submit-proposal')}
            disabled={!!activeProposal}
            className="gap-2 bg-sky-600 hover:bg-sky-700"
          >
            <PlusCircle className="h-4 w-4" />
            Submit New Proposal
          </Button>
        </div>
      </div>

      {/* Active Proposal Lock Banner */}
      {activeProposal && (
        <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 text-xs text-sky-900 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Info className="h-4 w-4 text-sky-600 flex-shrink-0" />
            <span>
              <strong>Single Active Proposal Policy:</strong> You currently have an active proposal (
              {activeProposal.status}: &ldquo;{activeProposal.title}&rdquo;). A new proposal cannot be submitted until your active proposal concludes.
            </span>
          </div>
        </div>
      )}

      {/* Error Message */}
      {actionError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Proposals List */}
      {isLoading ? (
        <div className="py-12 text-center text-slate-400">Loading your proposal history...</div>
      ) : proposals.length === 0 ? (
        <Card className="border-dashed border-2 border-slate-200 py-12 text-center">
          <CardContent className="space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sky-50 text-sky-600">
              <BrainCircuit className="h-8 w-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-slate-800">No Proposals Submitted Yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Explore faculty specializations in the supervisor directory and submit your project proposal with real-time AI scoring.
              </p>
            </div>
            <div className="pt-2">
              <Button onClick={() => navigate('/student/submit-proposal')} className="gap-2">
                <PlusCircle className="h-4 w-4" />
                Submit Your First Proposal
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {proposals.map((p) => {
            const isExpanded = expandedProposalId === p.id;
            const ai = p.aiAnalysis;

            return (
              <Card key={p.id} className="transition-all hover:shadow-sm overflow-hidden">
                <CardHeader className="cursor-pointer pb-4" onClick={() => toggleExpand(p.id)}>
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2.5">
                        <span className="font-semibold text-slate-900 text-base">{p.title}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                        <span>
                          Supervisor:{' '}
                          <strong className="text-slate-700">
                            {p.targetTeacherId?.firstName} {p.targetTeacherId?.lastName}
                          </strong>
                        </span>
                        {p.departmentId && (
                          <span>
                            Department:{' '}
                            <strong className="text-slate-700">{p.departmentId.name}</strong>
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-slate-400" />
                          {new Date(p.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {getStatusBadge(p.status)}
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4 text-slate-400" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-slate-400" />
                        )}
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                {/* Collapsible Details */}
                {isExpanded && (
                  <CardContent className="border-t border-slate-100 pt-5 space-y-5 bg-slate-50/30">
                    {/* Rejection Notice if applicable */}
                    {p.status === 'REJECTED' && (
                      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-900 space-y-1">
                        <div className="flex items-center gap-2 font-semibold text-red-800">
                          <XCircle className="h-4 w-4 text-red-600" />
                          <span>Supervisor Rejection Feedback</span>
                        </div>
                        <p className="mt-1 leading-relaxed pl-6">
                          {p.rejectionReason || 'No specific explanation provided.'}
                        </p>
                      </div>
                    )}

                    {/* AI Analysis Card */}
                    {ai && (
                      <div className="rounded-xl border border-sky-100 bg-sky-50/60 p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-sky-950 font-semibold text-xs">
                            <Sparkles className="h-4 w-4 text-sky-600" />
                            <span>AI Supervisor Compatibility Report</span>
                          </div>
                          <Badge variant="info" className="text-xs px-2.5 py-0.5 font-bold">
                            Match Score: {ai.matchingScore}%
                          </Badge>
                        </div>

                        <p className="text-xs text-slate-700 leading-relaxed">{ai.summary}</p>

                        <div className="space-y-1">
                          <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                            Extracted Research Keywords:
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {ai.keywords?.map((kw, i) => (
                              <span
                                key={i}
                                className="rounded bg-white px-2 py-0.5 text-[11px] font-medium text-sky-800 border border-sky-200"
                              >
                                #{kw}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="rounded-lg bg-white/90 p-3 border border-sky-200 text-xs text-slate-700">
                          <span className="font-semibold text-slate-800">Suitability Rationale: </span>
                          {ai.matchingExplanation}
                        </div>
                      </div>
                    )}

                    {/* Proposal Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="rounded-lg border border-slate-200 bg-white p-3 space-y-1">
                        <span className="font-semibold text-slate-700 uppercase tracking-wider text-[10px]">
                          Research Objectives
                        </span>
                        <p className="text-slate-600 whitespace-pre-line leading-relaxed">
                          {p.objectives}
                        </p>
                      </div>

                      <div className="rounded-lg border border-slate-200 bg-white p-3 space-y-1">
                        <span className="font-semibold text-slate-700 uppercase tracking-wider text-[10px]">
                          Proposed Methodology
                        </span>
                        <p className="text-slate-600 whitespace-pre-line leading-relaxed">
                          {p.methodology}
                        </p>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="flex items-center justify-between border-t border-slate-200 pt-4">
                      <span className="text-[11px] text-slate-400">Proposal ID: {p.id}</span>

                      {/* Withdrawal Button for PENDING only */}
                      {p.status === 'PENDING' && (
                        <div>
                          {withdrawingProposalId === p.id ? (
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-red-600 font-medium">Confirm withdraw?</span>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setWithdrawingProposalId(null)}
                                className="h-7 text-xs"
                              >
                                Cancel
                              </Button>
                              <Button
                                size="sm"
                                variant="danger"
                                onClick={() => withdrawMutation.mutate(p.id)}
                                disabled={withdrawMutation.isPending}
                                className="h-7 text-xs gap-1"
                              >
                                <Trash2 className="h-3 w-3" />
                                Yes, Withdraw
                              </Button>
                            </div>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setWithdrawingProposalId(p.id)}
                              className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 gap-1"
                            >
                              <Trash2 className="h-3 w-3" />
                              Withdraw Proposal
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
