import type { Metadata } from 'next';
import { ProfileView } from '../../components/profile-view';

export const metadata: Metadata = {
  title: 'Profile | ProductOS',
  description: 'View your ProductOS account profile.',
};

export default function ProfilePage() {
  return <ProfileView />;
}
