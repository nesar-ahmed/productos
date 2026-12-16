'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  ApiError,
  clearAccessToken,
  getAccessToken,
  getDashboard,
  getProfile,
  type DashboardActivity,
  type DashboardProduct,
  type DashboardResponse,
  type UserProfile,
} from '../lib/api';
import { ComponentsIcon, MaterialsIcon, PassportIcon, ProductsIcon, SuppliersIcon } from './icons';
import { WorkspaceShell } from './workspace-shell';

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return 'Unknown';
  }

  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

function formatTimeAgo(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return 'Unknown';
  }

  const diffMs = Math.max(0, Date.now() - date.getTime());
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) {
    return 'Just now';
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 1) {
    return `${minutes}m ago`;
  }
  const days = Math.floor(hours / 24);
  if (days < 1) {
    return `${hours}h ago`;
  }
  if (days < 30) {
    return `${days}d ago`;
  }
  return formatDateTime(value);
}

function formatEventType(eventType: string): string {
  const label = eventType.replace(/[._-]+/g, ' ').trim();
  return label.length > 0 ? label.charAt(0).toUpperCase() + label.slice(1) : 'Activity';
}

function activityTone(eventType: string): string {
  if (eventType.startsWith('passport')) {
    return 'passport';
  }
  if (eventType.startsWith('product')) {
    return 'product';
  }
  if (eventType.startsWith('component')) {
    return 'component';
  }
  return 'other';
}

function statusClass(status: DashboardProduct['status']): string {
  return `status-badge status-${status}`;
}

function recentProductsSubset(products: DashboardProduct[]): DashboardProduct[] {
  return products.slice(0, 5);
}

