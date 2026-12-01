import React, { useState } from 'react';
import { HealthStatusCard } from '../components/common/HealthStatusCard.js';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card.js';
import { Badge } from '../components/ui/badge.js';
import { Button } from '../components/ui/button.js';
import { useAuthStore } from '../store/useAuthStore.js';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, 
  BrainCircuit, 
  LogIn, 
  UserPlus, 
  CheckCircle2, 
  ArrowRight,
  BookOpen,
  Calendar,
  Sparkles,
  MapPin,
  ChevronRight,
  Building2,
  Award
} from 'lucide-react';
import { RiphahLogo } from '../components/common/RiphahLogo.js';

export const HomePage: React.FC = () => {
  const { user, isAuthenticated } = useAuthStore();
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  const campusPhotos = [
    {
      title: 'Main Architectural Facade',
      category: 'Campus Landmark',
      src: '/assets/images/campus-facade.jpg',
      desc: 'Iconic Islamic architectural arch, red-brick blocks, and scenic landscaped courtyards.',
    },
    {
      title: 'Green Walkways & Quad',
      category: 'Student Life',
      src: '/assets/images/campus-walkway.jpg',
      desc: 'Lush green lawns and palm walkways connecting modern departmental academic blocks.',
    },
    {
      title: 'Modern Academic Complex',
      category: 'Academic Infrastructure',
      src: '/assets/images/campus-academic.jpg',
      desc: 'Multi-story facilities equipped with advanced computing laboratories and lecture halls.',
    },
    {
      title: 'Auditorium & Convocation Hall',
      category: 'Conferences & Events',
      src: '/assets/images/campus-auditorium.jpg',
      desc: 'State-of-the-art auditorium hosting international conferences, seminars, and academic summits.',
    },
    {
      title: 'Campus Evening Panorama',
      category: 'Campus Grounds',
      src: '/assets/images/campus-sunset.jpg',
      desc: 'Serene sunset vistas overlooking the university grounds and tree-lined botanical paths.',
    },
    {
      title: 'Illuminated Campus Grounds',
      category: 'Night Atmosphere',
      src: '/assets/images/campus-night.jpg',
      desc: 'Vibrant evening atmosphere supporting co-curricular festivals and academic societies.',
    },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12 animate-fade-in">
      {/* 
        Riphah Navy Blue 2-Column Split Hero Banner
        Left: Branding, Tagline, Feature Pills & CTAs
        Right: 100% Crisp, Bright Portrait Image in Gold Frame
      */}
      <div className="relative overflow-hidden rounded-3xl border border-amber-400/30 shadow-2xl bg-gradient-to-br from-[#071D40] via-[#0B2A5B] to-[#05162E] text-white">
        {/* Soft Ambient Gold Glow on Corners */}
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-amber-400/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-6 sm:p-10 lg:p-12">
          {/* LEFT COLUMN: University Identity & Actions */}
          <div className="lg:col-span-7 space-y-5">
            {/* Top Identity Bar */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-slate-900/80 border border-amber-400/40 px-3.5 py-1.5 text-xs font-semibold text-amber-300 backdrop-blur-md shadow-inner">
                <Sparkles className="h-3.5 w-3.5 text-amber-400 animate-pulse" />
                <span>Riphah International University &bull; Official Portal</span>
              </div>
              <div className="hidden sm:inline-flex items-center gap-1.5 text-xs font-serif text-amber-200/90 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-400/20">
                <MapPin className="h-3 w-3 text-amber-400" />
                <span>Islamabad &bull; Lahore &bull; Faisalabad</span>
              </div>
            </div>

            {/* University Logo & Headings */}
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <RiphahLogo variant="icon" size="md" />
                <div className="border-l border-amber-400/40 pl-3">
                  <span className="font-serif tracking-widest text-lg font-black uppercase text-amber-300">
                    RIPHAH
                  </span>
                  <p className="text-[11px] uppercase tracking-wider text-slate-200">
                    International University
                  </p>
                </div>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-black tracking-tight text-white leading-tight">
                Learning Today, <span className="text-[#F5B727] italic">Leading Tomorrow.</span>
              </h1>
            </div>

            <p className="text-slate-200 text-sm sm:text-base leading-relaxed font-normal">
              A unified, AI-powered university management and learning ecosystem. Browse verified faculty expertise, apply for FYP supervisors with algorithmic compatibility scoring, manage courses, calculate CGPA transcripts, and access digital campus accounts with zero friction.
            </p>

            {/* Feature Pills */}
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-slate-200 pt-1">
              <span className="flex items-center gap-1.5 bg-black/40 px-3 py-1 rounded-lg border border-amber-400/25">
                <Building2 className="h-3.5 w-3.5 text-amber-400" /> 14 Academic Subsystems
              </span>
              <span className="flex items-center gap-1.5 bg-black/40 px-3 py-1 rounded-lg border border-sky-400/25">
                <BrainCircuit className="h-3.5 w-3.5 text-sky-400" /> AI Supervisor Matching
              </span>
              <span className="flex items-center gap-1.5 bg-black/40 px-3 py-1 rounded-lg border border-emerald-400/25">
                <Award className="h-3.5 w-3.5 text-emerald-400" /> Multi-Tenant Architecture
              </span>
            </div>

            {/* CTA Action Buttons */}
            <div className="pt-4 flex flex-wrap items-center gap-3">
              {isAuthenticated && user ? (
                <>
                  <div className="flex items-center gap-2 text-xs bg-black/40 px-3 py-1.5 rounded-xl border border-white/10">
                    <span className="text-slate-300">Active:</span>
                    <strong className="text-amber-300 font-semibold">{user.firstName} {user.lastName}</strong>
                    <Badge variant="success" className="text-[10px] uppercase font-bold">{user.role}</Badge>
                  </div>
                  <Link to={user.role === 'STUDENT' ? '/student/overview' : user.role === 'TEACHER' ? '/teacher/overview' : '/admin/overview'}>
                    <Button size="sm" className="bg-[#F5B727] hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-amber-500/20 border-none transition-all duration-300 hover:scale-105">
                      <span>Enter My Dashboard</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                  <Link to="/supervisors">
                    <Button size="sm" variant="outline" className="bg-white/10 hover:bg-white/20 text-white border-white/20 text-xs">
                      Browse Supervisors
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/login">
                    <Button size="sm" className="bg-[#F5B727] hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-amber-500/20 border-none transition-all duration-300 hover:scale-105">
                      <LogIn className="h-3.5 w-3.5" /> Sign In to Portal
                    </Button>
                  </Link>
                  <Link to="/register">
                    <Button size="sm" variant="outline" className="bg-white/10 hover:bg-white/20 text-white border-white/30 text-xs flex items-center gap-1.5 transition-all duration-300 hover:scale-105">
                      <UserPlus className="h-3.5 w-3.5" /> Register Account
                    </Button>
                  </Link>
                  <Link to="/supervisors">
                    <Button size="sm" variant="ghost" className="text-slate-300 hover:text-white hover:bg-white/10 text-xs flex items-center gap-1">
                      <span>Faculty Directory</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: 100% Crisp, Framed University Portrait Card */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end animate-slide-up">
            <div className="relative group w-full max-w-md">
              {/* Golden Ambient Glow Behind Card */}
              <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-amber-400/40 via-[#F5B727]/30 to-amber-500/10 blur-xl opacity-75 group-hover:opacity-100 transition duration-500 pointer-events-none" />

              {/* Framed Image Card with Golden Border */}
              <div className="relative overflow-hidden rounded-2xl border-2 border-amber-400/50 shadow-2xl bg-[#071D40] transition-all duration-500 ease-out group-hover:scale-[1.02]">
                <img
                  src="/images/riphah-hero.png"
                  alt="Riphah International University — Student Portrait & Campus"
                  className="w-full h-auto object-cover opacity-100 brightness-100 contrast-100"
                  loading="eager"
                />

                {/* Bottom Glass Caption Overlay with University Identity */}
                <div className="absolute bottom-3 left-3 right-3 rounded-xl bg-slate-950/80 backdrop-blur-md border border-amber-400/30 p-3 flex items-center justify-between text-white text-xs shadow-lg">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    <div>
                      <p className="font-serif font-bold text-amber-300 leading-tight">Riphah International University</p>
                      <p className="text-[10px] text-slate-300 font-serif italic">Learning Today, Leading Tomorrow.</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="border-amber-400/50 text-amber-300 text-[10px] font-mono shrink-0">
                    Official
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Campus Life & Facilities Showcase Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 dark:text-white">
                Riphah Campus Life & Facilities
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Experience the vibrant academic blocks, lush green lawns, and advanced laboratories of Riphah International University
            </p>
          </div>
          <Badge variant="outline" className="text-amber-700 bg-amber-50 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-700/60 text-xs w-fit">
            Campus Tour Gallery
          </Badge>
        </div>

        {/* 6-Photo Responsive Grid with Hover Animations */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {campusPhotos.map((photo, index) => (
            <div 
              key={index}
              onClick={() => setSelectedPhoto(photo.src)}
              className="group relative cursor-pointer overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-amber-400/80 dark:border-slate-800 dark:bg-slate-900"
            >
              {/* Image Container */}
              <div className="relative h-48 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                <img 
                  src={photo.src} 
                  alt={photo.title} 
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />
                <Badge className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md text-amber-300 border-amber-400/40 text-[10px] font-semibold">
                  {photo.category}
                </Badge>
              </div>

              {/* Card Footer Detail */}
              <div className="p-4 space-y-1">
                <h3 className="font-serif font-bold text-slate-900 dark:text-slate-100 text-sm group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                  {photo.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">
                  {photo.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal for Expanded Photo Inspection */}
      {selectedPhoto && (
        <div 
          onClick={() => setSelectedPhoto(null)} 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm animate-fade-in"
        >
          <div className="relative max-w-4xl w-full overflow-hidden rounded-2xl border border-amber-400/40 shadow-2xl bg-slate-950">
            <img 
              src={selectedPhoto} 
              alt="Enlarged Campus View" 
              className="w-full max-h-[80vh] object-contain"
            />
            <button 
              onClick={() => setSelectedPhoto(null)} 
              className="absolute top-3 right-3 rounded-full bg-black/60 text-white p-2 hover:bg-amber-500 hover:text-black transition-colors"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Live System Health Probe */}
      <HealthStatusCard />

      {/* Architecture Highlights & Core Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <Card className="border-amber-200/50 shadow-sm dark:border-slate-800 riphah-glass hover:shadow-md transition-all duration-300 hover:-translate-y-1">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2 font-serif text-slate-900 dark:text-white">
                <BrainCircuit className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                AI Supervisor Engine
              </CardTitle>
              <Badge variant="success" className="text-[10px]">Step 5 Active</Badge>
            </div>
            <CardDescription className="text-xs">
              Algorithmic semantic compatibility & research matching
            </CardDescription>
          </CardHeader>
          <CardContent className="text-xs text-slate-600 dark:text-slate-400 space-y-2">
            <p className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> 1:1 Single active pending proposal lock</p>
            <p className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> Explainable suitability score ($0-100\%$)</p>
            <p className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> Faculty workload & intake quota balancing</p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm dark:border-slate-800 hover:shadow-md transition-all duration-300 hover:-translate-y-1">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2 font-serif text-slate-900 dark:text-white">
                <ShieldCheck className="h-5 w-5 text-sky-600 dark:text-sky-400" />
                Multi-Tenant Architecture
              </CardTitle>
              <Badge variant="outline" className="text-sky-700 bg-sky-50 border-sky-200 text-[10px] dark:bg-sky-950 dark:text-sky-300 dark:border-sky-800">
                Isolated
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Strict university data boundary & RBAC controls
            </CardDescription>
          </CardHeader>
          <CardContent className="text-xs text-slate-600 dark:text-slate-400 space-y-2">
            <p className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> Multi-Tenant scoping by <code>universityId</code></p>
            <p className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> Admin gate: <code>isApproved</code> verification</p>
            <p className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> Triple-layer JWT & HttpOnly cookie security</p>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm dark:border-slate-800 hover:shadow-md transition-all duration-300 hover:-translate-y-1">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2 font-serif text-slate-900 dark:text-white">
                <BookOpen className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                LMS, Exams & Accounts
              </CardTitle>
              <Badge variant="success" className="text-[10px]">Verified</Badge>
            </div>
            <CardDescription className="text-xs">
              Comprehensive academic & operational subsystems
            </CardDescription>
          </CardHeader>
          <CardContent className="text-xs text-slate-600 dark:text-slate-400 space-y-2">
            <p className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> Lecture slides, video links & course materials</p>
            <p className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> HEC grading engine, SGPA & CGPA transcripts</p>
            <p className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> Automated fee voucher challans & payment ledger</p>
          </CardContent>
        </Card>
      </div>

      {/* Riphah University Sign-off Banner */}
      <div className="rounded-2xl border border-amber-300/60 bg-gradient-to-r from-amber-50 via-slate-50 to-amber-100/60 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 dark:border-amber-500/30 dark:from-slate-900 dark:via-slate-900/90 dark:to-amber-950/20 shadow-md">
        <div className="space-y-1">
          <h4 className="font-serif font-bold text-slate-900 dark:text-amber-200 text-sm flex items-center gap-2">
            <RiphahLogo variant="icon" size="sm" />
            <span>Riphah International University — Portal Operational</span>
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-300 max-w-2xl">
            Steps 1 through 15 are implemented with official Riphah branding, custom navy & gold palettes, hero banners, campus photo galleries, and 326/326 passing test cases.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <Link to="/calendar">
            <Button size="sm" variant="outline" className="text-xs bg-white text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700">
              <Calendar className="h-3.5 w-3.5 mr-1" />
              Calendar
            </Button>
          </Link>
          <Link to="/helpdesk">
            <Button size="sm" className="bg-[#F5B727] hover:bg-amber-400 text-slate-950 font-semibold text-xs flex items-center gap-1.5">
              <span>AI Help Desk</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
