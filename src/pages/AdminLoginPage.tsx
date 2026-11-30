import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  KeyRound,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { SiapHiStorage } from '@/services/storage';
import { SIAP_HI_LOGO_URL, SIAP_HI_LOGO_ALT } from '@/constants/brand';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Check if remember me had stored username
    const remembered = SiapHiStorage.getRememberedAdmin();
    if (remembered) {
      setIdentifier(remembered);
      setRememberMe(true);
    }

    // Check if already logged in as admin
    const session = SiapHiStorage.getAdminSession();
    if (session) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [navigate]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!identifier.trim()) {
      setErrorMessage('Silakan masukkan NIP, Username, atau Email resmi Anda.');
      return;
    }
    if (!password) {
      setErrorMessage('Kata sandi wajib diisi.');
      return;
    }

    setIsLoading(true);

    setTimeout(async () => {
      const result = await SiapHiStorage.authenticateAdmin(identifier, password);
      setIsLoading(false);

      if (!result.success || !result.account) {
        setErrorMessage(result.error || 'Autentikasi gagal. Silakan periksa kembali data Anda.');
        toast.error(result.error || 'Gagal masuk');
        return;
      }

      SiapHiStorage.setAdminSession(result.account, rememberMe);
      toast.success(`Selamat datang, ${result.account.name}! Masuk sebagai ${result.account.role}.`);
      navigate('/admin/dashboard');
    }, 450);
  };

  return (
    <div className="auth-surface min-h-[85vh] flex flex-col justify-center items-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-6">
        {/* Civic Header Branding */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-white border border-border shadow-xs">
            <div className="h-12 aspect-[3049/1421] overflow-hidden">
              <img
                src={SIAP_HI_LOGO_URL}
                alt={SIAP_HI_LOGO_ALT}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-widest text-muted-foreground block">
              Pemerintah Kabupaten Bangka
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
              Konsol Petugas &amp; Admin SIAP-HI
            </h1>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
              Dinas Tenaga Kerja, Perindustrian dan Perdagangan • Pengelolaan Pelayanan Hubungan Industrial
            </p>
          </div>
        </div>

        {/* Login Card */}
        <Card className="border-border shadow-md">
          <CardHeader className="p-6 pb-4 border-b border-border space-y-1">
            <div className="flex items-center justify-between">
              <CardTitle className="font-display text-lg text-foreground">
                Masuk Sistem Pengelola
              </CardTitle>
              <Badge variant="outline" className="text-[10px] font-mono border-accent text-accent">
                Area Resmi Dinas
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Masukkan NIP pegawai, nama pengguna (username), atau email dinas aktif Anda.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-6 pt-5 space-y-4">
            {errorMessage && (
              <div className="p-3 rounded-md bg-destructive/10 border border-destructive/20 text-destructive text-xs flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              {/* Identifier Input */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-foreground">
                  NIP / Username / Email Dinas *
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    required
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Contoh: 19810315... atau superadmin"
                    className="pl-9 text-xs h-9 font-mono"
                    autoComplete="username"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold text-foreground">
                    Kata Sandi *
                  </Label>
                  <span className="text-[11px] text-muted-foreground">Min. 8 Karakter</span>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    required
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="pl-9 pr-9 text-xs h-9"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    title={showPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Me */}
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="remember"
                    checked={rememberMe}
                    onCheckedChange={(checked) => setRememberMe(!!checked)}
                  />
                  <label
                    htmlFor="remember"
                    className="text-xs text-muted-foreground font-normal cursor-pointer select-none"
                  >
                    Ingat NIP/Username pada peramban ini
                  </label>
                </div>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full text-xs h-10 font-medium bg-primary text-primary-foreground mt-2"
              >
                {isLoading ? (
                  <span>Memverifikasi Otorisasi...</span>
                ) : (
                  <>
                    <span>Masuk ke Panel Pengelola</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>

          <CardFooter className="p-4 bg-muted/30 border-t border-border flex flex-col sm:flex-row items-center justify-between text-xs text-muted-foreground gap-2">
            <div className="flex items-center space-x-1">
              <KeyRound className="w-3.5 h-3.5" />
              <span>Sesi terenkripsi &amp; terlindungi TLS 1.3</span>
            </div>
            <Link to="/" className="text-accent hover:underline font-medium">
              Kembali ke Portal Publik
            </Link>
          </CardFooter>
        </Card>

        {/* Security & Support notice */}
        <div className="text-center text-[11px] text-muted-foreground">
          Mengalami kendala otorisasi atau lupa kata sandi dinas?
          <br />
          Hubungi Subbag Umum &amp; Kepegawaian Disnakerindag Kab. Bangka di (0717) 92144.
        </div>
      </div>
    </div>
  );
};
