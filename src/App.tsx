import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import IntersectObserver from '@/components/common/IntersectObserver';
import { Toaster } from '@/components/ui/sonner';
import { AppLayout } from '@/components/layout/AppLayout';
import { hydrateStorage, refreshStorage, subscribeToDataChanges } from '@/services/storage';
import { routes } from './routes';

const App: React.FC = () => {
  const [ready, setReady] = useState(false);

  // Muat data dari server sebelum halaman dirender agar konsisten di semua browser.
  useEffect(() => {
    let active = true;
    hydrateStorage()
      .catch((error) => console.error('Gagal memuat data layanan dari server:', error))
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  // Sinkronkan ulang saat ada perubahan dari browser lain atau saat tab kembali aktif.
  useEffect(() => {
    if (!ready) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    const scheduleRefresh = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        void refreshStorage();
      }, 600);
    };

    const unsubscribe = subscribeToDataChanges(scheduleRefresh);
    const onFocus = () => scheduleRefresh();
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);

    return () => {
      if (timer) clearTimeout(timer);
      unsubscribe();
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus);
    };
  }, [ready]);

  if (!ready) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-background">
        <div className="w-10 h-10 rounded-full border-2 border-border border-t-accent animate-spin" />
        <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
          Memuat data layanan
        </p>
      </div>
    );
  }

  return (
    <Router>
      <IntersectObserver />
      <AppLayout>
        <Routes>
          {routes.map((route, index) => (
            <Route
              key={index}
              path={route.path}
              element={route.element}
            />
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
      <Toaster position="top-right" richColors />
    </Router>
  );
};

export default App;
