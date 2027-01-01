import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, CheckCircle, ArrowLeft } from 'lucide-react';
import apiClient from '../api/client';

export default function AdminResetPassword() {
  const [params] = useSearchParams();
  const email = params.get('email') || '';
  const token = params.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const linkValid = Boolean(email && token);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await apiClient.post('/auth/reset-password', { email, token, password });
      setDone(true);
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Could not reset the password. The link may have expired.');
    } finally {
      setLoading(false);
    }
  }

  const inputClass = 'w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-orange-500';
  const labelClass = 'block text-xs font-semibold text-gray-700 mb-1';

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f3f4f6' }}>
      <div className="bg-white shadow-lg rounded-lg p-8 w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <img src="/logo-bird.png" alt="Sky Post News" className="h-14 w-auto" />
          <h1 className="text-2xl font-black mt-3 text-gray-900">Reset Password</h1>
          <p className="text-xs text-gray-400 mt-1">Choose a new password for your admin account</p>
        </div>

        {!linkValid && (
          <div className="space-y-4 text-center">
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2 rounded">
              This reset link is invalid. Please request a new one from the sign-in page.
            </div>
            <Link to="/admin" className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-600 hover:text-orange-700">
              <ArrowLeft size={13} /> Back to Sign In
            </Link>
          </div>
        )}

        {linkValid && !done && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2 rounded">
                {error}
              </div>
            )}
            <p className="text-sm text-gray-600">
              Resetting password for <span className="font-semibold text-gray-800">{email}</span>
            </p>
            <div>
              <label className={labelClass}>New Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'} required value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Min. 8 chars, 1 uppercase, 1 number"
                  className={`${inputClass} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div>
              <label className={labelClass}>Confirm Password</label>
              <input
                type={showPassword ? 'text' : 'password'} required value={confirm}
                onChange={e => setConfirm(e.target.value)}
                placeholder="Repeat the new password"
                className={inputClass}
              />
            </div>
            <button
              type="submit" disabled={loading}
              className="w-full py-2.5 rounded font-bold text-sm text-white transition-colors"
              style={{ backgroundColor: loading ? '#ccc' : '#e05c1a' }}
            >
              {loading ? 'Updating…' : 'Set New Password'}
            </button>
            <Link to="/admin" className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-700">
              <ArrowLeft size={13} /> Back to Sign In
            </Link>
          </form>
        )}

        {done && (
          <div className="space-y-4 text-center">
            <div className="mx-auto w-12 h-12 rounded-full bg-green-50 flex items-center justify-center">
              <CheckCircle size={22} className="text-green-600" />
            </div>
            <p className="text-sm text-gray-600">
              Your password has been updated. You can now sign in with your new password.
            </p>
            <Link
              to="/admin"
              className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded font-bold text-sm text-white transition-colors"
              style={{ backgroundColor: '#e05c1a' }}
            >
              <ArrowLeft size={14} /> Back to Sign In
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
