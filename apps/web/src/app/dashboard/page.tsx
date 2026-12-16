import type { Metadata } from 'next';
import { DashboardView } from '../../components/dashboard-view';

export const metadata: Metadata = {
  title: 'Dashboard | ProductOS',
  description: 'Company-scoped ProductOS dashboard.',
};

export default function DashboardPage() {
  return <DashboardView />;
}
