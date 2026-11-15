import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService.js';
import { UniversityOption } from '../../types/auth.js';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../../components/ui/card.js';
import { Button } from '../../components/ui/button.js';
import { GraduationCap, Eye, EyeOff, Lock, Mail, User, Building, AlertCircle, ShieldAlert } from 'lucide-react';

const registerFormSchema = z
  .object({
    firstName: z.string().trim().min(2, 'First name must be at least 2 characters'),
    lastName: z.string().trim().min(2, 'Last name must be at least 2 characters'),
    email: z.string().trim().toLowerCase().email('Please enter a valid university email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
        'Must contain at least 1 uppercase, 1 lowercase, 1 number, and 1 special symbol'
      ),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    role: z.enum(['STUDENT', 'TEACHER']),
    universityId: z.string().min(1, 'Please select your affiliated university'),
    identifier: z.string().trim().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterFormData = z.infer<typeof registerFormSchema>;

export const RegisterPage: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [universities, setUniversities] = useState<UniversityOption[]>([]);
  const [selectedRole, setSelectedRole] = useState<'STUDENT' | 'TEACHER'>('STUDENT');

  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: 'STUDENT',
      universityId: '',
      identifier: '',
    },
  });

  useEffect(() => {
    authService
      .getPublicUniversities()
      .then((data) => {
        if (data && data.length > 0) {
          setUniversities(data);
          const firstId = (data[0] as any)._id || data[0].id;
          if (firstId) {
            setValue('universityId', firstId);
          }
        } else {
          const fallbackUni = {
            _id: '652f10b74d6c1b35b44e1234',
            name: 'National University of Sciences & Technology (NUST)',
            code: 'NUST',
            domain: 'nust.edu.pk',
          };
          setUniversities([fallbackUni]);
          setValue('universityId', fallbackUni._id);
        }
      })
      .catch(() => {
        const fallbackUni = {
          _id: '652f10b74d6c1b35b44e1234',
          name: 'National University of Sciences & Technology (NUST)',
          code: 'NUST',
          domain: 'nust.edu.pk',
        };
        setUniversities([fallbackUni]);
        setValue('universityId', fallbackUni._id);
      });
  }, [setValue]);

  const handleRoleChange = (role: 'STUDENT' | 'TEACHER') => {
    setSelectedRole(role);
    setValue('role', role, { shouldValidate: true });
  };

  const onSubmit = async (data: RegisterFormData) => {
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const result = await authService.register(data);
      // Prevent auto-login on self-registration; redirect to login with pending approval message
      navigate('/login', {
        replace: true,
        state: {
          registeredMessage:
            result.message ||
            'Registration successful. Your account is pending admin approval. You can log in once an administrator approves your account.',
        },
      });
    } catch (err: any) {
      setErrorMessage(
        err.response?.data?.message || err.message || 'Registration failed'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[85vh] items-center justify-center py-10 px-4">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-600 text-white shadow-lg shadow-sky-600/30">
            <GraduationCap className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Create Portal Account
          </h1>
          <p className="text-xs text-slate-500">
            Register as a Student or Faculty Member in SmartUni
          </p>
        </div>

        <Card className="shadow-lg border-slate-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg text-slate-800">Academic Registration</CardTitle>
            <CardDescription className="text-xs">
              Fill in your university-affiliated credentials
            </CardDescription>

            {/* Role Switcher Tabs */}
            <div className="mt-3 flex rounded-lg border border-slate-200 bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => handleRoleChange('STUDENT')}
                className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition-all ${
                  selectedRole === 'STUDENT'
                    ? 'bg-white text-sky-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                🎓 Student Account
              </button>
              <button
                type="button"
                onClick={() => handleRoleChange('TEACHER')}
                className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition-all ${
                  selectedRole === 'TEACHER'
                    ? 'bg-white text-emerald-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                👨‍🏫 Faculty / Teacher
              </button>
              <div
                title="Admin accounts can only be provisioned via secure administrative seed"
                className="flex items-center gap-1 px-3 text-[11px] text-slate-400 cursor-not-allowed select-none"
              >
                <ShieldAlert className="h-3.5 w-3.5 text-slate-400" />
                <span>Admin Locked</span>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            {errorMessage && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">First Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      {...register('firstName')}
                      placeholder="e.g. Ali"
                      className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                    />
                  </div>
                  {errors.firstName && (
                    <p className="text-[11px] text-red-600 mt-1">{errors.firstName.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Last Name</label>
                  <input
                    type="text"
                    {...register('lastName')}
                    placeholder="e.g. Khan"
                    className="w-full rounded-md border border-slate-300 py-2 px-3 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                  />
                  {errors.lastName && (
                    <p className="text-[11px] text-red-600 mt-1">{errors.lastName.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  University Affiliation
                </label>
                <div className="relative">
                  <Building className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <select
                    {...register('universityId')}
                    className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm bg-white focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                  >
                    {universities.map((uni) => {
                      const id = (uni as any)._id || uni.id;
                      return (
                        <option key={id} value={id}>
                          {uni.name} ({uni.code})
                        </option>
                      );
                    })}
                  </select>
                </div>
                {errors.universityId && (
                  <p className="text-[11px] text-red-600 mt-1">{errors.universityId.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    University Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      {...register('email')}
                      placeholder="user@nust.edu.pk"
                      className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                    />
                  </div>
                  {errors.email && (
                    <p className="text-[11px] text-red-600 mt-1">{errors.email.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {selectedRole === 'STUDENT' ? 'Student Roll Number' : 'Employee ID'}
                  </label>
                  <input
                    type="text"
                    {...register('identifier')}
                    placeholder={selectedRole === 'STUDENT' ? 'e.g. 2022-CS-102' : 'e.g. EMP-CS-022'}
                    className="w-full rounded-md border border-slate-300 py-2 px-3 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                  />
                  {errors.identifier && (
                    <p className="text-[11px] text-red-600 mt-1">{errors.identifier.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      {...register('password')}
                      placeholder="••••••••••••"
                      className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-8 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-[11px] text-red-600 mt-1">{errors.password.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm Password</label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    {...register('confirmPassword')}
                    placeholder="••••••••••••"
                    className="w-full rounded-md border border-slate-300 py-2 px-3 text-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                  />
                  {errors.confirmPassword && (
                    <p className="text-[11px] text-red-600 mt-1">{errors.confirmPassword.message}</p>
                  )}
                </div>
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-3 font-medium"
              >
                {isSubmitting ? 'Creating Account...' : `Register as ${selectedRole === 'STUDENT' ? 'Student' : 'Faculty Member'}`}
              </Button>
            </form>
          </CardContent>

          <CardFooter className="flex flex-col border-t border-slate-100 pt-4 text-center text-xs text-slate-500">
            <p>
              Already registered?{' '}
              <Link to="/login" className="font-semibold text-sky-600 hover:underline">
                Sign in to your account
              </Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};
