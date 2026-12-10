import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import logoDesaKitaAdmin from '../../assets/desakita-admin.png';
import loginAdminImg from '../../assets/login-admin.png';
import eyeOpenIcon from '../../assets/icons/eyeopen.svg';
import eyeClosedIcon from '../../assets/icons/eyeclosed.svg';
import {
  getAdminChallenge,
  getAuthToken,
  getStoredUser,
  loginAdminStep1,
  resendAdminOtp,
  saveAuthSession,
  verifyAdminOtp,
} from '../../services/api';


function formatCountdown(totalSeconds) {
  const safe = Math.max(0, Number(totalSeconds) || 0);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect if already signed in as admin
  useEffect(() => {
    const token = getAuthToken();
    const user = getStoredUser();
    if (token && user?.role === 'admin') {
      navigate('/dashboard_admin', { replace: true });
    }
  }, [navigate]);

  const [step, setStep] = useState(1); // 1 = credentials + challenge, 2 = 6-digit OTP
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // SVG CAPTCHA verification
  const [captchaImage, setCaptchaImage] = useState('');
  const [challengeToken, setChallengeToken] = useState('');
  const [challengeAnswer, setChallengeAnswer] = useState('');
  const [loadingChallenge, setLoadingChallenge] = useState(true);

  // Anti-brute-force state
  const [lockSeconds, setLockSeconds] = useState(0);
  const [remainingAttempts, setRemainingAttempts] = useState(null);

  // Step 2 OTP state
  const [challengeId, setChallengeId] = useState('');
  const [maskedEmail, setMaskedEmail] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [otpExpirySeconds, setOtpExpirySeconds] = useState(0);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [otpRemainingAttempts, setOtpRemainingAttempts] = useState(null);
  const [devOtp, setDevOtp] = useState('');
  const [showDevOtp, setShowDevOtp] = useState(false);

  // UI feedback
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [info, setInfo] = useState(location.state?.infoMessage || '');

  const otpRefs = useRef([]);

  const loadChallenge = useCallback(async () => {
    setLoadingChallenge(true);
    try {
      const res = await getAdminChallenge();
      setCaptchaImage(res.captchaImage || '');
      setChallengeToken(res.challengeToken || '');
      setChallengeAnswer('');
      if (res.lockout?.locked && res.lockout?.retryAfterSeconds > 0) {
        setLockSeconds(res.lockout.retryAfterSeconds);
        setRemainingAttempts(0);
      } else if (
        typeof res.lockout?.remainingAttempts === 'number' &&
        res.lockout.remainingAttempts < 5
      ) {
        setRemainingAttempts(res.lockout.remainingAttempts);
      }
    } catch (err) {
      if (err?.data?.locked && err?.data?.retryAfterSeconds) {
        setLockSeconds(err.data.retryAfterSeconds);
      }
      setError(err.message || 'Gagal memuat tantangan verifikasi keamanan.');
    } finally {
      setLoadingChallenge(false);
    }
  }, []);

  useEffect(() => {
    loadChallenge();
  }, [loadChallenge]);

  // Countdown timers
  useEffect(() => {
    if (lockSeconds <= 0) return undefined;
    const timer = setInterval(() => {
      setLockSeconds((prev) => {
        if (prev <= 1) {
          setRemainingAttempts(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [lockSeconds]);

  useEffect(() => {
    if (otpExpirySeconds <= 0) return undefined;
    const timer = setInterval(() => {
      setOtpExpirySeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [otpExpirySeconds]);

  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleStep1Submit = async (e) => {
    e.preventDefault();
    if (lockSeconds > 0) return;

    const nextFieldErrors = {};
    const trimmedEmail = email.trim();
    const trimmedCaptcha = challengeAnswer.trim();

    if (!trimmedEmail) {
      nextFieldErrors.email = 'Alamat email wajib diisi.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextFieldErrors.email = 'Format alamat email tidak valid.';
    }

    if (!password) {
      nextFieldErrors.password = 'Kata sandi wajib diisi.';
    }

    if (!trimmedCaptcha) {
      nextFieldErrors.captcha = 'Kode CAPTCHA wajib diisi.';
    } else if (trimmedCaptcha.length < 6) {
      nextFieldErrors.captcha = 'Masukkan 6 karakter kode CAPTCHA.';
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      setError('');
      return;
    }

    setFieldErrors({});
    setError('');
    setInfo('');
    setSubmitting(true);

    try {
      const res = await loginAdminStep1({
        email: email.trim(),
        password,
        challengeToken,
        challengeAnswer: challengeAnswer.trim(),
      });

      if (res.requiresVerification && res.challengeId) {
        setChallengeId(res.challengeId);
        setMaskedEmail(res.maskedEmail || email.trim());
        setOtpExpirySeconds(res.expiresInSeconds || 300);
        setResendCooldown(res.resendCooldownSeconds || 60);
        setOtpDigits(['', '', '', '', '', '']);
        setOtpRemainingAttempts(3);
        setDevOtp(res.devOtp || '');
        setShowDevOtp(false);
        setStep(2);
        setInfo(res.message || 'Masukkan kode verifikasi 6 digit untuk melanjutkan.');
        setTimeout(() => otpRefs.current[0]?.focus(), 80);
      }
    } catch (err) {
      const data = err?.data || {};
      if (data.locked && data.retryAfterSeconds) {
        setLockSeconds(data.retryAfterSeconds);
        setRemainingAttempts(0);
      } else if (typeof data.remainingAttempts === 'number') {
        setRemainingAttempts(data.remainingAttempts);
      }
      setError(err.message || 'Gagal masuk ke Portal Admin.');
      if (data.challengeExpired || !data.locked) {
        loadChallenge();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleOtpChange = (index, rawValue) => {
    const cleaned = rawValue.replace(/\D/g, '');
    if (!cleaned) {
      setOtpDigits((prev) => {
        const next = [...prev];
        next[index] = '';
        return next;
      });
      return;
    }

    if (cleaned.length > 1) {
      const chars = cleaned.slice(0, 6).split('');
      setOtpDigits((prev) => {
        const next = [...prev];
        for (let i = 0; i < 6; i += 1) {
          next[i] = chars[i] || '';
        }
        return next;
      });
      const focusIndex = Math.min(chars.length, 5);
      otpRefs.current[focusIndex]?.focus();
      return;
    }

    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = cleaned;
      return next;
    });
    if (error) setError('');
    if (index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleStep2Submit = async (e) => {
    e.preventDefault();
    if (lockSeconds > 0) return;

    const code = otpDigits.join('');
    if (code.length !== 6) {
      setError('Masukkan 6 digit kode verifikasi secara lengkap.');
      return;
    }

    setError('');
    setInfo('');
    setSubmitting(true);

    try {
      const res = await verifyAdminOtp({
        challengeId,
        otp: code,
      });

      saveAuthSession({ token: res.token, user: res.user });
      navigate('/dashboard_admin', { replace: true });
    } catch (err) {
      const data = err?.data || {};
      if (data.locked && data.retryAfterSeconds) {
        setLockSeconds(data.retryAfterSeconds);
        setStep(1);
      }
      if (typeof data.otpRemainingAttempts === 'number') {
        setOtpRemainingAttempts(data.otpRemainingAttempts);
      }
      setError(err.message || 'Kode verifikasi tidak valid.');
      if (data.otpExpired && !data.locked) {
        setOtpDigits(['', '', '', '', '', '']);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || resending || lockSeconds > 0) return;
    setError('');
    setInfo('');
    setResending(true);

    try {
      const res = await resendAdminOtp({ challengeId });
      setChallengeId(res.challengeId);
      setOtpExpirySeconds(res.expiresInSeconds || 300);
      setResendCooldown(res.resendCooldownSeconds || 60);
      setOtpDigits(['', '', '', '', '', '']);
      setOtpRemainingAttempts(3);
      setDevOtp(res.devOtp || '');
      setShowDevOtp(false);
      setInfo(res.message || 'Kode verifikasi baru telah dikirim.');
      setTimeout(() => otpRefs.current[0]?.focus(), 80);
    } catch (err) {
      const data = err?.data || {};
      if (data.locked && data.retryAfterSeconds) {
        setLockSeconds(data.retryAfterSeconds);
        setStep(1);
      } else if (data.retryAfterSeconds) {
        setResendCooldown(data.retryAfterSeconds);
      }
      setError(err.message || 'Gagal mengirim ulang kode verifikasi.');
    } finally {
      setResending(false);
    }
  };

  const handleBackToStep1 = () => {
    setStep(1);
    setError('');
    setInfo('');
    setOtpDigits(['', '', '', '', '', '']);
    setDevOtp('');
    setShowDevOtp(false);
    loadChallenge();
  };

  const isLocked = lockSeconds > 0;

  return (
    <div className="min-h-screen w-full bg-white font-primary text-neutral-500 grid grid-cols-1 lg:grid-cols-2">
      {/* Left Panel: Clean White Login Form */}
      <div className="flex flex-col items-center justify-center px-8 py-10 sm:px-14 lg:px-16 xl:px-24 bg-white">
        {/* Centered Form Column */}
        <div className="w-full max-w-[360px]">
          <div className="mb-7">
            <h1 className="text-[28px] leading-[1.2] font-bold text-primary-500 tracking-[-0.02em]">
              {step === 1 ? 'Welcome Back Admin!' : 'Verifikasi Kode'}
            </h1>
            <p className="mt-2 text-[14px] leading-relaxed text-neutral-400">
              {step === 1
                ? 'Masukkan email dan kata sandi akun admin Anda.'
                : `Masukkan 6 digit kode verifikasi untuk ${maskedEmail}.`}
            </p>
          </div>

          {/* Lockout Alert */}
          {isLocked && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-[12px] text-red-700">
              <p className="font-bold">Akses Login Dikunci Sementara</p>
              <p className="mt-0.5 leading-relaxed">
                Terlalu banyak percobaan gagal. Coba kembali dalam{' '}
                <span className="font-bold tabular-nums">
                  {formatCountdown(lockSeconds)}
                </span>
                .
              </p>
            </div>
          )}

          {/* Info Alert */}
          {info && !isLocked && (
            <div className="mb-4 rounded-lg border border-primary-200 bg-primary-100/20 px-3.5 py-2.5 text-[12px] text-primary-500">
              {info}
            </div>
          )}

          {/* Error Alert */}
          {error && !isLocked && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12px] text-red-700">
              <p>{error}</p>
              {step === 1 &&
                typeof remainingAttempts === 'number' &&
                remainingAttempts > 0 && (
                  <p className="mt-1 font-semibold text-red-800">
                    Sisa percobaan sebelum terkunci: {remainingAttempts} dari 5
                  </p>
                )}
              {step === 2 &&
                typeof otpRemainingAttempts === 'number' &&
                otpRemainingAttempts > 0 && (
                  <p className="mt-1 font-semibold text-red-800">
                    Sisa percobaan kode OTP: {otpRemainingAttempts} dari 3
                  </p>
                )}
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={handleStep1Submit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-[12px] font-semibold text-neutral-500 mb-1.5"
                >
                  Alamat Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="username"
                  disabled={submitting || isLocked}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: '' }));
                    }
                  }}
                  placeholder="admin@desakita.id"
                  className={`w-full h-11 rounded-md border bg-[#F8FAFC] px-3.5 text-body-2 text-neutral-500 outline-none transition focus:bg-white disabled:opacity-60 ${
                    fieldErrors.email
                      ? 'border-red-400 focus:border-red-500'
                      : 'border-neutral-200 focus:border-primary-400'
                  }`}
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-[12px] text-red-600">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-[12px] font-semibold text-neutral-500 mb-1.5"
                >
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    disabled={submitting || isLocked}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                      if (fieldErrors.password) {
                        setFieldErrors((prev) => ({ ...prev, password: '' }));
                      }
                    }}
                    placeholder="Masukkan kata sandi"
                    className={`w-full h-11 rounded-md border bg-[#F8FAFC] px-3.5 pr-11 text-body-2 text-neutral-500 outline-none transition focus:bg-white disabled:opacity-60 ${
                      fieldErrors.password
                        ? 'border-red-400 focus:border-red-500'
                        : 'border-neutral-200 focus:border-primary-400'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer opacity-70 hover:opacity-100 transition-opacity"
                  >
                    <img
                      src={showPassword ? eyeOpenIcon : eyeClosedIcon}
                      alt=""
                      className="h-5 w-5 object-contain"
                    />
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1 text-[12px] text-red-600">{fieldErrors.password}</p>
                )}
              </div>

              {/* CAPTCHA Verification */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="admin-challenge"
                    className="text-[12px] font-semibold text-neutral-500"
                  >
                    Kode CAPTCHA
                  </label>
                  <button
                    type="button"
                    disabled={loadingChallenge || submitting || isLocked}
                    onClick={loadChallenge}
                    className="cursor-pointer text-[12px] font-semibold text-primary-400 hover:text-primary-500 hover:underline disabled:opacity-50"
                  >
                    {loadingChallenge ? 'Memuat...' : 'Muat ulang'}
                  </button>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-[164px] shrink-0 h-11 rounded-md border border-neutral-200 bg-[#F8FAFC] overflow-hidden flex items-center justify-center select-none">
                    {loadingChallenge || !captchaImage ? (
                      <span className="text-[12px] text-neutral-400">Memuat...</span>
                    ) : (
                      <img
                        src={captchaImage}
                        alt="Kode verifikasi CAPTCHA"
                        draggable={false}
                        className="h-full w-full object-contain"
                      />
                    )}
                  </div>
                  <input
                    id="admin-challenge"
                    type="text"
                    autoComplete="off"
                    maxLength={6}
                    disabled={loadingChallenge || submitting || isLocked}
                    value={challengeAnswer}
                    onChange={(e) => {
                      setChallengeAnswer(
                        e.target.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
                      );
                      if (error) setError('');
                      if (fieldErrors.captcha) {
                        setFieldErrors((prev) => ({ ...prev, captcha: '' }));
                      }
                    }}
                    placeholder="Masukkan Kode"
                    className={`flex-1 min-w-0 h-11 rounded-md border bg-[#F8FAFC] px-3.5 text-center text-body-2 font-bold tracking-[0.16em] text-primary-500 uppercase placeholder:tracking-normal placeholder:font-normal placeholder:normal-case placeholder:text-neutral-400 outline-none transition focus:bg-white disabled:opacity-60 ${
                      fieldErrors.captcha
                        ? 'border-red-400 focus:border-red-500'
                        : 'border-neutral-200 focus:border-primary-400'
                    }`}
                  />
                </div>
                {fieldErrors.captcha && (
                  <p className="mt-1 text-[12px] text-red-600">{fieldErrors.captcha}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting || loadingChallenge || isLocked}
                className="w-full h-11 mt-2 rounded-md bg-primary-500 hover:bg-primary-400 disabled:opacity-50 text-white font-semibold text-body-2 transition cursor-pointer disabled:cursor-not-allowed"
              >
                {isLocked
                  ? `Terkunci (${formatCountdown(lockSeconds)})`
                  : submitting
                    ? 'Memverifikasi...'
                    : 'Masuk'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleStep2Submit} className="space-y-5">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[12px] font-semibold text-neutral-500">
                    Kode Verifikasi (6 Digit)
                  </label>
                  <span
                    className={`text-[12px] font-semibold tabular-nums ${otpExpirySeconds <= 60 ? 'text-red-600' : 'text-neutral-400'
                      }`}
                  >
                    {otpExpirySeconds > 0
                      ? `Berlaku ${formatCountdown(otpExpirySeconds)}`
                      : 'Kode kedaluwarsa'}
                  </span>
                </div>

                <div className="grid grid-cols-6 gap-2">
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        otpRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      disabled={submitting || isLocked}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      aria-label={`Digit OTP ${idx + 1}`}
                      className="h-12 w-full rounded-md border border-neutral-200 bg-[#F8FAFC] text-center text-lg font-bold text-primary-500 outline-none transition focus:border-primary-400 focus:bg-white disabled:opacity-60 tabular-nums"
                    />
                  ))}
                </div>
              </div>

              {devOtp && (
                <div className="rounded-md border border-neutral-200 bg-[#F8FAFC] px-3.5 py-2.5 text-[12px] text-neutral-500">
                  <div className="flex items-center justify-between gap-2">
                    <span>Kode juga tercatat di terminal server.</span>
                    <button
                      type="button"
                      onClick={() => setShowDevOtp((prev) => !prev)}
                      className="cursor-pointer font-semibold text-primary-400 hover:underline shrink-0"
                    >
                      {showDevOtp ? 'Sembunyikan' : 'Lihat kode (Dev)'}
                    </button>
                  </div>
                  {showDevOtp && (
                    <p className="mt-1.5 font-mono text-sm font-bold tracking-[0.25em] text-primary-500">
                      {devOtp}
                    </p>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || isLocked || otpExpirySeconds === 0}
                className="w-full h-11 rounded-md bg-primary-500 hover:bg-primary-400 disabled:opacity-50 text-white font-semibold text-body-2 transition cursor-pointer disabled:cursor-not-allowed"
              >
                {submitting ? 'Memverifikasi Kode...' : 'Verifikasi & Masuk'}
              </button>

              <div className="flex items-center justify-between text-[12px] pt-1">
                <button
                  type="button"
                  onClick={handleBackToStep1}
                  className="cursor-pointer font-semibold text-neutral-400 hover:text-neutral-500"
                >
                  &larr; Ganti akun
                </button>
                <button
                  type="button"
                  disabled={resendCooldown > 0 || resending || isLocked}
                  onClick={handleResendOtp}
                  className="cursor-pointer font-semibold text-primary-400 hover:text-primary-500 hover:underline disabled:text-neutral-400 disabled:no-underline disabled:cursor-not-allowed tabular-nums"
                >
                  {resending
                    ? 'Mengirim...'
                    : resendCooldown > 0
                      ? `Kirim ulang (${resendCooldown}d)`
                      : 'Kirim ulang kode'}
                </button>
              </div>
            </form>
          )}

          {/* Powered by DesaKita Admin */}
          <div className="mt-7 flex items-center justify-center gap-2 text-[12px] text-neutral-400">
            <span>Powered by</span>
            <img
              src={logoDesaKitaAdmin}
              alt="DesaKita Admin"
              className="h-6 w-auto object-contain"
            />
          </div>
        </div>
      </div>

      {/* Right Panel: Full-Bleed Unsplash Landscape */}
      <div className="relative hidden lg:flex flex-col justify-end overflow-hidden bg-primary-500 p-12 xl:p-16 text-white">
        <img
          src={loginAdminImg}
          alt="DesaKita Admin"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#001840]/85 via-[#001840]/25 to-transparent" />

        {/* Clean Bottom Editorial Caption + Footer */}
        <div className="relative z-10 space-y-8">
          <div className="max-w-md">
            <h2 className="text-[30px] xl:text-[34px] leading-[1.25] font-semibold tracking-[-0.02em] text-white">
              Kelola dan pantau seluruh aktivitas DesaKita melalui satu pusat kendali.
            </h2>
          </div>

          <div className="flex items-center justify-between border-t border-white/15 pt-5 text-[12px] text-white/70">
            <span>&copy; 2026 DesaKita</span>
            <div className="flex items-center gap-5">
              <Link to="/kebijakan-privasi" className="hover:text-white transition-colors">
                Privasi
              </Link>
              <Link to="/syarat-ketentuan" className="hover:text-white transition-colors">
                Ketentuan
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
