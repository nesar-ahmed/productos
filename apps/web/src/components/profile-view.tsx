'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import {
  ApiError,
  clearAccessToken,
  getAccessToken,
  getProfile,
  type UserProfile,
} from '../lib/api';
import {
  BuildingIcon,
  CalendarIcon,
  LifecycleIcon,
  MailIcon,
  ProfileIcon,
  ShieldIcon,
} from './icons';
import { WorkspaceShell } from './workspace-shell';

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return 'Unknown';
  }

  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

function initialsFor(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'P'
  );
}

function roleLabel(role: UserProfile['role']): string {
  return role === 'admin' ? 'Administrator' : 'Member';
}

interface InfoItemProps {
  label: string;
  value: string;
  icon: ReactNode;
  tone: string;
}

function InfoItem({ label, value, icon, tone }: InfoItemProps) {
  return (
    <div className="profile-info-item">
      <div className={`profile-info-icon profile-info-icon-${tone}`}>{icon}</div>
      <div className="profile-info-content">
        <span className="profile-info-label">{label}</span>
        <span className="profile-info-value">{value}</span>
      </div>
    </div>
  );
}

export function ProfileView() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let isActive = true;

    async function loadProfile(): Promise<void> {
      if (!getAccessToken()) {
        router.replace('/login');
        return;
      }

      try {
        const user = await getProfile();
        if (isActive) {
          setProfile(user);
          setError(null);
        }
      } catch (requestError) {
        if (!isActive) {
          return;
        }

        if (requestError instanceof ApiError && requestError.status === 401) {
          clearAccessToken();
          router.replace('/login');
          return;
        }

        setError(
          requestError instanceof ApiError
            ? requestError.message
            : 'Unable to load your profile. Please try again.',
        );
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadProfile();

    return () => {
      isActive = false;
    };
  }, [reloadCount, router]);

  function handleRetry(): void {
    setIsLoading(true);
    setError(null);
    setReloadCount((count) => count + 1);
  }

  const companyName = profile?.company.name ?? 'Company workspace';

  return (
    <WorkspaceShell activeItem="profile" profile={profile} companyName={companyName}>
      <div className="profile-page">
        {isLoading && !profile ? (
          <div className="profile-skeleton" aria-live="polite" aria-label="Loading profile">
            <section className="profile-hero">
              <div className="profile-hero-identity">
                <div className="skeleton skeleton-avatar-xl" />
                <div className="profile-skeleton-lines">
                  <div className="skeleton skeleton-line skeleton-line-sm" />
                  <div className="skeleton skeleton-line skeleton-line-lg" />
                  <div className="skeleton skeleton-line skeleton-line-md" />
                </div>
              </div>
            </section>
            <div className="profile-layout">
              <section className="profile-panel">
                <div className="skeleton skeleton-line skeleton-line-md" />
                <div className="profile-skeleton-grid">
                  {Array.from({ length: 6 }, (_, index) => (
                    <div className="skeleton skeleton-tile" key={index} />
                  ))}
                </div>
              </section>
              <section className="profile-panel">
                <div className="skeleton skeleton-line skeleton-line-sm" />
                <div className="skeleton skeleton-block-sm" />
              </section>
            </div>
          </div>
        ) : null}

        {!isLoading && error ? (
          <section className="profile-panel profile-error" role="alert">
            <div className="profile-panel-icon profile-panel-icon-error">!</div>
            <h2>Could not load profile</h2>
            <p>{error}</p>
            <button type="button" className="btn btn-primary" onClick={handleRetry}>
              Try again
            </button>
          </section>
        ) : null}

        {!error && profile ? (
          <>
            <section className="profile-hero">
              <div className="profile-hero-identity">
                <div className="profile-hero-avatar" aria-hidden="true">
                  {initialsFor(profile.name)}
                </div>
                <div className="profile-hero-text">
                  <span className="profile-hero-kicker">ProductOS account</span>
                  <div className="profile-hero-name">
                    <h2>{profile.name}</h2>
                    <span className="profile-role-pill">{roleLabel(profile.role)}</span>
                  </div>
                  <p>{profile.email}</p>
                </div>
              </div>

              <div className="profile-hero-company">
                <span className="profile-hero-company-label">Company workspace</span>
                <div className="profile-hero-company-row">
                  <span className="profile-hero-company-mark" aria-hidden="true">
                    {initialsFor(profile.company.name)}
                  </span>
                  <strong>{profile.company.name}</strong>
                </div>
                <span className="profile-hero-company-slug">{profile.company.slug}</span>
              </div>
            </section>

            <div className="profile-layout">
              <section className="profile-panel">
                <div className="profile-panel-header">
                  <div className="profile-panel-icon">
                    <ProfileIcon />
                  </div>
                  <div>
                    <h2>Account information</h2>
                    <p>Personal and account details for this workspace session.</p>
                  </div>
                </div>

                <div className="profile-info-grid">
                  <InfoItem
                    label="Full name"
                    value={profile.name}
                    icon={<ProfileIcon />}
                    tone="teal"
                  />
                  <InfoItem
                    label="Email address"
                    value={profile.email}
                    icon={<MailIcon />}
                    tone="blue"
                  />
                  <InfoItem
                    label="Account role"
                    value={roleLabel(profile.role)}
                    icon={<ShieldIcon />}
                    tone="amber"
                  />
                  <InfoItem
                    label="Company workspace"
                    value={profile.company.name}
                    icon={<BuildingIcon />}
                    tone="violet"
                  />
                  <InfoItem
                    label="Member since"
                    value={formatDate(profile.createdAt)}
                    icon={<CalendarIcon />}
                    tone="green"
                  />
                  <InfoItem
                    label="Last updated"
                    value={formatDate(profile.updatedAt)}
                    icon={<LifecycleIcon />}
                    tone="teal"
                  />
                </div>

                <div className="profile-id-strip">
                  <span>User identifier</span>
                  <code>{profile.id}</code>
                </div>
              </section>

              <aside className="profile-panel profile-company-panel">
                <div className="profile-panel-icon profile-panel-icon-shield">
                  <ShieldIcon />
                </div>
                <h2>Workspace isolation</h2>
                <p>
                  This account is linked to one company workspace. Product records, dashboard
                  metrics and lifecycle activity stay scoped to{' '}
                  <strong>{profile.company.name}</strong>.
                </p>
                <dl className="profile-company-facts">
                  <div>
                    <dt>Company</dt>
                    <dd>{profile.company.name}</dd>
                  </div>
                  <div>
                    <dt>Workspace slug</dt>
                    <dd className="mono">{profile.company.slug}</dd>
                  </div>
                  <div>
                    <dt>Account role</dt>
                    <dd>{roleLabel(profile.role)}</dd>
                  </div>
                </dl>
              </aside>
            </div>
          </>
        ) : null}
      </div>
    </WorkspaceShell>
  );
}
