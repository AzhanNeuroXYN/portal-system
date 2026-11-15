import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { proposalService } from '../../services/proposalService.js';
import { IFYPProposal, ProposalStatus } from '../../types/proposal.js';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import {
  BrainCircuit,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  User,
  Filter,
  AlertCircle,
  Mail,
  Calendar,
  X,
  FileCheck,
} from 'lucide-react';

export const ProposalReviewPage: React.FC = () => {
  const queryClient = useQueryClient();

  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [selectedProposal, setSelectedProposal] = useState<IFYPProposal | null>(null);
  const [rejectionModalOpen, setRejectionModalOpen] = useState<boolean>(false);
  const [rejectionReason, setRejectionReason] = useState<string>('');
  const [acceptModalOpen, setAcceptModalOpen] = useState<boolean>(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Fetch proposals received by this teacher
  const { data, isLoading } = useQuery({
    queryKey: ['receivedProposals', statusFilter],
    queryFn: () =>
      proposalService.getReceivedProposals({
        status: statusFilter === 'ALL' ? undefined : (statusFilter as ProposalStatus),
        limit: 50,
      }),
  });

  const proposals = data?.proposals || [];
  const stats = data?.supervisorStats;

  const reviewMutation = useMutation({
    mutationFn: ({
      proposalId,
      decision,
      reason,
    }: {
      proposalId: string;
      decision: 'ACCEPT' | 'REJECT';
      reason?: string;
    }) =>
      proposalService.reviewProposal(proposalId, {
        decision,
        rejectionReason: reason,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['receivedProposals'] });
      setRejectionModalOpen(false);
      setAcceptModalOpen(false);
      setRejectionReason('');
      setSelectedProposal(null);
      setModalError(null);
    },
    onError: (err: any) => {
      setModalError(err.response?.data?.message || 'Failed to review proposal');
    },
  });

  const handleOpenReject = (p: IFYPProposal) => {
    setSelectedProposal(p);
    setRejectionReason('');
    setModalError(null);
    setRejectionModalOpen(true);
  };

  const handleOpenAccept = (p: IFYPProposal) => {
    setSelectedProposal(p);
    setModalError(null);
    setAcceptModalOpen(true);
  };

  const handleConfirmReject = () => {
    if (!selectedProposal) return;
    if (rejectionReason.trim().length < 5) {
      setModalError('Rejection reason must be at least 5 characters long.');
      return;
    }
    reviewMutation.mutate({
      proposalId: selectedProposal.id,
      decision: 'REJECT',
      reason: rejectionReason.trim(),
    });
  };

  const handleConfirmAccept = () => {
    if (!selectedProposal) return;
    reviewMutation.mutate({
      proposalId: selectedProposal.id,
      decision: 'ACCEPT',
    });
  };

  const getStatusBadge = (status: ProposalStatus) => {
    switch (status) {
      case 'PENDING':
        return (
          <Badge variant="warning" className="gap-1">
            <Clock className="h-3 w-3" />
            Pending Review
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
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header & Capacity Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">FYP Proposal Inquiries & Reviews</h1>
          <p className="text-sm text-slate-500 mt-1">
            Review student project submissions with integrated AI supervisor suitability analysis.
          </p>
        </div>

        {/* Supervision Capacity Widget */}
        {stats && (
          <div className="flex items-center gap-3 rounded-xl border border-sky-200 bg-sky-50/70 p-3 text-xs">
            <div>
              <span className="font-semibold text-sky-950 block">Supervision Capacity</span>
              <span className="text-sky-800">
                Load: <strong>{stats.currentLoad}</strong> / {stats.maxCapacity} active projects
              </span>
            </div>
            <Badge
              variant={stats.currentLoad < stats.maxCapacity ? 'success' : 'danger'}
              className="px-2 py-0.5 text-[11px]"
            >
              {stats.currentLoad < stats.maxCapacity ? 'Intake Open' : 'Capacity Full'}
            </Badge>
          </div>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <Filter className="h-4 w-4 text-slate-400 mr-1 flex-shrink-0" />
        {['ALL', 'PENDING', 'ACCEPTED', 'REJECTED', 'WITHDRAWN', 'COMPLETED'].map((tab) => (
          <button
            key={tab}
            onClick={() => setStatusFilter(tab)}
            className={`rounded-lg px-3 py-1.5 font-medium transition-all ${
              statusFilter === tab
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Proposals Roster */}
      {isLoading ? (
        <div className="py-12 text-center text-slate-400">Loading received proposals...</div>
      ) : proposals.length === 0 ? (
        <Card className="border-dashed border-2 border-slate-200 py-12 text-center">
          <CardContent className="space-y-3">
            <BrainCircuit className="mx-auto h-10 w-10 text-slate-300" />
            <h3 className="text-base font-semibold text-slate-800">No Proposals Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              No student submissions match status &ldquo;{statusFilter}&rdquo;. New proposals targeted to your profile will appear here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-5">
          {proposals.map((p) => {
            const ai = p.aiAnalysis;
            const isPending = p.status === 'PENDING';

            return (
              <Card key={p.id} className="overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <CardHeader className="bg-slate-50/50 pb-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-base font-bold text-slate-900">{p.title}</CardTitle>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <User className="h-3 w-3 text-slate-400" />
                          Student:{' '}
                          <strong className="text-slate-700">
                            {p.studentId?.firstName} {p.studentId?.lastName}
                          </strong>
                          {p.studentId?.identifier && ` (${p.studentId.identifier})`}
                        </span>
                        <span className="flex items-center gap-1">
                          <Mail className="h-3 w-3 text-slate-400" />
                          {p.studentId?.email}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-slate-400" />
                          {new Date(p.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">{getStatusBadge(p.status)}</div>
                  </div>
                </CardHeader>

                <CardContent className="pt-4 space-y-4">
                  {/* AI Supervisor Compatibility Card */}
                  {ai && (
                    <div className="rounded-xl border border-sky-100 bg-sky-50/60 p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sky-950 font-semibold text-xs">
                          <Sparkles className="h-4 w-4 text-sky-600" />
                          <span>AI Alignment with Your Research Expertise</span>
                        </div>
                        <Badge variant="info" className="text-xs px-2.5 py-0.5 font-bold">
                          Suitability: {ai.matchingScore}%
                        </Badge>
                      </div>

                      <p className="text-xs text-slate-700 leading-relaxed">{ai.summary}</p>

                      <div className="space-y-1">
                        <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                          Extracted Domain Keywords:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {ai.keywords?.map((kw, idx) => (
                            <span
                              key={idx}
                              className="rounded bg-white px-2 py-0.5 text-[11px] font-medium text-sky-800 border border-sky-200"
                            >
                              #{kw}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-lg bg-white/90 p-3 border border-sky-200 text-xs text-slate-700">
                        <span className="font-semibold text-slate-800">Matching Explanation: </span>
                        {ai.matchingExplanation}
                      </div>
                    </div>
                  )}

                  {/* Proposal Text Blocks */}
                  <div className="space-y-3 text-xs">
                    <div>
                      <span className="font-semibold text-slate-700 uppercase tracking-wider text-[10px]">
                        Abstract
                      </span>
                      <p className="mt-1 text-slate-600 leading-relaxed">{p.abstract}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                      <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                        <span className="font-semibold text-slate-700 uppercase tracking-wider text-[10px]">
                          Research Objectives
                        </span>
                        <p className="mt-1 text-slate-600 whitespace-pre-line leading-relaxed">
                          {p.objectives}
                        </p>
                      </div>

                      <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                        <span className="font-semibold text-slate-700 uppercase tracking-wider text-[10px]">
                          Methodology
                        </span>
                        <p className="mt-1 text-slate-600 whitespace-pre-line leading-relaxed">
                          {p.methodology}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Rejection notice if previously rejected */}
                  {p.status === 'REJECTED' && p.rejectionReason && (
                    <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                      <strong>Rejection Reason Given:</strong> {p.rejectionReason}
                    </div>
                  )}

                  {/* Action Buttons for PENDING */}
                  {isPending && (
                    <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenReject(p)}
                        className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 gap-1"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject Proposal
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleOpenAccept(p)}
                        disabled={stats ? stats.currentLoad >= stats.maxCapacity : false}
                        className="text-xs bg-emerald-600 hover:bg-emerald-700 gap-1 text-white"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Accept as Supervisor
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* REJECT MODAL */}
      {rejectionModalOpen && selectedProposal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <XCircle className="h-5 w-5 text-red-500" />
                Reject Project Proposal
              </h3>
              <button
                onClick={() => setRejectionModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Provide constructive academic feedback to{' '}
              <strong>
                {selectedProposal.studentId?.firstName} {selectedProposal.studentId?.lastName}
              </strong>{' '}
              for: &ldquo;{selectedProposal.title}&rdquo;.
            </p>

            {modalError && (
              <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Feedback & Reason for Rejection <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={4}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g. The proposed methodology falls outside current laboratory facilities. I recommend consulting Dr. Smith in the Networks laboratory..."
                className="w-full rounded-lg border border-slate-300 p-2.5 text-xs focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500"
              />
              <p className="text-[11px] text-slate-400 mt-1">Minimum 5 characters required.</p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setRejectionModalOpen(false)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={handleConfirmReject}
                disabled={reviewMutation.isPending}
                className="text-xs gap-1"
              >
                {reviewMutation.isPending ? 'Rejecting...' : 'Confirm Rejection'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ACCEPT MODAL */}
      {acceptModalOpen && selectedProposal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                Confirm FYP Supervisor Acceptance
              </h3>
              <button
                onClick={() => setAcceptModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to accept{' '}
              <strong>
                {selectedProposal.studentId?.firstName} {selectedProposal.studentId?.lastName}
              </strong>{' '}
              for the project: &ldquo;{selectedProposal.title}&rdquo;?
            </p>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-900 space-y-1">
              <p className="font-semibold">Capacity Impact:</p>
              <p>
                Accepting this proposal will atomically increment your current supervision load by +1 (
                {stats?.currentLoad} &rarr; {(stats?.currentLoad || 0) + 1} / {stats?.maxCapacity}).
              </p>
            </div>

            {modalError && (
              <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAcceptModalOpen(false)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleConfirmAccept}
                disabled={reviewMutation.isPending}
                className="text-xs bg-emerald-600 hover:bg-emerald-700 gap-1 text-white"
              >
                {reviewMutation.isPending ? 'Accepting...' : 'Confirm & Accept Project'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
