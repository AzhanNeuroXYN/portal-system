import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { facultyService } from '../../services/facultyService.js';
import { ResearchProject, ProjectStatus } from '../../types/faculty.js';
import { Card, CardContent } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import { 
  FolderGit2, 
  Plus, 
  Trash2, 
  Edit3, 
  CheckCircle2, 
  AlertCircle, 
  ArrowLeft,
  ExternalLink,
  Calendar,
  Building2
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const TeacherProjectsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<ResearchProject | null>(null);
  const [statusFilter, setStatusFilter] = useState<'ALL' | ProjectStatus>('ALL');

  const { data: projects = [], isLoading } = useQuery({
    queryKey: ['myProjects'],
    queryFn: facultyService.getMyProjects,
  });

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    researchArea: '',
    role: 'Principal Investigator',
    fundingOrganization: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    status: 'ONGOING' as ProjectStatus,
    projectUrl: '',
  });

  const openCreateModal = () => {
    setEditingItem(null);
    setFormData({
      title: '',
      description: '',
      researchArea: 'Computer Science',
      role: 'Principal Investigator',
      fundingOrganization: '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: '',
      status: 'ONGOING',
      projectUrl: '',
    });
    setShowModal(true);
  };

  const openEditModal = (item: ResearchProject) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      description: item.description,
      researchArea: item.researchArea,
      role: item.role,
      fundingOrganization: item.fundingOrganization || '',
      startDate: item.startDate ? new Date(item.startDate).toISOString().split('T')[0] : '',
      endDate: item.endDate ? new Date(item.endDate).toISOString().split('T')[0] : '',
      status: item.status,
      projectUrl: item.projectUrl || '',
    });
    setShowModal(true);
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload: any = {
        title: formData.title,
        description: formData.description,
        researchArea: formData.researchArea,
        role: formData.role,
        fundingOrganization: formData.fundingOrganization || undefined,
        startDate: new Date(formData.startDate).toISOString(),
        endDate: formData.endDate ? new Date(formData.endDate).toISOString() : undefined,
        status: formData.status,
        projectUrl: formData.projectUrl || undefined,
      };

      if (editingItem) {
        return facultyService.updateProject(editingItem.id || (editingItem as any)._id, payload);
      } else {
        return facultyService.createProject(payload);
      }
    },
    onSuccess: () => {
      setSuccessMessage(editingItem ? 'Research project updated!' : 'Research project added!');
      setErrorMessage(null);
      queryClient.invalidateQueries({ queryKey: ['myProjects'] });
      queryClient.invalidateQueries({ queryKey: ['myTeacherProfile'] });
      setShowModal(false);
      setTimeout(() => setSuccessMessage(null), 4000);
    },
    onError: (err: any) => {
      setErrorMessage(err.message || 'Failed to save project');
      setTimeout(() => setErrorMessage(null), 5000);
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: ProjectStatus }) => {
      return facultyService.updateProjectStatus(id, status);
    },
    onSuccess: () => {
      setSuccessMessage('Project status updated.');
      queryClient.invalidateQueries({ queryKey: ['myProjects'] });
      setTimeout(() => setSuccessMessage(null), 3000);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!confirm('Are you sure you want to delete this research project?')) return;
      return facultyService.deleteProject(id);
    },
    onSuccess: () => {
      setSuccessMessage('Project record removed.');
      queryClient.invalidateQueries({ queryKey: ['myProjects'] });
      queryClient.invalidateQueries({ queryKey: ['myTeacherProfile'] });
      setTimeout(() => setSuccessMessage(null), 3000);
    },
  });

  const filteredProjects = projects.filter(
    (p) => statusFilter === 'ALL' || p.status === statusFilter
  );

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
              Research Projects & Grants
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Track funded research grants, industry collaborations, and ongoing investigation topics.
          </p>
        </div>

        <Button
          onClick={openCreateModal}
          size="sm"
          className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs shadow"
        >
          <Plus className="h-4 w-4 mr-1.5" /> Add Project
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

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        {(['ALL', 'ONGOING', 'COMPLETED', 'CANCELLED'] as const).map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              statusFilter === st
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {st === 'ALL' ? 'All Projects' : st}
          </button>
        ))}
      </div>

      {/* Projects List */}
      {isLoading ? (
        <div className="p-8 text-center text-slate-500">Loading project records...</div>
      ) : filteredProjects.length === 0 ? (
        <Card className="border-dashed p-10 text-center text-slate-400 text-xs">
          <FolderGit2 className="h-8 w-8 mx-auto text-slate-300 mb-2" />
          <p className="font-semibold text-slate-600">No research projects found.</p>
          <p className="mt-1">Add research projects to showcase real-world lab applications to prospective students.</p>
          <Button onClick={openCreateModal} size="sm" variant="outline" className="mt-4 text-xs">
            <Plus className="h-3.5 w-3.5 mr-1" /> Add Project
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredProjects.map((p) => (
            <Card key={p.id || (p as any)._id} className="border-slate-200 shadow-sm hover:border-indigo-300 transition-all">
              <CardContent className="p-5 space-y-3">
                <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge
                        variant="outline"
                        className={
                          p.status === 'ONGOING'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : p.status === 'COMPLETED'
                            ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }
                      >
                        {p.status}
                      </Badge>
                      <span className="text-xs font-semibold text-slate-700">{p.researchArea}</span>
                      <span className="text-xs text-slate-400">• Role: <strong>{p.role}</strong></span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-base">{p.title}</h3>
                    {p.fundingOrganization && (
                      <p className="text-xs text-indigo-700 flex items-center gap-1">
                        <Building2 className="h-3.5 w-3.5 text-indigo-500" />
                        Funding: <strong>{p.fundingOrganization}</strong>
                      </p>
                    )}
                  </div>

                  {p.projectUrl && (
                    <a
                      href={p.projectUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:underline bg-indigo-50 px-2.5 py-1 rounded shrink-0"
                    >
                      Project URL <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  {p.description}
                </p>

                <div className="flex flex-wrap items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100 gap-2">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    Duration: {new Date(p.startDate).toLocaleDateString()} —{' '}
                    {p.endDate ? new Date(p.endDate).toLocaleDateString() : 'Present'}
                  </span>

                  <div className="flex items-center gap-2">
                    <select
                      value={p.status}
                      onChange={(e) =>
                        statusMutation.mutate({
                          id: p.id || (p as any)._id,
                          status: e.target.value as ProjectStatus,
                        })
                      }
                      className="text-[11px] rounded border border-slate-300 py-1 px-1.5 bg-white font-medium"
                    >
                      <option value="ONGOING">Mark Ongoing</option>
                      <option value="COMPLETED">Mark Completed</option>
                      <option value="CANCELLED">Mark Cancelled</option>
                    </select>

                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => openEditModal(p)}
                      className="text-xs text-slate-600 hover:text-indigo-700"
                    >
                      <Edit3 className="h-3.5 w-3.5 mr-1" /> Edit
                    </Button>

                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => deleteMutation.mutate(p.id || (p as any)._id)}
                      className="text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-1" /> Delete
                    </Button>
                  </div>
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
              {editingItem ? 'Edit Research Project' : 'Add Research Project'}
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
                  Project Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. AI-Driven Diagnostics for Respiratory Anomalies"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2.5"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Research Area / Domain *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Healthcare AI, Edge Computing"
                    value={formData.researchArea}
                    onChange={(e) => setFormData({ ...formData, researchArea: e.target.value })}
                    className="w-full text-xs rounded-lg border border-slate-300 p-2.5"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Role in Project *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Principal Investigator, Co-PI, Lead Researcher"
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full text-xs rounded-lg border border-slate-300 p-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Funding Organization / Sponsor (optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. HEC NRPU, Google Research, Industry Partner"
                  value={formData.fundingOrganization}
                  onChange={(e) => setFormData({ ...formData, fundingOrganization: e.target.value })}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2.5"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full text-xs rounded-lg border border-slate-300 p-2.5"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    End Date (leave blank if ongoing)
                  </label>
                  <input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full text-xs rounded-lg border border-slate-300 p-2.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Project Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as ProjectStatus })}
                    className="w-full text-xs rounded-lg border border-slate-300 p-2.5 bg-white"
                  >
                    <option value="ONGOING">Ongoing</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Project Website / Repository URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={formData.projectUrl}
                    onChange={(e) => setFormData({ ...formData, projectUrl: e.target.value })}
                    className="w-full text-xs rounded-lg border border-slate-300 p-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Project Description & Objectives *
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Summary of research scope, objectives, student research roles..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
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
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs"
                >
                  {saveMutation.isPending ? 'Saving...' : editingItem ? 'Update Project' : 'Save Project'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
