import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { workspaceService } from '../../services/workspaceService.js';
import { IMilestone, IMeeting, WorkspaceStatus, MilestoneStatus } from '../../types/workspace.js';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import {
  Users,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Video,
  PlusCircle,
  FolderGit2,
  X,
  MessageSquare,
  Sparkles,
  Link as LinkIcon,
  TrendingUp,
  UserCheck,
} from 'lucide-react';

export const SupervisionWorkspacePage: React.FC = () => {
  const queryClient = useQueryClient();

  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'milestones' | 'meetings'>('milestones');

  // Modals state
  const [addMilestoneOpen, setAddMilestoneOpen] = useState(false);
  const [milestoneTitle, setMilestoneTitle] = useState('');
  const [milestoneDesc, setMilestoneDesc] = useState('');
  const [milestoneDueDate, setMilestoneDueDate] = useState('');

  const [reviewMilestoneModal, setReviewMilestoneModal] = useState<IMilestone | null>(null);
  const [reviewDecision, setReviewDecision] = useState<'APPROVED' | 'REVISION_REQUIRED'>('APPROVED');
  const [reviewFeedback, setReviewFeedback] = useState('');

  const [scheduleMeetingOpen, setScheduleMeetingOpen] = useState(false);
  const [meetingTitle, setMeetingTitle] = useState('');
  const [meetingAgenda, setMeetingAgenda] = useState('');
  const [meetingDate, setMeetingDate] = useState('');
  const [meetingLink, setMeetingLink] = useState('');

  const [updateMeetingModal, setUpdateMeetingModal] = useState<IMeeting | null>(null);
  const [meetingNotes, setMeetingNotes] = useState('');
  const [meetingStatusUpdate, setMeetingStatusUpdate] = useState<'SCHEDULED' | 'COMPLETED' | 'CANCELLED'>('COMPLETED');

  const [modalError, setModalError] = useState<string | null>(null);

  // Fetch all workspaces supervised by this teacher
  const { data: workspaces = [], isLoading: loadingWorkspaces } = useQuery({
    queryKey: ['supervisorWorkspaces'],
    queryFn: () => workspaceService.getSupervisorWorkspaces(),
  });

  // Default select first workspace if none selected
  const activeWorkspaceItem =
    workspaces.find((w) => w.workspace.id === selectedWorkspaceId) || workspaces[0] || null;
  const activeWorkspace = activeWorkspaceItem?.workspace;

  // Fetch milestones for active workspace
  const { data: milestones = [], isLoading: loadingMilestones } = useQuery({
    queryKey: ['workspaceMilestones', activeWorkspace?.id],
    queryFn: () => (activeWorkspace ? workspaceService.getWorkspaceMilestones(activeWorkspace.id) : []),
    enabled: !!activeWorkspace?.id,
  });

  // Fetch meetings for active workspace
  const { data: meetings = [], isLoading: loadingMeetings } = useQuery({
    queryKey: ['workspaceMeetings', activeWorkspace?.id],
    queryFn: () => (activeWorkspace ? workspaceService.getWorkspaceMeetings(activeWorkspace.id) : []),
    enabled: !!activeWorkspace?.id,
  });

  // --- Mutations ---

  const addMilestoneMutation = useMutation({
    mutationFn: () =>
      workspaceService.createMilestone(activeWorkspace!.id, {
        title: milestoneTitle.trim(),
        description: milestoneDesc.trim(),
        dueDate: milestoneDueDate,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspaceMilestones', activeWorkspace?.id] });
      queryClient.invalidateQueries({ queryKey: ['supervisorWorkspaces'] });
      setAddMilestoneOpen(false);
      setMilestoneTitle('');
      setMilestoneDesc('');
      setMilestoneDueDate('');
      setModalError(null);
    },
    onError: (err: any) => {
      setModalError(err.response?.data?.message || 'Failed to create milestone');
    },
  });

  const reviewMilestoneMutation = useMutation({
    mutationFn: () =>
      workspaceService.reviewMilestone(reviewMilestoneModal!.id, {
        decision: reviewDecision,
        teacherFeedback: reviewFeedback.trim(),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspaceMilestones', activeWorkspace?.id] });
      queryClient.invalidateQueries({ queryKey: ['supervisorWorkspaces'] });
      setReviewMilestoneModal(null);
      setReviewFeedback('');
      setModalError(null);
    },
    onError: (err: any) => {
      setModalError(err.response?.data?.message || 'Failed to review milestone');
    },
  });

  const scheduleMeetingMutation = useMutation({
    mutationFn: () =>
      workspaceService.scheduleMeeting(activeWorkspace!.id, {
        title: meetingTitle.trim(),
        agenda: meetingAgenda.trim(),
        scheduledAt: meetingDate,
        meetingLink: meetingLink.trim() || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspaceMeetings', activeWorkspace?.id] });
      queryClient.invalidateQueries({ queryKey: ['supervisorWorkspaces'] });
      setScheduleMeetingOpen(false);
      setMeetingTitle('');
      setMeetingAgenda('');
      setMeetingDate('');
      setMeetingLink('');
      setModalError(null);
    },
    onError: (err: any) => {
      setModalError(err.response?.data?.message || 'Failed to schedule meeting');
    },
  });

  const updateMeetingMutation = useMutation({
    mutationFn: () =>
      workspaceService.updateMeeting(updateMeetingModal!.id, {
        notes: meetingNotes.trim() || undefined,
        status: meetingStatusUpdate,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspaceMeetings', activeWorkspace?.id] });
      setUpdateMeetingModal(null);
      setMeetingNotes('');
      setModalError(null);
    },
    onError: (err: any) => {
      setModalError(err.response?.data?.message || 'Failed to update meeting');
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: (newStatus: WorkspaceStatus) =>
      workspaceService.updateWorkspaceStatus(activeWorkspace!.id, newStatus),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['supervisorWorkspaces'] });
    },
  });

  const handleOpenReviewModal = (m: IMilestone) => {
    setReviewMilestoneModal(m);
    setReviewDecision('APPROVED');
    setReviewFeedback('');
    setModalError(null);
  };

  const handleOpenUpdateMeetingModal = (mt: IMeeting) => {
    setUpdateMeetingModal(mt);
    setMeetingNotes(mt.notes || '');
    setMeetingStatusUpdate(mt.status === 'SCHEDULED' ? 'COMPLETED' : mt.status);
    setModalError(null);
  };

  const getMilestoneBadge = (status: MilestoneStatus) => {
    switch (status) {
      case 'PENDING':
        return <Badge variant="secondary">In Progress</Badge>;
      case 'SUBMITTED':
        return (
          <Badge variant="warning" className="bg-amber-500 text-white gap-1">
            <Clock className="h-3 w-3" /> Needs Review
          </Badge>
        );
      case 'APPROVED':
        return (
          <Badge variant="success" className="bg-emerald-600 text-white gap-1">
            <CheckCircle2 className="h-3 w-3" /> Approved
          </Badge>
        );
      case 'REVISION_REQUIRED':
        return (
          <Badge variant="destructive" className="bg-red-600 text-white gap-1">
            <AlertCircle className="h-3 w-3" /> Revision Required
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (loadingWorkspaces) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex items-center gap-3 text-slate-500 text-sm">
          <Sparkles className="h-5 w-5 animate-spin text-sky-600" />
          <span>Loading supervised workspaces...</span>
        </div>
      </div>
    );
  }

  if (workspaces.length === 0) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Card className="border-dashed border-2 border-slate-200 py-16 text-center shadow-sm">
          <CardContent className="space-y-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50 text-slate-500">
              <FolderGit2 className="h-8 w-8" />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h2 className="text-xl font-bold text-slate-900">No Supervised Projects Active</h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                When you accept student FYP proposals, their dedicated project workspaces and milestone management spaces will appear here automatically.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Project Supervision & Milestones Hub</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage active FYP projects, assign deliverable milestones, and schedule progress review meetings.
          </p>
        </div>

        <Badge variant="outline" className="gap-1.5 text-xs text-sky-700 border-sky-300 bg-sky-50 py-1">
          <FolderGit2 className="h-3.5 w-3.5 text-sky-600" />
          Step 6 Active Projects ({workspaces.length})
        </Badge>
      </div>

      {/* Main Grid: Student Selector Sidebar + Active Workspace View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Student Workspaces Roster */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" />
              Supervised Students ({workspaces.length})
            </h3>
          </div>

          <div className="space-y-2.5">
            {workspaces.map((item) => {
              const ws = item.workspace;
              const isSelected = (activeWorkspace && activeWorkspace.id === ws.id) || false;
              const hasReviewPending = item.stats.submittedAwaitingReview > 0;

              return (
                <div
                  key={ws.id}
                  onClick={() => setSelectedWorkspaceId(ws.id)}
                  className={`cursor-pointer rounded-xl border p-4 transition-all ${
                    isSelected
                      ? 'border-sky-500 bg-sky-50/70 shadow-sm ring-1 ring-sky-500'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">
                        {ws.studentId?.firstName} {ws.studentId?.lastName}
                      </h4>
                      <p className="text-xs text-slate-500 truncate max-w-[200px]">
                        {ws.proposalId?.title || 'Project Workspace'}
                      </p>
                    </div>
                    {hasReviewPending && (
                      <Badge variant="warning" className="text-[10px] bg-amber-500 text-white">
                        Review ({item.stats.submittedAwaitingReview})
                      </Badge>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                    <span>
                      Milestones: <strong>{item.stats.approvedMilestones}/{item.stats.totalMilestones}</strong>
                    </span>
                    <span className="font-bold text-emerald-600">
                      {item.stats.progressPercentage}%
                    </span>
                  </div>

                  <div className="w-full bg-slate-100 rounded-full h-1.5 mt-1.5 overflow-hidden">
                    <div
                      className="bg-emerald-500 h-1.5 rounded-full"
                      style={{ width: `${item.stats.progressPercentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Selected Workspace Detail */}
        {activeWorkspace && activeWorkspaceItem && (
          <div className="lg:col-span-8 space-y-5">
            {/* Workspace Header Card */}
            <Card className="shadow-sm border-slate-200">
              <CardContent className="pt-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-400 uppercase">
                        Supervised Project
                      </span>
                      <select
                        value={activeWorkspace.status}
                        onChange={(e) => updateStatusMutation.mutate(e.target.value as WorkspaceStatus)}
                        className="rounded border border-slate-300 bg-slate-50 px-2 py-0.5 text-xs font-semibold text-slate-700"
                      >
                        <option value="IN_PROGRESS">IN_PROGRESS</option>
                        <option value="COMPLETED">COMPLETED</option>
                        <option value="ON_HOLD">ON_HOLD</option>
                      </select>
                    </div>
                    <CardTitle className="text-lg font-bold text-slate-900">
                      {activeWorkspace.proposalId?.title}
                    </CardTitle>
                    <div className="flex items-center gap-3 text-xs text-slate-600">
                      <span className="flex items-center gap-1 font-semibold text-slate-800">
                        <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
                        {activeWorkspace.studentId?.firstName} {activeWorkspace.studentId?.lastName}
                      </span>
                      <span>({activeWorkspace.studentId?.email})</span>
                      {activeWorkspace.studentId?.identifier && (
                        <span>ID: {activeWorkspace.studentId.identifier}</span>
                      )}
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      onClick={() => {
                        setModalError(null);
                        setAddMilestoneOpen(true);
                      }}
                      className="gap-1.5 text-xs bg-sky-600 hover:bg-sky-700 text-white"
                    >
                      <PlusCircle className="h-3.5 w-3.5" />
                      Add Milestone
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setModalError(null);
                        setScheduleMeetingOpen(true);
                      }}
                      className="gap-1.5 text-xs border-slate-300"
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      Schedule Meeting
                    </Button>
                  </div>
                </div>

                {/* Progress Mini-Row */}
                <div className="grid grid-cols-3 gap-3 pt-2 text-xs border-t border-slate-100">
                  <div className="rounded-lg bg-slate-50 p-2 text-center">
                    <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                      Total Tasks
                    </span>
                    <span className="font-bold text-slate-800 text-base">
                      {activeWorkspaceItem.stats.totalMilestones}
                    </span>
                  </div>
                  <div className="rounded-lg bg-emerald-50 p-2 text-center text-emerald-900">
                    <span className="text-emerald-700 block text-[10px] uppercase font-semibold">
                      Approved
                    </span>
                    <span className="font-bold text-base">
                      {activeWorkspaceItem.stats.approvedMilestones}
                    </span>
                  </div>
                  <div className="rounded-lg bg-amber-50 p-2 text-center text-amber-900">
                    <span className="text-amber-700 block text-[10px] uppercase font-semibold">
                      Needs Review
                    </span>
                    <span className="font-bold text-base">
                      {activeWorkspaceItem.stats.submittedAwaitingReview}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tabs Bar */}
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
                Milestone Deliverables ({milestones.length})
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
                Supervision Sync Meetings ({meetings.length})
              </button>
            </div>

            {/* TAB 1: MILESTONES MANAGEMENT */}
            {activeTab === 'milestones' && (
              <div className="space-y-3.5">
                {loadingMilestones ? (
                  <div className="py-12 text-center text-slate-400">Loading milestones...</div>
                ) : milestones.length === 0 ? (
                  <Card className="border-dashed border-2 border-slate-200 py-10 text-center">
                    <CardContent className="space-y-3">
                      <p className="text-xs text-slate-500">No milestones assigned to this student yet.</p>
                      <Button
                        size="sm"
                        onClick={() => setAddMilestoneOpen(true)}
                        className="gap-1.5 text-xs bg-sky-600 hover:bg-sky-700 text-white"
                      >
                        <PlusCircle className="h-3.5 w-3.5" />
                        Create First Milestone
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  milestones.map((m, idx) => (
                    <Card key={m.id} className="shadow-sm">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                                Task #{idx + 1}
                              </span>
                              <CardTitle className="text-base font-bold text-slate-900">
                                {m.title}
                              </CardTitle>
                            </div>
                            <span className="text-xs text-slate-500 block">
                              Due: <strong>{new Date(m.dueDate).toLocaleDateString()}</strong>
                            </span>
                          </div>
                          <div>{getMilestoneBadge(m.status)}</div>
                        </div>
                      </CardHeader>

                      <CardContent className="pt-0 space-y-3 text-xs">
                        <p className="text-slate-600 leading-relaxed">{m.description}</p>

                        {/* Student Submission Box */}
                        {(m.submissionUrl || m.submissionNotes) && (
                          <div className="rounded-xl border border-sky-100 bg-sky-50/50 p-3.5 space-y-1.5">
                            <span className="font-semibold text-sky-950 uppercase tracking-wider text-[10px] block">
                              Student Submitted Deliverable:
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
                              <p className="text-slate-700 italic">&ldquo;{m.submissionNotes}&rdquo;</p>
                            )}
                          </div>
                        )}

                        {/* Teacher Existing Feedback */}
                        {m.teacherFeedback && (
                          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-700 space-y-1">
                            <span className="font-semibold text-slate-800 text-[10px] uppercase">
                              Your Recorded Feedback:
                            </span>
                            <p>{m.teacherFeedback}</p>
                          </div>
                        )}

                        {/* Review Action CTA */}
                        {m.status === 'SUBMITTED' && (
                          <div className="flex justify-end pt-2">
                            <Button
                              size="sm"
                              onClick={() => handleOpenReviewModal(m)}
                              className="gap-1.5 text-xs bg-amber-600 hover:bg-amber-700 text-white"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Review Submission
                            </Button>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            )}

            {/* TAB 2: MEETINGS MANAGEMENT */}
            {activeTab === 'meetings' && (
              <div className="space-y-3.5">
                {loadingMeetings ? (
                  <div className="py-12 text-center text-slate-400">Loading meetings...</div>
                ) : meetings.length === 0 ? (
                  <Card className="border-dashed border-2 border-slate-200 py-10 text-center">
                    <CardContent className="space-y-3">
                      <p className="text-xs text-slate-500">No meetings scheduled for this project yet.</p>
                      <Button
                        size="sm"
                        onClick={() => setScheduleMeetingOpen(true)}
                        className="gap-1.5 text-xs bg-sky-600 hover:bg-sky-700 text-white"
                      >
                        <Calendar className="h-3.5 w-3.5" />
                        Schedule Check-in Meeting
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  meetings.map((mt) => (
                    <Card key={mt.id} className="shadow-sm">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <CardTitle className="text-base font-bold text-slate-900">
                              {mt.title}
                            </CardTitle>
                            <span className="text-xs text-sky-700 font-semibold block">
                              📅 {new Date(mt.scheduledAt).toLocaleString()}
                            </span>
                          </div>
                          <Badge
                            variant={mt.status === 'COMPLETED' ? 'success' : mt.status === 'CANCELLED' ? 'destructive' : 'warning'}
                          >
                            {mt.status}
                          </Badge>
                        </div>
                      </CardHeader>

                      <CardContent className="pt-0 space-y-3 text-xs">
                        <div>
                          <span className="font-semibold text-slate-700 uppercase tracking-wider text-[10px]">
                            Agenda
                          </span>
                          <p className="text-slate-600 mt-0.5">{mt.agenda}</p>
                        </div>

                        {mt.meetingLink && (
                          <div className="flex items-center gap-2">
                            <Video className="h-3.5 w-3.5 text-emerald-600" />
                            <a
                              href={mt.meetingLink}
                              target="_blank"
                              rel="noreferrer"
                              className="text-emerald-700 underline font-medium"
                            >
                              Join Call Link
                            </a>
                          </div>
                        )}

                        {mt.notes && (
                          <div className="rounded-xl border border-sky-100 bg-sky-50/60 p-3 space-y-1">
                            <span className="font-semibold text-sky-950 uppercase tracking-wider text-[10px]">
                              Meeting Minutes & Notes:
                            </span>
                            <p className="text-slate-700">{mt.notes}</p>
                          </div>
                        )}

                        <div className="flex justify-end pt-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleOpenUpdateMeetingModal(mt)}
                            className="text-xs gap-1"
                          >
                            <MessageSquare className="h-3.5 w-3.5" />
                            Update Minutes / Status
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* MODAL 1: ADD MILESTONE */}
      {addMilestoneOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <PlusCircle className="h-5 w-5 text-sky-600" />
                Assign New Milestone
              </h3>
              <button onClick={() => setAddMilestoneOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            {modalError && (
              <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-red-700">
                {modalError}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Milestone Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={milestoneTitle}
                  onChange={(e) => setMilestoneTitle(e.target.value)}
                  placeholder="e.g. Sprint 1: Architectural System Design & Database Schema"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Deliverable Description & Requirements <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  value={milestoneDesc}
                  onChange={(e) => setMilestoneDesc(e.target.value)}
                  placeholder="Specify exact artifacts required (e.g. ER diagrams, OpenAPI specification, module test reports)..."
                  className="w-full rounded-lg border border-slate-300 p-2.5 text-xs focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Target Due Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={milestoneDueDate}
                  onChange={(e) => setMilestoneDueDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button variant="outline" size="sm" onClick={() => setAddMilestoneOpen(false)}>
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={() => addMilestoneMutation.mutate()}
                disabled={addMilestoneMutation.isPending}
                className="bg-sky-600 hover:bg-sky-700 text-white"
              >
                {addMilestoneMutation.isPending ? 'Assigning...' : 'Assign Milestone'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: REVIEW SUBMITTED MILESTONE */}
      {reviewMilestoneModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                Review Milestone Submission
              </h3>
              <button onClick={() => setReviewMilestoneModal(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-slate-600">
              Evaluating submission for: <strong>{reviewMilestoneModal.title}</strong>
            </p>

            {modalError && (
              <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-red-700">
                {modalError}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Review Decision</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="decision"
                      checked={reviewDecision === 'APPROVED'}
                      onChange={() => setReviewDecision('APPROVED')}
                    />
                    <span className="font-semibold text-emerald-700">Approve Milestone</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="decision"
                      checked={reviewDecision === 'REVISION_REQUIRED'}
                      onChange={() => setReviewDecision('REVISION_REQUIRED')}
                    />
                    <span className="font-semibold text-red-700">Request Revision</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Supervisor Feedback & Action Items <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  value={reviewFeedback}
                  onChange={(e) => setReviewFeedback(e.target.value)}
                  placeholder="Provide constructive evaluation, commendations, or specific items to revise..."
                  className="w-full rounded-lg border border-slate-300 p-2.5 text-xs focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button variant="outline" size="sm" onClick={() => setReviewMilestoneModal(null)}>
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={() => reviewMilestoneMutation.mutate()}
                disabled={reviewMilestoneMutation.isPending}
                className={reviewDecision === 'APPROVED' ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'bg-red-600 hover:bg-red-700 text-white'}
              >
                {reviewMilestoneMutation.isPending ? 'Submitting...' : 'Confirm Review Decision'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: SCHEDULE MEETING */}
      {scheduleMeetingOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="h-5 w-5 text-sky-600" />
                Schedule Supervision Meeting
              </h3>
              <button onClick={() => setScheduleMeetingOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            {modalError && (
              <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-red-700">
                {modalError}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Meeting Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={meetingTitle}
                  onChange={(e) => setMeetingTitle(e.target.value)}
                  placeholder="e.g. Sprint 2 Architectural Sync & Test Strategy"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Meeting Agenda & Topics <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={meetingAgenda}
                  onChange={(e) => setMeetingAgenda(e.target.value)}
                  placeholder="Review code commits, evaluate database performance, resolve blockers..."
                  className="w-full rounded-lg border border-slate-300 p-2.5 text-xs focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Date and Time <span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  value={meetingDate}
                  onChange={(e) => setMeetingDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Virtual Meeting Link (Google Meet, Zoom, Teams)
                </label>
                <input
                  type="text"
                  value={meetingLink}
                  onChange={(e) => setMeetingLink(e.target.value)}
                  placeholder="https://meet.google.com/..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button variant="outline" size="sm" onClick={() => setScheduleMeetingOpen(false)}>
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={() => scheduleMeetingMutation.mutate()}
                disabled={scheduleMeetingMutation.isPending}
                className="bg-sky-600 hover:bg-sky-700 text-white"
              >
                {scheduleMeetingMutation.isPending ? 'Scheduling...' : 'Confirm Meeting'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: UPDATE MEETING MINUTES / STATUS */}
      {updateMeetingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-sky-600" />
                Record Meeting Minutes & Conclude
              </h3>
              <button onClick={() => setUpdateMeetingModal(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            {modalError && (
              <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-red-700">
                {modalError}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Meeting Status</label>
                <select
                  value={meetingStatusUpdate}
                  onChange={(e) => setMeetingStatusUpdate(e.target.value as any)}
                  className="w-full rounded-lg border border-slate-300 p-2 text-xs focus:border-sky-500 focus:outline-none"
                >
                  <option value="COMPLETED">COMPLETED (Concluded)</option>
                  <option value="SCHEDULED">SCHEDULED (Upcoming / Rescheduled)</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Minutes of Meeting & Action Items
                </label>
                <textarea
                  rows={4}
                  value={meetingNotes}
                  onChange={(e) => setMeetingNotes(e.target.value)}
                  placeholder="Record summary of discussion, agreed architectural decisions, and next sprint targets..."
                  className="w-full rounded-lg border border-slate-300 p-2.5 text-xs focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button variant="outline" size="sm" onClick={() => setUpdateMeetingModal(null)}>
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={() => updateMeetingMutation.mutate()}
                disabled={updateMeetingMutation.isPending}
                className="bg-sky-600 hover:bg-sky-700 text-white"
              >
                {updateMeetingMutation.isPending ? 'Updating...' : 'Save Minutes'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
