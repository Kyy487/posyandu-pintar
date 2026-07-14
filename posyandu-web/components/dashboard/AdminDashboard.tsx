import React from 'react';
import ClinicalPortal from './ClinicalPortal';

interface AdminDashboardProps {
  user: any;
  profile: any;
  onLogout: () => void;
}

export default function AdminDashboard({ user, profile, onLogout }: AdminDashboardProps) {
  return <ClinicalPortal user={user} role="super_admin" profile={profile} onLogout={onLogout} />;
}
