import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { alumniService } from '../../services/alumniService.js';
import { useAuthStore } from '../../store/useAuthStore.js';
import {
  IJobPosting,
  EmploymentType,
  CreateJobPostingPayload,
} from '../../types/alumni.js';
import { Card, CardContent } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import {
  Briefcase,
  Search,
  MapPin,
  Building2,
  DollarSign,
  ExternalLink,
  Plus,
  X,
  CheckCircle2,
  AlertCircle,
  Clock,
  Trash2,
  User,
} from 'lucide-react';

export const JobBoardPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState<EmploymentType | 'ALL'>('ALL');
  const [selectedJob, setSelectedJob] = useState<IJobPosting | null>(null);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // New Job Form State
  const defaultExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split('T')[0];

  const [jobForm, setJobForm] = useState<CreateJobPostingPayload>({
    title: '',
    company: '',
    location: 'Remote / Hybrid',
    employmentType: 'FULL_TIME',
    description: '',
    requirements: [],
    salaryRange: '',
    applicationUrl: '',
    expiresAt: defaultExpiresAt,
  });
  const [requirementsInput, setRequirementsInput] = useState('');

  // Fetch Jobs
  const {
    data: jobsResponse,
    isLoading,
    isRefetching,
  } = useQuery({
    queryKey: ['jobPostings', { search, selectedType }],
    queryFn: () =>
      alumniService.listJobs({
        search: search || undefined,
        employmentType: selectedType === 'ALL' ? undefined : selectedType,
        limit: 50,
      }),
  });

  // Create Job Mutation
  const createJobMutation = useMutation({
    mutationFn: (payload: CreateJobPostingPayload) => alumniService.createJob(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobPostings'] });
      setIsPostModalOpen(false);
      setFeedback({ type: 'success', message: 'Career opportunity posted successfully!' });
      setJobForm({
        title: '',
        company: '',
        location: 'Remote / Hybrid',
        employmentType: 'FULL_TIME',
        description: '',
        requirements: [],
        salaryRange: '',
        applicationUrl: '',
        expiresAt: defaultExpiresAt,
      });
      setRequirementsInput('');
    },
    onError: (err: any) => {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Failed to post opportunity',
      });
    },
  });

  // Close Job Mutation
  const closeJobMutation = useMutation({
    mutationFn: (id: string) => alumniService.closeJob(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobPostings'] });
      if (selectedJob) setSelectedJob(null);
      setFeedback({ type: 'success', message: 'Job posting successfully marked as closed.' });
    },
    onError: (err: any) => {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Failed to close job posting',
      });
    },
  });

  // Delete Job Mutation
  const deleteJobMutation = useMutation({
    mutationFn: (id: string) => alumniService.deleteJob(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobPostings'] });
      if (selectedJob) setSelectedJob(null);
      setFeedback({ type: 'success', message: 'Job posting permanently deleted.' });
    },
    onError: (err: any) => {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Failed to delete job posting',
      });
    },
  });

  const handleCreateJob = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedRequirements = requirementsInput
      .split(',')
      .map((r) => r.trim())
      .filter((r) => r.length > 0);

    createJobMutation.mutate({
      ...jobForm,
      requirements: parsedRequirements,
    });
  };

  const getEmploymentBadge = (type: EmploymentType) => {
    switch (type) {
      case 'FULL_TIME':
        return <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200">Full Time</Badge>;
      case 'PART_TIME':
        return <Badge className="bg-sky-100 text-sky-800 border-sky-200">Part Time</Badge>;
      case 'INTERNSHIP':
        return <Badge className="bg-indigo-100 text-indigo-800 border-indigo-200">Internship</Badge>;
      case 'CONTRACT':
        return <Badge className="bg-amber-100 text-amber-800 border-amber-200">Contract</Badge>;
      default:
        return <Badge>{type}</Badge>;
    }
  };

  const jobsList = jobsResponse?.jobs || [];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-sky-950 to-indigo-950 p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-sky-200 border-sky-400/40 bg-sky-950/40">
                💼 SmartUni Career Hub
              </Badge>
              <Badge className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Step 13 Career Hub
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              University Job Board & Career Opportunities
            </h1>
            <p className="text-xs sm:text-sm text-sky-200 max-w-2xl">
              Discover verified full-time positions, internships, and research contracts shared directly by faculty, alumni, and partner organizations.
            </p>
          </div>

          <Button
            onClick={() => setIsPostModalOpen(true)}
            className="bg-sky-500 hover:bg-sky-600 text-white font-semibold shadow-md flex items-center gap-2 self-start md:self-auto"
          >
            <Plus className="h-4 w-4" />
            Post Opportunity
          </Button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-4 rounded-xl flex items-center justify-between ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />
            )}
            <span className="text-sm font-medium">{feedback.message}</span>
          </div>
          <button
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Filter Tabs & Search Controls */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
        {/* Employment Type Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs sm:text-sm font-medium border-b border-slate-100">
          {(['ALL', 'FULL_TIME', 'INTERNSHIP', 'PART_TIME', 'CONTRACT'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setSelectedType(tab)}
              className={`px-3.5 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                selectedType === tab
                  ? 'bg-sky-600 text-white font-semibold shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {tab === 'ALL'
                ? 'All Opportunities'
                : tab === 'FULL_TIME'
                ? 'Full Time'
                : tab === 'INTERNSHIP'
                ? 'Internships'
                : tab === 'PART_TIME'
                ? 'Part Time'
                : 'Contract'}
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by job title, company name, location, or keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs sm:text-sm pl-9 pr-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
          {isRefetching && (
            <span className="text-xs text-sky-600 animate-pulse font-medium shrink-0">Refreshing...</span>
          )}
        </div>
      </div>

      {/* Jobs Grid */}
      {isLoading ? (
        <div className="p-12 text-center bg-white rounded-xl border border-slate-200 text-slate-500">
          <Briefcase className="h-8 w-8 mx-auto text-sky-600 animate-bounce mb-2" />
          <p className="font-semibold text-slate-700">Loading Job Opportunities...</p>
        </div>
      ) : jobsList.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-xl border border-slate-200 text-slate-500">
          <Briefcase className="h-10 w-10 mx-auto text-slate-300 mb-3" />
          <h3 className="font-bold text-slate-800 text-base">No Opportunities Listed Yet</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            {search || selectedType !== 'ALL'
              ? 'Try modifying your search query or switching employment categories.'
              : 'Be the first to share an open position or internship with fellow students and alumni!'}
          </p>
          <Button
            onClick={() => setIsPostModalOpen(true)}
            variant="outline"
            size="sm"
            className="mt-4 text-xs text-sky-700 border-sky-200"
          >
            Post an Opening
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {jobsList.map((job) => {
            const poster = typeof job.postedBy === 'object' ? job.postedBy : null;
            const posterName = poster ? `${poster.firstName} ${poster.lastName}` : 'University Member';
            const posterId = poster ? poster._id : (job.postedBy as string);
            const isOwner = user?.id === posterId;
            const canManage = isOwner || user?.role === 'ADMIN';

            const daysLeft = Math.ceil(
              (new Date(job.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
            );

            return (
              <Card
                key={job._id}
                className="hover:shadow-lg transition-all border-slate-200 flex flex-col justify-between"
              >
                <CardContent className="p-5 space-y-4">
                  {/* Card Header */}
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-slate-900 text-base line-clamp-1">{job.title}</h3>
                      {getEmploymentBadge(job.employmentType)}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                      <span className="flex items-center gap-1 font-semibold text-slate-800">
                        <Building2 className="h-3.5 w-3.5 text-sky-600 shrink-0" />
                        {job.company}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        {job.location}
                      </span>
                      {job.salaryRange && (
                        <span className="flex items-center gap-1 text-emerald-700 font-medium">
                          <DollarSign className="h-3.5 w-3.5 shrink-0" />
                          {job.salaryRange}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Description Excerpt */}
                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                    {job.description}
                  </p>

                  {/* Requirements Tags */}
                  {job.requirements && job.requirements.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {job.requirements.slice(0, 4).map((req, idx) => (
                        <span
                          key={idx}
                          className="text-[11px] px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md font-medium border border-slate-200/60"
                        >
                          {req}
                        </span>
                      ))}
                      {job.requirements.length > 4 && (
                        <span className="text-[10px] text-slate-400 font-medium self-center">
                          +{job.requirements.length - 4} more
                        </span>
                      )}
                    </div>
                  )}

                  {/* Metadata and Expiry */}
                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-100">
                    <span className="flex items-center gap-1 truncate max-w-[200px]">
                      <User className="h-3 w-3 shrink-0" />
                      Posted by {posterName}
                    </span>
                    <span className="flex items-center gap-1 text-slate-500">
                      <Clock className="h-3 w-3 shrink-0" />
                      {daysLeft > 0 ? `${daysLeft} days left` : 'Expiring soon'}
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs h-8 text-slate-700 hover:bg-slate-50"
                      onClick={() => setSelectedJob(job)}
                    >
                      View Details
                    </Button>

                    <div className="flex items-center gap-2">
                      {canManage && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-xs h-8 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                          title="Delete opportunity"
                          onClick={() => {
                            if (window.confirm('Are you sure you want to delete this job posting?')) {
                              deleteJobMutation.mutate(job._id);
                            }
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}

                      <a
                        href={
                          job.applicationUrl.includes('@')
                            ? `mailto:${job.applicationUrl}`
                            : job.applicationUrl.startsWith('http')
                            ? job.applicationUrl
                            : `https://${job.applicationUrl}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1 text-xs h-8 px-3 rounded-md bg-sky-600 text-white font-medium hover:bg-sky-700 transition"
                      >
                        Apply Now
                        <ExternalLink className="h-3 w-3 ml-0.5" />
                      </a>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Details View Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-900 text-lg">{selectedJob.title}</h3>
                  {getEmploymentBadge(selectedJob.employmentType)}
                </div>
                <p className="text-xs text-slate-600 flex items-center gap-2">
                  <span className="font-semibold text-slate-800">{selectedJob.company}</span>
                  <span>&bull;</span>
                  <span>{selectedJob.location}</span>
                </p>
              </div>
              <button
                onClick={() => setSelectedJob(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs sm:text-sm">
              {/* Highlight Bar */}
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <div>
                  <span className="text-[10px] font-semibold text-slate-400 uppercase">Compensation</span>
                  <p className="font-semibold text-slate-800 text-xs">
                    {selectedJob.salaryRange || 'Competitive / Unspecified'}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-semibold text-slate-400 uppercase">Application Deadline</span>
                  <p className="font-semibold text-slate-800 text-xs">
                    {new Date(selectedJob.expiresAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Full Description */}
              <div>
                <h4 className="font-semibold text-slate-700 text-xs uppercase mb-1">Position Overview</h4>
                <div className="text-slate-600 bg-slate-50 p-3.5 rounded-lg border border-slate-100 leading-relaxed text-xs whitespace-pre-line">
                  {selectedJob.description}
                </div>
              </div>

              {/* Requirements */}
              {selectedJob.requirements && selectedJob.requirements.length > 0 && (
                <div>
                  <h4 className="font-semibold text-slate-700 text-xs uppercase mb-1.5">
                    Qualifications & Requirements
                  </h4>
                  <ul className="list-disc list-inside space-y-1 text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100">
                    {selectedJob.requirements.map((req, idx) => (
                      <li key={idx}>{req}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Actions Footer */}
              <div className="pt-2 flex items-center gap-3">
                <a
                  href={
                    selectedJob.applicationUrl.includes('@')
                      ? `mailto:${selectedJob.applicationUrl}`
                      : selectedJob.applicationUrl.startsWith('http')
                      ? selectedJob.applicationUrl
                      : `https://${selectedJob.applicationUrl}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 px-4 rounded-lg bg-sky-600 text-white font-medium hover:bg-sky-700 transition flex items-center justify-center gap-2 text-xs"
                >
                  <ExternalLink className="h-4 w-4" />
                  Apply on Official Portal / Contact
                </a>

                {/* Close job if author/admin */}
                {(user?.id ===
                  (typeof selectedJob.postedBy === 'object'
                    ? selectedJob.postedBy._id
                    : selectedJob.postedBy) ||
                  user?.role === 'ADMIN') && (
                  <Button
                    variant="outline"
                    className="text-xs text-amber-700 border-amber-300 hover:bg-amber-50"
                    onClick={() => {
                      if (window.confirm('Mark this job posting as closed?')) {
                        closeJobMutation.mutate(selectedJob._id);
                      }
                    }}
                  >
                    Close Job
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Post Opportunity Modal */}
      {isPostModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-sky-600" />
                <h3 className="font-bold text-slate-800 text-base">Post Career Opportunity</h3>
              </div>
              <button
                onClick={() => setIsPostModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateJob} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Job Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Associate Software Engineer"
                    value={jobForm.title}
                    onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Company / Org *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Acme Corp / Tech Lab"
                    value={jobForm.company}
                    onChange={(e) => setJobForm({ ...jobForm, company: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Employment Type *</label>
                  <select
                    value={jobForm.employmentType}
                    onChange={(e) =>
                      setJobForm({ ...jobForm, employmentType: e.target.value as EmploymentType })
                    }
                    className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500 bg-white"
                  >
                    <option value="FULL_TIME">Full Time</option>
                    <option value="INTERNSHIP">Internship</option>
                    <option value="PART_TIME">Part Time</option>
                    <option value="CONTRACT">Contract</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Location *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Remote, Lahore, New York"
                    value={jobForm.location}
                    onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Salary / Compensation</label>
                  <input
                    type="text"
                    placeholder="e.g. $60,000 - $80,000 / Paid"
                    value={jobForm.salaryRange || ''}
                    onChange={(e) => setJobForm({ ...jobForm, salaryRange: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Application Deadline *</label>
                  <input
                    type="date"
                    required
                    value={jobForm.expiresAt}
                    onChange={(e) => setJobForm({ ...jobForm, expiresAt: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Application Link or Email *
                </label>
                <input
                  type="text"
                  required
                  placeholder="https://company.com/careers or careers@company.com"
                  value={jobForm.applicationUrl}
                  onChange={(e) => setJobForm({ ...jobForm, applicationUrl: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Key Requirements (comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. JavaScript, React, 1+ yrs experience, Team player"
                  value={requirementsInput}
                  onChange={(e) => setRequirementsInput(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Job Description *</label>
                <textarea
                  rows={4}
                  required
                  minLength={10}
                  placeholder="Detailed description of role responsibilities, project scope, qualifications..."
                  value={jobForm.description}
                  onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsPostModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createJobMutation.isPending}
                  className="bg-sky-600 hover:bg-sky-700 text-white"
                >
                  {createJobMutation.isPending ? 'Publishing...' : 'Publish Opportunity'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
