import React from 'react';
import ClinicalPortal from './ClinicalPortal';

interface KaderDashboardProps {
  user: any;
  profile: any;
  onLogout: () => void;
}

export default function KaderDashboard({ user, profile, onLogout }: KaderDashboardProps) {
  return <ClinicalPortal user={user} role="kader" profile={profile} onLogout={onLogout} />;
}
