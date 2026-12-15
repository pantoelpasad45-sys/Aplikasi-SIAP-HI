import type { ReactNode } from 'react';
import { LandingPage } from './pages/LandingPage';
import { ApplicantPortalPage } from './pages/ApplicantPortalPage';
import { OfficerDashboardPage } from './pages/OfficerDashboardPage';
import { TrackingPage } from './pages/TrackingPage';
import { ConsultationPage } from './pages/ConsultationPage';
import { GuidePage } from './pages/GuidePage';
import { ReportsPage } from './pages/ReportsPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

export interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
  public?: boolean;
}

export const routes: RouteConfig[] = [
  {
    name: 'Beranda SIAP-HI',
    path: '/',
    element: <LandingPage />,
    public: true,
  },
  {
    name: 'Portal Pemohon',
    path: '/applicant-portal',
    element: <ApplicantPortalPage />,
    public: true,
  },
  {
    name: 'Panel Petugas & Mediator',
    path: '/officer-panel',
    element: <OfficerDashboardPage />,
    public: true,
  },
  {
    name: 'Pelacakan Status Berkas',
    path: '/tracking',
    element: <TrackingPage />,
    public: true,
  },
  {
    name: 'Panduan Penggunaan',
    path: '/panduan',
    element: <GuidePage />,
    public: true,
  },
  {
    name: 'Konsultasi & FAQ',
    path: '/consultation',
    element: <ConsultationPage />,
    public: true,
  },
  {
    name: 'Rekapitulasi & Laporan',
    path: '/reports',
    element: <ReportsPage />,
    public: true,
  },
  {
    name: 'Login Pengelola Sistem',
    path: '/admin/login',
    element: <AdminLoginPage />,
    public: true,
  },
  {
    name: 'Manajemen Data Layanan Admin',
    path: '/admin/dashboard',
    element: <AdminDashboardPage />,
    public: false,
  },
];


