import type { Metadata } from 'next';
import { AuthForm } from '../../components/auth-form';

export const metadata: Metadata = {
  title: 'Create account | ProductOS',
  description: 'Create a ProductOS account.',
};

export default function RegisterPage() {
  return (
    <main className="auth-shell">
      <aside className="auth-panel">
        <div className="auth-panel-inner">
          <p className="auth-panel-label">ProductOS</p>
          <h2>Build a reliable product record from the start.</h2>
          <p>
            Create your account to manage product lifecycle information in a structured,
            passport-ready format.
          </p>
          <ul className="auth-panel-list">
            <li>Product and nested component hierarchies</li>
            <li>Supplier and material traceability data</li>
            <li>Published passport snapshots with public links</li>
          </ul>
        </div>
      </aside>
      <AuthForm mode="register" />
    </main>
  );
}
