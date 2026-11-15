import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore, getRoleDashboardPath } from '../../store/useAuthStore.js';
import { UserRole } from '../../types/auth.js';
import { ShieldAlert, RefreshCw } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/card.js';
import { Button } from '../ui/button.js';
import { Link } from 'react-router-dom';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
}) => {
  const { user, isAuthenticated, isInitialized } = useAuthStore();
  const location = useLocation();

  // Show clean spinner while session restoration probe completes
  if (!isInitialized) {
    return (
      <div className="flex h-96 flex-col items-center justify-center space-y-3">
        <RefreshCw className="h-8 w-8 animate-spin text-sky-600" />
        <p className="text-sm text-slate-500 font-medium">Restoring secure session...</p>
      </div>
    );
  }

  // If not authenticated, redirect to login preserving attempted path
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If role authorization is specified and user's role does not match
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="max-w-md mx-auto my-12">
        <Card className="border-red-200 shadow-sm">
          <CardHeader className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 mb-2">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <CardTitle className="text-red-900">Access Denied (403)</CardTitle>
            <CardDescription>
              Your role (<strong>{user.role}</strong>) does not have authorization to view this area.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-3">
            <p className="text-xs text-slate-500">
              This restriction is strictly governed by university Role-Based Access Control (RBAC).
            </p>
            <Link to={getRoleDashboardPath(user.role)}>
              <Button variant="default" className="w-full">
                Go to My Assigned Workspace ({user.role})
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
};
