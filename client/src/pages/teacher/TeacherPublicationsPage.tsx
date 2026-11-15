import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { facultyService } from '../../services/facultyService.js';
import { ResearchPublication, PublicationType, VerificationStatus } from '../../types/faculty.js';
import { Card, CardContent } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import { 
  BookOpen, 
  Plus, 
  Trash2, 
  Edit3, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  ArrowLeft,
  ExternalLink,
  Send
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const TeacherPublicationsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<ResearchPublication | null>(null);

  const { data: publications = [], isLoading } = useQuery({
    queryKey: ['myPublications'],
    queryFn: facultyService.getMyPublications,
  });

  const [formData, setFormData] = useState({
    title: '',
    publicationType: 'JOURNAL_ARTICLE' as PublicationType,
    journalOrConference: '',
    publisher: '',
    publicationYear: new Date().getFullYear(),
    doi: '',
    publicationUrl: '',
    authorsInput: '',
    abstract: '',
  });

  const openCreateModal = () => {
    setEditingItem(null);
    setFormData({
      title: '',
      publicationType: 'JOURNAL_ARTICLE',
      journalOrConference: '',
      publisher: '',
      publicationYear: new Date().getFullYear(),
      doi: '',
      publicationUrl: '',
      authorsInput: '',
      abstract: '',
    });
    setShowModal(true);
  };

  const openEditModal = (item: ResearchPublication) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      publicationType: item.publicationType,
      journalOrConference: item.journalOrConference,
      publisher: item.publisher || '',
      publicationYear: item.publicationYear,
      doi: item.doi || '',
      publicationUrl: item.publicationUrl || '',
      authorsInput: item.authors ? item.authors.join(', ') : '',
      abstract: item.abstract || '',
    });
    setShowModal(true);
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const authors = formData.authorsInput
        ? formData.authorsInput.split(',').map((a) => a.trim()).filter(Boolean)
        : [];

      if (authors.length === 0) {
        throw new Error('At least one author is required');
      }

      const payload = {
        title: formData.title,
        publicationType: formData.publicationType,
        journalOrConference: formData.journalOrConference,
        publisher: formData.publisher || undefined,
        publicationYear: Number(formData.publicationYear),
        doi: formData.doi || undefined,
        publicationUrl: formData.publicationUrl || undefined,
        authors,
        abstract: formData.abstract || undefined,
      };

      if (editingItem) {
        return facultyService.updatePublication(editingItem.id || (editingItem as any)._id, payload);
      } else {
        return facultyService.createPublication(payload);
      }
    },
    onSuccess: () => {
      setSuccessMessage(editingItem ? 'Publication updated and queued for review!' : 'Publication created and queued for review!');
      setErrorMessage(null);
      queryClient.invalidateQueries({ queryKey: ['myPublications'] });
      queryClient.invalidateQueries({ queryKey: ['myTeacherProfile'] });
      setShowModal(false);
      setTimeout(() => setSuccessMessage(null), 4000);
    },
    onError: (err: any) => {
      setErrorMessage(err.message || 'Failed to save publication');
      setTimeout(() => setErrorMessage(null), 5000);
    },
  });

  const submitReviewMutation = useMutation({
    mutationFn: async (id: string) => {
      return facultyService.submitPublicationForReview(id);
    },
    onSuccess: () => {
      setSuccessMessage('Publication resubmitted for verification!');
      queryClient.invalidateQueries({ queryKey: ['myPublications'] });
      setTimeout(() => setSuccessMessage(null), 3000);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!confirm('Are you sure you want to delete this publication record?')) return;
      return facultyService.deletePublication(id);
    },
    onSuccess: () => {
      setSuccessMessage('Publication removed.');
      queryClient.invalidateQueries({ queryKey: ['myPublications'] });
      queryClient.invalidateQueries({ queryKey: ['myTeacherProfile'] });
      setTimeout(() => setSuccessMessage(null), 3000);
    },
  });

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

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Link to="/teacher/overview" className="text-slate-500 hover:text-slate-700">
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <h1 className="text-2xl font-black text-slate-800 tracking-tight">
              Research Publications & Papers
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Maintain your journal articles, conference papers, and books for institutional verification.
          </p>
        </div>

        <Button
          onClick={openCreateModal}
          size="sm"
          className="bg-sky-600 hover:bg-sky-500 text-white text-xs shadow"
        >
          <Plus className="h-4 w-4 mr-1.5" /> Add Publication
        </Button>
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

      {/* Publications List */}
      {isLoading ? (
        <div className="p-8 text-center text-slate-500">Loading publication records...</div>
      ) : publications.length === 0 ? (
        <Card className="border-dashed p-10 text-center text-slate-400 text-xs">
          <BookOpen className="h-8 w-8 mx-auto text-slate-300 mb-2" />
          <p className="font-semibold text-slate-600">No publication records listed.</p>
          <p className="mt-1">Add published papers and books to build your verified supervisor profile.</p>
          <Button onClick={openCreateModal} size="sm" variant="outline" className="mt-4 text-xs">
            <Plus className="h-3.5 w-3.5 mr-1" /> Add Publication
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {publications.map((item) => (
            <Card key={item.id || (item as any)._id} className="border-slate-200 shadow-sm hover:border-sky-300 transition-all">
              <CardContent className="p-5 space-y-3">
                <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-bold tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {item.publicationType.replace('_', ' ')}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">Year: {item.publicationYear}</span>
                      {getStatusBadge(item.verificationStatus)}
                    </div>
                    <h3 className="font-bold text-slate-900 text-base">{item.title}</h3>
                    <p className="text-xs text-slate-600">
                      <strong>Authors:</strong> {item.authors?.join(', ')}
                    </p>
                    <p className="text-xs text-slate-500 italic">
                      {item.journalOrConference}{item.publisher ? ` • ${item.publisher}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {item.doi && (
                      <a
                        href={`https://doi.org/${item.doi}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-sky-600 font-mono hover:underline bg-sky-50 px-2 py-1 rounded"
                      >
                        DOI: {item.doi} <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    {item.publicationUrl && (
                      <a
                        href={item.publicationUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-sky-600 hover:underline bg-slate-100 px-2 py-1 rounded"
                      >
                        URL <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>

                {item.abstract && (
                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100 line-clamp-3">
                    {item.abstract}
                  </p>
                )}

                {item.verificationNotes && (
                  <div className="p-2.5 rounded-lg text-xs border border-amber-200 bg-amber-50/70 text-amber-900">
                    <strong>Admin Verification Note:</strong> {item.verificationNotes}
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  {item.verificationStatus === 'REJECTED' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => submitReviewMutation.mutate(item.id || (item as any)._id)}
                      className="text-xs text-amber-700 border-amber-300 hover:bg-amber-50"
                    >
                      <Send className="h-3 w-3 mr-1" /> Re-Submit for Review
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => openEditModal(item)}
                    className="text-xs text-slate-600 hover:text-sky-700"
                  >
                    <Edit3 className="h-3.5 w-3.5 mr-1" /> Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => deleteMutation.mutate(item.id || (item as any)._id)}
                    className="text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl max-w-xl w-full p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-bold text-slate-800">
              {editingItem ? 'Edit Research Publication' : 'Add Research Publication'}
            </h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveMutation.mutate();
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Publication Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Deep Residual Networks for Automated Tumor Segmentation"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2.5"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Publication Type *
                  </label>
                  <select
                    value={formData.publicationType}
                    onChange={(e) => setFormData({ ...formData, publicationType: e.target.value as PublicationType })}
                    className="w-full text-xs rounded-lg border border-slate-300 p-2.5 bg-white"
                  >
                    <option value="JOURNAL_ARTICLE">Journal Article</option>
                    <option value="CONFERENCE_PAPER">Conference Paper</option>
                    <option value="BOOK">Book</option>
                    <option value="BOOK_CHAPTER">Book Chapter</option>
                    <option value="REVIEW_ARTICLE">Review Article</option>
                    <option value="OTHER">Other Publication</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Publication Year *
                  </label>
                  <input
                    type="number"
                    required
                    min="1950"
                    max={new Date().getFullYear() + 2}
                    value={formData.publicationYear}
                    onChange={(e) => setFormData({ ...formData, publicationYear: Number(e.target.value) })}
                    className="w-full text-xs rounded-lg border border-slate-300 p-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Journal or Conference Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. IEEE Transactions on Medical Imaging, CVPR, ACM Computing Surveys"
                  value={formData.journalOrConference}
                  onChange={(e) => setFormData({ ...formData, journalOrConference: e.target.value })}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2.5"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Authors (comma-separated, in citation order) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Dr. Ayesha Malik, Hamza Tariq, Prof. John Davies"
                  value={formData.authorsInput}
                  onChange={(e) => setFormData({ ...formData, authorsInput: e.target.value })}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2.5"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Publisher (optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. IEEE, Springer, Elsevier, Nature"
                    value={formData.publisher}
                    onChange={(e) => setFormData({ ...formData, publisher: e.target.value })}
                    className="w-full text-xs rounded-lg border border-slate-300 p-2.5"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Digital Object Identifier (DOI)
                  </label>
                  <input
                    type="text"
                    placeholder="10.1109/TMI.2024.3129845"
                    value={formData.doi}
                    onChange={(e) => setFormData({ ...formData, doi: e.target.value })}
                    className="w-full text-xs rounded-lg border border-slate-300 p-2.5 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full-Text URL / Repository Link (optional)
                </label>
                <input
                  type="url"
                  placeholder="https://ieeexplore.ieee.org/document/..."
                  value={formData.publicationUrl}
                  onChange={(e) => setFormData({ ...formData, publicationUrl: e.target.value })}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2.5"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Paper Abstract
                </label>
                <textarea
                  rows={3}
                  placeholder="Summary of research methodology and findings..."
                  value={formData.abstract}
                  onChange={(e) => setFormData({ ...formData, abstract: e.target.value })}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2.5"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowModal(false)}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={saveMutation.isPending}
                  className="bg-sky-600 hover:bg-sky-500 text-white text-xs"
                >
                  {saveMutation.isPending ? 'Saving...' : editingItem ? 'Update Paper' : 'Submit for Review'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
