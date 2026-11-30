import React, { useState } from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { QuickTrackerModal } from '@/components/common/QuickTrackerModal';
import { SiapHiStorage } from '@/services/storage';
import type { UserProfile } from '@/types/siap-hi';

interface AppLayoutProps {
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const [quickTrackOpen, setQuickTrackOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile>(() => SiapHiStorage.getCurrentUser());

  const handleUserChange = (u: UserProfile) => {
    setCurrentUser(u);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground selection:bg-accent selection:text-accent-foreground">
      <Navbar
        onOpenQuickTrack={() => setQuickTrackOpen(true)}
        currentUser={currentUser}
        onUserChange={handleUserChange}
      />
      <main className="flex-1 w-full flex flex-col">
        {children}
      </main>
      <Footer />
      <QuickTrackerModal
        isOpen={quickTrackOpen}
        onClose={() => setQuickTrackOpen(false)}
      />
    </div>
  );
};
