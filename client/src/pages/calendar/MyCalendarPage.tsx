import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { calendarService } from '../../services/calendarService.js';
import {
  UnifiedCalendarItem,
  CalendarEventType,
  CreateCalendarEventPayload,
} from '../../types/calendar.js';
import { Card, CardContent } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  GraduationCap,
  Users,
  Trash2,
  X,
  ListTodo,
  CalendarDays,
} from 'lucide-react';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const MyCalendarPage: React.FC = () => {
  const queryClient = useQueryClient();
  const today = useMemo(() => new Date(), []);

  const [currentYear, setCurrentYear] = useState<number>(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(today.getMonth() + 1); // 1-12
  const [selectedDay, setSelectedDay] = useState<number>(today.getDate());
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Quick Add Form State
  const [quickTitle, setQuickTitle] = useState('');
  const [quickType, setQuickType] = useState<CalendarEventType>('TODO');
  const [quickTime, setQuickTime] = useState('09:00');
  const [quickDescription, setQuickDescription] = useState('');

  // Fetch unified month events
  const { data: monthData, isLoading, isRefetching } = useQuery({
    queryKey: ['calendarMonth', currentYear, currentMonth],
    queryFn: () => calendarService.getEventsForMonth(currentYear, currentMonth),
  });

  const events: UnifiedCalendarItem[] = monthData?.events || [];

  // Mutations
  const createMutation = useMutation({
    mutationFn: (payload: CreateCalendarEventPayload) => calendarService.createEvent(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendarMonth', currentYear, currentMonth] });
      setQuickTitle('');
      setQuickDescription('');
      setFeedback({ type: 'success', message: 'Activity added to your calendar!' });
    },
    onError: (err: any) => {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Failed to add activity',
      });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: (id: string) => calendarService.toggleCompletion(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendarMonth', currentYear, currentMonth] });
    },
    onError: (err: any) => {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Failed to toggle status',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => calendarService.deleteEvent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendarMonth', currentYear, currentMonth] });
      setFeedback({ type: 'success', message: 'Event deleted from calendar.' });
    },
    onError: (err: any) => {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Failed to delete event',
      });
    },
  });

  // Calendar calculations
  const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();
  const firstDayOfWeek = new Date(currentYear, currentMonth - 1, 1).getDay(); // 0 = Sun

  const prevMonth = () => {
    if (currentMonth === 1) {
      setCurrentMonth(12);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
    setSelectedDay(1);
  };

  const nextMonth = () => {
    if (currentMonth === 12) {
      setCurrentMonth(1);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
    setSelectedDay(1);
  };

  const jumpToToday = () => {
    setCurrentYear(today.getFullYear());
    setCurrentMonth(today.getMonth() + 1);
    setSelectedDay(today.getDate());
  };

  // Group events by day of month
  const eventsByDay = useMemo(() => {
    const map = new Map<number, UnifiedCalendarItem[]>();
    for (const item of events) {
      const d = new Date(item.eventDate);
      if (d.getFullYear() === currentYear && d.getMonth() + 1 === currentMonth) {
        const dayNum = d.getDate();
        if (!map.has(dayNum)) map.set(dayNum, []);
        map.get(dayNum)!.push(item);
      }
    }
    return map;
  }, [events, currentYear, currentMonth]);

  // Selected day items
  const selectedDayItems = useMemo(() => {
    return eventsByDay.get(selectedDay) || [];
  }, [eventsByDay, selectedDay]);

  // Handle Quick Add Submit
  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;

    // Combine current year, month, selectedDay with quickTime
    const [hours, minutes] = quickTime.split(':').map(Number);
    const eventDate = new Date(currentYear, currentMonth - 1, selectedDay, hours || 9, minutes || 0);

    createMutation.mutate({
      title: quickTitle.trim(),
      description: quickDescription.trim() || undefined,
      eventDate: eventDate.toISOString(),
      eventType: quickType,
      isCompleted: false,
    });
  };

  const getEventBadgeClass = (type: CalendarEventType) => {
    switch (type) {
      case 'EXAM':
        return 'bg-amber-100 text-amber-900 border-amber-300';
      case 'DEADLINE':
        return 'bg-rose-100 text-rose-900 border-rose-300';
      case 'MEETING':
        return 'bg-purple-100 text-purple-900 border-purple-300';
      case 'TODO':
      default:
        return 'bg-sky-100 text-sky-900 border-sky-300';
    }
  };

  const isTodayCell = (day: number) => {
    return (
      today.getFullYear() === currentYear &&
      today.getMonth() + 1 === currentMonth &&
      today.getDate() === day
    );
  };

  // Month Statistics
  const stats = useMemo(() => {
    let todos = 0;
    let completed = 0;
    let exams = 0;
    let deadlines = 0;

    for (const ev of events) {
      if (ev.eventType === 'TODO') {
        todos++;
        if (ev.isCompleted) completed++;
      } else if (ev.eventType === 'EXAM') {
        exams++;
      } else if (ev.eventType === 'DEADLINE') {
        deadlines++;
      }
    }
    return { total: events.length, todos, completed, exams, deadlines };
  }, [events]);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-sky-900 via-indigo-950 to-slate-900 p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-sky-200 border-sky-400/40 bg-sky-950/40">
                📅 Unified Schedule & Tasks Hub
              </Badge>
              <Badge className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Step 10 Module
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              To-Do Calendar & Academic Deadlines
            </h1>
            <p className="text-xs sm:text-sm text-sky-200 max-w-2xl">
              Centralized institutional calendar consolidating your personal to-dos, academic exams, FYP milestone deadlines, and supervisor meetings in one interactive workspace.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={jumpToToday}
              variant="outline"
              size="sm"
              className="bg-white/10 hover:bg-white/20 text-white border-white/20 text-xs"
            >
              Today
            </Button>
            <div className="flex items-center bg-white/10 rounded-lg p-1 border border-white/15">
              <Button
                variant="ghost"
                size="sm"
                onClick={prevMonth}
                className="h-8 w-8 p-0 text-white hover:bg-white/10"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="px-3 text-xs sm:text-sm font-bold min-w-[130px] text-center">
                {MONTH_NAMES[currentMonth - 1]} {currentYear}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={nextMonth}
                className="h-8 w-8 p-0 text-white hover:bg-white/10"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-sky-50 text-sky-600">
              <CalendarDays className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase">Month Total</p>
              <p className="text-xl font-black text-slate-800">{stats.total}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
              <ListTodo className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase">Pending Tasks</p>
              <p className="text-xl font-black text-slate-800">{stats.todos - stats.completed}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase">Deadlines & Exams</p>
              <p className="text-xl font-black text-slate-800">{stats.deadlines + stats.exams}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase">Completed To-Dos</p>
              <p className="text-xl font-black text-emerald-600">{stats.completed}</p>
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

      {/* Main Calendar View & Day Side Panel Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: 2-column Month Grid */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h2 className="text-base sm:text-lg font-bold text-slate-800 flex items-center gap-2">
              <CalendarIcon className="h-5 w-5 text-sky-600" />
              <span>
                {MONTH_NAMES[currentMonth - 1]} {currentYear}
              </span>
            </h2>
            {isRefetching && (
              <span className="text-xs text-sky-600 animate-pulse font-medium">Syncing...</span>
            )}
          </div>

          {/* Weekday Header */}
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-slate-400 uppercase py-1">
            {WEEKDAY_NAMES.map((w) => (
              <div key={w} className="py-1">
                {w}
              </div>
            ))}
          </div>

          {/* Calendar Grid Cells */}
          {isLoading ? (
            <div className="p-16 text-center text-slate-400">
              <CalendarIcon className="h-8 w-8 mx-auto text-sky-600 animate-bounce mb-2" />
              <p className="text-xs font-semibold">Loading calendar schedule...</p>
            </div>
          ) : (
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {/* Previous month filler cells */}
              {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
                <div
                  key={`empty-${idx}`}
                  className="min-h-[70px] sm:min-h-[95px] p-1.5 rounded-xl bg-slate-50/50 border border-transparent opacity-30"
                />
              ))}

              {/* Current month day cells */}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const dayNum = idx + 1;
                const dayEvents = eventsByDay.get(dayNum) || [];
                const isSelected = selectedDay === dayNum;
                const isToday = isTodayCell(dayNum);

                const hasExam = dayEvents.some((e) => e.eventType === 'EXAM');
                const hasDeadline = dayEvents.some((e) => e.eventType === 'DEADLINE');
                const hasMeeting = dayEvents.some((e) => e.eventType === 'MEETING');
                const hasTodo = dayEvents.some((e) => e.eventType === 'TODO');

                return (
                  <div
                    key={`day-${dayNum}`}
                    onClick={() => setSelectedDay(dayNum)}
                    className={`min-h-[70px] sm:min-h-[95px] p-1.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between group ${
                      isSelected
                        ? 'border-sky-500 bg-sky-50/40 shadow-sm ring-2 ring-sky-500/20'
                        : 'border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                    }`}
                  >
                    {/* Day Number & Today indicator */}
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-bold h-6 w-6 rounded-full flex items-center justify-center transition-colors ${
                          isToday
                            ? 'bg-sky-600 text-white font-extrabold shadow'
                            : isSelected
                            ? 'bg-sky-100 text-sky-800'
                            : 'text-slate-700'
                        }`}
                      >
                        {dayNum}
                      </span>

                      {/* Event Type Dot Indicators */}
                      <div className="flex items-center gap-1">
                        {hasExam && <span className="h-1.5 w-1.5 rounded-full bg-amber-500" title="Exam" />}
                        {hasDeadline && <span className="h-1.5 w-1.5 rounded-full bg-rose-500" title="Deadline" />}
                        {hasMeeting && <span className="h-1.5 w-1.5 rounded-full bg-purple-500" title="Meeting" />}
                        {hasTodo && <span className="h-1.5 w-1.5 rounded-full bg-sky-500" title="To-Do" />}
                      </div>
                    </div>

                    {/* Preview Event Snippets (Desktop) */}
                    <div className="space-y-1 mt-1 hidden sm:block">
                      {dayEvents.slice(0, 2).map((ev) => (
                        <div
                          key={ev.id}
                          className={`text-[10px] px-1.5 py-0.5 rounded truncate font-medium border ${getEventBadgeClass(
                            ev.eventType
                          )} ${ev.isCompleted ? 'line-through opacity-60' : ''}`}
                        >
                          {ev.title}
                        </div>
                      ))}
                      {dayEvents.length > 2 && (
                        <span className="text-[9px] text-slate-400 font-bold block pl-1">
                          +{dayEvents.length - 2} more
                        </span>
                      )}
                    </div>

                    {/* Mobile Badge Counter */}
                    <div className="sm:hidden mt-auto">
                      {dayEvents.length > 0 && (
                        <span className="text-[10px] font-bold text-sky-700 bg-sky-100 px-1.5 py-0.5 rounded-md">
                          {dayEvents.length}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Selected Day Details & Quick Add Panel */}
        <div className="space-y-5">
          {/* Day Activities Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  {MONTH_NAMES[currentMonth - 1]} {selectedDay}, {currentYear}
                </h3>
                <p className="text-[11px] text-slate-400">
                  {selectedDayItems.length} activities scheduled
                </p>
              </div>
              <Badge className="bg-sky-100 text-sky-800 text-[10px]">Day Details</Badge>
            </div>

            {/* List of day activities */}
            <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
              {selectedDayItems.length === 0 ? (
                <div className="p-8 text-center text-slate-400 border border-dashed border-slate-200 rounded-xl">
                  <ListTodo className="h-6 w-6 mx-auto text-slate-300 mb-1" />
                  <p className="text-xs font-semibold">No activities for this day</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Use the quick add form below to schedule a to-do.</p>
                </div>
              ) : (
                selectedDayItems.map((item) => {
                  const isPersonal = !item.isAutoSynced;
                  const timeStr = item.eventDate
                    ? new Date(item.eventDate).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : '';

                  return (
                    <div
                      key={item.id}
                      className={`p-3 rounded-xl border transition-all space-y-1.5 ${
                        item.isCompleted
                          ? 'bg-slate-50/80 border-slate-200 opacity-75'
                          : item.eventType === 'EXAM'
                          ? 'bg-amber-50/50 border-amber-200'
                          : item.eventType === 'DEADLINE'
                          ? 'bg-rose-50/50 border-rose-200'
                          : item.eventType === 'MEETING'
                          ? 'bg-purple-50/50 border-purple-200'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2 flex-1">
                          {isPersonal ? (
                            <input
                              type="checkbox"
                              checked={item.isCompleted}
                              onChange={() => toggleMutation.mutate(item.id)}
                              className="mt-0.5 h-4 w-4 text-sky-600 rounded cursor-pointer"
                            />
                          ) : item.eventType === 'EXAM' ? (
                            <GraduationCap className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                          ) : item.eventType === 'MEETING' ? (
                            <Users className="h-4 w-4 text-purple-600 shrink-0 mt-0.5" />
                          ) : (
                            <Clock className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                          )}

                          <div className="flex-1 min-w-0">
                            <h4
                              className={`text-xs font-bold text-slate-900 ${
                                item.isCompleted ? 'line-through text-slate-500' : ''
                              }`}
                            >
                              {item.title}
                            </h4>
                            {item.description && (
                              <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
                                {item.description}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Delete personal event */}
                        {isPersonal && (
                          <button
                            onClick={() => {
                              if (window.confirm('Delete this event?')) {
                                deleteMutation.mutate(item.id);
                              }
                            }}
                            className="text-slate-300 hover:text-rose-600 p-1 rounded"
                            title="Delete to-do"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>

                      {/* Footer Metadata */}
                      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-100">
                        <span className="flex items-center gap-1 font-medium">
                          <Clock className="h-3 w-3" />
                          {timeStr}
                        </span>

                        <Badge
                          variant="outline"
                          className={`text-[9px] px-1.5 py-0 ${getEventBadgeClass(item.eventType)}`}
                        >
                          {item.isAutoSynced
                            ? `${item.eventType} (Synced)`
                            : item.eventType}
                        </Badge>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Quick Add To-Do / Deadline Form */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Plus className="h-4 w-4 text-sky-600" />
              <h3 className="font-bold text-slate-800 text-xs">
                Quick Add for {MONTH_NAMES[currentMonth - 1]} {selectedDay}
              </h3>
            </div>

            <form onSubmit={handleQuickAdd} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Complete Lab 4 Report"
                  value={quickTitle}
                  onChange={(e) => setQuickTitle(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Type</label>
                  <select
                    value={quickType}
                    onChange={(e) => setQuickType(e.target.value as CalendarEventType)}
                    className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 text-xs bg-white"
                  >
                    <option value="TODO">Personal To-Do</option>
                    <option value="DEADLINE">Deadline</option>
                    <option value="MEETING">Meeting</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Time</label>
                  <input
                    type="time"
                    value={quickTime}
                    onChange={(e) => setQuickTime(e.target.value)}
                    className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 text-xs bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Notes (Optional)</label>
                <textarea
                  rows={2}
                  placeholder="Add specific details or deliverables..."
                  value={quickDescription}
                  onChange={(e) => setQuickDescription(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 text-xs"
                />
              </div>

              <Button
                type="submit"
                disabled={createMutation.isPending || !quickTitle.trim()}
                className="w-full bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold h-9"
              >
                {createMutation.isPending ? 'Scheduling...' : 'Add Activity to Calendar'}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
