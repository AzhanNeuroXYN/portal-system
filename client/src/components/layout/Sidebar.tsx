import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Home, 
  Users, 
  BrainCircuit, 
  BookOpen, 
  Award, 
  CreditCard, 
  ShieldCheck,
  Calendar,
  UserCheck,
  Building2,
  Layers,
  GraduationCap,
  FileText,
  FolderGit2,
  Briefcase,
  LifeBuoy,
  MessageSquare,
  TrendingUp,
  Activity,
  LogIn,
  UserPlus
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore.js';
import { useAuthStore } from '../../store/useAuthStore.js';
import { cn } from '../../utils/cn.js';
import { Badge } from '../ui/badge.js';
import { RiphahLogo } from '../common/RiphahLogo.js';

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
}

interface NavSection {
  title?: string;
  items: NavItem[];
}

export const Sidebar: React.FC = () => {
  const { isSidebarOpen } = useAppStore();
  const { user, isAuthenticated } = useAuthStore();

  const sections: NavSection[] = [
    {
      items: [
        { name: 'System Overview', href: '/', icon: Home, badge: 'Overview' },
      ],
    },
  ];

  // Strictly Role-Based Navigation: Unauthorized roles never see these sections or links
  if (isAuthenticated && user?.role === 'STUDENT') {
    sections.push({
      title: 'Student Portal',
      items: [
        { name: 'Student Workspace', href: '/student/overview', icon: UserCheck, badge: 'Active' },
        { name: 'Browse Supervisors', href: '/supervisors', icon: Users, badge: 'Directory' },
        { name: 'Submit FYP Proposal', href: '/student/submit-proposal', icon: BrainCircuit, badge: 'AI Engine' },
        { name: 'My Proposals', href: '/student/my-proposals', icon: FileText },
        { name: 'Project Workspace', href: '/student/workspace', icon: FolderGit2, badge: 'Projects' },
        { name: 'My Courses & LMS', href: '/student/courses', icon: BookOpen, badge: 'LMS' },
        { name: 'My Transcript & CGPA', href: '/student/transcript', icon: Award, badge: 'Grades' },
        { name: 'CGPA Tracker & Simulator', href: '/student/cgpa-tracker', icon: TrendingUp, badge: 'Target' },
        { name: 'Fee Ledger & Challans', href: '/student/fees', icon: CreditCard, badge: 'Fees' },
      ],
    });
  } else if (isAuthenticated && user?.role === 'TEACHER') {
    sections.push({
      title: 'Faculty Portal',
      items: [
        { name: 'Teacher Workspace', href: '/teacher/overview', icon: UserCheck, badge: 'Active' },
        { name: 'Academic Profile', href: '/teacher/profile', icon: GraduationCap },
        { name: 'Research Expertise', href: '/teacher/expertise', icon: BrainCircuit },
        { name: 'Publications', href: '/teacher/publications', icon: BookOpen },
        { name: 'Research Projects', href: '/teacher/projects', icon: Calendar },
        { name: 'Supervisor Intake', href: '/teacher/supervisor-settings', icon: Users },
        { name: 'Proposal Reviews', href: '/teacher/proposals', icon: BrainCircuit, badge: 'Proposals' },
        { name: 'Supervised Projects', href: '/teacher/workspaces', icon: FolderGit2, badge: 'Projects' },
        { name: 'Assigned Courses & LMS', href: '/teacher/courses', icon: BookOpen, badge: 'LMS' },
        { name: 'Examinations & Grading', href: '/teacher/exams', icon: Award, badge: 'Grading' },
      ],
    });
  } else if (isAuthenticated && user?.role === 'ADMIN') {
    sections.push({
      title: 'Administration',
      items: [
        { name: 'Admin Console', href: '/admin/overview', icon: ShieldCheck, badge: 'Console' },
        { name: 'User Approvals', href: '/admin/users', icon: UserCheck, badge: 'Gate' },
        { name: 'University Profile', href: '/admin/university', icon: Building2 },
        { name: 'Departments', href: '/admin/departments', icon: Layers },
        { name: 'Degree Programs', href: '/admin/programs', icon: GraduationCap },
        { name: 'Academic Semesters', href: '/admin/semesters', icon: Calendar },
        { name: 'Faculty Directory', href: '/admin/teachers', icon: Users },
        { name: 'Verify Publications', href: '/admin/publications', icon: BookOpen },
        { name: 'Supervisor Roster', href: '/admin/supervisors', icon: ShieldCheck },
        { name: 'FYP Proposal Hub', href: '/admin/proposals', icon: BrainCircuit },
        { name: 'Course Catalog & LMS', href: '/admin/courses', icon: BookOpen },
        { name: 'Fee Structures', href: '/admin/fee-structures', icon: CreditCard },
        { name: 'Accounts & Vouchers', href: '/admin/accounts', icon: CreditCard, badge: 'Finance' },
        { name: 'Support Tickets', href: '/admin/tickets', icon: MessageSquare, badge: 'Desk' },
        { name: 'Analytics & KPIs', href: '/admin/analytics', icon: TrendingUp, badge: 'Reports' },
        { name: 'System Audit Logs', href: '/admin/audit-logs', icon: Activity, badge: 'Audit' },
      ],
    });
  }

  // Campus Services (visible to authenticated users)
  if (isAuthenticated) {
    sections.push({
      title: 'Campus Services',
      items: [
        { name: 'To-Do Calendar', href: '/calendar', icon: Calendar },
        { name: 'AI Help Desk', href: '/helpdesk', icon: LifeBuoy },
        { name: 'Alumni Network', href: '/alumni', icon: Users },
        { name: 'Job Board & Careers', href: '/jobs', icon: Briefcase },
      ],
    });
  } else {
    // Unauthenticated / Guest state: Public discoverability only
    sections.push({
      title: 'Discover & Access',
      items: [
        { name: 'Browse Supervisors', href: '/supervisors', icon: Users },
        { name: 'Alumni Network', href: '/alumni', icon: Users },
        { name: 'Job Board', href: '/jobs', icon: Briefcase },
        { name: 'Sign In', href: '/login', icon: LogIn },
        { name: 'Register Account', href: '/register', icon: UserPlus },
      ],
    });
  }

  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-30 flex flex-col border-r border-slate-200 bg-white transition-all duration-300 ease-in-out md:static dark:border-slate-800 dark:bg-slate-900',
        isSidebarOpen ? 'w-64' : 'w-20'
      )}
    >
      <div className="flex h-16 items-center px-3 border-b border-slate-100 dark:border-slate-800">
        {isSidebarOpen ? (
          <div className="w-full overflow-hidden">
            <RiphahLogo variant="horizontal" size="sm" />
          </div>
        ) : (
          <div className="mx-auto">
            <RiphahLogo variant="icon" size="sm" />
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-4 p-3 overflow-y-auto">
        {sections.map((section, sIdx) => (
          <div key={section.title || `section-${sIdx}`} className="space-y-1">
            {section.title && (
              isSidebarOpen ? (
                <div className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {section.title}
                </div>
              ) : (
                <div className="my-2 border-t border-slate-100 dark:border-slate-800" />
              )
            )}
            {section.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.href + item.name}
                  to={item.href}
                  end={item.href === '/'}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all group',
                      isActive
                        ? 'bg-sky-50 text-sky-700 font-semibold dark:bg-sky-950/60 dark:text-sky-300'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                    )
                  }
                >
                  <Icon className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400 transition-colors group-hover:scale-105" />
                  {isSidebarOpen && (
                    <div className="flex flex-1 items-center justify-between overflow-hidden">
                      <span className="truncate">{item.name}</span>
                      {item.badge && (
                        <Badge
                          variant="default"
                          className="text-[9px] py-0 px-1.5 font-normal bg-sky-100 text-sky-800 border-none dark:bg-sky-950 dark:text-sky-300"
                        >
                          {item.badge}
                        </Badge>
                      )}
                    </div>
                  )}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      {isSidebarOpen && (
        <div className="p-3 border-t border-slate-100 text-xs text-slate-500 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-400">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-700 dark:text-slate-200">Role Status</span>
            <Badge 
              variant={
                !isAuthenticated 
                  ? 'outline' 
                  : user?.role === 'ADMIN' 
                  ? 'destructive' 
                  : user?.role === 'TEACHER' 
                  ? 'success' 
                  : 'default'
              } 
              className="text-[10px] font-semibold"
            >
              {isAuthenticated && user ? user.role : 'GUEST'}
            </Badge>
          </div>
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
            Strict RBAC Active
          </p>
        </div>
      )}
    </aside>
  );
};
