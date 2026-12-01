import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BaseLayout } from './components/layout/BaseLayout.js';
import { HomePage } from './pages/HomePage.js';
import { NotFoundPage } from './pages/NotFoundPage.js';
import { LoginPage } from './pages/auth/LoginPage.js';
import { RegisterPage } from './pages/auth/RegisterPage.js';
import { StudentOverviewPage } from './pages/student/StudentOverviewPage.js';
import { TeacherOverviewPage } from './pages/teacher/TeacherOverviewPage.js';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage.js';
import { UserManagementPage } from './pages/admin/UserManagementPage.js';
import { UniversityProfilePage } from './pages/admin/UniversityProfilePage.js';
import { DepartmentManagementPage } from './pages/admin/DepartmentManagementPage.js';
import { ProgramManagementPage } from './pages/admin/ProgramManagementPage.js';
import { SemesterManagementPage } from './pages/admin/SemesterManagementPage.js';
import { TeacherProfilePage } from './pages/teacher/TeacherProfilePage.js';
import { TeacherExpertisePage } from './pages/teacher/TeacherExpertisePage.js';
import { TeacherPublicationsPage } from './pages/teacher/TeacherPublicationsPage.js';
import { TeacherProjectsPage } from './pages/teacher/TeacherProjectsPage.js';
import { SupervisorSettingsPage } from './pages/teacher/SupervisorSettingsPage.js';
import { TeacherDirectoryAdminPage } from './pages/admin/TeacherDirectoryAdminPage.js';
import { PublicationVerificationAdminPage } from './pages/admin/PublicationVerificationAdminPage.js';
import { SupervisorDirectoryAdminPage } from './pages/admin/SupervisorDirectoryAdminPage.js';
import { SupervisorDirectoryPage } from './pages/student/SupervisorDirectoryPage.js';
import { SubmitProposalPage } from './pages/student/SubmitProposalPage.js';
import { MyProposalsPage } from './pages/student/MyProposalsPage.js';
import { ProposalReviewPage } from './pages/teacher/ProposalReviewPage.js';
import { AdminProposalsPage } from './pages/admin/AdminProposalsPage.js';
import { MyProjectWorkspacePage } from './pages/student/MyProjectWorkspacePage.js';
import { SupervisionWorkspacePage } from './pages/teacher/SupervisionWorkspacePage.js';
import { AdminCoursesPage } from './pages/admin/AdminCoursesPage.js';
import { TeacherCoursesPage } from './pages/teacher/TeacherCoursesPage.js';
import { CourseManagerPage } from './pages/teacher/CourseManagerPage.js';
import { StudentCoursesPage } from './pages/student/StudentCoursesPage.js';
import { CourseViewerPage } from './pages/student/CourseViewerPage.js';
import { ExamManagerPage } from './pages/teacher/ExamManagerPage.js';
import { GradingPage } from './pages/teacher/GradingPage.js';
import { MyTranscriptPage } from './pages/student/MyTranscriptPage.js';
import { CgpaTrackerPage } from './pages/student/CgpaTrackerPage.js';
import { FeeStructuresPage } from './pages/admin/FeeStructuresPage.js';
import { AccountsDashboardPage } from './pages/admin/AccountsDashboardPage.js';
import { MyFeeLedgerPage } from './pages/student/MyFeeLedgerPage.js';
import { AlumniDirectoryPage } from './pages/alumni/AlumniDirectoryPage.js';
import { JobBoardPage } from './pages/alumni/JobBoardPage.js';
import { MyCalendarPage } from './pages/calendar/MyCalendarPage.js';
import { HelpDeskPage } from './pages/helpdesk/HelpDeskPage.js';
import { AdminTicketsPage } from './pages/admin/AdminTicketsPage.js';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage.js';
import { AuditLogsPage } from './pages/admin/AuditLogsPage.js';
import { ProtectedRoute } from './components/auth/ProtectedRoute.js';
import { useAuthStore } from './store/useAuthStore.js';
import { authService } from './services/authService.js';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 10000,
    },
  },
});

