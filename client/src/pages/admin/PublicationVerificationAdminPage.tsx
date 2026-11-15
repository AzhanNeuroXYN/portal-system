import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { facultyService } from '../../services/facultyService.js';
import { ResearchPublication, VerificationStatus } from '../../types/faculty.js';
import { Card, CardContent } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import { 
  Search, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  ArrowLeft,
  ExternalLink,
  Eye
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const PublicationVerificationAdminPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('PENDING');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPub, setSelectedPub] = useState<ResearchPublication | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');

  const { data: pubData, isLoading } = useQuery({
    queryKey: ['adminPublications', { statusFilter, searchTerm }],
    queryFn: () =>
      facultyService.listPublications({
        verificationStatus: statusFilter || undefined,
        search: searchTerm || undefined,
        limit: 50,
      }),
  });

  const verifyMutation = useMutation({
    mutationFn: async ({ id, status, notes }: { id: string; status: VerificationStatus; notes: string }) => {
      return facultyService.adminVerifyPublication(id, {
        verificationStatus: status,
        verificationNotes: notes,
      });
    },
    onSuccess: (_, variables) => {
      setSuccessMessage(`Publication marked as ${variables.status}`);
      setErrorMessage(null);
      queryClient.invalidateQueries({ queryKey: ['adminPublications'] });
      setSelectedPub(null);
      setReviewNotes('');
      setTimeout(() => setSuccessMessage(null), 4000);
    },
    onError: (err: any) => {
      setErrorMessage(err.message || 'Failed to update verification status');
    },
  });

  const openReviewModal = (pub: ResearchPublication) => {
    setSelectedPub(pub);
    setReviewNotes(pub.verificationNotes || '');
  };

  const getStatusBadge = (status: VerificationStatus) => {
    switch (status) {
      case 'VERIFIED':
        return (
          <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-emerald-600" /> Verified
          </Badge>
        );
      case 'REJECTED':
        return (
          <Badge className="bg-rose-100 text-rose-800 border-rose-200 flex items-center gap-1">
            <AlertCircle className="h-3 w-3 text-rose-600" /> Rejected
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="text-amber-700 border-amber-300 bg-amber-50 flex items-center gap-1">
            <Clock className="h-3 w-3 text-amber-600" /> Pending Review
          </Badge>
        );
    }
  };

  const publications = pubData?.publications || [];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Link to="/admin/overview" className="text-slate-500 hover:text-slate-700">
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <h1 className="text-2xl font-black text-slate-800 tracking-tight">
              Research Publication Verification
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Review submitted scholarly papers, verify DOIs and indexing citations, and approve entries for the student portal.
          </p>
        </div>
      </div>

      {successMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          {successMessage}
        </div>
      )}

      {errorMessage && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg text-xs flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-rose-600" />
          {errorMessage}
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by publication title, author, or journal..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-xs pl-9 pr-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="text-xs rounded-lg border border-slate-300 py-2 px-3 bg-white w-full md:w-auto"
        >
          <option value="">All Statuses</option>
          <option value="PENDING">Pending Review</option>
          <option value="VERIFIED">Verified</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {/* Table */}
      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4">Publication Title</th>
                  <th className="py-3 px-4">Faculty Member</th>
                  <th className="py-3 px-4">Type & Year</th>
                  <th className="py-3 px-4">Journal / Conference</th>
                  <th className="py-3 px-4">DOI / Link</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      Loading submitted publications...
                    </td>
                  </tr>
                ) : publications.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      No publications found matching the active filter.
                    </td>
                  </tr>
                ) : (
                  publications.map((pub) => {
                    const u = pub.userId as any;
                    return (
                      <tr key={pub.id || (pub as any)._id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4 font-semibold text-slate-900 max-w-xs truncate">
                          {pub.title}
                          <p className="text-[11px] text-slate-400 font-normal truncate">
                            {pub.authors?.join(', ')}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-slate-700">
                          {u?.firstName} {u?.lastName}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="text-[10px] font-semibold bg-slate-100 px-1.5 py-0.5 rounded text-slate-700">
                            {pub.publicationType.replace('_', ' ')}
                          </span>
                          <span className="text-[11px] text-slate-400 ml-1.5 font-mono">({pub.publicationYear})</span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate">
                          {pub.journalOrConference}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[11px]">
                          {pub.doi ? (
                            <a
                              href={`https://doi.org/${pub.doi}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-sky-600 hover:underline flex items-center gap-1"
                            >
                              {pub.doi} <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : pub.publicationUrl ? (
                            <a
                              href={pub.publicationUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-sky-600 hover:underline flex items-center gap-1"
                            >
                              URL <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <span className="text-slate-400">None</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">{getStatusBadge(pub.verificationStatus)}</td>
                        <td className="py-3.5 px-4 text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openReviewModal(pub)}
                            className="text-xs text-purple-700 border-purple-200 hover:bg-purple-50"
                          >
                            <Eye className="h-3.5 w-3.5 mr-1" /> Review
                          </Button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Verification Modal */}
      {selectedPub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b pb-3">
              <div>
                <span className="text-[10px] font-bold tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                  {selectedPub.publicationType.replace('_', ' ')} • {selectedPub.publicationYear}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-1">{selectedPub.title}</h3>
                <p className="text-xs text-slate-500">
                  Faculty Author: {(selectedPub.userId as any)?.firstName} {(selectedPub.userId as any)?.lastName}
                </p>
              </div>
              {getStatusBadge(selectedPub.verificationStatus)}
            </div>

            <div className="text-xs space-y-2 bg-slate-50 p-3 rounded-lg border border-slate-100">
              <p><strong>Authors:</strong> {selectedPub.authors?.join(', ')}</p>
              <p><strong>Journal / Conference:</strong> {selectedPub.journalOrConference}</p>
              {selectedPub.publisher && <p><strong>Publisher:</strong> {selectedPub.publisher}</p>}
              {selectedPub.doi && (
                <p>
                  <strong>DOI:</strong>{' '}
                  <a
                    href={`https://doi.org/${selectedPub.doi}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sky-600 underline font-mono"
                  >
                    {selectedPub.doi}
                  </a>
                </p>
              )}
            </div>

            {selectedPub.abstract && (
              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase mb-1">Abstract</h4>
                <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  {selectedPub.abstract}
                </p>
              </div>
            )}

            {/* Decision Box */}
            <div className="p-4 bg-purple-50/60 border border-purple-100 rounded-xl space-y-3">
              <h4 className="text-xs font-bold text-purple-900 uppercase">
                Administrator Verification Decision
              </h4>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Verification Notes / Rejection Reason
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Scopus / IEEE Xplore indexed; verified impact factor..."
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2 bg-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedPub(null)}
                  className="text-xs"
                >
                  Close
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    verifyMutation.mutate({
                      id: selectedPub.id || (selectedPub as any)._id,
                      status: 'REJECTED',
                      notes: reviewNotes || 'Citation details could not be verified by administration.',
                    })
                  }
                  className="text-xs text-rose-700 border-rose-300 hover:bg-rose-50"
                >
                  <AlertCircle className="h-3.5 w-3.5 mr-1" /> Reject Publication
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() =>
                    verifyMutation.mutate({
                      id: selectedPub.id || (selectedPub as any)._id,
                      status: 'VERIFIED',
                      notes: reviewNotes || 'Paper citation and indexing verified by Academic Affairs.',
                    })
                  }
                  className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Approve & Verify
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
