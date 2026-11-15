import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { facultyService } from '../../services/facultyService.js';
import { organizationService } from '../../services/organizationService.js';
import { Card, CardContent } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import { 
  Users, 
  Search, 
  GraduationCap, 
  BookOpen, 
  Sparkles, 
  ExternalLink, 
  Tag, 
  Mail, 
  Eye, 
  X 
} from 'lucide-react';

export const SupervisorDirectoryPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [degreeFilter, setDegreeFilter] = useState('');
  const [availableOnly, setAvailableOnly] = useState(true);
  const [selectedSupervisorId, setSelectedSupervisorId] = useState<string | null>(null);

  // Fetch departments for filter
  const { data: deptData } = useQuery({
    queryKey: ['departments', { isActive: true }],
    queryFn: () => organizationService.getDepartments({ isActive: true, limit: 100 }),
  });

  // Fetch supervisors directory
  const { data: supData, isLoading } = useQuery({
    queryKey: ['supervisorsDirectory', { deptFilter, degreeFilter, availableOnly, searchTerm }],
    queryFn: () =>
      facultyService.listSupervisors({
        departmentId: deptFilter || undefined,
        degreeLevel: degreeFilter || undefined,
        isAvailable: availableOnly ? true : undefined,
        search: searchTerm || undefined,
        limit: 50,
      }),
  });

  // Fetch single supervisor full details when modal is opened
  const { data: supervisorDetails, isLoading: isDetailsLoading } = useQuery({
    queryKey: ['supervisorDetails', selectedSupervisorId],
    queryFn: () => (selectedSupervisorId ? facultyService.getSupervisorDetails(selectedSupervisorId) : null),
    enabled: !!selectedSupervisorId,
  });

  const supervisors = supData?.supervisors || [];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-sky-900 via-indigo-950 to-slate-900 p-6 sm:p-8 text-white shadow-xl">
        <div className="space-y-2">
          <Badge variant="outline" className="text-sky-200 border-sky-400/40 bg-sky-950/40">
            🎓 Faculty Supervisor Directory Explorer
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Discover Faculty Supervisors & Research Mentors
          </h1>
          <p className="text-xs sm:text-sm text-sky-200 max-w-2xl">
            Explore active faculty research domains, verified publications, and supervision availability across departments to prepare your Final Year Project (FYP) and thesis topics.
          </p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by research topics (e.g. Machine Learning, Cloud, Bioinformatics)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-xs pl-9 pr-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto flex-wrap">
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="text-xs rounded-lg border border-slate-300 py-2 px-3 bg-white"
            >
              <option value="">All Departments</option>
              {deptData?.departments?.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.code})
                </option>
              ))}
            </select>

            <select
              value={degreeFilter}
              onChange={(e) => setDegreeFilter(e.target.value)}
              className="text-xs rounded-lg border border-slate-300 py-2 px-3 bg-white"
            >
              <option value="">All Degrees</option>
              <option value="BS">Undergraduate (BS)</option>
              <option value="MS">Postgraduate (MS)</option>
              <option value="MPHIL">MPhil</option>
              <option value="PHD">PhD</option>
            </select>

            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer pl-1">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
              />
              Available Slots Only
            </label>
          </div>
        </div>
      </div>

      {/* Directory Grid */}
      {isLoading ? (
        <div className="p-12 text-center text-slate-500 text-xs">
          Loading faculty supervisor directory...
        </div>
      ) : supervisors.length === 0 ? (
        <Card className="border-dashed p-10 text-center text-slate-400 text-xs">
          <Users className="h-8 w-8 mx-auto text-slate-300 mb-2" />
          <p className="font-semibold text-slate-600">No supervisors found matching your criteria.</p>
          <p className="mt-1">Try relaxing your search terms or clearing the "Available Slots Only" filter.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {supervisors.map((sup) => {
            const u = sup.userId as any;
            const d = sup.departmentId as any;
            const t = sup.teacherProfileId as any;
            const isAvail = sup.isAvailableForSupervision;

            return (
              <Card
                key={sup.id || (sup as any)._id}
                className="border-slate-200 shadow-sm hover:shadow-md hover:border-sky-300 transition-all flex flex-col justify-between"
              >
                <CardContent className="p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">
                        {u?.firstName} {u?.lastName}
                      </h3>
                      <p className="text-xs text-sky-700 font-semibold">{t?.designation || 'Faculty Member'}</p>
                      <p className="text-[11px] text-slate-500">{d?.name} ({d?.code})</p>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${
                        isAvail
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {isAvail ? `${sup.availableSlots ?? 0} Slots Available` : 'Intake Closed'}
                    </span>
                  </div>

                  {/* Supervision Areas */}
                  {sup.supervisionAreas && sup.supervisionAreas.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Supervision Focus
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {sup.supervisionAreas.slice(0, 3).map((area, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-sky-50 text-sky-700 border border-sky-200"
                          >
                            <Tag className="h-2.5 w-2.5" />
                            {area}
                          </span>
                        ))}
                        {sup.supervisionAreas.length > 3 && (
                          <span className="text-[10px] text-slate-400 self-center">
                            +{sup.supervisionAreas.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Key Highlights */}
                  <div className="grid grid-cols-2 gap-2 p-2.5 bg-slate-50 rounded-lg text-[11px] text-slate-600 border border-slate-100">
                    <div className="flex items-center gap-1.5">
                      <BookOpen className="h-3.5 w-3.5 text-sky-600" />
                      <span>{sup.verifiedPublicationsCount ?? 0} Verified Papers</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <GraduationCap className="h-3.5 w-3.5 text-emerald-600" />
                      <span>{t?.academicQualifications?.length ?? 0} Academic Degrees</span>
                    </div>
                  </div>

                  {/* Eligible Degrees */}
                  <div className="flex items-center gap-1 flex-wrap">
                    <span className="text-[10px] text-slate-400">Eligible:</span>
                    {sup.eligibleDegreeLevels?.map((lvl) => (
                      <span
                        key={lvl}
                        className="text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-mono font-medium"
                      >
                        {lvl}
                      </span>
                    ))}
                  </div>

                  {/* Action */}
                  <Button
                    onClick={() => setSelectedSupervisorId(sup.id || (sup as any)._id)}
                    size="sm"
                    className="w-full bg-slate-900 hover:bg-sky-600 text-white text-xs transition-colors"
                  >
                    <Eye className="h-3.5 w-3.5 mr-1.5" /> View Academic Profile
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Full Profile Modal / Drawer */}
      {selectedSupervisorId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            {isDetailsLoading || !supervisorDetails ? (
              <div className="p-12 text-center text-slate-500 text-xs">
                Loading complete academic portfolio...
              </div>
            ) : (
              <>
                {/* Header */}
                <div className="flex items-start justify-between border-b pb-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge className="bg-sky-100 text-sky-800 border-sky-200">
                        {supervisorDetails.departmentId?.name} ({supervisorDetails.departmentId?.code})
                      </Badge>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          supervisorDetails.isAvailableForSupervision
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {supervisorDetails.isAvailableForSupervision
                          ? `${supervisorDetails.availableSlots} Slots Available`
                          : 'Intake Closed'}
                      </span>
                    </div>

                    <h2 className="text-xl font-black text-slate-900">
                      {supervisorDetails.userId?.firstName} {supervisorDetails.userId?.lastName}
                    </h2>
                    <p className="text-xs text-sky-700 font-semibold">
                      {supervisorDetails.teacherProfileId?.designation}
                    </p>
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <Mail className="h-3 w-3" />
                      Email: <span className="font-mono">{supervisorDetails.teacherProfileId?.contactEmail || supervisorDetails.userId?.email}</span>
                    </p>
                  </div>

                  <button
                    onClick={() => setSelectedSupervisorId(null)}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Professional Narrative */}
                {supervisorDetails.teacherProfileId?.professionalSummary && (
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-slate-800 uppercase">Academic Bio & Narrative</h4>
                    <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100 leading-relaxed">
                      {supervisorDetails.teacherProfileId.professionalSummary}
                    </p>
                  </div>
                )}

                {/* Academic Degrees */}
                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold text-slate-800 uppercase flex items-center gap-1.5">
                    <GraduationCap className="h-4 w-4 text-emerald-600" />
                    Verified Academic Qualifications
                  </h4>
                  <div className="space-y-1.5">
                    {supervisorDetails.teacherProfileId?.academicQualifications?.map((q: any, i: number) => (
                      <div key={i} className="p-2.5 rounded bg-slate-50 text-xs border border-slate-100">
                        <p className="font-bold text-slate-800">{q.degreeTitle}</p>
                        <p className="text-slate-500">
                          {q.institution} • {q.fieldOfStudy} ({q.graduationYear})
                          {q.country && ` • ${q.country}`}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Research Expertise */}
                {supervisorDetails.expertise && supervisorDetails.expertise.length > 0 && (
                  <div className="space-y-1.5">
                    <h4 className="text-xs font-bold text-slate-800 uppercase flex items-center gap-1.5">
                      <Sparkles className="h-4 w-4 text-teal-600" />
                      Research Specializations & Expertise
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {supervisorDetails.expertise.map((exp: any, i: number) => (
                        <div key={i} className="p-2.5 bg-teal-50/50 border border-teal-100 rounded-lg text-xs space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-800">{exp.expertiseName}</span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-teal-100 text-teal-800 font-semibold">
                              {exp.proficiencyLevel}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500">{exp.category}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Preferred Research Topics */}
                {supervisorDetails.preferredResearchTopics && supervisorDetails.preferredResearchTopics.length > 0 && (
                  <div className="space-y-1.5">
                    <h4 className="text-xs font-bold text-slate-800 uppercase">Proposed FYP / Thesis Topics</h4>
                    <ul className="list-disc list-inside text-xs text-slate-700 bg-purple-50/50 p-3 rounded-lg border border-purple-100 space-y-1">
                      {supervisorDetails.preferredResearchTopics.map((topic: string, i: number) => (
                        <li key={i} className="font-medium">{topic}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Verified Publications */}
                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold text-slate-800 uppercase flex items-center gap-1.5">
                    <BookOpen className="h-4 w-4 text-sky-600" />
                    Verified Publications ({supervisorDetails.publications?.length || 0})
                  </h4>
                  {supervisorDetails.publications?.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">No verified publications on record.</p>
                  ) : (
                    <div className="space-y-2">
                      {supervisorDetails.publications?.map((pub: any, i: number) => (
                        <div key={i} className="p-3 bg-slate-50 border border-slate-100 rounded-lg text-xs space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-900">{pub.title}</span>
                            <span className="text-[10px] text-slate-400 font-mono shrink-0">({pub.publicationYear})</span>
                          </div>
                          <p className="text-slate-600 text-[11px] italic">{pub.journalOrConference}</p>
                          <div className="flex items-center gap-3 pt-1 text-[11px]">
                            {pub.doi && (
                              <a
                                href={`https://doi.org/${pub.doi}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-sky-600 underline font-mono flex items-center gap-0.5"
                              >
                                DOI <ExternalLink className="h-2.5 w-2.5" />
                              </a>
                            )}
                            {pub.publicationUrl && (
                              <a
                                href={pub.publicationUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-sky-600 underline flex items-center gap-0.5"
                              >
                                Paper Link <ExternalLink className="h-2.5 w-2.5" />
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Ongoing Projects */}
                {supervisorDetails.ongoingProjects && supervisorDetails.ongoingProjects.length > 0 && (
                  <div className="space-y-1.5">
                    <h4 className="text-xs font-bold text-slate-800 uppercase">Ongoing Research Grants</h4>
                    <div className="space-y-2">
                      {supervisorDetails.ongoingProjects.map((proj: any, i: number) => (
                        <div key={i} className="p-2.5 bg-slate-50 border border-slate-100 rounded-lg text-xs">
                          <p className="font-bold text-slate-800">{proj.title}</p>
                          <p className="text-slate-500 text-[11px]">{proj.researchArea} • Role: {proj.role}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-2 flex justify-end">
                  <Button
                    onClick={() => setSelectedSupervisorId(null)}
                    size="sm"
                    className="bg-slate-900 text-white text-xs"
                  >
                    Close Profile
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
