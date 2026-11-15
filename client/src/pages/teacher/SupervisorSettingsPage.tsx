import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { facultyService } from '../../services/facultyService.js';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import { 
  UserCheck2, 
  Save, 
  CheckCircle2, 
  AlertCircle, 
  ArrowLeft,
  Layers,
  Sparkles,
  Plus,
  Trash2
} from 'lucide-react';
import { Link } from 'react-router-dom';

const DEGREE_OPTIONS = [
  { id: 'BS', label: 'Bachelor of Science (BS / Undergraduate)' },
  { id: 'MS', label: 'Master of Science (MS / Postgraduate)' },
  { id: 'MPHIL', label: 'Master of Philosophy (MPhil)' },
  { id: 'PHD', label: 'Doctor of Philosophy (PhD)' },
  { id: 'OTHER', label: 'Post-Graduate Diploma / Other' },
];

export const SupervisorSettingsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { data: supervisor, isLoading } = useQuery({
    queryKey: ['mySupervisorProfile'],
    queryFn: facultyService.getMySupervisorProfile,
  });

  const [isAvailable, setIsAvailable] = useState(true);
  const [maxCapacity, setMaxCapacity] = useState(5);
  const [eligibleDegrees, setEligibleDegrees] = useState<string[]>(['BS', 'MS']);
  const [areasInput, setAreasInput] = useState('');
  const [topics, setTopics] = useState<string[]>([]);
  const [newTopic, setNewTopic] = useState('');

  useEffect(() => {
    if (supervisor) {
      setIsAvailable(supervisor.isAvailableForSupervision ?? true);
      setMaxCapacity(supervisor.maximumSupervisionCapacity ?? 5);
      setEligibleDegrees(supervisor.eligibleDegreeLevels ?? ['BS', 'MS']);
      setAreasInput(supervisor.supervisionAreas ? supervisor.supervisionAreas.join(', ') : '');
      setTopics(supervisor.preferredResearchTopics ?? []);
    }
  }, [supervisor]);

  const toggleDegree = (degree: string) => {
    if (eligibleDegrees.includes(degree)) {
      if (eligibleDegrees.length === 1) {
        alert('You must select at least one degree level.');
        return;
      }
      setEligibleDegrees(eligibleDegrees.filter((d) => d !== degree));
    } else {
      setEligibleDegrees([...eligibleDegrees, degree]);
    }
  };

  const addTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopic.trim()) return;
    setTopics([...topics, newTopic.trim()]);
    setNewTopic('');
  };

  const removeTopic = (index: number) => {
    setTopics(topics.filter((_, i) => i !== index));
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const areas = areasInput
        ? areasInput.split(',').map((a) => a.trim()).filter(Boolean)
        : [];

      return facultyService.updateSupervisorAvailability({
        isAvailableForSupervision: isAvailable,
        maximumSupervisionCapacity: Number(maxCapacity),
        eligibleDegreeLevels: eligibleDegrees,
        supervisionAreas: areas,
        preferredResearchTopics: topics,
      });
    },
    onSuccess: () => {
      setSuccessMessage('Supervisor settings and availability updated successfully!');
      setErrorMessage(null);
      queryClient.invalidateQueries({ queryKey: ['mySupervisorProfile'] });
      queryClient.invalidateQueries({ queryKey: ['myTeacherProfile'] });
      setTimeout(() => setSuccessMessage(null), 4000);
    },
    onError: (err: any) => {
      setErrorMessage(err.message || 'Failed to update supervisor settings');
      setTimeout(() => setErrorMessage(null), 5000);
    },
  });

  if (isLoading) {
    return <div className="p-8 text-center text-slate-500">Loading supervisor settings...</div>;
  }

  const currentLoad = supervisor?.currentSupervisionLoad ?? 0;
  const availableSlots = Math.max(0, maxCapacity - currentLoad);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Link to="/teacher/overview" className="text-slate-500 hover:text-slate-700">
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <h1 className="text-2xl font-black text-slate-800 tracking-tight">
              Supervisor Availability & Capacity
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Configure your Final Year Project (FYP) and thesis student intake capacity and research areas.
          </p>
        </div>

        {supervisor?.supervisorStatus === 'VERIFIED' ? (
          <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            Approved Supervisor
          </Badge>
        ) : (
          <Badge variant="outline" className="text-amber-700 border-amber-300 bg-amber-50">
            Eligibility Pending Verification
          </Badge>
        )}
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

      {/* Capacity Overview Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-slate-200 shadow-sm p-4 text-center">
          <p className="text-xs text-slate-500 font-semibold uppercase">Supervision Intake</p>
          <p className="text-2xl font-black text-slate-800 mt-1">
            {isAvailable ? 'OPEN' : 'CLOSED'}
          </p>
          <span className={`text-[11px] font-bold ${isAvailable ? 'text-emerald-600' : 'text-slate-400'}`}>
            {isAvailable ? 'Visible to student applicants' : 'Hidden from available list'}
          </span>
        </Card>

        <Card className="border-slate-200 shadow-sm p-4 text-center">
          <p className="text-xs text-slate-500 font-semibold uppercase">Active Student Load</p>
          <p className="text-2xl font-black text-indigo-600 mt-1">{currentLoad} Students</p>
          <span className="text-[11px] text-slate-500 font-medium">Currently supervised</span>
        </Card>

        <Card className="border-slate-200 shadow-sm p-4 text-center">
          <p className="text-xs text-slate-500 font-semibold uppercase">Available Slots</p>
          <p className="text-2xl font-black text-emerald-600 mt-1">{availableSlots} Slots</p>
          <span className="text-[11px] text-slate-500 font-medium">Capacity: {maxCapacity} total</span>
        </Card>
      </div>

      {/* Main Settings Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveMutation.mutate();
        }}
        className="space-y-6"
      >
        {/* Availability Toggle & Capacity */}
        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2 text-slate-800">
              <UserCheck2 className="h-4 w-4 text-purple-600" />
              Supervision Intake & Capacity
            </CardTitle>
            <CardDescription className="text-xs">
              Control whether students can explore and request supervision from you.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl">
              <div>
                <p className="text-sm font-bold text-slate-800">Available for Project Supervision</p>
                <p className="text-xs text-slate-500">
                  When enabled, your profile appears as "Available" in the Student Supervisor Directory.
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAvailable}
                  onChange={(e) => setIsAvailable(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Maximum Student / Group Supervision Capacity (1 to 20)
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="1"
                  max="20"
                  value={maxCapacity}
                  onChange={(e) => setMaxCapacity(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
                />
                <span className="text-base font-black text-purple-700 w-12 text-center bg-purple-50 px-2 py-1 rounded border border-purple-200">
                  {maxCapacity}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Eligible Degree Levels */}
        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2 text-slate-800">
              <Layers className="h-4 w-4 text-purple-600" />
              Eligible Degree Levels
            </CardTitle>
            <CardDescription className="text-xs">
              Select which degree programs you are eligible and willing to supervise.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {DEGREE_OPTIONS.map((deg) => (
              <label
                key={deg.id}
                className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer text-xs"
              >
                <input
                  type="checkbox"
                  checked={eligibleDegrees.includes(deg.id)}
                  onChange={() => toggleDegree(deg.id)}
                  className="h-4 w-4 rounded border-slate-300 text-purple-600 focus:ring-purple-500"
                />
                <span className="font-semibold text-slate-800">{deg.label}</span>
              </label>
            ))}
          </CardContent>
        </Card>

        {/* Supervision Areas & Preferred Research Topics */}
        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2 text-slate-800">
              <Sparkles className="h-4 w-4 text-purple-600" />
              Supervision Focus & Preferred Topics
            </CardTitle>
            <CardDescription className="text-xs">
              Guide students on the specific topics and problem domains you are looking to mentor.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Supervision Areas (comma-separated tags)
              </label>
              <input
                type="text"
                placeholder="Machine Learning, Computer Vision, Distributed Cloud Architectures"
                value={areasInput}
                onChange={(e) => setAreasInput(e.target.value)}
                className="w-full text-xs rounded-lg border border-slate-300 p-2.5"
              />
              <span className="text-[10px] text-slate-400">These tags appear on your public supervisor card in directory searches.</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Proposed / Preferred Research Topics
              </label>

              {topics.length === 0 ? (
                <div className="p-4 text-center text-slate-400 text-xs border border-dashed rounded-lg mb-2">
                  No specific proposed topics added. Add ideas below to attract targeted student proposals.
                </div>
              ) : (
                <div className="space-y-2 mb-3">
                  {topics.map((t, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2.5 bg-purple-50/60 border border-purple-100 rounded-lg text-xs"
                    >
                      <span className="font-medium text-purple-950">• {t}</span>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => removeTopic(idx)}
                        className="text-rose-600 hover:text-rose-700 h-6 w-6 p-0"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Multimodal Vision-Language Reasoning for Edge Devices"
                  value={newTopic}
                  onChange={(e) => setNewTopic(e.target.value)}
                  className="flex-1 text-xs rounded-lg border border-slate-300 p-2.5"
                />
                <Button
                  type="button"
                  onClick={addTopic}
                  size="sm"
                  variant="outline"
                  className="text-xs text-purple-700 border-purple-300 hover:bg-purple-50"
                >
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add Topic
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Submit Button */}
        <div className="flex justify-end gap-3">
          <Link to="/teacher/overview">
            <Button type="button" variant="outline" className="text-xs">
              Cancel
            </Button>
          </Link>
          <Button
            type="submit"
            disabled={saveMutation.isPending}
            className="bg-purple-600 hover:bg-purple-500 text-white text-xs"
          >
            <Save className="h-4 w-4 mr-1.5" />
            {saveMutation.isPending ? 'Saving...' : 'Save Supervisor Availability'}
          </Button>
        </div>
      </form>
    </div>
  );
};
