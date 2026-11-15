import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { facultyService } from '../../services/facultyService.js';
import { ResearchExpertise, ProficiencyLevel } from '../../types/faculty.js';
import { Card, CardContent } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import { 
  Lightbulb, 
  Plus, 
  Trash2, 
  Edit3, 
  CheckCircle2, 
  AlertCircle, 
  ArrowLeft,
  Tag
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const TeacherExpertisePage: React.FC = () => {
  const queryClient = useQueryClient();
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<ResearchExpertise | null>(null);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['myExpertise'],
    queryFn: facultyService.getMyExpertise,
  });

  const [formData, setFormData] = useState({
    expertiseName: '',
    category: '',
    proficiencyLevel: 'INTERMEDIATE' as ProficiencyLevel,
    description: '',
    keywordsInput: '',
  });

  const openCreateModal = () => {
    setEditingItem(null);
    setFormData({
      expertiseName: '',
      category: 'Computer Science',
      proficiencyLevel: 'INTERMEDIATE',
      description: '',
      keywordsInput: '',
    });
    setShowModal(true);
  };

  const openEditModal = (item: ResearchExpertise) => {
    setEditingItem(item);
    setFormData({
      expertiseName: item.expertiseName,
      category: item.category,
      proficiencyLevel: item.proficiencyLevel,
      description: item.description || '',
      keywordsInput: item.researchKeywords ? item.researchKeywords.join(', ') : '',
    });
    setShowModal(true);
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const keywords = formData.keywordsInput
        ? formData.keywordsInput.split(',').map((k) => k.trim()).filter(Boolean)
        : [];

      const payload = {
        expertiseName: formData.expertiseName,
        category: formData.category,
        proficiencyLevel: formData.proficiencyLevel,
        description: formData.description,
        researchKeywords: keywords,
      };

      if (editingItem) {
        return facultyService.updateExpertise(editingItem.id || (editingItem as any)._id, payload);
      } else {
        return facultyService.addExpertise(payload);
      }
    },
    onSuccess: () => {
      setSuccessMessage(editingItem ? 'Expertise updated successfully!' : 'Research expertise added!');
      setErrorMessage(null);
      queryClient.invalidateQueries({ queryKey: ['myExpertise'] });
      queryClient.invalidateQueries({ queryKey: ['myTeacherProfile'] });
      setShowModal(false);
      setTimeout(() => setSuccessMessage(null), 4000);
    },
    onError: (err: any) => {
      setErrorMessage(err.message || 'Failed to save expertise');
      setTimeout(() => setErrorMessage(null), 5000);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!confirm('Are you sure you want to remove this research expertise?')) return;
      return facultyService.deleteExpertise(id);
    },
    onSuccess: () => {
      setSuccessMessage('Expertise removed.');
      queryClient.invalidateQueries({ queryKey: ['myExpertise'] });
      queryClient.invalidateQueries({ queryKey: ['myTeacherProfile'] });
      setTimeout(() => setSuccessMessage(null), 3000);
    },
  });

  const getProficiencyBadgeClass = (level: ProficiencyLevel) => {
    switch (level) {
      case 'EXPERT':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'ADVANCED':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'INTERMEDIATE':
        return 'bg-sky-100 text-sky-800 border-sky-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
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
              Research Expertise & Specializations
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Showcase your research domains, keywords, and proficiency to students and collaborators.
          </p>
        </div>

        <Button
          onClick={openCreateModal}
          size="sm"
          className="bg-teal-600 hover:bg-teal-500 text-white text-xs shadow"
        >
          <Plus className="h-4 w-4 mr-1.5" /> Add Expertise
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

      {/* Expertise Cards Grid */}
      {isLoading ? (
        <div className="p-8 text-center text-slate-500">Loading expertise catalog...</div>
      ) : items.length === 0 ? (
        <Card className="border-dashed p-10 text-center text-slate-400 text-xs">
          <Lightbulb className="h-8 w-8 mx-auto text-slate-300 mb-2" />
          <p className="font-semibold text-slate-600">No research expertise records added yet.</p>
          <p className="mt-1">Add your research interests to help students discover your supervision areas.</p>
          <Button onClick={openCreateModal} size="sm" variant="outline" className="mt-4 text-xs">
            <Plus className="h-3.5 w-3.5 mr-1" /> Add First Research Area
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => (
            <Card key={item.id || (item as any)._id} className="border-slate-200 shadow-sm hover:border-teal-300 transition-all">
              <CardContent className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">{item.expertiseName}</h3>
                    <p className="text-xs text-slate-500 font-medium">{item.category}</p>
                  </div>
                  <Badge variant="outline" className={getProficiencyBadgeClass(item.proficiencyLevel)}>
                    {item.proficiencyLevel}
                  </Badge>
                </div>

                {item.description && (
                  <p className="text-xs text-slate-600 line-clamp-3 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    {item.description}
                  </p>
                )}

                {item.researchKeywords && item.researchKeywords.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {item.researchKeywords.map((kw, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-teal-50 text-teal-700 border border-teal-200"
                      >
                        <Tag className="h-2.5 w-2.5" />
                        {kw}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => openEditModal(item)}
                    className="text-xs text-slate-600 hover:text-teal-700"
                  >
                    <Edit3 className="h-3.5 w-3.5 mr-1" /> Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => deleteMutation.mutate(item.id || (item as any)._id)}
                    className="text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-1" /> Remove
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
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-slate-800">
              {editingItem ? 'Edit Research Area' : 'Add Research Expertise'}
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
                  Expertise / Topic Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Artificial Intelligence, Bioinformatics"
                  value={formData.expertiseName}
                  onChange={(e) => setFormData({ ...formData, expertiseName: e.target.value })}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2.5"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Category *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Computer Science, Biotechnology, Cyber Security"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2.5"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Proficiency Level
                </label>
                <select
                  value={formData.proficiencyLevel}
                  onChange={(e) => setFormData({ ...formData, proficiencyLevel: e.target.value as ProficiencyLevel })}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2.5 bg-white"
                >
                  <option value="BEGINNER">Beginner (Foundational)</option>
                  <option value="INTERMEDIATE">Intermediate (Practicing)</option>
                  <option value="ADVANCED">Advanced (Published Researcher)</option>
                  <option value="EXPERT">Expert (Domain Leader / PI)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Keywords (comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="deep learning, neural networks, vision transformers"
                  value={formData.keywordsInput}
                  onChange={(e) => setFormData({ ...formData, keywordsInput: e.target.value })}
                  className="w-full text-xs rounded-lg border border-slate-300 p-2.5"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description / Methodologies
                </label>
                <textarea
                  rows={2}
                  placeholder="Specific techniques, frameworks, and theoretical tools..."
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
                  className="bg-teal-600 hover:bg-teal-500 text-white text-xs"
                >
                  {saveMutation.isPending ? 'Saving...' : editingItem ? 'Update' : 'Add Expertise'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
