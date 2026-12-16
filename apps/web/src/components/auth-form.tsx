'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { ApiError, getAccessToken, login, register, setAccessToken } from '../lib/api';

interface AuthFormProps {
  mode: 'login' | 'register';
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const isRegister = mode === 'register';

  const [name, setName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  useEffect(() => {
    let isActive = true;

    async function checkSession(): Promise<void> {
      if (getAccessToken()) {
        router.replace('/dashboard');
        return;
      }

      await Promise.resolve();
      if (isActive) {
        setIsCheckingSession(false);
      }
    }

    void checkSession();

    return () => {
      isActive = false;
    };
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);

    if (isRegister && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);

    try {
      const result = isRegister
        ? await register({
            name: name.trim(),
            companyName: companyName.trim(),
            email: email.trim(),
            password,
          })
        : await login({ email: email.trim(), password });

      setAccessToken(result.accessToken);
      router.replace('/dashboard');
    } catch (requestError) {
      setError(
        requestError instanceof ApiError
          ? requestError.message
          : 'Unable to complete the request. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isCheckingSession) {
    return (
      <div className="auth-form-wrap">
        <div className="auth-card state-card" aria-live="polite">
          <p>Checking your session…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-form-wrap">
      <div className="auth-card">
        <div className="auth-header">
          <span className="eyebrow">{isRegister ? 'Create account' : 'Welcome back'}</span>
          <h1>{isRegister ? 'Start building your product passports' : 'Sign in to ProductOS'}</h1>
          <p>
            {isRegister
              ? 'Create a company workspace to manage products, components, suppliers and passports.'
              : 'Access your company workspace, product records and digital product passports.'}
          </p>
        </div>

        <form className="auth-form" onSubmit={(event) => void handleSubmit(event)} noValidate>
          {isRegister ? (
            <>
              <div className="form-field">
                <label htmlFor="name">Full name</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Jane Manufacturer"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  minLength={2}
                  maxLength={120}
                  required
                />
              </div>
              <div className="form-field">
                <label htmlFor="companyName">Company name</label>
                <input
                  id="companyName"
                  name="companyName"
                  type="text"
                  autoComplete="organization"
                  placeholder="Acme Manufacturing"
                  value={companyName}
                  onChange={(event) => setCompanyName(event.target.value)}
                  minLength={2}
                  maxLength={160}
                  required
                />
                <span className="form-hint">
                  Your account and product data are isolated to this company workspace.
                </span>
              </div>
            </>
          ) : null}

          <div className="form-field">
            <label htmlFor="email">Work email</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              maxLength={255}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              placeholder={isRegister ? 'At least 8 characters' : 'Enter your password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              maxLength={128}
              required
            />
            {isRegister ? (
              <span className="form-hint">Use at least 8 characters for your password.</span>
            ) : null}
          </div>

          {isRegister ? (
            <div className="form-field">
              <label htmlFor="confirm-password">Confirm password</label>
              <input
                id="confirm-password"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                placeholder="Repeat your password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                minLength={8}
                maxLength={128}
                required
              />
            </div>
          ) : null}

          {error ? (
            <p className="form-error" role="alert">
              {error}
            </p>
          ) : null}

          <button className="btn btn-primary btn-block" type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? isRegister
                ? 'Creating account…'
                : 'Signing in…'
              : isRegister
                ? 'Create account'
                : 'Sign in'}
          </button>
        </form>

        <p className="auth-switch">
          {isRegister ? 'Already have an account? ' : 'New to ProductOS? '}
          <Link href={isRegister ? '/login' : '/register'}>
            {isRegister ? 'Sign in' : 'Create an account'}
          </Link>
        </p>
      </div>
    </div>
  );
}
