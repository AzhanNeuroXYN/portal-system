import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { alumniService } from '../../services/alumniService.js';
import { useAuthStore } from '../../store/useAuthStore.js';
import { IAlumniProfile, UpsertAlumniProfilePayload } from '../../types/alumni.js';
import { Card, CardContent } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import {
  Users,
  Search,
  GraduationCap,
  Briefcase,
  Building2,
  Linkedin,
  Mail,
  Edit,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';

export const AlumniDirectoryPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const [search, setSearch] = useState('');
  const [cohortYear, setCohortYear] = useState<number | ''>('');
  const [selectedAlumni, setSelectedAlumni] = useState<IAlumniProfile | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Edit Profile Form State
  const [profileForm, setProfileForm] = useState<UpsertAlumniProfilePayload>({
    graduationYear: new Date().getFullYear(),
    degreeCompleted: '',
    currentCompany: '',
    currentRole: '',
    linkedInUrl: '',
    isPublic: true,
    bio: '',
    skills: [],
  });
  const [skillsInput, setSkillsInput] = useState('');

  // Fetch directory
  const {
    data: directoryResponse,
    isLoading,
    isRefetching,
  } = useQuery({
    queryKey: ['alumniDirectory', { search, cohortYear }],
    queryFn: () =>
      alumniService.listAlumni({
        search: search || undefined,
        graduationYear: cohortYear || undefined,
        limit: 50,
      }),
  });

  // Fetch my profile if student
  const { data: myProfile, refetch: refetchMyProfile } = useQuery({
    queryKey: ['myAlumniProfile'],
    queryFn: () => alumniService.getMyProfile(),
    enabled: !!user && user.role === 'STUDENT',
  });

  // Upsert profile mutation
  const upsertMutation = useMutation({
    mutationFn: (payload: UpsertAlumniProfilePayload) => alumniService.upsertProfile(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alumniDirectory'] });
      refetchMyProfile();
      setIsEditModalOpen(false);
      setFeedback({ type: 'success', message: 'Alumni profile successfully updated and synchronized!' });
    },
    onError: (err: any) => {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Failed to save alumni profile',
      });
    },
  });

  const openEditModal = () => {
    if (myProfile) {
      setProfileForm({
        graduationYear: myProfile.graduationYear,
        degreeCompleted: myProfile.degreeCompleted,
        currentCompany: myProfile.currentCompany,
        currentRole: myProfile.currentRole,
        linkedInUrl: myProfile.linkedInUrl || '',
        isPublic: myProfile.isPublic,
        bio: myProfile.bio || '',
        skills: myProfile.skills || [],
      });
      setSkillsInput(myProfile.skills?.join(', ') || '');
    } else {
      setProfileForm({
        graduationYear: new Date().getFullYear(),
        degreeCompleted: 'BS Computer Science',
        currentCompany: '',
        currentRole: '',
        linkedInUrl: '',
        isPublic: true,
        bio: '',
        skills: [],
      });
      setSkillsInput('');
    }
    setIsEditModalOpen(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedSkills = skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    upsertMutation.mutate({
      ...profileForm,
      skills: parsedSkills,
      graduationYear: Number(profileForm.graduationYear),
    });
  };

  const alumniList = directoryResponse?.alumni || [];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-sky-900 via-indigo-950 to-slate-900 p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-sky-200 border-sky-400/40 bg-sky-950/40">
                🎓 Alumni Network & Directory
              </Badge>
              <Badge className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Step 13 Alumni & Career Hub
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Connect With University Graduates & Leaders
            </h1>
            <p className="text-xs sm:text-sm text-sky-200 max-w-2xl">
              Explore graduate career trajectories, connect with alumni working across top global companies, and access industry mentorship opportunities.
            </p>
          </div>

          {user?.role === 'STUDENT' && (
            <div className="flex items-center gap-3">
              <Button
                onClick={openEditModal}
                className="bg-sky-500 hover:bg-sky-600 text-white font-semibold shadow-md flex items-center gap-2"
              >
                <Edit className="h-4 w-4" />
                {myProfile ? 'Update My Alumni Profile' : 'Create Alumni Profile'}
              </Button>
            </div>
          )}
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

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search alumni by name, company, role, degree, or skill..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs sm:text-sm pl-9 pr-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={cohortYear}
            onChange={(e) => setCohortYear(e.target.value ? Number(e.target.value) : '')}
            className="text-xs sm:text-sm rounded-lg border border-slate-300 py-2 px-3 bg-white w-full sm:w-48"
          >
            <option value="">All Cohort Years</option>
            {Array.from({ length: 15 }, (_, i) => new Date().getFullYear() - i).map((yr) => (
              <option key={yr} value={yr}>
                Class of {yr}
              </option>
            ))}
          </select>

          {isRefetching && (
            <span className="text-xs text-sky-600 animate-pulse font-medium">Updating...</span>
          )}
        </div>
      </div>

      {/* Alumni Profiles Grid */}
      {isLoading ? (
        <div className="p-12 text-center bg-white rounded-xl border border-slate-200 text-slate-500">
          <Users className="h-8 w-8 mx-auto text-sky-600 animate-bounce mb-2" />
          <p className="font-semibold text-slate-700">Loading Alumni Directory...</p>
        </div>
      ) : alumniList.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-xl border border-slate-200 text-slate-500">
          <Users className="h-10 w-10 mx-auto text-slate-300 mb-3" />
          <h3 className="font-bold text-slate-800 text-base">No Alumni Profiles Found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            {search || cohortYear
              ? 'Try adjusting your search criteria or graduation year filter to discover other graduates.'
              : 'No alumni have made their profiles public yet in this university.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {alumniList.map((alumni) => {
            const student = typeof alumni.studentId === 'object' ? alumni.studentId : null;
            const fullName = student ? `${student.firstName} ${student.lastName}` : 'Alumni Member';
            const email = student?.email;

            return (
              <Card
                key={alumni._id}
                className="hover:shadow-lg transition-all border-slate-200 flex flex-col justify-between"
              >
                <CardContent className="p-5 space-y-4">
                  {/* Card Header: Avatar & Info */}
                  <div className="flex items-start gap-3">
                    <div className="h-12 w-12 rounded-full bg-gradient-to-tr from-sky-600 to-indigo-600 text-white flex items-center justify-center font-bold text-base shadow shrink-0">
                      {fullName.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <h3 className="font-bold text-slate-900 text-base truncate">{fullName}</h3>
                        <Badge className="bg-sky-100 text-sky-800 text-[10px] shrink-0 border-sky-200">
                          Class of {alumni.graduationYear}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 truncate flex items-center gap-1 mt-0.5">
                        <GraduationCap className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        {alumni.degreeCompleted}
                      </p>
                    </div>
                  </div>

                  {/* Career & Role */}
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 space-y-1">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                      <Briefcase className="h-3.5 w-3.5 text-sky-600 shrink-0" />
                      <span>{alumni.currentRole}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <Building2 className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                      <span>{alumni.currentCompany}</span>
                    </div>
                  </div>

                  {/* Bio (if available) */}
                  {alumni.bio && (
                    <p className="text-xs text-slate-600 line-clamp-2 italic">
                      "{alumni.bio}"
                    </p>
                  )}

                  {/* Skills Badges */}
                  {alumni.skills && alumni.skills.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Expertise & Skills
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {alumni.skills.map((skill, idx) => (
                          <span
                            key={idx}
                            className="text-[11px] px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md font-medium border border-slate-200/60"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Footer Actions */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {alumni.linkedInUrl && (
                        <a
                          href={
                            alumni.linkedInUrl.startsWith('http')
                              ? alumni.linkedInUrl
                              : `https://${alumni.linkedInUrl}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg bg-sky-50 text-sky-600 hover:bg-sky-100 hover:text-sky-800 transition-colors"
                          title="LinkedIn Profile"
                        >
                          <Linkedin className="h-4 w-4" />
                        </a>
                      )}
                      {email && (
                        <a
                          href={`mailto:${email}`}
                          className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900 transition-colors"
                          title={`Email: ${email}`}
                        >
                          <Mail className="h-4 w-4" />
                        </a>
                      )}
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs h-8 text-sky-700 border-sky-200 hover:bg-sky-50"
                      onClick={() => setSelectedAlumni(alumni)}
                    >
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Details View Modal */}
      {selectedAlumni && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="h-14 w-14 rounded-full bg-gradient-to-tr from-sky-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xl shadow">
                  {(typeof selectedAlumni.studentId === 'object'
                    ? selectedAlumni.studentId.firstName
                    : 'A'
                  ).charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-lg">
                    {typeof selectedAlumni.studentId === 'object'
                      ? `${selectedAlumni.studentId.firstName} ${selectedAlumni.studentId.lastName}`
                      : 'Alumni Profile'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Graduated {selectedAlumni.graduationYear} &bull; {selectedAlumni.degreeCompleted}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedAlumni(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs sm:text-sm">
              <div className="bg-sky-50/60 p-4 rounded-xl border border-sky-100 space-y-2">
                <div className="flex items-center gap-2 text-slate-800 font-semibold">
                  <Briefcase className="h-4 w-4 text-sky-600" />
                  <span>{selectedAlumni.currentRole}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Building2 className="h-4 w-4 text-indigo-500" />
                  <span>{selectedAlumni.currentCompany}</span>
                </div>
              </div>

              {selectedAlumni.bio && (
                <div>
                  <h4 className="font-semibold text-slate-700 text-xs uppercase mb-1">About & Experience</h4>
                  <p className="text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100 leading-relaxed text-xs">
                    {selectedAlumni.bio}
                  </p>
                </div>
              )}

              {selectedAlumni.skills && selectedAlumni.skills.length > 0 && (
                <div>
                  <h4 className="font-semibold text-slate-700 text-xs uppercase mb-1.5">Key Skills</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedAlumni.skills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-md font-medium border border-slate-200 text-xs"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 flex items-center gap-3">
                {selectedAlumni.linkedInUrl && (
                  <a
                    href={
                      selectedAlumni.linkedInUrl.startsWith('http')
                        ? selectedAlumni.linkedInUrl
                        : `https://${selectedAlumni.linkedInUrl}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2.5 px-4 rounded-lg bg-sky-600 text-white font-medium hover:bg-sky-700 transition flex items-center justify-center gap-2 text-xs"
                  >
                    <Linkedin className="h-4 w-4" />
                    Visit LinkedIn Profile
                  </a>
                )}
                {typeof selectedAlumni.studentId === 'object' && selectedAlumni.studentId.email && (
                  <a
                    href={`mailto:${selectedAlumni.studentId.email}`}
                    className="flex-1 py-2.5 px-4 rounded-lg bg-slate-800 text-white font-medium hover:bg-slate-900 transition flex items-center justify-center gap-2 text-xs"
                  >
                    <Mail className="h-4 w-4" />
                    Send Email
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Profile Modal (For Students) */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-sky-600" />
                <h3 className="font-bold text-slate-800 text-base">
                  {myProfile ? 'Update Alumni Profile' : 'Setup Alumni Profile'}
                </h3>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Graduation Year *</label>
                  <input
                    type="number"
                    min="1970"
                    max="2050"
                    required
                    value={profileForm.graduationYear}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, graduationYear: Number(e.target.value) })
                    }
                    className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Degree Completed *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. BS Software Engineering"
                    value={profileForm.degreeCompleted}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, degreeCompleted: e.target.value })
                    }
                    className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Current Company *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Google, Microsoft, Self"
                    value={profileForm.currentCompany}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, currentCompany: e.target.value })
                    }
                    className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Current Role *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Frontend Engineer"
                    value={profileForm.currentRole}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, currentRole: e.target.value })
                    }
                    className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">LinkedIn Profile URL</label>
                <input
                  type="url"
                  placeholder="https://linkedin.com/in/username"
                  value={profileForm.linkedInUrl || ''}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, linkedInUrl: e.target.value })
                  }
                  className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Skills & Technologies (comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. TypeScript, React, Docker, Python, AWS"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Bio & Career Journey</label>
                <textarea
                  rows={3}
                  maxLength={1000}
                  placeholder="Brief summary of your professional work, interests, or mentoring availability..."
                  value={profileForm.bio || ''}
                  onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg border border-slate-200">
                <input
                  type="checkbox"
                  id="isPublic"
                  checked={profileForm.isPublic}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, isPublic: e.target.checked })
                  }
                  className="h-4 w-4 text-sky-600 rounded"
                />
                <label htmlFor="isPublic" className="font-semibold text-slate-700 cursor-pointer">
                  Publicly visible in university alumni directory
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={upsertMutation.isPending}
                  className="bg-sky-600 hover:bg-sky-700 text-white"
                >
                  {upsertMutation.isPending ? 'Saving...' : 'Save Profile'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
