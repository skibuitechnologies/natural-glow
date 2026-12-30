import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';
import { useSalon } from '../../store/SalonContext';

export const AdminLoginPage: React.FC = () => {
  const { loginAdmin } = useSalon();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (loginAdmin(email, password)) {
      navigate('/admin');
    } else {
      setError('Enter a valid administrator email and password (min 6 characters in preview mode).');
    }
  };

  return (
    <div className="min-h-screen bg-ivory flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-gold/35 p-8 shadow-sm">
        <div className="flex items-center justify-center w-12 h-12 bg-ink text-gold mx-auto mb-4">
          <Lock className="w-5 h-5" />
        </div>
        <h1 className="font-editorial text-3xl font-semibold text-center text-ink">
          Admin &amp; POS Login
        </h1>
        <p className="text-center text-xs uppercase tracking-[0.2em] text-ink/55 mt-1">
          Nature Glow Family Salon
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-ink/70 mb-1.5">
              Administrator Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@natureglowsalon.in"
              className="w-full px-3.5 py-2.5 text-sm border border-ink/20 focus:outline-none focus:border-gold"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-ink/70 mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 text-sm border border-ink/20 focus:outline-none focus:border-gold"
            />
          </div>
          {error && <div className="text-xs text-red-600 bg-red-50 border border-red-200 p-2.5">{error}</div>}
          <button
            type="submit"
            className="w-full py-3 bg-ink text-white text-xs uppercase tracking-[0.18em] font-medium hover:bg-gold-dark transition-colors"
          >
            Sign In to Dashboard
          </button>
        </form>

        <p className="mt-5 text-[11px] text-ink/55 leading-relaxed text-center">
          Single administrator role only. No public registration. In production on Hostinger, login authenticates directly against Laravel Sanctum <code>/api/v1/auth/login</code>.
        </p>
        <Link
          to="/"
          className="mt-5 inline-flex items-center justify-center gap-1.5 w-full text-xs text-ink/65 hover:text-gold-dark"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Website
        </Link>
      </div>
    </div>
  );
};
