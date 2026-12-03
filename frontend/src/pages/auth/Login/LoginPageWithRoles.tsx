import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../../../store/store';
import { login as loginAction } from '../../../store/slices/auth.slice';
import { ROLE_CONFIGS } from '../../../config/roleConfig';

export const LoginPageWithRoles: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [requestingAccess, setRequestingAccess] = useState(false);
  const [accessRequestSuccess, setAccessRequestSuccess] = useState('');
  const [unauthorizedRole, setUnauthorizedRole] = useState<string | null>(null);
  const [showDemoLogins, setShowDemoLogins] = useState(true);
  const [keepSignedIn, setKeepSignedIn] = useState(false);

  // Check URL params for error from Microsoft SSO
  useEffect(() => {
    const errorParam = searchParams.get('error');
    const roleCodeParam = searchParams.get('roleCode');
    const emailParam = searchParams.get('email');

    if (errorParam === 'unauthorized_role' && roleCodeParam) {
      setUnauthorizedRole(roleCodeParam);
      setError(`You don't have access to ${roleCodeParam}. Click "Request Access" to apply.`);
    } else if (errorParam === 'user_not_found' && emailParam) {
      setError(`No account found for ${emailParam}. Please contact your administrator.`);
    } else if (errorParam) {
      setError('Authentication failed. Please try again.');
    }
  }, [searchParams]);

  const handleLogin = async (loginEmail: string, loginPassword: string) => {
    try {
      setLoading(true);
      setError('');

      console.log('Attempting login with:', loginEmail, '/ password length:', loginPassword.length);

      // Use Redux login action - this will update the store properly
      await dispatch(loginAction({ email: loginEmail, password: loginPassword })).unwrap();

      console.log('Login successful, navigating to dashboard...');

      // Navigate to dashboard
      navigate('/hub/ap/dashboard');
    } catch (err: any) {
      console.error('Login error:', err);
      setError(typeof err === 'string' ? err : 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleMicrosoftSSO = (roleCode: string) => {
    // Redirect to Microsoft OAuth
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
    const baseUrl = apiUrl.replace('/api', '');
    window.location.href = `${baseUrl}/api/auth/microsoft/login?roleCode=${roleCode}`;
  };

  const handleRequestAccess = async (roleCode: string, roleName: string) => {
    try {
      setRequestingAccess(true);
      setError('');
      setAccessRequestSuccess('');

      const userEmail = prompt(`Enter your email address to request access to ${roleName}:`);
      if (!userEmail) return;

      const message = prompt('Optional: Add a message for the admin (reason for access):') || '';

      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
      const response = await fetch(`${apiUrl}/auth/request-access`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: userEmail,
          roleCode,
          message,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setAccessRequestSuccess(`Access request submitted for ${roleName}! An admin will review your request.`);
      } else {
        setError(data.message || 'Failed to submit request');
      }
    } catch (err) {
      console.error('Request access error:', err);
      setError('Failed to submit access request');
    } finally {
      setRequestingAccess(false);
    }
  };

  const handleManualLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && password) {
      handleLogin(email, password);
    }
  };

  const roleCards = Object.values(ROLE_CONFIGS);
  const approverRoles = roleCards.filter((r) => r.canApprove);
  const nonApproverRoles = roleCards.filter((r) => !r.canApprove);

  const ROLE_DISPLAY: Record<string, { subtitle: string; badge?: string }> = {
    SYSTEM_ADMIN: { subtitle: 'Full access', badge: 'Approves L1–L5' },
    CFO: { subtitle: 'CFO cockpit', badge: '₹25L–₹1Cr' },
    FINANCE_CONTROLLER: { subtitle: 'Approver', badge: '₹5L–₹25L' },
    FUNCTIONAL_HEAD: { subtitle: 'Approver', badge: '₹50k–₹5L' },
    BRANCH_MANAGER: { subtitle: 'Approver', badge: 'Up to ₹50k' },
    AP_CLERK: { subtitle: 'Mailbox ingestion' },
    AUDITOR: { subtitle: 'Read-only audit access' },
  };

  const MicrosoftButton: React.FC<{ roleCode: string }> = ({ roleCode }) => (
    <button
      onClick={() => handleMicrosoftSSO(roleCode)}
      disabled={loading}
      className="w-full flex items-center justify-center gap-2 py-2.5 px-3 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors text-sm font-semibold text-gray-700 disabled:opacity-50"
      title="Sign in with Microsoft"
    >
      <svg className="w-4 h-4" viewBox="0 0 21 21">
        <rect x="1" y="1" width="9" height="9" fill="#f25022" />
        <rect x="1" y="11" width="9" height="9" fill="#00a4ef" />
        <rect x="11" y="1" width="9" height="9" fill="#7fba00" />
        <rect x="11" y="11" width="9" height="9" fill="#ffb900" />
      </svg>
      <span>Microsoft SSO</span>
    </button>
  );

  const RoleCard: React.FC<{ role: (typeof roleCards)[number] }> = ({ role }) => {
    const display = ROLE_DISPLAY[role.code] || { subtitle: role.description };
    return (
      <div className="flex flex-col rounded-xl border border-gray-200 bg-white p-4">
        <div className="flex items-start gap-3 mb-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-base flex-shrink-0">
            {role.icon}
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-base leading-tight">{role.name}</p>
            <p className="text-sm text-gray-500">{display.subtitle}</p>
          </div>
        </div>

        {display.badge && (
          <span className="inline-block w-fit mb-3 px-2.5 py-1 rounded-md bg-gray-100 text-gray-700 text-sm font-medium">
            {display.badge}
          </span>
        )}

        <div className="mt-auto space-y-2">
          <MicrosoftButton roleCode={role.code} />

          {unauthorizedRole === role.code && (
            <button
              onClick={() => handleRequestAccess(role.code, role.name)}
              disabled={requestingAccess}
              className="w-full py-2 px-3 bg-amber-50 text-amber-700 border border-amber-300 rounded-md hover:bg-amber-100 transition-colors text-sm font-semibold disabled:opacity-50"
              title="Request access to this role"
            >
              🔒 Request Access
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-white">
      <div
        className="flex bg-white"
        style={{ width: '125%', height: '125%', transform: 'scale(0.8)', transformOrigin: 'top left' }}
      >
      {/* Left Side - Brand & Features */}
      <div className="hidden lg:flex lg:w-[38%] bg-[#EEF0F7] p-10 flex-col justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-indigo-700 flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-5 9l2 2 4-4" />
            </svg>
          </div>
          <span className="font-semibold text-gray-900 text-lg">Asianet AP Command Center</span>
        </div>

        <div>
          <h1 className="text-5xl font-bold text-gray-900 leading-tight mb-4">
            Invoice approvals, routed to the right hub.
          </h1>
          <p className="text-gray-600 text-base max-w-sm">
            Centralised vendor invoice processing for Asianet Satellite Communications Ltd.
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-start gap-3 text-base text-gray-700">
            <svg className="w-5 h-5 text-gray-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <p>One AP mailbox, 7,000 invoices a month, each with a unique ASCL reference</p>
          </div>
          <div className="flex items-start gap-3 text-base text-gray-700">
            <svg className="w-5 h-5 text-gray-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <p>10 categories, 5 approval tiers, escalation after 72 hours</p>
          </div>
          <div className="flex items-start gap-3 text-base text-gray-700">
            <svg className="w-5 h-5 text-gray-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <p>CFO view of ITC at risk, MSME 43B(h), DPO and vendor concentration</p>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex-1 overflow-hidden flex justify-center">
        <div className="w-full max-w-3xl px-10 py-10 lg:px-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-1">Sign in</h1>
          <p className="text-base text-gray-500 mb-6">Choose your hub and continue with Microsoft SSO.</p>

          {/* Success Message */}
          {accessRequestSuccess && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-800 text-base">
              {accessRequestSuccess}
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-base">
              {error}
            </div>
          )}

          {/* Approver hubs */}
          <p className="text-base font-medium text-gray-500 mb-3">Approver hubs</p>
          <div className="grid grid-cols-3 gap-4 mb-6">
            {approverRoles.map((role) => (
              <RoleCard key={role.code} role={role} />
            ))}
          </div>

          {/* No approval rights */}
          <p className="text-base font-medium text-gray-500 mb-3">No approval rights</p>
          <div className="grid grid-cols-3 gap-4 mb-6">
            {nonApproverRoles.map((role) => (
              <RoleCard key={role.code} role={role} />
            ))}
          </div>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-base">
              <span className="px-4 bg-white text-gray-500">or sign in with email</span>
            </div>
          </div>

          {/* Manual Login Form */}
          <form onSubmit={handleManualLogin}>
            <div className="grid grid-cols-2 gap-6 mb-4">
              <div>
                <label className="block text-base font-medium text-gray-700 mb-1.5">Work email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@asianet.co.in"
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-base font-medium text-gray-700">Password</label>
                  <button
                    type="button"
                    onClick={(e) => e.preventDefault()}
                    className="text-base text-indigo-600 hover:text-indigo-700 underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder=""
                    className="w-full px-3 py-2.5 pr-14 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-indigo-600 hover:text-indigo-700"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-base text-gray-700">
                <input
                  type="checkbox"
                  checked={keepSignedIn}
                  onChange={(e) => setKeepSignedIn(e.target.checked)}
                  className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                Keep me signed in on this device
              </label>

              <button
                type="submit"
                disabled={loading || !email || !password}
                className="bg-indigo-700 text-white px-5 py-2.5 rounded-lg font-semibold text-base hover:bg-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Signing in...
                  </>
                ) : (
                  'Sign in'
                )}
              </button>
            </div>
          </form>

          {/* Demo test logins */}
          <div className="mt-6">
            <button
              type="button"
              onClick={() => setShowDemoLogins(!showDemoLogins)}
              className="flex items-center gap-1.5 text-base text-gray-500 hover:text-gray-700"
            >
              <svg
                className={`w-4 h-4 transition-transform ${showDemoLogins ? 'rotate-90' : ''}`}
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Demo test logins
            </button>

            {showDemoLogins && (
              <div className="mt-3 bg-gray-50 border border-gray-200 rounded-lg p-3 text-base space-y-1">
                <p className="text-gray-600"><span className="font-semibold">Admin:</span> <span className="font-mono">admin@acme.com / password123</span></p>
                <p className="text-gray-600"><span className="font-semibold">CFO:</span> <span className="font-mono">cfo@acme.com / password123</span></p>
                <p className="text-gray-600"><span className="font-semibold">AP Clerk:</span> <span className="font-mono">clerk@acme.com / password123</span></p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="mt-10 flex items-center gap-4 text-sm">
            <a href="#" onClick={(e) => e.preventDefault()} className="font-medium text-gray-700 underline">Contact IT support</a>
            <a href="#" onClick={(e) => e.preventDefault()} className="text-gray-500 underline">Privacy</a>
            <a href="#" onClick={(e) => e.preventDefault()} className="text-gray-500 underline">Terms</a>
            <span className="text-gray-400">v1.0</span>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};
