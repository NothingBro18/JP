import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';

const ROLES = [
  {
    value: 'student',
    label: 'Student',
    description: 'Looking for placement opportunities',
    icon: '🎓',
  },
  {
    value: 'company',
    label: 'Company',
    description: 'Hiring from the campus',
    icon: '🏢',
  },
];

const DEPARTMENTS = [
  'Computer Science',
  'Information Technology',
  'Electronics & Communication',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Chemical Engineering',
  'Biotechnology',
];

export default function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [selectedRole, setSelectedRole] = useState('student');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      // Common
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      // Student
      rollNumber: '',
      department: '',
      semester: '',
      cgpa: '',
      studentPhone: '',
      studentAddress: '',
      // Company
      companyName: '',
      website: '',
      description: '',
      companyPhone: '',
      companyAddress: '',
    },
  });

  const watchPassword = watch('password');

  const buildPayload = (data) => {
    const base = {
      name: data.name,
      email: data.email,
      password: data.password,
      role: selectedRole,
    };

    if (selectedRole === 'student') {
      base.profileData = {
        rollNumber: data.rollNumber,
        department: data.department,
        semester: Number(data.semester),
        cgpa: Number(data.cgpa),
        phone: data.studentPhone || undefined,
        address: data.studentAddress || undefined,
      };
    } else {
      base.profileData = {
        companyName: data.companyName,
        website: data.website,
        description: data.description,
        phone: data.companyPhone || undefined,
        address: data.companyAddress || undefined,
      };
    }

    return base;
  };

  const onSubmit = async (data) => {
    setServerError('');

    try {
      const payload = buildPayload(data);
      const response = await authService.register(payload);
      const { user, accessToken, refreshToken } = response.data.data;

      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);

      login({ user, accessToken });

      const dashboardMap = {
        student: '/student',
        company: '/company',
      };
      navigate(dashboardMap[user.role] || '/', { replace: true });
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Registration failed. Please try again.';
      setServerError(message);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="rounded-lg border border-gray-200 bg-white p-8 shadow-sm">
          {/* Header */}
          <div className="mb-8 text-center">
            <h1 className="text-2xl font-bold text-gray-900">Create your account</h1>
            <p className="mt-1 text-sm text-gray-500">
              Join the Placement Management System
            </p>
          </div>

          {/* Server error */}
          {serverError && (
            <div
              className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              role="alert"
            >
              {serverError}
            </div>
          )}

          {/* Role selection */}
          <div className="mb-6">
            <label className="mb-3 block text-sm font-medium text-gray-700">
              I am a...
            </label>
            <div className="grid grid-cols-2 gap-3">
              {ROLES.map((role) => (
                <button
                  key={role.value}
                  type="button"
                  onClick={() => setSelectedRole(role.value)}
                  className={`rounded-lg border-2 p-4 text-left transition-all ${
                    selectedRole === role.value
                      ? 'border-primary-500 bg-primary-50 ring-1 ring-primary-500'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  <span className="text-2xl">{role.icon}</span>
                  <p className="mt-1 text-sm font-medium text-gray-900">{role.label}</p>
                  <p className="text-xs text-gray-500">{role.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Registration form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            {/* ── Common Fields ──────────────────────────────────────── */}
            <div>
              <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-gray-700">
                Full name
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                placeholder="John Doe"
                className={`input-field ${errors.name ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
                {...register('name', {
                  required: 'Name is required',
                  minLength: { value: 2, message: 'Name must be at least 2 characters' },
                  maxLength: { value: 100, message: 'Name must be under 100 characters' },
                })}
              />
              {errors.name && (
                <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="reg-email" className="mb-1.5 block text-sm font-medium text-gray-700">
                Email address
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className={`input-field ${errors.email ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^\S+@\S+\.\S+$/,
                    message: 'Please enter a valid email address',
                  },
                })}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-password" className="mb-1.5 block text-sm font-medium text-gray-700">
                  Password
                </label>
                <input
                  id="reg-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Min. 6 characters"
                  className={`input-field ${errors.password ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Password must be at least 6 characters' },
                  })}
                />
                {errors.password && (
                  <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-medium text-gray-700">
                  Confirm password
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Repeat password"
                  className={`input-field ${errors.confirmPassword ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
                  {...register('confirmPassword', {
                    required: 'Please confirm your password',
                    validate: (value) => value === watchPassword || 'Passwords do not match',
                  })}
                />
                {errors.confirmPassword && (
                  <p className="mt-1 text-xs text-red-600">{errors.confirmPassword.message}</p>
                )}
              </div>
            </div>

            {/* ── Student Conditional Fields ─────────────────────────── */}
            {selectedRole === 'student' && (
              <div className="space-y-5 border-t border-gray-200 pt-5">
                <p className="text-sm font-medium text-gray-700">Student Details</p>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="rollNumber" className="mb-1.5 block text-sm font-medium text-gray-700">
                      Roll number
                    </label>
                    <input
                      id="rollNumber"
                      type="text"
                      placeholder="e.g. 2021CS001"
                      className={`input-field ${errors.rollNumber ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
                      {...register('rollNumber', {
                        required: 'Roll number is required',
                        minLength: { value: 3, message: 'Enter a valid roll number' },
                      })}
                    />
                    {errors.rollNumber && (
                      <p className="mt-1 text-xs text-red-600">{errors.rollNumber.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="semester" className="mb-1.5 block text-sm font-medium text-gray-700">
                      Semester
                    </label>
                    <select
                      id="semester"
                      className={`input-field ${errors.semester ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
                      {...register('semester', { required: 'Semester is required' })}
                    >
                      <option value="">Select semester</option>
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                        <option key={s} value={s}>
                          Semester {s}
                        </option>
                      ))}
                    </select>
                    {errors.semester && (
                      <p className="mt-1 text-xs text-red-600">{errors.semester.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="department" className="mb-1.5 block text-sm font-medium text-gray-700">
                      Department
                    </label>
                    <select
                      id="department"
                      className={`input-field ${errors.department ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
                      {...register('department', { required: 'Department is required' })}
                    >
                      <option value="">Select department</option>
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                    {errors.department && (
                      <p className="mt-1 text-xs text-red-600">{errors.department.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="cgpa" className="mb-1.5 block text-sm font-medium text-gray-700">
                      CGPA
                    </label>
                    <input
                      id="cgpa"
                      type="number"
                      step="0.1"
                      min="0"
                      max="10"
                      placeholder="e.g. 8.5"
                      className={`input-field ${errors.cgpa ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
                      {...register('cgpa', {
                        required: 'CGPA is required',
                        min: { value: 0, message: 'CGPA must be at least 0' },
                        max: { value: 10, message: 'CGPA must be at most 10' },
                      })}
                    />
                    {errors.cgpa && (
                      <p className="mt-1 text-xs text-red-600">{errors.cgpa.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="studentPhone" className="mb-1.5 block text-sm font-medium text-gray-700">
                      Phone <span className="text-gray-400">(optional)</span>
                    </label>
                    <input
                      id="studentPhone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="e.g. +91 98765 43210"
                      className="input-field"
                      {...register('studentPhone')}
                    />
                  </div>

                  <div>
                    <label htmlFor="studentAddress" className="mb-1.5 block text-sm font-medium text-gray-700">
                      Address <span className="text-gray-400">(optional)</span>
                    </label>
                    <input
                      id="studentAddress"
                      type="text"
                      placeholder="City, State"
                      className="input-field"
                      {...register('studentAddress')}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ── Company Conditional Fields ─────────────────────────── */}
            {selectedRole === 'company' && (
              <div className="space-y-5 border-t border-gray-200 pt-5">
                <p className="text-sm font-medium text-gray-700">Company Details</p>

                <div>
                  <label htmlFor="companyName" className="mb-1.5 block text-sm font-medium text-gray-700">
                    Company name
                  </label>
                  <input
                    id="companyName"
                    type="text"
                    placeholder="e.g. Acme Corp"
                    className={`input-field ${errors.companyName ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
                    {...register('companyName', {
                      required: 'Company name is required',
                      minLength: { value: 2, message: 'Company name must be at least 2 characters' },
                    })}
                  />
                  {errors.companyName && (
                    <p className="mt-1 text-xs text-red-600">{errors.companyName.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="website" className="mb-1.5 block text-sm font-medium text-gray-700">
                    Website <span className="text-gray-400">(optional)</span>
                  </label>
                  <input
                    id="website"
                    type="url"
                    placeholder="https://acme.com"
                    className="input-field"
                    {...register('website', {
                      pattern: {
                        value: /^https?:\/\/.+/,
                        message: 'Please enter a valid URL starting with http:// or https://',
                      },
                    })}
                  />
                  {errors.website && (
                    <p className="mt-1 text-xs text-red-600">{errors.website.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="description" className="mb-1.5 block text-sm font-medium text-gray-700">
                    Description <span className="text-gray-400">(optional)</span>
                  </label>
                  <textarea
                    id="description"
                    rows={3}
                    placeholder="Tell us about your company..."
                    className="input-field resize-none"
                    {...register('description', {
                      maxLength: { value: 1000, message: 'Description must be under 1000 characters' },
                    })}
                  />
                  {errors.description && (
                    <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="companyPhone" className="mb-1.5 block text-sm font-medium text-gray-700">
                      Phone <span className="text-gray-400">(optional)</span>
                    </label>
                    <input
                      id="companyPhone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="e.g. +91 98765 43210"
                      className="input-field"
                      {...register('companyPhone')}
                    />
                  </div>

                  <div>
                    <label htmlFor="companyAddress" className="mb-1.5 block text-sm font-medium text-gray-700">
                      Address <span className="text-gray-400">(optional)</span>
                    </label>
                    <input
                      id="companyAddress"
                      type="text"
                      placeholder="City, State"
                      className="input-field"
                      {...register('companyAddress')}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary flex w-full items-center justify-center gap-2"
            >
              {isSubmitting && (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              )}
              {isSubmitting
                ? 'Creating account...'
                : `Create ${selectedRole === 'student' ? 'Student' : 'Company'} account`}
            </button>
          </form>

          {/* Footer */}
          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-primary-600 hover:text-primary-800">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
