import React from 'react';
import { AxisMark } from '@/components/layout/AxisMark';
import { Link } from 'react-router-dom';
import { Shield, Phone, Mail, MapPin, ExternalLink, Scale, CheckCircle2 } from 'lucide-react';
import { SIAP_HI_LOGO_URL, SIAP_HI_LOGO_ALT } from '@/constants/brand';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-card text-foreground border-t border-border mt-auto">
      <div className="sig-masthead-rule w-full" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Institutional Bio */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2.5">
              <div className="h-9 aspect-[3049/1421] shrink-0 overflow-hidden rounded bg-white">
                <img
                  src={SIAP_HI_LOGO_URL}
                  alt={SIAP_HI_LOGO_ALT}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h3 className="font-display font-bold text-base leading-tight">SIAP-HI Bangka</h3>
                <p className="text-xs text-muted-foreground">Pelayanan Hubungan Industrial Terpadu</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Sistem Informasi Akses Pelayanan Hubungan Industrial Dinas Tenaga Kerja, Perindustrian dan Perdagangan Kabupaten Bangka, Provinsi Kepulauan Bangka Belitung.
            </p>
            <div className="text-xs font-mono text-accent flex items-center space-x-1.5">
              <Shield className="w-3.5 h-3.5" />
              <span>Transparan • Akuntabel • Berkeadilan</span>
            </div>
          </div>

          {/* Core Services */}
          <div>
            <h4 className="font-display font-semibold text-sm mb-3">Layanan Utama (Core Services)</h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li>
                <Link to="/applicant-portal?tab=new-doc&type=PP" className="hover:text-foreground hover:underline">
                  Pendaftaran & Pengesahan Peraturan Perusahaan (PP)
                </Link>
              </li>
              <li>
                <Link to="/applicant-portal?tab=new-doc&type=PKB" className="hover:text-foreground hover:underline">
                  Pendaftaran Perjanjian Kerja Bersama (PKB)
                </Link>
              </li>
              <li>
                <Link to="/applicant-portal?tab=new-doc&type=LKS_BIPARTIT" className="hover:text-foreground hover:underline">
                  Pencatatan Lembaga Kerja Sama (LKS) Bipartit
                </Link>
              </li>
              <li>
                <Link to="/applicant-portal?tab=new-dispute" className="hover:text-foreground hover:underline">
                  Pelaporan Pengaduan Perselisihan Hubungan Industrial
                </Link>
              </li>
              <li>
                <Link to="/consultation" className="hover:text-foreground hover:underline">
                  Konsultasi Hukum & Norma Kerja Daring
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal Regulations & Basis */}
          <div>
            <h4 className="font-display font-semibold text-sm mb-3">Dasar Hukum & Regulasi</h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li className="flex items-center space-x-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0" />
                <span>UU No. 2 Tahun 2004 (PPHI)</span>
              </li>
              <li className="flex items-center space-x-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0" />
                <span>UU No. 13 Tahun 2003 jo. UU No. 6 Tahun 2023</span>
              </li>
              <li className="flex items-center space-x-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0" />
                <span>PP No. 35 &amp; 36 Tahun 2021 (PKWT, Waktu Kerja, PHK, Upah)</span>
              </li>
              <li className="flex items-center space-x-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0" />
                <span>Permenaker No. 28 Tahun 2014 (Tata Cara Pembuatan PP/PKB)</span>
              </li>
            </ul>
          </div>

          {/* Contact & Office Address */}
          <div>
            <h4 className="font-display font-semibold text-sm mb-3">Kantor Pelayanan &amp; Pengaduan</h4>
            <div className="space-y-2 text-xs text-muted-foreground">
              <div className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                <span>
                  Jl. Pemuda No. 12, Kel. Parit Padang, Kec. Sungailiat, Kabupaten Bangka, Kepulauan Bangka Belitung 33215
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="w-3.5 h-3.5 text-accent shrink-0" />
                <span>(0717) 92345 / 0812-7890-HI-BANGKA</span>
              </div>
              <div className="flex items-center space-x-2">
                <Mail className="w-3.5 h-3.5 text-accent shrink-0" />
                <span>disnakerindag@bangkakab.go.id</span>
              </div>
              <div className="pt-2">
                <span className="inline-block px-2.5 py-1 rounded bg-muted text-[11px] text-foreground font-mono">
                  Jam Kerja: Senin – Jumat 08.00 – 16.00 WIB
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-border pt-6">
          <AxisMark className="opacity-80" />
        </div>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-muted-foreground gap-2">
          <p>© 2026 Pemerintah Kabupaten Bangka. Hak Cipta Dilindungi Undang-Undang.</p>
          <div className="flex items-center space-x-4">
            <Link to="/tracking" className="hover:underline">Cek Status Tiket</Link>
            <span>•</span>
            <Link to="/reports" className="hover:underline">Rekapitulasi Layanan</Link>
            <span>•</span>
            <Link to="/consultation" className="hover:underline">Pusat Bantuan</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