export const App: React.FC = () => {
  const { setAuth, setInitialized } = useAuthStore();

  useEffect(() => {
    // Attempt silent session restoration on app load via HttpOnly cookie
    authService
      .refresh()
      .then((res) => {
        setAuth(res.user, res.accessToken);
      })
      .catch(() => {
        // No active session or expired cookie - safe to proceed in unauthenticated state
      })
      .finally(() => {
        setInitialized(true);
      });
  }, [setAuth, setInitialized]);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<BaseLayout />}>
            {/* Public Routes */}
            <Route index element={<HomePage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route path="docs" element={<Navigate to="/" replace />} />

            {/* Protected Role-Restricted Routes (Step 2) */}
            <Route
              path="student/overview"
              element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <StudentOverviewPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="teacher/overview"
              element={
                <ProtectedRoute allowedRoles={['TEACHER']}>
                  <TeacherOverviewPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="admin/overview"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminOverviewPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="admin/users"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <UserManagementPage />
                </ProtectedRoute>
              }
            />

            {/* Academic Organization Admin Routes (Step 3) */}
            <Route
              path="admin/university"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <UniversityProfilePage />
                </ProtectedRoute>
              }
            />

            <Route
              path="admin/departments"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <DepartmentManagementPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="admin/programs"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <ProgramManagementPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="admin/semesters"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <SemesterManagementPage />
                </ProtectedRoute>
              }
            />

            {/* Teacher Expertise & Research Pages (Step 4) */}
            <Route
              path="teacher/profile"
              element={
                <ProtectedRoute allowedRoles={['TEACHER']}>
                  <TeacherProfilePage />
                </ProtectedRoute>
              }
            />

            <Route
              path="teacher/expertise"
              element={
                <ProtectedRoute allowedRoles={['TEACHER']}>
                  <TeacherExpertisePage />
                </ProtectedRoute>
              }
            />

            <Route
              path="teacher/publications"
              element={
                <ProtectedRoute allowedRoles={['TEACHER']}>
                  <TeacherPublicationsPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="teacher/projects"
              element={
                <ProtectedRoute allowedRoles={['TEACHER']}>
                  <TeacherProjectsPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="teacher/supervisor-settings"
              element={
                <ProtectedRoute allowedRoles={['TEACHER']}>
                  <SupervisorSettingsPage />
                </ProtectedRoute>
              }
            />

            {/* Admin Faculty Management (Step 4) */}
            <Route
              path="admin/teachers"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <TeacherDirectoryAdminPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="admin/publications"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <PublicationVerificationAdminPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="admin/supervisors"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <SupervisorDirectoryAdminPage />
                </ProtectedRoute>
              }
            />

            {/* Student & Campus Supervisor Directory (Step 4) */}
            <Route
              path="supervisors"
              element={
                <ProtectedRoute allowedRoles={['STUDENT', 'TEACHER', 'ADMIN']}>
                  <SupervisorDirectoryPage />
                </ProtectedRoute>
              }
            />

            {/* AI Supervisor Selection Engine & FYP Proposals (Step 5) */}
            <Route
              path="student/submit-proposal"
              element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <SubmitProposalPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="student/my-proposals"
              element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <MyProposalsPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="teacher/proposals"
              element={
                <ProtectedRoute allowedRoles={['TEACHER']}>
                  <ProposalReviewPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="admin/proposals"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminProposalsPage />
                </ProtectedRoute>
              }
            />

            {/* Project Workspace, Milestones & Meeting Scheduler (Step 6) */}
            <Route
              path="student/workspace"
              element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <MyProjectWorkspacePage />
                </ProtectedRoute>
              }
            />

            <Route
              path="teacher/workspaces"
              element={
                <ProtectedRoute allowedRoles={['TEACHER']}>
                  <SupervisionWorkspacePage />
                </ProtectedRoute>
              }
            />

            {/* Academic LMS, Course Enrollment & Study Materials (Step 7) */}
            <Route
              path="admin/courses"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminCoursesPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="teacher/courses"
              element={
                <ProtectedRoute allowedRoles={['TEACHER']}>
                  <TeacherCoursesPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="teacher/courses/:id"
              element={
                <ProtectedRoute allowedRoles={['TEACHER']}>
                  <CourseManagerPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="student/courses"
              element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <StudentCoursesPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="student/courses/:id"
              element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <CourseViewerPage />
                </ProtectedRoute>
              }
            />

            {/* Examinations, Grading System & CGPA Calculator (Step 8) */}
            <Route
              path="teacher/exams"
              element={
                <ProtectedRoute allowedRoles={['TEACHER']}>
                  <ExamManagerPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="teacher/exams/:examId/grade"
              element={
                <ProtectedRoute allowedRoles={['TEACHER']}>
                  <GradingPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="student/transcript"
              element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <MyTranscriptPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="student/cgpa-tracker"
              element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <CgpaTrackerPage />
                </ProtectedRoute>
              }
            />

            {/* Fee Management, Challan Generation & Accounts (Step 9) */}
            <Route
              path="admin/fee-structures"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <FeeStructuresPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="admin/accounts"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AccountsDashboardPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="student/fees"
              element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <MyFeeLedgerPage />
                </ProtectedRoute>
              }
            />

            {/* Alumni Portal & Job Board (Step 13) */}
            <Route
              path="alumni"
              element={
                <ProtectedRoute allowedRoles={['STUDENT', 'TEACHER', 'ADMIN']}>
                  <AlumniDirectoryPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="jobs"
              element={
                <ProtectedRoute allowedRoles={['STUDENT', 'TEACHER', 'ADMIN']}>
                  <JobBoardPage />
                </ProtectedRoute>
              }
            />

            {/* To-Do Calendar & Academic Deadlines (Step 10) */}
            <Route
              path="calendar"
              element={
                <ProtectedRoute allowedRoles={['STUDENT', 'TEACHER', 'ADMIN']}>
                  <MyCalendarPage />
                </ProtectedRoute>
              }
            />

            {/* AI University Chatbot & Help Desk (Step 11) */}
            <Route
              path="helpdesk"
              element={
                <ProtectedRoute allowedRoles={['STUDENT', 'TEACHER', 'ADMIN']}>
                  <HelpDeskPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="admin/tickets"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminTicketsPage />
                </ProtectedRoute>
              }
            />

            {/* Admin Analytics, Audit Logs & Reports (Step 12) */}
            <Route
              path="admin/analytics"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminAnalyticsPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="admin/audit-logs"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AuditLogsPage />
                </ProtectedRoute>
              }
            />

            {/* 404 Route */}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
};
