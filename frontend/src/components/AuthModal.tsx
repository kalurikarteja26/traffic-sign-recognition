import React, { useState } from 'react';
import { X, AlertCircle, Shield } from 'lucide-react';
import { api, setStoredToken } from '../api';
import { toast } from './Toast';
import { PasswordInput } from './PasswordInput';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: any) => void;
  initialMode?: 'login' | 'signup';
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onSuccess, initialMode = 'login' }) => {
  const [isLogin, setIsLogin] = useState(initialMode === 'login');

  React.useEffect(() => {
    setIsLogin(initialMode === 'login');
  }, [initialMode, isOpen]);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isLogin) {
        const res = await api.login({ email, password });
        setStoredToken(res.access_token);
        toast.success(`Welcome back, ${res.user?.full_name || 'Driver'}!`);
        onSuccess(res.user);
        onClose();
      } else {
        const res = await api.signup({ email, password, full_name: fullName, phone });
        setStoredToken(res.access_token);
        toast.success('Your account has been created!');
        onSuccess(res.user);
        onClose();
      }
    } catch (err: any) {
      const msg = err.message || 'Sign in failed. Please check your email and password.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = (type: 'driver' | 'admin') => {
    setIsLogin(true);
    setError(null);
    if (type === 'driver') {
      setEmail('driver@aerovision.ai');
      setPassword('password123');
    } else {
      setEmail('admin@aerovision.ai');
      setPassword('admin123');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/82 backdrop-blur-lg overflow-hidden">
      <div className="ambient-orb-1 absolute -top-24 -left-24 w-80 h-80 rounded-full bg-[#C9A45C]/12 blur-[110px] pointer-events-none" />
      <div className="ambient-orb-2 absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-[#9A7836]/12 blur-[110px] pointer-events-none" />
      <div className="absolute inset-0 z-0" onClick={onClose} />

      <div className="relative z-10 titanium-panel max-w-md w-full p-7 sm:p-8 border border-[#C9A45C]/30 shadow-[0_30px_80px_rgba(0,0,0,0.92)] animate-in fade-in zoom-in-95 duration-200">
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#E2C27D] to-transparent opacity-70 rounded-t-xl" />

        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-lg text-[#9A8E7D] hover:text-[#F5EFE6] hover:bg-[#C9A45C]/12 transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-lg crest-emblem p-[1.5px] shrink-0">
            <div className="w-full h-full bg-[#12100D] rounded-[6px] flex items-center justify-center text-[#E2C27D]">
              <Shield className="w-5 h-5" />
            </div>
          </div>
          <div>
            <h2 className="font-heading font-semibold text-2xl sm:text-3xl text-[#F5EFE6] tracking-wide leading-tight">
              {isLogin ? 'Sign In' : 'Create Account'}
            </h2>
            <p className="text-xs text-[#9A8E7D] mt-0.5">
              {isLogin ? 'See your cars, fines, and saved videos' : 'Make a free MyRoad Buddy account'}
            </p>
          </div>
        </div>

        {/* One-Click Try Demo Box */}
        <div className="bg-[#0B0A09]/90 border border-[#C9A45C]/20 rounded-xl p-3.5 mb-5">
          <div className="text-[9px] font-mono uppercase tracking-[0.16em] text-[#9A8E7D] mb-2.5 flex items-center justify-between">
            <span>Try a Demo Account</span>
            <span className="text-[9px] text-[#E2C27D] font-semibold bg-[#C9A45C]/15 px-2 py-0.5 rounded border border-[#C9A45C]/30">
              ONE-CLICK
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleDemoFill('driver')}
              className="px-3 py-2 rounded-lg bg-[#1A1613] hover:bg-[#241F1A] border border-[#C9A45C]/25 hover:border-[#E2C27D]/55 text-left transition-all"
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#E2C27D]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E2C27D]"></span>
                Driver
              </div>
              <div className="text-[10px] text-[#9A8E7D] font-mono mt-0.5 truncate">Fill driver login</div>
            </button>
            <button
              type="button"
              onClick={() => handleDemoFill('admin')}
              className="px-3 py-2 rounded-lg bg-[#1A1613] hover:bg-[#241F1A] border border-[#C9A45C]/25 hover:border-[#E2C27D]/55 text-left transition-all"
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F5EFE6]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C9A45C]"></span>
                Admin
              </div>
              <div className="text-[10px] text-[#9A8E7D] font-mono mt-0.5 truncate">Fill admin login</div>
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-[#C25A52]/12 border border-[#C25A52]/35 text-[#E0928C] text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <div>
                <label className="block text-[11px] uppercase tracking-wider font-mono text-[#B9AFA0] mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="input-titanium"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider font-mono text-[#B9AFA0] mb-1.5">Phone Number (Optional)</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="input-titanium"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-[11px] uppercase tracking-wider font-mono text-[#B9AFA0] mb-1.5">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input-titanium"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider font-mono text-[#B9AFA0] mb-1.5">Password</label>
            <PasswordInput
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="input-titanium"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-3 mt-2 text-sm tracking-wide"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="animate-spin rounded-full h-4 w-4 border-2 border-[#120F0B] border-t-transparent"></span>
                Please wait...
              </span>
            ) : isLogin ? (
              'Sign In'
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        <div className="mt-5 text-center text-xs text-[#9A8E7D]">
          {isLogin ? 'New here?' : 'Already have an account?'}
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError(null);
            }}
            className="text-[#E2C27D] hover:text-[#F5EFE6] font-semibold underline underline-offset-4 ml-1.5 transition-colors"
          >
            {isLogin ? 'Create Account' : 'Sign In'}
          </button>
        </div>
      </div>
    </div>
  );
};
