import React, { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { helpdeskService } from '../../services/helpdeskService.js';
import {
  TicketPriority,
  CreateTicketPayload,
} from '../../types/helpdesk.js';
import { Card, CardContent } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import {
  Send,
  LifeBuoy,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  MessageSquare,
  Plus,
  X,
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  category?: string;
  confidence?: number;
  suggestOpenTicket?: boolean;
  relatedQuestions?: string[];
  timestamp: string;
}

const QUICK_PROMPTS = [
  'How do I pay my fee challan?',
  'How do I submit an FYP proposal?',
  'How can I enroll in courses?',
  'Where is my academic transcript?',
];

export const HelpDeskPage: React.FC = () => {
  const queryClient = useQueryClient();
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Chat State
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'assistant',
      text: 'Hello! I am your SmartUni AI Assistant. You can ask me questions about fee payments, course enrollments, FYP proposals, academic transcripts, or submit a support ticket for institutional staff.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  // Tickets Tabs State
  const [activeTab, setActiveTab] = useState<'MY_TICKETS' | 'NEW_TICKET'>('MY_TICKETS');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // New Ticket Form State
  const [ticketForm, setTicketForm] = useState<CreateTicketPayload>({
    subject: '',
    category: 'GENERAL',
    priority: 'MEDIUM',
    description: '',
  });

  // Fetch My Tickets
  const { data: myTickets = [], isLoading: isLoadingTickets } = useQuery({
    queryKey: ['mySupportTickets'],
    queryFn: () => helpdeskService.getMyTickets(),
  });

  // Auto-scroll chat
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // Ticket creation mutation
  const createTicketMutation = useMutation({
    mutationFn: (payload: CreateTicketPayload) => helpdeskService.createTicket(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mySupportTickets'] });
      setTicketForm({ subject: '', category: 'GENERAL', priority: 'MEDIUM', description: '' });
      setActiveTab('MY_TICKETS');
      setFeedback({ type: 'success', message: 'Support ticket submitted! An administrator will review it shortly.' });
    },
    onError: (err: any) => {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Failed to submit ticket',
      });
    },
  });

  // Chat submission handler
  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isTyping) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsTyping(true);

    try {
      const response = await helpdeskService.sendChatMessage(text);
      // Realistic typing indicator delay (350ms)
      setTimeout(() => {
        const aiMsg: ChatMessage = {
          id: `ai-${Date.now()}`,
          sender: 'assistant',
          text: response.answer,
          category: response.category,
          confidence: response.confidence,
          suggestOpenTicket: response.suggestOpenTicket,
          relatedQuestions: response.relatedQuestions,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, aiMsg]);
        setIsTyping(false);
      }, 350);
    } catch {
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: `ai-error-${Date.now()}`,
            sender: 'assistant',
            text: 'I encountered an issue connecting to the knowledge base. Please submit a support ticket directly.',
            suggestOpenTicket: true,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
        setIsTyping(false);
      }, 350);
    }
  };

  const handleTicketSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketForm.subject.trim() || !ticketForm.description.trim()) return;
    createTicketMutation.mutate(ticketForm);
  };

  const handlePromptClick = (prompt: string) => {
    handleSendMessage(prompt);
  };

  const openTicketFromPrompt = (queryTopic: string) => {
    setTicketForm((prev) => ({
      ...prev,
      subject: `Inquiry regarding: ${queryTopic.slice(0, 50)}`,
      description: `I requested help with: "${queryTopic}" through the AI Chatbot and require administrative assistance.`,
    }));
    setActiveTab('NEW_TICKET');
  };

  const getStatusBadge = (status: string) => {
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

  const getPriorityBadge = (priority: string) => {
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
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-sky-950 to-indigo-950 p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-sky-200 border-sky-400/40 bg-sky-950/40">
                🤖 AI Assistant & Support Desk
              </Badge>
              <Badge className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Step 11 Module
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              AI University Chatbot & Help Desk
            </h1>
            <p className="text-xs sm:text-sm text-sky-200 max-w-2xl">
              Get immediate answers to academic, fee, and portal queries using our conversational AI knowledge base, or submit official support tickets to university administration.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              onClick={() => setActiveTab('NEW_TICKET')}
              className="bg-sky-500 hover:bg-sky-600 text-white font-semibold shadow-md flex items-center gap-2 text-xs"
            >
              <Plus className="h-4 w-4" />
              Open Support Ticket
            </Button>
          </div>
        </div>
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

      {/* Main 2-Pane Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Pane: AI Chatbot (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[650px] overflow-hidden">
          {/* Chat Header */}
          <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-sky-600 to-indigo-600 text-white flex items-center justify-center font-bold shadow shrink-0">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                  SmartUni AI Assistant
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                </h3>
                <p className="text-[11px] text-slate-400">Institutional Knowledge Base &bull; Instant Answers</p>
              </div>
            </div>
            <Badge variant="outline" className="text-sky-700 bg-sky-50 border-sky-200 text-[10px]">
              NLP Powered
            </Badge>
          </div>

          {/* Quick Prompts Bar */}
          <div className="px-4 py-2 border-b border-slate-100 bg-white flex items-center gap-1.5 overflow-x-auto text-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase shrink-0 mr-1">Suggestions:</span>
            {QUICK_PROMPTS.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handlePromptClick(prompt)}
                className="px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-sky-50 text-slate-600 hover:text-sky-700 border border-slate-200 whitespace-nowrap text-[11px] font-medium transition"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Chat Messages Log */}
          <div ref={chatScrollRef} className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/30">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'assistant' && (
                  <div className="h-8 w-8 rounded-lg bg-sky-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                    AI
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl p-3.5 space-y-2 text-xs sm:text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-sky-600 text-white rounded-br-none shadow-sm'
                      : 'bg-white text-slate-800 border border-slate-200/90 rounded-bl-none shadow-sm'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>

                  {/* Confidence / Category Tags */}
                  {msg.sender === 'assistant' && msg.category && (
                    <div className="flex items-center gap-2 pt-1 border-t border-slate-100 text-[10px] text-slate-400">
                      <span className="font-semibold text-slate-600 uppercase">{msg.category}</span>
                      {msg.confidence && (
                        <span>&bull; {msg.confidence}% match confidence</span>
                      )}
                    </div>
                  )}

                  {/* Fallback Action Button to Open Ticket */}
                  {msg.sender === 'assistant' && msg.suggestOpenTicket && (
                    <div className="pt-2">
                      <Button
                        size="sm"
                        onClick={() => openTicketFromPrompt(messages[messages.length - 2]?.text || 'General Issue')}
                        className="bg-sky-600 hover:bg-sky-700 text-white text-xs h-8 flex items-center gap-1.5"
                      >
                        <LifeBuoy className="h-3.5 w-3.5" />
                        Create Official Support Ticket
                      </Button>
                    </div>
                  )}

                  {/* Related questions chips */}
                  {msg.relatedQuestions && msg.relatedQuestions.length > 0 && (
                    <div className="pt-2 space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Related Topics:</span>
                      <div className="flex flex-col gap-1">
                        {msg.relatedQuestions.map((rq, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleSendMessage(rq)}
                            className="text-left text-[11px] text-sky-600 hover:underline flex items-center gap-1"
                          >
                            &bull; {rq}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <span
                    className={`text-[9px] block text-right ${
                      msg.sender === 'user' ? 'text-sky-200' : 'text-slate-400'
                    }`}
                  >
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex gap-3 justify-start items-center">
                <div className="h-8 w-8 rounded-lg bg-sky-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                  AI
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-none px-4 py-2.5 shadow-sm flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-sky-500 animate-bounce" />
                  <span className="h-2 w-2 rounded-full bg-sky-500 animate-bounce [animation-delay:0.2s]" />
                  <span className="h-2 w-2 rounded-full bg-sky-500 animate-bounce [animation-delay:0.4s]" />
                  <span className="text-[11px] text-slate-400 font-medium ml-1">AI Assistant is thinking...</span>
                </div>
              </div>
            )}
          </div>

          {/* Chat Input Bar */}
          <div className="p-3 border-t border-slate-100 bg-white">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                placeholder="Ask about fee challan, FYP proposals, courses, transcript, exams..."
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                disabled={isTyping}
                className="flex-1 p-2.5 text-xs sm:text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
              <Button
                type="submit"
                disabled={!inputMessage.trim() || isTyping}
                className="bg-sky-600 hover:bg-sky-700 text-white h-10 px-4 rounded-xl shrink-0"
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>

        {/* Right Pane: Support Tickets & Ticket Creator (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          {/* Tab Navigation */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('MY_TICKETS')}
                className={`text-xs font-bold px-3 py-1.5 rounded-lg transition ${
                  activeTab === 'MY_TICKETS'
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                My Tickets ({myTickets.length})
              </button>
              <button
                onClick={() => setActiveTab('NEW_TICKET')}
                className={`text-xs font-bold px-3 py-1.5 rounded-lg transition ${
                  activeTab === 'NEW_TICKET'
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Submit Ticket
              </button>
            </div>
            <LifeBuoy className="h-5 w-5 text-sky-600" />
          </div>

          {/* Tab 1: My Support Tickets */}
          {activeTab === 'MY_TICKETS' && (
            <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
              {isLoadingTickets ? (
                <div className="p-8 text-center text-slate-400">
                  <LifeBuoy className="h-6 w-6 mx-auto animate-spin text-sky-600 mb-2" />
                  <p className="text-xs">Loading support tickets...</p>
                </div>
              ) : myTickets.length === 0 ? (
                <div className="p-8 text-center text-slate-400 border border-dashed border-slate-200 rounded-xl space-y-2">
                  <MessageSquare className="h-7 w-7 mx-auto text-slate-300" />
                  <h4 className="font-bold text-slate-700 text-xs">No Support Tickets Yet</h4>
                  <p className="text-[11px] text-slate-400">
                    If you have questions that need staff resolution, submit a ticket using the tab above.
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setActiveTab('NEW_TICKET')}
                    className="text-xs text-sky-700 border-sky-200 mt-2"
                  >
                    Open First Ticket
                  </Button>
                </div>
              ) : (
                myTickets.map((t) => (
                  <Card key={t._id} className="border-slate-200 shadow-none hover:border-slate-300 transition">
                    <CardContent className="p-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-bold text-slate-800 text-xs line-clamp-1">{t.subject}</h4>
                        {getStatusBadge(t.status)}
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-3 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                        {t.description}
                      </p>

                      {/* Admin Resolution Callout */}
                      {t.adminResponse && (
                        <div className="bg-emerald-50/80 p-2.5 rounded-lg border border-emerald-200 space-y-1">
                          <span className="text-[10px] font-bold text-emerald-800 uppercase flex items-center gap-1">
                            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                            Official Resolution Notes
                          </span>
                          <p className="text-xs text-emerald-900 leading-relaxed">{t.adminResponse}</p>
                          {t.resolvedAt && (
                            <span className="text-[9px] text-emerald-700 block text-right">
                              Resolved on {new Date(t.resolvedAt).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      )}

                      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-100">
                        <div className="flex items-center gap-1.5">
                          {getPriorityBadge(t.priority)}
                          <span className="uppercase font-semibold">{t.category || 'General'}</span>
                        </div>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(t.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          )}

          {/* Tab 2: Submit New Ticket */}
          {activeTab === 'NEW_TICKET' && (
            <form onSubmit={handleTicketSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Subject / Summary *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Discrepancy in Semester Exam Marks"
                  value={ticketForm.subject}
                  onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={ticketForm.category}
                    onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })}
                    className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 bg-white"
                  >
                    <option value="GENERAL">General</option>
                    <option value="FEES">Fees & Accounts</option>
                    <option value="ACADEMICS">Academics & LMS</option>
                    <option value="ADMISSIONS">Admissions</option>
                    <option value="TECHNICAL">Technical / IT</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Priority</label>
                  <select
                    value={ticketForm.priority}
                    onChange={(e) =>
                      setTicketForm({ ...ticketForm, priority: e.target.value as TicketPriority })
                    }
                    className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 bg-white"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High (Urgent)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Detailed Description *</label>
                <textarea
                  rows={4}
                  required
                  minLength={10}
                  placeholder="Explain your issue clearly, including relevant course codes, transaction references, or error messages..."
                  value={ticketForm.description}
                  onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })}
                  className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <Button
                type="submit"
                disabled={createTicketMutation.isPending || !ticketForm.subject.trim()}
                className="w-full bg-sky-600 hover:bg-sky-700 text-white font-semibold h-9"
              >
                {createTicketMutation.isPending ? 'Submitting...' : 'Submit Support Ticket'}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
