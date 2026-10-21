import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { forgotPassword, resendOtp, resetPassword, verifyOtp } from '../api/auth.js';
import PasswordInput from '../components/common/PasswordInput.jsx';
import AuthLanguageBar from '../components/auth/AuthLanguageBar.jsx';
import BenawaLogo from '../components/common/BenawaLogo.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { OTP_FIELD_PROPS, digitsOnlyOtp, useWebOtpAutofill } from '../utils/otp.js';

// Multi-step flow for admins to reset their password via email OTP.
const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  // Current wizard step: email entry, OTP verify, or new password.
  const [step, setStep] = useState('email');
  // Admin email address used for the reset OTP and password update.
  const [email, setEmail] = useState('');
  // Six-digit OTP code the admin entered or autofilled.
  const [code, setCode] = useState('');
  // Short-lived token returned after OTP verify, required to set a new password.
  const [resetToken, setResetToken] = useState('');
  // New password value for the final step.
  const [password, setPassword] = useState('');
  // Confirmation of the new password to catch typos.
  const [confirmPassword, setConfirmPassword] = useState('');
  // True while any auth API request in this flow is running.
  const [loading, setLoading] = useState(false);
  // Error message shown when a step fails.
  const [error, setError] = useState(null);
  // Informational success/status message for the current step.
  const [info, setInfo] = useState(null);
  // Remembers the last OTP digits already submitted to avoid duplicate verify calls.
  const lastTried = useRef('');

  // Sends a password-reset OTP to the admin email and advances to the OTP step.
  const handleSendCode = async (event) => {
    event.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      const response = await forgotPassword({ email: email.trim().toLowerCase(), role: 'admin' });
      setEmail(response.email || email.trim().toLowerCase());
      setInfo(response.message || t('resetSent'));
      setStep('otp');
      setCode('');
      lastTried.current = '';
    } catch (err) {
      setError(err.message || t('unableSendReset'));
    } finally {
      setLoading(false);
    }
  };

  // Verifies the six-digit reset OTP and stores the reset token for the password step.
  const handleVerifyCode = async (event, nextCode = code) => {
    event?.preventDefault?.();
    const digits = digitsOnlyOtp(nextCode);
    setError(null);
    setInfo(null);
    if (!/^\d{6}$/.test(digits)) {
      setError(t('enterSixDigit'));
      return;
    }
    if (loading || lastTried.current === digits) {
      return;
    }
    lastTried.current = digits;
    setCode(digits);
    setLoading(true);
    try {
      const response = await verifyOtp({
        email,
        code: digits,
        purpose: 'reset',
        role: 'admin',
      });
      if (!response?.resetToken) {
        throw new Error(t('unableStartReset'));
      }
      setResetToken(response.resetToken);
      setInfo(t('codeVerified'));
      setStep('password');
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      lastTried.current = '';
      setError(err.message || t('unableVerify'));
    } finally {
      setLoading(false);
    }
  };

  // Keeps only digits in the OTP field and auto-verifies once six digits are entered.
  const applyCode = (value) => {
    const digits = digitsOnlyOtp(value);
    setCode(digits);
    if (digits.length === 6) {
      void handleVerifyCode(null, digits);
    }
  };
  useWebOtpAutofill(applyCode, step === 'otp');

  // Requests another reset OTP for the same admin email.
  const handleResend = async () => {
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      await resendOtp({ email, purpose: 'reset', role: 'admin' });
      setInfo(t('resentReset'));
      setCode('');
      lastTried.current = '';
    } catch (err) {
      setError(err.message || t('unableResend'));
    } finally {
      setLoading(false);
    }
  };

  // Validates and saves the new password, then redirects to login.
  const handleResetPassword = async (event) => {
    event.preventDefault();
    setError(null);
    setInfo(null);
    if (password.length < 8) {
      setError(t('passwordMin'));
      return;
    }
    if (password !== confirmPassword) {
      setError(t('passwordMismatch'));
      return;
    }
    setLoading(true);
    try {
      const response = await resetPassword({
        email,
        resetToken,
        password,
      });
      setInfo(response.message || t('passwordUpdated'));
      setTimeout(() => navigate('/login', { replace: true }), 900);
    } catch (err) {
      setError(err.message || t('unableReset'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-screen">
      <div className="login-glow login-glow--accent" aria-hidden="true" />
      <div className="login-glow login-glow--violet" aria-hidden="true" />
      <div className="login-grid">
        <section className="login-panel">
          <AuthLanguageBar />
          <BenawaLogo size="lg" className="login-brand-logo" />
          <div className="panel__badge">{t('forgotBadge')}</div>
          <h1>
            {step === 'email' && t('forgotTitle')}
            {step === 'otp' && t('forgotOtpTitle')}
            {step === 'password' && t('forgotPasswordTitle')}
          </h1>
          <p className="panel__description">
            {step === 'email' && t('forgotEmailHint')}
            {step === 'otp' && t('forgotOtpHint', { email })}
            {step === 'password' && t('forgotPasswordHint')}
          </p>

          {step === 'email' && (
            <form className="login-form" onSubmit={handleSendCode}>
              <label>
                <span>{t('email')}</span>
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="admin@bashper.af"
                  required
                />
              </label>
              {error && <p className="form-error">{error}</p>}
              {info && <p className="panel__footnote">{info}</p>}
              <button className="primary" type="submit" disabled={loading}>
                {loading ? t('sendingReset') : t('sendResetCode')}
              </button>
            </form>
          )}

          {step === 'otp' && (
            <form className="login-form" onSubmit={handleVerifyCode}>
              <label>
                <span>{t('verificationCode')}</span>
                <input
                  {...OTP_FIELD_PROPS}
                  value={code}
                  onChange={(event) => applyCode(event.target.value)}
                  onInput={(event) => applyCode(event.currentTarget.value)}
                  placeholder="123456"
                  required
                  disabled={loading}
                />
              </label>
              {error && <p className="form-error">{error}</p>}
              {info && <p className="panel__footnote">{info}</p>}
              <button className="primary" type="submit" disabled={loading}>
                {loading ? t('verifying') : t('verifyCode')}
              </button>
              <button
                type="button"
                className="primary"
                style={{ marginTop: 12, background: 'transparent', color: '#0A5CF5', border: '1px solid #0A5CF5' }}
                onClick={handleResend}
                disabled={loading}
              >
                {t('resendCode')}
              </button>
            </form>
          )}

          {step === 'password' && (
            <form className="login-form" onSubmit={handleResetPassword}>
              <label>
                <span>{t('newPassword')}</span>
                <PasswordInput
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={t('passwordPlaceholder')}
                  minLength={8}
                  required
                  autoComplete="new-password"
                  showLabel={t('showPassword')}
                  hideLabel={t('hidePassword')}
                />
              </label>
              <label>
                <span>{t('confirmPassword')}</span>
                <PasswordInput
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder={t('confirmPlaceholder')}
                  minLength={8}
                  required
                  autoComplete="new-password"
                  showLabel={t('showPassword')}
                  hideLabel={t('hidePassword')}
                />
              </label>
              {error && <p className="form-error">{error}</p>}
              {info && <p className="panel__footnote">{info}</p>}
              <button className="primary" type="submit" disabled={loading}>
                {loading ? t('saving') : t('updatePassword')}
              </button>
            </form>
          )}

          <p className="panel__footnote" style={{ marginTop: 18 }}>
            <Link to="/login">{t('backToLogin')}</Link>
          </p>
        </section>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
