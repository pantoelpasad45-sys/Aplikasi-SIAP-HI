import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  FileText,
  Scale,
  MessageSquare,
  Search,
  Shield,
  ShieldCheck,
  User,
  Menu,
  Building2,
  FileCheck2,
  BarChart3,
  CheckCircle2,
  RotateCcw,
  Lock,
  LogOut,
  BookOpen,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { SiapHiStorage } from '@/services/storage';
import { BANGKA_LOGO_URL, BANGKA_LOGO_ALT } from '@/constants/brand';
import type { UserProfile, AdminAccount } from '@/types/siap-hi';
import { toast } from 'sonner';

interface NavbarProps {
  onOpenQuickTrack: () => void;
  currentUser: UserProfile;
  onUserChange: (user: UserProfile) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenQuickTrack,
  currentUser,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [adminSession, setAdminSession] = useState<AdminAccount | null>(null);

  useEffect(() => {
    setAdminSession(SiapHiStorage.getAdminSession());
  }, [location.pathname]);

  const handleAdminLogout = () => {
    SiapHiStorage.clearAdminSession();
    setAdminSession(null);
    toast.info('Sesi administrator telah keluar.');
    navigate('/admin/login');
  };

  // Nav links: Public users see only public services.
  // 'Meja Mediasi & Telaah' and 'Laporan & Statistik' are exclusively shown when logged in as administrator/officer.
  const publicLinks = [
    { label: 'Beranda', path: '/', icon: Building2 },
    { label: 'Layanan Pemohon', path: '/applicant-portal', icon: FileCheck2 },
    { label: 'Pelacakan Status', path: '/tracking', icon: Search },
    { label: 'Panduan', path: '/panduan', icon: BookOpen },
    { label: 'Konsultasi & FAQ', path: '/consultation', icon: MessageSquare },
  ];

  const officerLinks = [
    { label: 'Meja Mediasi & Telaah', path: '/officer-panel', icon: Shield },
    { label: 'Laporan & Statistik', path: '/reports', icon: BarChart3 },
  ];

  const navLinks = adminSession ? [...publicLinks, ...officerLinks] : publicLinks;

