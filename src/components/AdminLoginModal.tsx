import React, { useEffect, useState } from 'react';
import { useData } from '../context/DataContext';
import { Lock, Mail, AlertCircle, KeyRound, ShieldCheck, Loader2 } from 'lucide-react';
import { FALLBACK_LOGO_URL, handleImageError } from '../utils/imageFallback';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccessRedirect: () => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  onSuccessRedirect,
}) => {
  const { loginAdmin, setupInitialAdmin, checkAuthStatus, settings } = useData();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [needsInitialSetup, setNeedsInitialSetup] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setError(null);
    setPassword('');
    setConfirmPassword('');
    void checkAuthStatus().then((status) => {
      if (active) {
        setNeedsInitialSetup(status.needsInitialSetup);
      }
    });
    return () => {
      active = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (attempts >= 5) {
      setError('Too many failed attempts. Please wait before trying again.');
      return;
    }

    if (needsInitialSetup) {
      if (password.trim().length < 6) {
        setError('Administrator password must be at least 6 characters long.');
        return;
      }
      if (password.trim() !== confirmPassword.trim()) {
        setError('Passwords do not match.');
        return;
      }
      setIsSubmitting(true);
      const res = await setupInitialAdmin(email, password);
      setIsSubmitting(false);
      if (res.success) {
        onClose();
        onSuccessRedirect();
      } else {
        setError(res.message);
      }
      return;
    }

    setIsSubmitting(true);
    const result = await loginAdmin(email, password);
    setIsSubmitting(false);

    if (result.success) {
      onClose();
      onSuccessRedirect();
    } else if (result.needsInitialSetup) {
      setNeedsInitialSetup(true);
      setError('First-run setup required: please choose and confirm your initial administrator password.');
    } else {
      setAttempts((prev) => prev + 1);
      setError(result.message || 'Authentication failed. Please check your credentials.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#120B08]/90 backdrop-blur-md animate-fade-in">
      <div className="bg-[#1D120D] rounded-2xl max-w-md w-full shadow-[0_0_40px_rgba(217,166,46,0.2)] border border-[#D9A62E]/45 overflow-hidden">
        {/* Modal Header */}
        <div className="bg-[#281912] p-6 text-[#F9F5F0] text-center relative border-b border-[#D9A62E]/25">
          <div className="w-16 h-16 rounded-full bg-[#120B08] border border-[#D9A62E] flex items-center justify-center mx-auto mb-3 shadow-[0_0_20px_rgba(217,166,46,0.25)] p-1.5 overflow-hidden">
            <img
              src={settings.primaryLogo || '/logo.png'}
              alt="Rusizi Kids Foundation Monogram"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-contain rounded-full"
              referrerPolicy="no-referrer"
              onError={(e) => handleImageError(e, FALLBACK_LOGO_URL)}
            />
          </div>
          <h3 className="font-display text-xl font-bold tracking-tight text-[#F9F5F0]">
            {needsInitialSetup ? 'First-Run Admin Setup' : 'RKF Super Admin Gateway'}
          </h3>
          <p className="text-xs text-[#D6C7B8] mt-1">
            {needsInitialSetup
              ? 'Claim administrator access by setting a private password (stored hashed on the server)'
              : 'Restricted foundation administrator sign-in'}
          </p>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-[#D6C7B8] hover:text-[#F2C14E] text-lg w-8 h-8 rounded-full flex items-center justify-center transition-colors"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-4 bg-[#1D120D]">
          {needsInitialSetup && (
            <div className="p-3.5 rounded-xl bg-[#281912] border border-[#D9A62E]/45 text-xs text-[#F2C14E] flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                No administrator password has been claimed yet. Enter an authorized RKF administrator email and set your password below.
              </span>
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-950/90 border border-rose-500/40 text-xs text-rose-100 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#F2C14E] mb-1.5 uppercase tracking-wider">
                Administrator Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#D9A62E] absolute left-3 top-3 pointer-events-none" />
                <input
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter administrator email"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-lg border border-[#D9A62E]/35 bg-[#120B08] text-sm text-[#F9F5F0] placeholder-[#A89585] focus:outline-none focus:ring-2 focus:ring-[#D9A62E]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#F2C14E] mb-1.5 uppercase tracking-wider">
                {needsInitialSetup ? 'Create Password (min 6 chars)' : 'Password'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#D9A62E] absolute left-3 top-3 pointer-events-none" />
                <input
                  type="password"
                  required
                  minLength={needsInitialSetup ? 6 : undefined}
                  autoComplete={needsInitialSetup ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={needsInitialSetup ? 'Choose a strong password' : 'Enter administrator password'}
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-lg border border-[#D9A62E]/35 bg-[#120B08] text-sm text-[#F9F5F0] placeholder-[#A89585] focus:outline-none focus:ring-2 focus:ring-[#D9A62E]"
                />
              </div>
            </div>

            {needsInitialSetup && (
              <div>
                <label className="block text-xs font-semibold text-[#F2C14E] mb-1.5 uppercase tracking-wider">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#D9A62E] absolute left-3 top-3 pointer-events-none" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-lg border border-[#D9A62E]/35 bg-[#120B08] text-sm text-[#F9F5F0] placeholder-[#A89585] focus:outline-none focus:ring-2 focus:ring-[#D9A62E]"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-gradient-to-r from-[#D9A62E] to-[#F2C14E] hover:brightness-110 disabled:opacity-60 text-[#120B08] font-extrabold text-xs uppercase tracking-wider rounded-lg transition-all shadow-[0_0_20px_rgba(217,166,46,0.28)] flex items-center justify-center gap-2 mt-2"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <KeyRound className="w-4 h-4" />
              )}
              <span>
                {isSubmitting
                  ? 'Verifying...'
                  : needsInitialSetup
                  ? 'Claim Access & Enter CMS'
                  : 'Authorize & Access CMS'}
              </span>
            </button>
          </form>

          <p className="pt-2 text-center text-[11px] text-[#A89585]">
            Protected by Rusizi Kids Foundation server-side access controls.
          </p>
        </div>
      </div>
    </div>
  );
};