export function DashboardView() {
  const router = useRouter();
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let isActive = true;

    async function loadDashboard(): Promise<void> {
      if (!getAccessToken()) {
        router.replace('/login');
        return;
      }

      try {
        const [dashboardData, profileData] = await Promise.all([getDashboard(), getProfile()]);
        if (isActive) {
          setDashboard(dashboardData);
          setProfile(profileData);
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
            : 'Unable to load the dashboard. Please try again.',
        );
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadDashboard();

    return () => {
      isActive = false;
    };
  }, [reloadCount, router]);

  function handleRetry(): void {
    setIsLoading(true);
    setError(null);
    setReloadCount((count) => count + 1);
  }

  const company = dashboard?.company ?? profile?.company ?? null;
  const companyName = company?.name ?? 'Company workspace';
  const recentProducts = dashboard ? recentProductsSubset(dashboard.recentlyUpdatedProducts) : [];

  const stats = dashboard
    ? [
        {
          label: 'Total products',
          value: dashboard.stats.totalProducts,
          hint: 'Products in this workspace',
          icon: <ProductsIcon />,
          tone: 'teal',
        },
        {
          label: 'Total components',
          value: dashboard.stats.totalComponents,
          hint: 'Across all product structures',
          icon: <ComponentsIcon />,
          tone: 'blue',
        },
        {
          label: 'Total suppliers',
          value: dashboard.stats.totalSuppliers,
          hint: 'Supplier records',
          icon: <SuppliersIcon />,
          tone: 'amber',
        },
        {
          label: 'Total materials',
          value: dashboard.stats.totalMaterials,
          hint: 'Material definitions',
          icon: <MaterialsIcon />,
          tone: 'violet',
        },
        {
          label: 'Products with passports',
          value: dashboard.stats.productsWithPublishedPassports,
          hint: 'Published digital passports',
          icon: <PassportIcon />,
          tone: 'green',
        },
      ]
    : [];

  return (
    <WorkspaceShell activeItem="dashboard" profile={profile} companyName={companyName}>
      {isLoading && !dashboard ? (
        <div className="dashboard-loading" aria-live="polite" aria-label="Loading dashboard">
          <div className="stats-grid">
            {Array.from({ length: 5 }, (_, index) => (
              <div className="stat-card stat-card-skeleton" key={index}>
                <div className="skeleton skeleton-icon" />
                <div className="skeleton skeleton-line skeleton-line-sm" />
                <div className="skeleton skeleton-line skeleton-line-lg" />
              </div>
            ))}
          </div>
          <div className="panels-grid">
            <div className="panel skeleton-panel">
              <div className="skeleton skeleton-line skeleton-line-md" />
              <div className="skeleton skeleton-block" />
            </div>
            <div className="panel skeleton-panel">
              <div className="skeleton skeleton-line skeleton-line-md" />
              <div className="skeleton skeleton-block" />
            </div>
          </div>
        </div>
      ) : null}

      {!dashboard && error ? (
        <section className="panel dashboard-error" role="alert">
          <h2>Could not load dashboard</h2>
          <p>{error}</p>
          <button type="button" className="btn btn-primary" onClick={handleRetry}>
            Try again
          </button>
        </section>
      ) : null}

      {dashboard ? (
        <>
          <section className="stats-grid" aria-label="Company metrics">
            {stats.map((stat) => (
              <article className="stat-card" key={stat.label}>
                <div className={`stat-icon stat-icon-${stat.tone}`}>{stat.icon}</div>
                <p className="stat-label">{stat.label}</p>
                <p className="stat-value">{stat.value.toLocaleString('en')}</p>
                <p className="stat-hint">{stat.hint}</p>
              </article>
            ))}
          </section>

          <section className="panels-grid">
            <article className="panel">
              <div className="panel-header">
                <div>
                  <h2>Recently updated products</h2>
                  <p>Latest changes across the company product catalog.</p>
                </div>
                <span className="panel-count">
                  {dashboard.recentlyUpdatedProducts.length} shown
                </span>
              </div>

              {recentProducts.length === 0 ? (
                <div className="empty-state">
                  <h3>No products yet</h3>
                  <p>Products created for this company will appear here.</p>
                </div>
              ) : (
                <div className="table-scroll">
                  <table className="dashboard-table">
                    <thead>
                      <tr>
                        <th scope="col">Product</th>
                        <th scope="col">Category</th>
                        <th scope="col">Status</th>
                        <th scope="col">Updated</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentProducts.map((product) => (
                        <tr key={product.id}>
                          <td>
                            <div className="product-cell">
                              <strong>{product.name}</strong>
                              <span className="mono">{product.sku}</span>
                            </div>
                          </td>
                          <td>{product.category}</td>
                          <td>
                            <span className={statusClass(product.status)}>{product.status}</span>
                          </td>
                          <td>
                            <span className="table-time" title={formatDateTime(product.updatedAt)}>
                              {formatTimeAgo(product.updatedAt)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </article>

            <article className="panel">
              <div className="panel-header">
                <div>
                  <h2>Recent lifecycle activity</h2>
                  <p>Latest recorded changes for this company.</p>
                </div>
              </div>

              {dashboard.recentLifecycleActivity.length === 0 ? (
                <div className="empty-state">
                  <h3>No lifecycle activity</h3>
                  <p>Recorded product changes will appear here.</p>
                </div>
              ) : (
                <ul className="activity-list">
                  {dashboard.recentLifecycleActivity.map((event: DashboardActivity) => (
                    <li className="activity-item" key={event.id}>
                      <span
                        className={`activity-dot activity-dot-${activityTone(event.eventType)}`}
                        aria-hidden="true"
                      />
                      <div className="activity-body">
                        <div className="activity-meta">
                          <span className="activity-type">{formatEventType(event.eventType)}</span>
                          <span className="activity-time" title={formatDateTime(event.occurredAt)}>
                            {formatTimeAgo(event.occurredAt)}
                          </span>
                        </div>
                        <p>{event.description}</p>
                        <span className="activity-entity">{event.entityType}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          </section>
        </>
      ) : null}
    </WorkspaceShell>
  );
}
