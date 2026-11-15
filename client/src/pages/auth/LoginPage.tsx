import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore, getRoleDashboardPath } from '../../store/useAuthStore.js';
import { authService } from '../../services/authService.js';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { Badge } from '../../components/ui/badge.js';
import { GraduationCap, Eye, EyeOff, Lock, Mail, AlertCircle, Clock, CheckCircle2 } from 'lucide-react';

const loginFormSchema = z.object({
  email: z.string().email('Please enter a valid university email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginFormSchema>;

export const LoginPage: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { setAuth } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname;
  const registeredMessage = location.state?.registeredMessage || location.state?.message;

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const result = await authService.login(data);
      setAuth(result.user, result.accessToken);

      const targetPath = from || getRoleDashboardPath(result.user.role);
      navigate(targetPath, { replace: true });
    } catch (err: any) {
      setErrorMessage(
        err.response?.data?.message || err.message || 'Invalid email or password'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFillDemo = (email: string, pass: string) => {
    setValue('email', email, { shouldValidate: true });
    setValue('password', pass, { shouldValidate: true });
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center py-10 px-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-600 text-white shadow-lg shadow-sky-600/30">
            <GraduationCap className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            SmartUni Portal Login
          </h1>
          <p className="text-xs text-slate-500">
            Authenticate with your university credentials
          </p>
        </div>

        <Card className="shadow-lg border-slate-200">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg text-slate-800">Account Sign In</CardTitle>
            <CardDescription className="text-xs">
              Supports Student, Teacher, and Administrative portal sessions
            </CardDescription>
          </CardHeader>

          <CardContent>
            {registeredMessage && !errorMessage && (
              <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 flex items-start gap-2.5 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5 dark:text-emerald-400" />
                <div className="space-y-0.5">
                  <p className="font-semibold text-emerald-950 dark:text-emerald-200">Registration Complete</p>
                  <p>{registeredMessage}</p>
                </div>
              </div>
            )}

            {errorMessage && (
              <div
                className={`mb-4 rounded-lg border p-3 text-xs flex items-start gap-2.5 ${
                  errorMessage.toLowerCase().includes('pending admin approval') ||
                  errorMessage.toLowerCase().includes('pending approval')
                    ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300'
                    : 'border-red-200 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300'
                }`}
              >
                {errorMessage.toLowerCase().includes('pending admin approval') ||
                errorMessage.toLowerCase().includes('pending approval') ? (
                  <Clock className="h-4 w-4 text-amber-600 shrink-0 mt-0.5 dark:text-amber-400" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5 dark:text-red-400" />
                )}
                <div className="space-y-0.5">
                  <p className="font-semibold">
                    {errorMessage.toLowerCase().includes('pending admin approval') ||
                    errorMessage.toLowerCase().includes('pending approval')
                      ? 'Account Pending Admin Approval'
                      : 'Authentication Failed'}
                  </p>
                  <p>{errorMessage}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  University Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    {...register('email')}
                    placeholder="student@nust.edu.pk"
                    className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                  />
                </div>
                {errors.email && (
                  <p className="text-[11px] text-red-600 mt-1">{errors.email.message}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Password
                  </label>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    {...register('password')}
                    placeholder="••••••••••••"
                    className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-10 text-sm placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-[11px] text-red-600 mt-1">{errors.password.message}</p>
                )}
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-2 font-medium"
              >
                {isSubmitting ? 'Authenticating...' : 'Sign In to Portal'}
              </Button>
            </form>
          </CardContent>

          <CardFooter className="flex flex-col border-t border-slate-100 pt-4 text-center text-xs text-slate-500">
            <p>
              New student or faculty member?{' '}
              <Link to="/register" className="font-semibold text-sky-600 hover:underline">
                Create an Account
              </Link>
            </p>

            <div className="mt-4 rounded-lg bg-slate-50 border border-slate-200 p-3 text-left w-full space-y-1.5">
              <p className="font-bold text-[11px] text-slate-700 uppercase tracking-wider">
                Quick Demo Accounts (Step 2 Seeded):
              </p>
              <div className="flex flex-wrap gap-1.5">
                <Badge
                  variant="outline"
                  onClick={() => handleFillDemo('student@nust.edu.pk', 'Student@2026!')}
                  className="cursor-pointer bg-white hover:bg-sky-50 border-sky-300 text-sky-800 text-[10px]"
                >
                  Student (student@nust.edu.pk)
                </Badge>
                <Badge
                  variant="outline"
                  onClick={() => handleFillDemo('teacher@nust.edu.pk', 'Teacher@2026!')}
                  className="cursor-pointer bg-white hover:bg-emerald-50 border-emerald-300 text-emerald-800 text-[10px]"
                >
                  Teacher (teacher@nust.edu.pk)
                </Badge>
                <Badge
                  variant="outline"
                  onClick={() => handleFillDemo('admin@nust.edu.pk', 'Admin@Secure2026!')}
                  className="cursor-pointer bg-white hover:bg-purple-50 border-purple-300 text-purple-800 text-[10px]"
                >
                  Admin (admin@nust.edu.pk)
                </Badge>
              </div>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};
