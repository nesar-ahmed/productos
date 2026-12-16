import type { Metadata } from 'next';
import { AuthForm } from '../../components/auth-form';

export const metadata: Metadata = {
  title: 'Sign in | ProductOS',
  description: 'Sign in to your ProductOS account.',
};

export default function LoginPage() {
  return (
    <main className="auth-shell">
      <aside className="auth-panel">
        <div className="auth-panel-inner">
          <p className="auth-panel-label">ProductOS</p>
          <h2>Product data that travels with every product.</h2>
          <p>
            Organize product structures, materials, suppliers and certifications, then publish clear
            digital product passports from one workspace.
          </p>
          <ul className="auth-panel-list">
            <li>Structured product and component records</li>
            <li>Supplier, material and certification context</li>
            <li>Snapshot-based digital product passports</li>
          </ul>
        </div>
      </aside>
      <AuthForm mode="login" />
    </main>
  );
}