  return (
    <header className="app-navbar sticky top-0 z-40 w-full bg-background/95 backdrop-blur border-b border-border transition-colors">
      {/* Official Government Identification Masthead */}
      <div className="bg-primary text-primary-foreground text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-1">
          <div className="flex items-center space-x-2 tracking-wide font-sans">
            <span className="inline-block w-2 h-2 rounded-full bg-accent animate-pulse" />
            <span className="font-semibold uppercase tracking-wider">Pemerintah Kabupaten Bangka</span>
            <span className="text-primary-foreground/50 hidden md:inline">|</span>
            <span className="hidden md:inline font-normal text-primary-foreground/90">
              Dinas Tenaga Kerja, Perindustrian dan Perdagangan (Disnakerindag)
            </span>
          </div>
          <div className="flex items-center space-x-3 text-[11px] text-primary-foreground/80">
            <span>Sungailiat, Bangka Belitung</span>
            <span>•</span>
            <span>Layanan Terpadu Hubungan Industrial (SIAP-HI)</span>
          </div>
        </div>
      </div>

      {/* Main Nav Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & System Brand */}
          <Link to="/" className="flex items-center space-x-3 group min-w-0">
            <div className="h-11 md:h-14 aspect-[157/220] shrink-0 overflow-hidden rounded-md bg-white p-0.5 transition-transform group-hover:scale-[1.03]">
              <img
                src={BANGKA_LOGO_URL}
                alt={BANGKA_LOGO_ALT}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center space-x-2">
                <span className="font-display font-bold text-lg md:text-xl tracking-tight text-foreground truncate">
                  SIAP-HI BANGKA
                </span>
                <Badge variant="outline" className="text-[10px] uppercase font-mono tracking-widest hidden sm:inline-flex border-accent text-accent">
                  Official Portal
                </Badge>
              </div>
              <span className="text-xs text-muted-foreground truncate font-sans">
                Sistem Informasi Akses Pelayanan Hubungan Industrial
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center space-x-1">
            {navLinks.map((item) => {
              const active = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-3 py-2 text-xs font-medium rounded-md transition-colors flex items-center space-x-1.5 ${
                    active
                      ? 'bg-secondary text-foreground font-semibold shadow-xs'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                  }`}
                >
                  <item.icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Action Tools & User Profile Selector */}
          <div className="flex items-center space-x-2 shrink-0">
            {/* Quick Track Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={onOpenQuickTrack}
              className="text-xs border-border flex items-center space-x-1.5"
            >
              <Search className="w-3.5 h-3.5 text-accent" />
              <span className="hidden sm:inline">Track Ticket</span>
            </Button>

            {/* Admin Session / Login Button */}
            {adminSession ? (
              <Button
                variant="default"
                size="sm"
                onClick={() => navigate('/admin/dashboard')}
                className="text-xs bg-primary text-primary-foreground font-medium flex items-center space-x-1.5 shadow-xs"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-accent" />
                <span className="hidden sm:inline">Admin: {adminSession.username}</span>
                <span className="sm:hidden">Admin</span>
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/admin/login')}
                className="text-xs border-accent/40 text-accent hover:bg-accent/10 flex items-center space-x-1"
                title="Masuk Pengelola Sistem"
              >
                <Lock className="w-3 h-3" />
                <span className="hidden sm:inline">Login Admin</span>
              </Button>
            )}

            {/* Mobile Sheet Trigger */}
            <div className="xl:hidden">
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label="Buka Menu Navigasi" className="h-8 w-8">
                    <Menu className="w-5 h-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[300px] sm:w-[350px] p-0 flex flex-col bg-card">
                  <SheetHeader className="p-4 border-b border-border text-left">
                    <div className="h-12 aspect-[157/220] overflow-hidden rounded bg-white p-0.5 mb-2">
                      <img
                        src={BANGKA_LOGO_URL}
                        alt={BANGKA_LOGO_ALT}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <SheetTitle className="font-display text-lg">SIAP-HI Bangka</SheetTitle>
                    <p className="text-xs text-muted-foreground">
                      Dinas Tenaga Kerja, Perindustrian dan Perdagangan
                    </p>
                  </SheetHeader>
                  <div className="flex-1 overflow-y-auto py-3 px-2">
                    <div className="space-y-1">
                      {navLinks.map((item) => {
                        const active = location.pathname === item.path;
                        return (
                          <Link
                            key={item.path}
                            to={item.path}
                            onClick={() => setMobileMenuOpen(false)}
                            className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                              active
                                ? 'bg-secondary text-foreground font-semibold'
                                : 'text-muted-foreground hover:bg-muted/80'
                            }`}
                          >
                            <item.icon className="w-4 h-4 text-accent" />
                            <span>{item.label}</span>
                          </Link>
                        );
                      })}
                      <div className="pt-2 border-t border-border mt-2">
                        {adminSession ? (
                          <div className="space-y-1">
                            <Link
                              to="/admin/dashboard"
                              onClick={() => setMobileMenuOpen(false)}
                              className="flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm transition-colors text-accent bg-accent/10 font-semibold"
                            >
                              <ShieldCheck className="w-4 h-4 text-accent" />
                              <span>Panel Admin ({adminSession.username})</span>
                            </Link>
                            <button
                              type="button"
                              onClick={() => {
                                setMobileMenuOpen(false);
                                handleAdminLogout();
                              }}
                              className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm text-destructive hover:bg-destructive/10 text-left"
                            >
                              <LogOut className="w-4 h-4" />
                              <span>Keluar Sesi Admin</span>
                            </button>
                          </div>
                        ) : (
                          <Link
                            to="/admin/login"
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm transition-colors text-accent bg-accent/10 font-semibold"
                          >
                            <Lock className="w-4 h-4 text-accent" />
                            <span>Login Admin Sistem</span>
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="p-4 border-t border-border bg-muted/40">
                    <p className="text-xs text-muted-foreground font-medium">Pemerintah Kabupaten Bangka</p>
                    <p className="text-[11px] text-muted-foreground">Seksi Hubungan Industrial &amp; Syarat Kerja</p>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </div>

      {/* Decorative Signature Masthead Rule */}
      <div className="sig-masthead-rule w-full" />
    </header>
  );
};
