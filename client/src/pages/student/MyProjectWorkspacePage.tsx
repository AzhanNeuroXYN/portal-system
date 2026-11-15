import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { workspaceService } from '../../services/workspaceService.js';
import { IMilestone, MilestoneStatus } from '../../types/workspace.js';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import {
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  ExternalLink,
  Video,
  PlusCircle,
  FolderGit2,
  X,
  MessageSquare,
  Sparkles,
  Link as LinkIcon,
  HelpCircle,
  TrendingUp,
} from 'lucide-react';

export const MyProjectWorkspacePage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<'milestones' | 'meetings'>('milestones');
  const [submittingMilestone, setSubmittingMilestone] = useState<IMilestone | null>(null);
  const [submissionUrl, setSubmissionUrl] = useState('');
  const [submissionNotes, setSubmissionNotes] = useState('');
  const [modalError, setModalError] = useState<string | null>(null);

  // Fetch student workspace & stats
  const { data, isLoading } = useQuery({
    queryKey: ['myStudentWorkspace'],
    queryFn: () => workspaceService.getMyStudentWorkspace(),
  });

  const workspace = data?.workspace;
  const stats = data?.milestoneStats;
  const upcomingMeeting = data?.upcomingMeeting;

  // Fetch milestones
  const { data: milestones = [], isLoading: loadingMilestones } = useQuery({
    queryKey: ['workspaceMilestones', workspace?.id],
    queryFn: () => (workspace ? workspaceService.getWorkspaceMilestones(workspace.id) : []),
    enabled: !!workspace?.id,
  });

  // Fetch meetings
  const { data: meetings = [], isLoading: loadingMeetings } = useQuery({
    queryKey: ['workspaceMeetings', workspace?.id],
    queryFn: () => (workspace ? workspaceService.getWorkspaceMeetings(workspace.id) : []),
    enabled: !!workspace?.id,
  });

  const submitMutation = useMutation({
    mutationFn: () =>
      workspaceService.submitMilestone(submittingMilestone!.id, {
        submissionUrl: submissionUrl.trim() || undefined,
        submissionNotes: submissionNotes.trim() || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspaceMilestones', workspace?.id] });
      queryClient.invalidateQueries({ queryKey: ['myStudentWorkspace'] });
      setSubmittingMilestone(null);
      setSubmissionUrl('');
      setSubmissionNotes('');
      setModalError(null);
    },
    onError: (err: any) => {
      setModalError(err.response?.data?.message || 'Failed to submit deliverable');
    },
  });

  const handleOpenSubmitModal = (m: IMilestone) => {
    setSubmittingMilestone(m);
    setSubmissionUrl(m.submissionUrl || '');
    setSubmissionNotes(m.submissionNotes || '');
    setModalError(null);
  };

  const handleConfirmSubmit = () => {
    if (!submittingMilestone) return;
    if (submissionUrl && !submissionUrl.startsWith('http://') && !submissionUrl.startsWith('https://')) {
      setModalError('Deliverable link must start with http:// or https://');
      return;
    }
    submitMutation.mutate();
  };

  const getMilestoneBadge = (status: MilestoneStatus) => {
    switch (status) {
      case 'PENDING':
        return (
          <Badge variant="secondary" className="gap-1 text-slate-700 bg-slate-100">
            <Clock className="h-3 w-3" /> In Progress
          </Badge>
        );
      case 'SUBMITTED':
        return (
          <Badge variant="warning" className="gap-1 bg-amber-500 text-white">
            <Clock className="h-3 w-3" /> Under Review
          </Badge>
        );
      case 'APPROVED':
        return (
          <Badge variant="success" className="gap-1 bg-emerald-600 text-white">
            <CheckCircle2 className="h-3 w-3" /> Approved
          </Badge>
        );
      case 'REVISION_REQUIRED':
        return (
          <Badge variant="destructive" className="gap-1 bg-red-600 text-white">
            <AlertCircle className="h-3 w-3" /> Revision Required
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex items-center gap-3 text-slate-500 text-sm">
          <Sparkles className="h-5 w-5 animate-spin text-sky-600" />
          <span>Loading project workspace...</span>
        </div>
      </div>
    );
  }

  // If no active workspace
  if (!workspace) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Card className="border-dashed border-2 border-slate-200 py-16 text-center shadow-sm">
          <CardContent className="space-y-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
              <FolderGit2 className="h-8 w-8" />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h2 className="text-xl font-bold text-slate-900">No Active Project Workspace</h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Your dedicated project workspace activates automatically once a faculty supervisor accepts your FYP proposal.
              </p>
            </div>
            <div className="pt-2 flex justify-center gap-3">
              <Button onClick={() => navigate('/student/my-proposals')} className="gap-2 text-xs">
                <FileText className="h-4 w-4" /> View My Proposals
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate('/student/submit-proposal')}
                className="gap-2 text-xs"
              >
                <PlusCircle className="h-4 w-4" /> Submit a Proposal
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Workspace Header Hero */}
      <div className="rounded-2xl bg-gradient-to-r from-sky-900 via-indigo-950 to-slate-900 p-6 sm:p-8 text-white shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-400/30 text-[11px] font-semibold">
                ● Active Workspace
              </Badge>
              <span className="text-xs text-sky-200/80">Step 6 Project Hub</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {workspace.proposalId?.title || 'Final Year Project Workspace'}
            </h1>
            <p className="text-xs sm:text-sm text-sky-200/90 max-w-2xl leading-relaxed">
              Supervisor:{' '}
              <strong className="text-white">
                {workspace.supervisorId?.firstName} {workspace.supervisorId?.lastName}
              </strong>{' '}
              ({workspace.supervisorId?.email})
            </p>
          </div>

          {/* Overall Progress Gauge */}
          {stats && (
            <div className="rounded-2xl bg-white/10 p-5 border border-white/10 text-center min-w-[180px]">
              <span className="text-[11px] uppercase tracking-wider text-sky-200 font-semibold block mb-1">
                Milestone Progress
              </span>
              <div className="text-3xl font-black text-white">
                {stats.progressPercentage}%
              </div>
              <div className="w-full bg-white/20 rounded-full h-2 mt-2 overflow-hidden">
                <div
                  className="bg-emerald-400 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${stats.progressPercentage}%` }}
                />
              </div>
              <p className="text-[10px] text-sky-200/70 mt-1.5">
                {stats.approved} of {stats.total} approved
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Metrics Row */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Card className="shadow-sm border-slate-200">
            <CardContent className="pt-4 pb-4">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Total Deliverables
              </span>
              <div className="text-2xl font-bold text-slate-800 mt-1">{stats.total}</div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-slate-200">
            <CardContent className="pt-4 pb-4">
              <span className="text-[11px] font-semibold text-emerald-600 uppercase tracking-wider">
                Approved Milestones
              </span>
              <div className="text-2xl font-bold text-emerald-700 mt-1">{stats.approved}</div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-slate-200">
            <CardContent className="pt-4 pb-4">
              <span className="text-[11px] font-semibold text-amber-600 uppercase tracking-wider">
                Under Review
              </span>
              <div className="text-2xl font-bold text-amber-700 mt-1">{stats.submitted}</div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-slate-200">
            <CardContent className="pt-4 pb-4">
              <span className="text-[11px] font-semibold text-sky-600 uppercase tracking-wider">
                Next Sync Meeting
              </span>
              <div className="text-xs font-semibold text-slate-800 mt-1 truncate">
                {upcomingMeeting
                  ? new Date(upcomingMeeting.scheduledAt).toLocaleDateString()
                  : 'No scheduled sync'}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Workspace Navigation Tabs */}
      <div className="flex border-b border-slate-200 gap-4">
        <button
          onClick={() => setActiveTab('milestones')}
          className={`pb-3 text-sm font-semibold transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'milestones'
              ? 'border-sky-600 text-sky-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <TrendingUp className="h-4 w-4" />
          Milestones & Deliverables ({milestones.length})
        </button>
        <button
          onClick={() => setActiveTab('meetings')}
          className={`pb-3 text-sm font-semibold transition-all border-b-2 flex items-center gap-2 ${
            activeTab === 'meetings'
              ? 'border-sky-600 text-sky-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Calendar className="h-4 w-4" />
          Meetings & Agenda ({meetings.length})
        </button>
      </div>

      {/* TAB 1: MILESTONES */}
      {activeTab === 'milestones' && (
        <div className="space-y-4">
          {loadingMilestones ? (
            <div className="py-12 text-center text-slate-400">Loading workspace milestones...</div>
          ) : milestones.length === 0 ? (
            <Card className="border-dashed border-2 border-slate-200 py-12 text-center">
              <CardContent className="space-y-2">
                <HelpCircle className="h-8 w-8 text-slate-400 mx-auto" />
                <h3 className="text-sm font-semibold text-slate-700">No Milestones Assigned Yet</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Your supervisor will outline project deliverables, sprint timelines, and due dates here.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {milestones.map((m, idx) => {
                const isOverdue = new Date(m.dueDate) < new Date() && m.status !== 'APPROVED';

                return (
                  <Card key={m.id} className="transition-all hover:shadow-sm">
                    <CardHeader className="pb-3">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                              Task #{idx + 1}
                            </span>
                            <CardTitle className="text-base font-bold text-slate-900">
                              {m.title}
                            </CardTitle>
                          </div>
                          <div className="flex items-center gap-4 text-xs text-slate-500">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5 text-slate-400" />
                              Due: <strong>{new Date(m.dueDate).toLocaleDateString()}</strong>
                            </span>
                            {isOverdue && (
                              <span className="text-red-600 font-semibold flex items-center gap-1">
                                <AlertCircle className="h-3.5 w-3.5" /> Overdue
                              </span>
                            )}
                          </div>
                        </div>

                        <div>{getMilestoneBadge(m.status)}</div>
                      </div>
                    </CardHeader>

                    <CardContent className="pt-0 space-y-4 text-xs">
                      <p className="text-slate-600 leading-relaxed">{m.description}</p>

                      {/* Submitted Work Snippet */}
                      {(m.submissionUrl || m.submissionNotes) && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-1.5">
                          <span className="font-semibold text-slate-700 uppercase tracking-wider text-[10px] block">
                            Your Submission Deliverable:
                          </span>
                          {m.submissionUrl && (
                            <div className="flex items-center gap-1.5 text-sky-700 font-medium">
                              <LinkIcon className="h-3.5 w-3.5 text-sky-600" />
                              <a
                                href={m.submissionUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="underline hover:text-sky-900 truncate"
                              >
                                {m.submissionUrl}
                              </a>
                            </div>
                          )}
                          {m.submissionNotes && (
                            <p className="text-slate-600 italic mt-0.5">&ldquo;{m.submissionNotes}&rdquo;</p>
                          )}
                          {m.submittedAt && (
                            <span className="text-[10px] text-slate-400 block pt-1">
                              Submitted on: {new Date(m.submittedAt).toLocaleString()}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Teacher Feedback Banner */}
                      {m.teacherFeedback && (
                        <div
                          className={`rounded-xl border p-3.5 space-y-1 ${
                            m.status === 'APPROVED'
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                              : 'border-red-200 bg-red-50 text-red-900'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 font-semibold text-xs">
                            <MessageSquare className="h-3.5 w-3.5" />
                            <span>Supervisor Feedback & Notes:</span>
                          </div>
                          <p className="leading-relaxed pl-5 text-xs">{m.teacherFeedback}</p>
                        </div>
                      )}

                      {/* Action Button */}
                      {m.status !== 'APPROVED' && (
                        <div className="flex justify-end pt-2">
                          <Button
                            size="sm"
                            onClick={() => handleOpenSubmitModal(m)}
                            className="gap-1.5 text-xs bg-sky-600 hover:bg-sky-700 text-white"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            {m.status === 'SUBMITTED' ? 'Update Submission' : 'Submit Deliverable'}
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MEETINGS */}
      {activeTab === 'meetings' && (
        <div className="space-y-4">
          {loadingMeetings ? (
            <div className="py-12 text-center text-slate-400">Loading sync meetings...</div>
          ) : meetings.length === 0 ? (
            <Card className="border-dashed border-2 border-slate-200 py-12 text-center">
              <CardContent className="space-y-2">
                <Calendar className="h-8 w-8 text-slate-400 mx-auto" />
                <h3 className="text-sm font-semibold text-slate-700">No Meetings Scheduled</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Your supervisor will schedule check-ins, sprint demos, and milestone reviews here.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {meetings.map((mt) => {
                const isPast = new Date(mt.scheduledAt) < new Date();

                return (
                  <Card key={mt.id} className="transition-all hover:shadow-sm">
                    <CardHeader className="pb-3">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1">
                          <CardTitle className="text-base font-bold text-slate-900">
                            {mt.title}
                          </CardTitle>
                          <div className="flex items-center gap-3 text-xs text-slate-500">
                            <span className="flex items-center gap-1 font-semibold text-slate-700">
                              <Calendar className="h-3.5 w-3.5 text-sky-600" />
                              {new Date(mt.scheduledAt).toLocaleString()}
                            </span>
                            <span>With: {mt.supervisorId?.firstName} {mt.supervisorId?.lastName}</span>
                          </div>
                        </div>

                        <div>
                          <Badge
                            variant={
                              mt.status === 'COMPLETED'
                                ? 'success'
                                : mt.status === 'CANCELLED'
                                ? 'destructive'
                                : isPast
                                ? 'secondary'
                                : 'warning'
                            }
                            className="gap-1 font-semibold text-xs"
                          >
                            {mt.status === 'SCHEDULED' && isPast ? 'Awaiting Wrap-up' : mt.status}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="pt-0 space-y-3 text-xs">
                      <div>
                        <span className="font-semibold text-slate-700 uppercase tracking-wider text-[10px]">
                          Agenda
                        </span>
                        <p className="text-slate-600 mt-0.5 leading-relaxed">{mt.agenda}</p>
                      </div>

                      {/* Meeting Minutes / Notes */}
                      {mt.notes && (
                        <div className="rounded-xl border border-sky-100 bg-sky-50/60 p-3 space-y-1">
                          <span className="font-semibold text-sky-950 uppercase tracking-wider text-[10px]">
                            Supervisor Minutes & Action Items:
                          </span>
                          <p className="text-slate-700 leading-relaxed">{mt.notes}</p>
                        </div>
                      )}

                      {/* Join Meeting CTA if link exists */}
                      {mt.status === 'SCHEDULED' && mt.meetingLink && (
                        <div className="pt-2 flex justify-end">
                          <a href={mt.meetingLink} target="_blank" rel="noreferrer">
                            <Button size="sm" className="gap-1.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white">
                              <Video className="h-3.5 w-3.5" />
                              Join Video Call
                            </Button>
                          </a>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUBMIT DELIVERABLE MODAL */}
      {submittingMilestone && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FileText className="h-5 w-5 text-sky-600" />
                Submit Milestone Deliverable
              </h3>
              <button
                onClick={() => setSubmittingMilestone(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Submit progress for: <strong>{submittingMilestone.title}</strong>
            </p>

            {modalError && (
              <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Deliverable Artifact URL (GitHub, Google Drive, or Cloud Link)
                </label>
                <input
                  type="text"
                  value={submissionUrl}
                  onChange={(e) => setSubmissionUrl(e.target.value)}
                  placeholder="https://github.com/my-fyp-repo or https://drive.google.com/..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Submission Notes & Description
                </label>
                <textarea
                  rows={4}
                  value={submissionNotes}
                  onChange={(e) => setSubmissionNotes(e.target.value)}
                  placeholder="Describe your implementation progress, test suite results, or attached documents..."
                  className="w-full rounded-lg border border-slate-300 p-2.5 text-xs focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSubmittingMilestone(null)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleConfirmSubmit}
                disabled={submitMutation.isPending}
                className="text-xs bg-sky-600 hover:bg-sky-700 text-white"
              >
                {submitMutation.isPending ? 'Submitting...' : 'Confirm Submission'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
