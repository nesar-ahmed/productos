'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { clearAccessToken, type UserProfile } from '../lib/api';
import {
  CertificationIcon,
  ChevronDownIcon,
  CollapseIcon,
  ComponentsIcon,
  DashboardIcon,
  ExpandIcon,
  LifecycleIcon,
  MaterialsIcon,
  PassportIcon,
  ProductsIcon,
  ProfileIcon,
  QrCodeIcon,
  SignOutIcon,
  SuppliersIcon,
} from './icons';

interface WorkspaceShellProps {
  activeItem: 'dashboard' | 'profile';
  profile: UserProfile | null;
  companyName: string;
  children: ReactNode;
}

interface StaticNavItemProps {
  label: string;
  icon: ReactNode;
}

const staticNavSections: Array<{
  title: string;
  items: Array<{ label: string; icon: ReactNode }>;
}> = [
  {
    title: 'Product data',
    items: [
      { label: 'Products', icon: <ProductsIcon /> },
      { label: 'Components', icon: <ComponentsIcon /> },
      { label: 'Suppliers', icon: <SuppliersIcon /> },
      { label: 'Materials', icon: <MaterialsIcon /> },
      { label: 'Certifications', icon: <CertificationIcon /> },
    ],
  },
  {
    title: 'Lifecycle',
    items: [{ label: 'Lifecycle history', icon: <LifecycleIcon /> }],
  },
  {
    title: 'Passports',
    items: [
      { label: 'Passports', icon: <PassportIcon /> },
      { label: 'QR codes', icon: <QrCodeIcon /> },
    ],
  },
];

function StaticNavItem({ label, icon }: StaticNavItemProps) {
  return (
    <div
      className="sidebar-link sidebar-link-static"
      aria-disabled="true"
      data-tooltip={`${label} — coming soon`}
    >
      {icon}
      <span className="sidebar-label">{label}</span>
      <span className="sidebar-soon">Soon</span>
    </div>
  );
}

export function WorkspaceShell({
  activeItem,
  profile,
  companyName,
  children,
}: WorkspaceShellProps) {
  const router = useRouter();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isAccountMenuOpen) {
      return;
    }

    function handlePointerDown(event: MouseEvent): void {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target as Node)) {
        setIsAccountMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        setIsAccountMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAccountMenuOpen]);

  function handleSignOut(): void {
    setIsAccountMenuOpen(false);
    clearAccessToken();
    router.replace('/login');
  }

  const pageTitle = activeItem === 'dashboard' ? 'Dashboard' : 'Profile';

  return (
    <div className={`dashboard-shell${isSidebarCollapsed ? ' sidebar-collapsed' : ''}`}>
      <aside className="sidebar" aria-label="Dashboard navigation">
        <Link
          href="/dashboard"
          className="sidebar-brand"
          aria-label="ProductOS dashboard"
          data-tooltip="ProductOS"
        >
          <span className="brand-mark" aria-hidden="true">
            P
          </span>
          <span className="sidebar-brand-text">
            <strong>ProductOS</strong>
            <small>{companyName}</small>
          </span>
        </Link>

        <nav className="sidebar-nav" aria-label="Main navigation">
          <span className="sidebar-section-label">Overview</span>
          <Link
            href="/dashboard"
            className={`sidebar-link${activeItem === 'dashboard' ? ' is-active' : ''}`}
            aria-current={activeItem === 'dashboard' ? 'page' : undefined}
            aria-label="Dashboard"
            data-tooltip="Dashboard"
          >
            <DashboardIcon />
            <span className="sidebar-label">Dashboard</span>
          </Link>

          {staticNavSections.map((section) => (
            <div className="sidebar-section" key={section.title}>
              <span className="sidebar-section-label">{section.title}</span>
              {section.items.map((item) => (
                <StaticNavItem key={item.label} label={item.label} icon={item.icon} />
              ))}
            </div>
          ))}

          <span className="sidebar-section-label">Account</span>
          <Link
            href="/profile"
            className={`sidebar-link${activeItem === 'profile' ? ' is-active' : ''}`}
            aria-current={activeItem === 'profile' ? 'page' : undefined}
            aria-label="Profile"
            data-tooltip="Profile"
          >
            <ProfileIcon />
            <span className="sidebar-label">Profile</span>
          </Link>
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-toggle"
            onClick={() => setIsSidebarCollapsed((collapsed) => !collapsed)}
            aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!isSidebarCollapsed}
            data-tooltip={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isSidebarCollapsed ? <ExpandIcon /> : <CollapseIcon />}
            <span className="sidebar-label">
              {isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            </span>
          </button>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="topbar">
          <div className="topbar-breadcrumb" aria-label="Current page">
            <strong>{pageTitle}</strong>
          </div>

          <div className="topbar-actions">
            {profile ? (
              <div className="account-menu" ref={accountMenuRef}>
                <button
                  type="button"
                  className="account-menu-trigger"
                  onClick={() => setIsAccountMenuOpen((open) => !open)}
                  aria-haspopup="menu"
                  aria-expanded={isAccountMenuOpen}
                  aria-label="Account menu"
                >
                  <ProfileIcon className="account-menu-user-icon" />
                  <span className="account-menu-name">{profile.name}</span>
                  <ChevronDownIcon
                    className={`account-menu-caret${isAccountMenuOpen ? ' is-open' : ''}`}
                  />
                </button>

                {isAccountMenuOpen ? (
                  <div className="account-menu-dropdown" role="menu" aria-label="Account options">
                    <Link
                      href="/dashboard"
                      role="menuitem"
                      className="account-menu-item"
                      onClick={() => setIsAccountMenuOpen(false)}
                    >
                      <DashboardIcon />
                      <span>Dashboard</span>
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      className="account-menu-item account-menu-item-danger"
                      onClick={handleSignOut}
                    >
                      <SignOutIcon />
                      <span>Logout</span>
                    </button>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </header>

        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}
