import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { proposalService } from '../../services/proposalService.js';
import { facultyService } from '../../services/facultyService.js';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import {
  BrainCircuit,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  GraduationCap,
  Sparkles,
  FileText,
  UserCheck,
  Send,
} from 'lucide-react';

export const SubmitProposalPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  // Check if supervisor was pre-selected from directory (via query param or state)
  const initialSupervisorId = (location.state as any)?.supervisorId || '';

  const [step, setStep] = useState<number>(1);
  const [formData, setFormData] = useState({
    title: '',
    abstract: '',
    objectives: '',
    methodology: '',
    targetTeacherId: initialSupervisorId,
  });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedProposal, setSubmittedProposal] = useState<any | null>(null);

  // Check if student already has active proposals
  const { data: myProposals = [], isLoading: checkingProposals } = useQuery({
    queryKey: ['myProposals'],
    queryFn: () => proposalService.getMyProposals(),
  });

  const activeProposal = myProposals.find(
    (p) => p.status === 'PENDING' || p.status === 'ACCEPTED'
  );

  // Fetch verified and available supervisors
  const { data: supervisorsData, isLoading: loadingSupervisors } = useQuery({
    queryKey: ['availableSupervisors'],
    queryFn: () => facultyService.listSupervisors({ isAvailable: true, limit: 100 }),
  });

  const supervisors = supervisorsData?.supervisors || [];

  const submitMutation = useMutation({
    mutationFn: () =>
      proposalService.submitProposal({
        targetTeacherId: formData.targetTeacherId,
        title: formData.title.trim(),
        abstract: formData.abstract.trim(),
        objectives: formData.objectives.trim(),
        methodology: formData.methodology.trim(),
      }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['myProposals'] });
      setSubmittedProposal(data);
    },
    onError: (err: any) => {
      const msg =
        err.response?.data?.message ||
        'Failed to submit proposal. Please review your entries and try again.';
      setErrorMessage(msg);
    },
  });

  const handleNextStep = () => {
    setErrorMessage(null);
    if (step === 1) {
      if (formData.title.trim().length < 5) {
        setErrorMessage('Proposal title must be at least 5 characters long.');
        return;
      }
      if (formData.abstract.trim().length < 20) {
        setErrorMessage('Abstract must be at least 20 characters long to allow meaningful AI analysis.');
        return;
      }
    } else if (step === 2) {
      if (formData.objectives.trim().length < 10) {
        setErrorMessage('Objectives must be at least 10 characters long.');
        return;
      }
      if (formData.methodology.trim().length < 10) {
        setErrorMessage('Methodology description must be at least 10 characters long.');
        return;
      }
    } else if (step === 3) {
      if (!formData.targetTeacherId) {
        setErrorMessage('Please select a target faculty supervisor.');
        return;
      }
    }
    setStep((prev) => Math.min(4, prev + 1));
  };

  const handlePrevStep = () => {
    setErrorMessage(null);
    setStep((prev) => Math.max(1, prev - 1));
  };

  const selectedSupervisor = supervisors.find(
    (s) => s.userId?.id === formData.targetTeacherId || s.userId?._id === formData.targetTeacherId
  );

  if (checkingProposals) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex items-center gap-3 text-slate-500">
          <Sparkles className="h-6 w-6 animate-spin text-sky-600" />
          <span>Verifying student FYP eligibility...</span>
        </div>
      </div>
    );
  }

  // Active Proposal Lock Notice
  if (activeProposal && !submittedProposal) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Card className="border-amber-200 bg-amber-50/50">
          <CardHeader>
            <div className="flex items-center gap-3">
              <AlertCircle className="h-7 w-7 text-amber-600 flex-shrink-0" />
              <div>
                <CardTitle className="text-amber-900 text-lg">
                  Active Proposal Lock Enforced (Single Active Proposal Rule)
                </CardTitle>
                <CardDescription className="text-amber-800/80">
                  You already have an active FYP proposal in progress. To ensure fair supervisor allocation across the university, students may maintain only one active proposal at a time.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-2">
            <div className="rounded-xl border border-amber-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-slate-800">{activeProposal.title}</h4>
                  <p className="text-sm text-slate-500 mt-0.5">
                    Supervisor:{' '}
                    {activeProposal.targetTeacherId
                      ? `${activeProposal.targetTeacherId.firstName} ${activeProposal.targetTeacherId.lastName}`
                      : 'Faculty Member'}
                  </p>
                </div>
                <Badge
                  variant={activeProposal.status === 'ACCEPTED' ? 'success' : 'warning'}
                  className="px-3 py-1 font-semibold"
                >
                  {activeProposal.status}
                </Badge>
              </div>
            </div>

            <div className="flex gap-3">
              <Button onClick={() => navigate('/student/my-proposals')} className="gap-2">
                <FileText className="h-4 w-4" />
                View & Manage My Active Proposal
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Submission Completed View with AI Score
  if (submittedProposal) {
    const ai = submittedProposal.aiAnalysis;
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <Card className="border-emerald-200 bg-gradient-to-b from-emerald-50/60 to-white shadow-lg">
          <CardContent className="pt-8 pb-8 text-center space-y-6">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-10 w-10" />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-slate-900">Proposal Successfully Submitted!</h2>
              <p className="text-sm text-slate-600 max-w-lg mx-auto">
                Your FYP proposal has been logged with Single Active Lock and submitted to your target supervisor for academic review.
              </p>
            </div>

            {/* AI Analysis Preview Card */}
            {ai && (
              <div className="rounded-2xl border border-sky-100 bg-sky-50/70 p-5 text-left space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sky-900 font-semibold">
                    <BrainCircuit className="h-5 w-5 text-sky-600" />
                    <span>AI Supervisor Compatibility Analysis</span>
                  </div>
                  <Badge variant="info" className="text-sm px-3 py-0.5">
                    Score: {ai.matchingScore}%
                  </Badge>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed">{ai.summary}</p>

                <div className="space-y-1.5">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    Extracted Research Keywords:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {ai.keywords?.map((kw: string, idx: number) => (
                      <span
                        key={idx}
                        className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-sky-800 border border-sky-200"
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

            <div className="flex justify-center gap-4">
              <Button onClick={() => navigate('/student/my-proposals')} className="gap-2">
                <FileText className="h-4 w-4" />
                Go to My Proposals
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Submit FYP Proposal</h1>
          <p className="text-sm text-slate-500 mt-1">
            Author your Final Year Project proposal with integrated AI compatibility matching.
          </p>
        </div>
        <Badge variant="outline" className="gap-1.5 border-sky-300 text-sky-700 bg-sky-50 py-1">
          <BrainCircuit className="h-4 w-4 text-sky-600" />
          AI Engine Step 5
        </Badge>
      </div>

      {/* Progress Steps Bar */}
      <div className="grid grid-cols-4 gap-2 text-center text-xs font-semibold">
        {[
          { num: 1, label: 'Title & Abstract' },
          { num: 2, label: 'Objectives & Method' },
          { num: 3, label: 'Target Supervisor' },
          { num: 4, label: 'Review & Submit' },
        ].map((s) => (
          <div
            key={s.num}
            className={`rounded-lg py-2 border transition-all ${
              step === s.num
                ? 'border-sky-500 bg-sky-50 text-sky-700 shadow-sm'
                : step > s.num
                ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                : 'border-slate-200 bg-slate-50 text-slate-400'
            }`}
          >
            Step {s.num}: {s.label}
          </div>
        ))}
      </div>

      {/* Error Alert */}
      {errorMessage && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Unable to proceed</p>
            <p className="mt-0.5">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Step Content */}
      <Card className="shadow-sm">
        <CardContent className="pt-6 space-y-6">
          {/* STEP 1: Title & Abstract */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">
                  Proposal Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Autonomous Robotic Swarm Coordination Using Multi-Agent Reinforcement Learning"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
                <p className="text-xs text-slate-400 mt-1">Must be between 5 and 200 characters.</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">
                  Abstract & Executive Summary <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={6}
                  value={formData.abstract}
                  onChange={(e) => setFormData({ ...formData, abstract: e.target.value })}
                  placeholder="Provide a comprehensive summary of the project problem, significance, proposed solution, and expected outcome..."
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
                <p className="text-xs text-slate-400 mt-1">
                  Minimum 20 characters. The AI matching engine analyzes this text to extract research keywords.
                </p>
              </div>
            </div>
          )}

          {/* STEP 2: Objectives & Methodology */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">
                  Specific Research Objectives <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  value={formData.objectives}
                  onChange={(e) => setFormData({ ...formData, objectives: e.target.value })}
                  placeholder="1. Formulate mathematical policy bounds... 2. Implement simulated testbed... 3. Benchmark latency and throughput against baseline algorithms."
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
                <p className="text-xs text-slate-400 mt-1">Minimum 10 characters.</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">
                  Proposed Methodology & Technical Stack <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={5}
                  value={formData.methodology}
                  onChange={(e) => setFormData({ ...formData, methodology: e.target.value })}
                  placeholder="Describe tools, architectural frameworks, datasets, simulation software, or physical experimental procedures to be conducted..."
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
                <p className="text-xs text-slate-400 mt-1">Minimum 10 characters.</p>
              </div>
            </div>
          )}

          {/* STEP 3: Supervisor Selection */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">Select Target Faculty Supervisor</h3>
                  <p className="text-xs text-slate-500">
                    Only verified faculty members currently accepting project students are listed.
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/supervisors')}
                  className="text-xs gap-1"
                >
                  <GraduationCap className="h-3.5 w-3.5" />
                  Explore Full Directory
                </Button>
              </div>

              {loadingSupervisors ? (
                <div className="py-8 text-center text-sm text-slate-500">Loading verified faculty...</div>
              ) : supervisors.length === 0 ? (
                <div className="py-8 text-center text-sm text-slate-500">
                  No verified supervisors are currently accepting proposals.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto pr-1">
                  {supervisors.map((s) => {
                    const teacherUserId = s.userId?.id || s.userId?._id;
                    const isSelected = formData.targetTeacherId === teacherUserId;
                    return (
                      <div
                        key={s.id}
                        onClick={() => setFormData({ ...formData, targetTeacherId: teacherUserId })}
                        className={`cursor-pointer rounded-xl border p-4 transition-all ${
                          isSelected
                            ? 'border-sky-500 bg-sky-50/70 shadow-sm ring-1 ring-sky-500'
                            : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-semibold text-slate-800 text-sm">
                              {s.userId?.firstName} {s.userId?.lastName}
                            </h4>
                            <p className="text-xs text-slate-500">
                              {s.departmentId?.name || 'Academic Faculty'}
                            </p>
                          </div>
                          <Badge variant="outline" className="text-[10px]">
                            Load: {s.currentSupervisionLoad}/{s.maximumSupervisionCapacity}
                          </Badge>
                        </div>

                        {s.supervisionAreas && s.supervisionAreas.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-1">
                            {s.supervisionAreas.slice(0, 3).map((area: string, i: number) => (
                              <span
                                key={i}
                                className="rounded bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-600 border border-slate-200"
                              >
                                {area}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* STEP 4: Review & Submit */}
          {step === 4 && (
            <div className="space-y-5">
              <div className="rounded-xl border border-sky-100 bg-sky-50/50 p-4">
                <div className="flex items-center gap-2 text-sky-900 font-semibold text-sm mb-1">
                  <Sparkles className="h-4 w-4 text-sky-600" />
                  <span>Pre-Submission Summary</span>
                </div>
                <p className="text-xs text-sky-800/80">
                  Submitting will invoke the AI Compatibility Engine to analyze your proposal text against the supervisor's verified publications and expertise.
                </p>
              </div>

              <div className="space-y-4 divide-y divide-slate-100 text-sm">
                <div className="pt-2">
                  <span className="text-xs font-semibold text-slate-400 uppercase">Target Supervisor</span>
                  <div className="mt-1 font-semibold text-slate-800 flex items-center gap-2">
                    <UserCheck className="h-4 w-4 text-emerald-600" />
                    {selectedSupervisor?.userId?.firstName} {selectedSupervisor?.userId?.lastName} (
                    {selectedSupervisor?.departmentId?.name})
                  </div>
                </div>

                <div className="pt-3">
                  <span className="text-xs font-semibold text-slate-400 uppercase">Proposal Title</span>
                  <p className="mt-1 font-semibold text-slate-800">{formData.title}</p>
                </div>

                <div className="pt-3">
                  <span className="text-xs font-semibold text-slate-400 uppercase">Abstract</span>
                  <p className="mt-1 text-slate-700 leading-relaxed text-xs">{formData.abstract}</p>
                </div>

                <div className="pt-3">
                  <span className="text-xs font-semibold text-slate-400 uppercase">Research Objectives</span>
                  <p className="mt-1 text-slate-700 whitespace-pre-line text-xs">{formData.objectives}</p>
                </div>

                <div className="pt-3">
                  <span className="text-xs font-semibold text-slate-400 uppercase">Methodology</span>
                  <p className="mt-1 text-slate-700 whitespace-pre-line text-xs">{formData.methodology}</p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-5">
            {step > 1 ? (
              <Button variant="outline" onClick={handlePrevStep} className="gap-2">
                <ArrowLeft className="h-4 w-4" />
                Previous Step
              </Button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <Button onClick={handleNextStep} className="gap-2">
                Next Step
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={() => submitMutation.mutate()}
                disabled={submitMutation.isPending}
                className="gap-2 bg-emerald-600 hover:bg-emerald-700"
              >
                {submitMutation.isPending ? (
                  <>
                    <Sparkles className="h-4 w-4 animate-spin" />
                    Running AI Match & Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Confirm & Submit Proposal
                  </>
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
