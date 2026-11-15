import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { helpdeskService } from '../../services/helpdeskService.js';
import {
  ISupportTicket,
  TicketStatus,
  TicketPriority,
  UpdateTicketPayload,
} from '../../types/helpdesk.js';
import { Card, CardContent } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import {
  LifeBuoy,
  Search,
  CheckCircle2,
  AlertCircle,
  Clock,
  User,
  X,
  Edit,
  AlertTriangle,
  Inbox,
} from 'lucide-react';

export const AdminTicketsPage: React.FC = () => {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<TicketStatus | ''>('');
  const [priorityFilter, setPriorityFilter] = useState<TicketPriority | ''>('');
  const [selectedTicket, setSelectedTicket] = useState<ISupportTicket | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Modal Update Form State
  const [modalStatus, setModalStatus] = useState<TicketStatus>('OPEN');
  const [modalPriority, setModalPriority] = useState<TicketPriority>('MEDIUM');
  const [modalResponse, setModalResponse] = useState('');

  // Fetch Tickets
  const { data: ticketsData, isLoading, isRefetching } = useQuery({
    queryKey: ['adminTickets', { statusFilter, priorityFilter, search }],
    queryFn: () =>
      helpdeskService.getAllTickets({
        status: statusFilter || undefined,
        priority: priorityFilter || undefined,
        search: search || undefined,
        limit: 100,
      }),
  });

  const tickets = ticketsData?.tickets || [];

  // Update ticket mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateTicketPayload }) =>
      helpdeskService.updateTicket(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminTickets'] });
      setSelectedTicket(null);
      setFeedback({ type: 'success', message: 'Support ticket updated and status synchronized!' });
    },
    onError: (err: any) => {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Failed to update ticket',
      });
    },
  });

  const openManageModal = (ticket: ISupportTicket) => {
    setSelectedTicket(ticket);
    setModalStatus(ticket.status);
    setModalPriority(ticket.priority);
    setModalResponse(ticket.adminResponse || '');
  };

  const handleSaveUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;

    updateMutation.mutate({
      id: selectedTicket._id,
      payload: {
        status: modalStatus,
        priority: modalPriority,
        adminResponse: modalResponse.trim() || undefined,
      },
    });
  };

  // Compute Statistics
  const stats = useMemo(() => {
    let openCount = 0;
    let inProgressCount = 0;
    let resolvedCount = 0;

    for (const t of tickets) {
      if (t.status === 'OPEN') openCount++;
      else if (t.status === 'IN_PROGRESS') inProgressCount++;
      else if (t.status === 'RESOLVED' || t.status === 'CLOSED') resolvedCount++;
    }
    return { total: tickets.length, openCount, inProgressCount, resolvedCount };
  }, [tickets]);

  const getStatusBadge = (status: TicketStatus) => {
    switch (status) {
      case 'OPEN':
        return <Badge className="bg-sky-100 text-sky-800 border-sky-300">Open</Badge>;
      case 'IN_PROGRESS':
        return <Badge className="bg-amber-100 text-amber-800 border-amber-300">In Progress</Badge>;
      case 'RESOLVED':
        return <Badge className="bg-emerald-100 text-emerald-800 border-emerald-300">Resolved</Badge>;
      case 'CLOSED':
        return <Badge className="bg-slate-100 text-slate-700 border-slate-300">Closed</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const getPriorityBadge = (priority: TicketPriority) => {
    switch (priority) {
      case 'HIGH':
        return <Badge className="bg-rose-100 text-rose-800 border-rose-300 text-[10px]">High</Badge>;
      case 'MEDIUM':
        return <Badge className="bg-sky-100 text-sky-800 border-sky-300 text-[10px]">Medium</Badge>;
      case 'LOW':
        return <Badge className="bg-slate-100 text-slate-600 border-slate-200 text-[10px]">Low</Badge>;
      default:
        return <Badge className="text-[10px]">{priority}</Badge>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-sky-950 via-slate-900 to-indigo-950 p-6 sm:p-8 text-white shadow-xl">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-sky-200 border-sky-400/40 bg-sky-950/40">
              🛠️ Administrative Support Console
            </Badge>
            <Badge className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Step 11 Module
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Support Tickets & Inquiries Management
          </h1>
          <p className="text-xs sm:text-sm text-sky-200 max-w-2xl">
            Review submitted student and faculty tickets, assign priorities, manage resolution lifecycles, and post official administrative notes.
          </p>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-sky-50 text-sky-600">
              <Inbox className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase">Total Tickets</p>
              <p className="text-xl font-black text-slate-800">{stats.total}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase">Open / Pending</p>
              <p className="text-xl font-black text-amber-700">{stats.openCount}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase">In Progress</p>
              <p className="text-xl font-black text-indigo-700">{stats.inProgressCount}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase">Resolved</p>
              <p className="text-xl font-black text-emerald-600">{stats.resolvedCount}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-4 rounded-xl flex items-center justify-between text-xs sm:text-sm font-medium ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-slate-600">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search tickets by subject or description keyword..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs sm:text-sm pl-9 pr-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as TicketStatus | '')}
            className="text-xs sm:text-sm rounded-lg border border-slate-300 py-2 px-3 bg-white w-full sm:w-36"
          >
            <option value="">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as TicketPriority | '')}
            className="text-xs sm:text-sm rounded-lg border border-slate-300 py-2 px-3 bg-white w-full sm:w-36"
          >
            <option value="">All Priorities</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>

          {isRefetching && (
            <span className="text-xs text-sky-600 animate-pulse font-medium shrink-0">Updating...</span>
          )}
        </div>
      </div>

      {/* Tickets Data Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-16 text-center text-slate-400">
            <LifeBuoy className="h-8 w-8 mx-auto text-sky-600 animate-spin mb-2" />
            <p className="text-xs font-semibold">Loading institutional tickets...</p>
          </div>
        ) : tickets.length === 0 ? (
          <div className="p-16 text-center text-slate-400">
            <Inbox className="h-10 w-10 mx-auto text-slate-300 mb-2" />
            <h3 className="font-bold text-slate-700 text-sm">No Support Tickets Found</h3>
            <p className="text-xs text-slate-400 mt-1">
              {search || statusFilter || priorityFilter
                ? 'Try adjusting your search query or status filter.'
                : 'No tickets have been submitted by university members yet.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase font-semibold text-[10px]">
                  <th className="py-3 px-4">Subject & Category</th>
                  <th className="py-3 px-4">Submitted By</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Created Date</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tickets.map((t) => {
                  const submitter = typeof t.userId === 'object' ? t.userId : null;
                  const submitterName = submitter
                    ? `${submitter.firstName} ${submitter.lastName}`
                    : 'University Member';
                  const submitterRole = submitter?.role;

                  return (
                    <tr key={t._id} className="hover:bg-slate-50/60 transition">
                      <td className="py-3 px-4 max-w-[260px]">
                        <p className="font-bold text-slate-900 truncate">{t.subject}</p>
                        <span className="text-[10px] text-slate-400 uppercase font-semibold">
                          {t.category || 'General'}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5 font-medium text-slate-800">
                          <User className="h-3.5 w-3.5 text-slate-400" />
                          <span>{submitterName}</span>
                          {submitterRole && (
                            <span className="text-[10px] px-1 py-0.5 rounded bg-slate-100 text-slate-600 font-normal">
                              {submitterRole}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4">{getPriorityBadge(t.priority)}</td>

                      <td className="py-3 px-4">{getStatusBadge(t.status)}</td>

                      <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                        {new Date(t.createdAt).toLocaleDateString()}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openManageModal(t)}
                          className="text-xs h-7 px-2.5 text-sky-700 border-sky-200 hover:bg-sky-50 flex items-center gap-1 ml-auto"
                        >
                          <Edit className="h-3 w-3" />
                          Manage
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Manage Ticket Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div className="space-y-1">
                <h3 className="font-bold text-slate-900 text-base">{selectedTicket.subject}</h3>
                <p className="text-xs text-slate-500">
                  Submitted by{' '}
                  <span className="font-semibold text-slate-800">
                    {typeof selectedTicket.userId === 'object'
                      ? `${selectedTicket.userId.firstName} ${selectedTicket.userId.lastName} (${selectedTicket.userId.email})`
                      : 'University Member'}
                  </span>
                </p>
              </div>
              <button
                onClick={() => setSelectedTicket(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Ticket Description */}
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Inquiry Description</span>
              <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200 leading-relaxed whitespace-pre-line">
                {selectedTicket.description}
              </p>
            </div>

            {/* Update Form */}
            <form onSubmit={handleSaveUpdate} className="space-y-3.5 text-xs pt-1">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Ticket Status</label>
                  <select
                    value={modalStatus}
                    onChange={(e) => setModalStatus(e.target.value as TicketStatus)}
                    className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 bg-white"
                  >
                    <option value="OPEN">Open</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Priority</label>
                  <select
                    value={modalPriority}
                    onChange={(e) => setModalPriority(e.target.value as TicketPriority)}
                    className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 bg-white"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High (Urgent)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Official Administrative Resolution / Response Notes
                </label>
                <textarea
                  rows={4}
                  placeholder="Provide resolution details, actions taken, or instructions for the student/faculty..."
                  value={modalResponse}
                  onChange={(e) => setModalResponse(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSelectedTicket(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={updateMutation.isPending}
                  className="bg-sky-600 hover:bg-sky-700 text-white font-semibold"
                >
                  {updateMutation.isPending ? 'Updating...' : 'Save & Update Ticket'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
