import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, GraduationCap, Moon, Sun, LogOut, LogIn, UserPlus } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore.js';
import { useThemeStore } from '../../store/themeStore.js';
import { useAuthStore, getRoleDashboardPath } from '../../store/useAuthStore.js';
import { authService } from '../../services/authService.js';
import { Button } from '../ui/button.js';
import { Badge } from '../ui/badge.js';

export const Navbar: React.FC = () => {
  const { toggleSidebar } = useAppStore();
  const { theme, toggleTheme } = useThemeStore();
  const { user, isAuthenticated, clearAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      clearAuth();
      navigate('/login');
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'destructive';
      case 'TEACHER':
        return 'success';
      case 'STUDENT':
      default:
        return 'default';
    }
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur transition-all sm:px-6 dark:border-slate-800 dark:bg-slate-900/95">
      <div className="flex items-center gap-3">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={toggleSidebar} 
          aria-label="Toggle Sidebar"
          className="text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Menu className="h-5 w-5" />
        </Button>
        <Link to="/" className="flex items-center gap-2 font-bold text-sky-800 text-lg dark:text-sky-400">
          <GraduationCap className="h-6 w-6 text-sky-600 dark:text-sky-400" />
          <span className="hidden sm:inline">SmartUni Portal</span>
          <span className="sm:hidden">SmartUni</span>
        </Link>
        <Badge variant="outline" className="text-[10px] uppercase tracking-wider text-slate-500 border-slate-300 dark:text-slate-400 dark:border-slate-700 hidden md:inline-flex">
          Step 14 Active
        </Badge>
      </div>

      <div className="flex items-center gap-2">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={toggleTheme} 
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          title={`Theme: ${theme.toUpperCase()} (Click to toggle)`}
          className="text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition-colors"
        >
          {theme === 'light' ? (
            <Sun className="h-5 w-5 text-amber-500 transition-transform duration-200 hover:rotate-45" />
          ) : (
            <Moon className="h-5 w-5 text-sky-400 transition-transform duration-200 hover:-rotate-12" />
          )}
        </Button>

        {isAuthenticated && user ? (
          <div className="flex items-center gap-3 border-l border-slate-200 pl-3 dark:border-slate-800">
            <Link to={getRoleDashboardPath(user.role)} className="flex items-center gap-2 group">
              <div className="h-8 w-8 rounded-full bg-sky-100 flex items-center justify-center text-sky-700 font-semibold text-xs border border-sky-300 group-hover:border-sky-500 transition-colors dark:bg-sky-950 dark:text-sky-300 dark:border-sky-700">
                {user.firstName[0]}
                {user.lastName[0]}
              </div>
              <div className="hidden sm:block text-left text-xs">
                <p className="font-semibold text-slate-800 group-hover:text-sky-700 transition-colors dark:text-slate-200 dark:group-hover:text-sky-400">
                  {user.firstName} {user.lastName}
                </p>
                <div className="flex items-center gap-1">
                  <Badge variant={getRoleBadgeVariant(user.role) as any} className="text-[9px] py-0 px-1 font-semibold">
                    {user.role}
                  </Badge>
                </div>
              </div>
            </Link>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="text-slate-600 hover:text-red-600 hover:bg-red-50 dark:text-slate-300 dark:hover:text-red-400 dark:hover:bg-red-950/40 flex items-center gap-1 text-xs"
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden md:inline">Logout</span>
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-2 border-l border-slate-200 pl-3 dark:border-slate-800">
            <Link to="/login">
              <Button variant="outline" size="sm" className="flex items-center gap-1.5 text-xs">
                <LogIn className="h-3.5 w-3.5" />
                <span>Sign In</span>
              </Button>
            </Link>
            <Link to="/register">
              <Button variant="default" size="sm" className="flex items-center gap-1.5 text-xs">
                <UserPlus className="h-3.5 w-3.5" />
                <span>Register</span>
              </Button>
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};
