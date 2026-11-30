import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  FileCheck2,
  Scale,
  MessageSquare,
  Search,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldCheck,
  Building2,
  Users2,
  BadgeAlert,
  HelpCircle,
  PhoneCall,
  MapPin,
  ChevronRight,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { SiapHiStorage } from '@/services/storage';
import { SectionHeading } from '@/components/layout/SectionHeading';
import { AxisMark } from '@/components/layout/AxisMark';
import { SIAP_HI_LOGO_URL, SIAP_HI_LOGO_ALT } from '@/constants/brand';

export const LandingPage: React.FC = () => {
  const [searchTicket, setSearchTicket] = useState('');
  const navigate = useNavigate();

  const docs = (SiapHiStorage.getDocuments() || []).filter(Boolean);
  const disputes = (SiapHiStorage.getDisputes() || []).filter(Boolean);
  const consultations = (SiapHiStorage.getConsultations() || []).filter(Boolean);

  const approvedDocsCount = docs.filter((d) => d?.status === 'APPROVED').length;
  const activeDisputesCount = disputes.filter(
    (d) => d?.status === 'IN_MEDIATION' || d?.status === 'SCHEDULED_MEDIATION' || d?.status === 'SUBMITTED'
  ).length;
  const resolvedCount = disputes.filter(
    (d) => d?.status === 'RECOMMENDATION_ISSUED' || d?.status === 'COMPLETED'
  ).length;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTicket.trim()) {
      navigate(`/tracking?ticket=${encodeURIComponent(searchTicket.trim())}`);
    }
  };

  return (
    <div className="w-full space-y-16 pb-16">
      {/* Editorial Hero Section */}
      <section className="hero-surface relative border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 md:pt-14 md:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: editorial copy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-card/80 backdrop-blur border border-border text-[11px] sm:text-xs font-semibold tracking-wide text-accent shadow-sm">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Portal Resmi Disnakerindag Kabupaten Bangka</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-[3.35rem] text-foreground font-bold tracking-tight leading-[1.08] text-balance">
                Sistem Informasi Akses Pelayanan{' '}
                <span className="text-accent">Hubungan Industrial</span>
              </h1>

              <p className="text-sm sm:text-base md:text-lg text-muted-foreground max-w-2xl leading-relaxed text-pretty">
                Layanan Digital SIAP HI untuk Pengesahan PP, Pendaftaran PKB, Pendaftaran/Pencatatan PKWT serta Pengajuan Pengaduan Perselisihan Ketenagakerjaan di Kabupaten Bangka.
              </p>

              {/* Action CTAs */}
              <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                <Button asChild size="lg" className="bg-primary text-primary-foreground font-medium shadow-sm">
                  <Link to="/applicant-portal?tab=new-doc">
                    <FileText className="w-4 h-4 mr-2" />
                    Daftar Dokumen (PP / PKB / LKS / PKWT)
                  </Link>
                </Button>
                <Button asChild size="lg" variant="secondary" className="border border-border">
                  <Link to="/applicant-portal?tab=new-dispute">
                    <Scale className="w-4 h-4 mr-2 text-accent" />
                    Lapor Perselisihan
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link to="/consultation">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Konsultasi
                  </Link>
                </Button>
              </div>

              {/* Trust markers */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-[11px] sm:text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-accent" />
                  Gratis tanpa biaya
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-accent" />
                  Nomor tiket otomatis
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-accent" />
                  QR Code validasi resmi
                </span>
              </div>
            </div>

            {/* Right: emblem + quick tracking */}
            <div className="lg:col-span-5">
              <div className="panel-elevated p-5 sm:p-6 space-y-5">
                <div className="aspect-[3049/1421] w-full overflow-hidden rounded-lg bg-white ring-1 ring-border/60">
                  <img
                    src={SIAP_HI_LOGO_URL}
                    alt={SIAP_HI_LOGO_ALT}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="space-y-1">
                  <h2 className="font-display font-bold text-base text-foreground">
                    Lacak Berkas &amp; Status Pengaduan
                  </h2>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Masukkan nomor registrasi untuk melihat progres verifikasi atau jadwal sidang mediasi.
                  </p>
                </div>

                <form onSubmit={handleSearchSubmit} className="space-y-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      value={searchTicket}
                      onChange={(e) => setSearchTicket(e.target.value)}
                      placeholder="Nomor Tiket / Nama Perusahaan"
                      className="pl-9 text-sm h-11"
                    />
                  </div>
                  <Button type="submit" className="w-full h-11 bg-primary text-primary-foreground font-medium">
                    Periksa Status
                  </Button>
                </form>
              </div>
            </div>
          </div>

          <div className="mt-10 border-t border-border/70 pt-6">
            <AxisMark />
          </div>
        </div>
      </section>

      {/* Real-time KPI Statistics Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="ed-card p-5 border border-border hover:border-accent/40">
            <div className="flex items-center justify-between text-muted-foreground text-[11px] uppercase tracking-wider font-mono">
              <span>Total Dokumen</span>
              <FileText className="w-4 h-4 text-accent" />
            </div>
            <span className="stat-rule mt-3" />
            <div className="mt-2 font-display text-3xl font-bold text-foreground tabular-nums">
              {docs.length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">PP, PKB &amp; LKS Bipartit terdaftar</p>
          </div>

          <div className="ed-card p-5 border border-border hover:border-accent/40">
            <div className="flex items-center justify-between text-muted-foreground text-[11px] uppercase tracking-wider font-mono">
              <span>Dokumen Disahkan</span>
              <CheckCircle2 className="w-4 h-4 text-accent" />
            </div>
            <span className="stat-rule mt-3" />
            <div className="mt-2 font-display text-3xl font-bold text-foreground tabular-nums">
              {approvedDocsCount}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Memiliki SK Pengesahan Resmi</p>
          </div>

          <div className="ed-card p-5 border border-border hover:border-accent/40">
            <div className="flex items-center justify-between text-muted-foreground text-[11px] uppercase tracking-wider font-mono">
              <span>Kasus Mediasi</span>
              <Scale className="w-4 h-4 text-accent" />
            </div>
            <span className="stat-rule mt-3" />
            <div className="mt-2 font-display text-3xl font-bold text-foreground tabular-nums">
              {disputes.length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {activeDisputesCount} kasus dalam proses penanganan
            </p>
          </div>

          <div className="ed-card p-5 border border-border hover:border-accent/40">
            <div className="flex items-center justify-between text-muted-foreground text-[11px] uppercase tracking-wider font-mono">
              <span>Konsultasi Terjawab</span>
              <MessageSquare className="w-4 h-4 text-accent" />
            </div>
            <span className="stat-rule mt-3" />
            <div className="mt-2 font-display text-3xl font-bold text-foreground tabular-nums">
              {consultations.filter((c) => c.status === 'ANSWERED').length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Respon cepat mediator Disnaker</p>
          </div>
        </div>
      </section>

      {/* Main Service Directory (Katalog Pelayanan) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <SectionHeading
          eyebrow="Layanan Utama"
          title="Layanan Hubungan Industrial Terpadu Kabupaten Bangka"
          description="Sesuai amanat Undang-Undang Ketenagakerjaan untuk mewujudkan iklim kerja kondusif, harmonis, dinamis, dan berkeadilan bagi pekerja maupun pengusaha."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: Peraturan Perusahaan */}
          <div className="ed-card card-accent-top group border border-border p-6 flex flex-col justify-between hover:border-accent/40">
            <span className="absolute right-5 top-4 font-mono text-[11px] tracking-[0.2em] text-muted-foreground/50">01</span>
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center text-accent">
                <FileText className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <Badge variant="outline" className="text-[10px] font-mono mb-1">Pasal 108 UU Ketenagakerjaan</Badge>
                <h3 className="font-display font-bold text-lg text-foreground">
                  Pendaftaran &amp; Pengesahan Peraturan Perusahaan (PP)
                </h3>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Wajib bagi setiap perusahaan yang mempekerjakan 10 orang pekerja atau lebih. Memuat syarat kerja, hak &amp; kewajiban, tata tertib, serta jangka waktu berlaku maksimal 2 tahun.
              </p>
              <ul className="text-xs space-y-1 text-muted-foreground pt-2 border-t border-border/60">
                <li className="flex items-center space-x-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0" />
                  <span>Draf Naskah PP dalam format digital</span>
                </li>
                <li className="flex items-center space-x-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0" />
                  <span>Bukti saran &amp; pertimbangan wakil pekerja</span>
                </li>
                <li className="flex items-center space-x-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0" />
                  <span>Penerbitan SK Pengesahan resmi Disnaker</span>
                </li>
              </ul>
            </div>
            <div className="mt-6 pt-4 border-t border-border">
              <Button asChild variant="outline" className="w-full text-xs justify-between group">
                <Link to="/applicant-portal?tab=new-doc&type=PP">
                  <span>Mulai Ajukan PP</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Card 2: Pencatatan & Pendaftaran PKWT (BARU) */}
          <div className="ed-card card-accent-top group border border-border p-6 flex flex-col justify-between bg-card relative overflow-hidden ring-1 ring-accent/20">
            <span className="absolute right-5 top-4 font-mono text-[11px] tracking-[0.2em] text-muted-foreground/50">02</span>
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-lg bg-accent/15 flex items-center justify-center text-accent">
                <FileCheck2 className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <Badge variant="default" className="text-[10px] font-mono mb-1 bg-accent text-accent-foreground">
                  PP No. 35 Tahun 2021
                </Badge>
                <h3 className="font-display font-bold text-lg text-foreground">
                  Pencatatan &amp; Pendaftaran PKWT Online
                </h3>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Pencatatan naskah Perjanjian Kerja Waktu Tertentu (PKWT) oleh pengusaha maksimal 3 hari kerja sejak penandatanganan. Memastikan perlindungan kompensasi &amp; hak pekerja kontrak.
              </p>
              <ul className="text-xs space-y-1 text-muted-foreground pt-2 border-t border-border/60">
                <li className="flex items-center space-x-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0" />
                  <span>Naskah Kontrak PKWT bermeterai</span>
                </li>
                <li className="flex items-center space-x-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0" />
                  <span>Rincian data pekerja L/P &amp; jangka waktu</span>
                </li>
                <li className="flex items-center space-x-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0" />
                  <span>Bukti Pencatatan resmi ber-Barcode Disnaker</span>
                </li>
              </ul>
            </div>
            <div className="mt-6 pt-4 border-t border-border">
              <Button asChild className="w-full text-xs justify-between group bg-primary text-primary-foreground">
                <Link to="/applicant-portal?tab=new-doc&type=PKWT">
                  <span>Daftar PKWT Online</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Card 3: PKB & LKS Bipartit */}
          <div className="ed-card card-accent-top group border border-border p-6 flex flex-col justify-between hover:border-accent/40">
            <span className="absolute right-5 top-4 font-mono text-[11px] tracking-[0.2em] text-muted-foreground/50">03</span>
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center text-accent">
                <Users2 className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <Badge variant="outline" className="text-[10px] font-mono mb-1">Kolektif &amp; Bipartit</Badge>
                <h3 className="font-display font-bold text-lg text-foreground">
                  Pendaftaran PKB &amp; Pencatatan LKS Bipartit
                </h3>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Pencatatan naskah Perjanjian Kerja Bersama hasil perundingan serikat pekerja dengan pengusaha, serta pencatatan kepengurusan forum komunikasi ketenagakerjaan internal (LKS Bipartit).
              </p>
              <ul className="text-xs space-y-1 text-muted-foreground pt-2 border-t border-border/60">
                <li className="flex items-center space-x-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0" />
                  <span>Naskah PKB bermeterai &amp; berita acara</span>
                </li>
                <li className="flex items-center space-x-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0" />
                  <span>SK Pencatatan Serikat Pekerja resmi</span>
                </li>
                <li className="flex items-center space-x-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0" />
                  <span>Struktur Kepengurusan LKS Bipartit</span>
                </li>
              </ul>
            </div>
            <div className="mt-6 pt-4 border-t border-border">
              <Button asChild variant="outline" className="w-full text-xs justify-between group">
                <Link to="/applicant-portal?tab=new-doc&type=PKB">
                  <span>Daftar PKB / LKS</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Card 4: Penyelesaian Perselisihan */}
          <div className="ed-card card-accent-top group border border-border p-6 flex flex-col justify-between hover:border-accent/40">
            <span className="absolute right-5 top-4 font-mono text-[11px] tracking-[0.2em] text-muted-foreground/50">04</span>
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center text-accent">
                <Scale className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <Badge variant="outline" className="text-[10px] font-mono mb-1">UU No. 2 Tahun 2004</Badge>
                <h3 className="font-display font-bold text-lg text-foreground">
                  Mediasi Perselisihan Hubungan Industrial
                </h3>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Fasilitasi penyelesaian perselisihan hak (upah/lembur/BPJS), kepentingan, pemutusan hubungan kerja (PHK/pesangon), dan perselisihan antar serikat pekerja oleh Mediator Hubungan Industrial resmi.
              </p>
              <ul className="text-xs space-y-1 text-muted-foreground pt-2 border-t border-border/60">
                <li className="flex items-center space-x-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0" />
                  <span>Wajib lampirkan risalah bipartit yang gagal</span>
                </li>
                <li className="flex items-center space-x-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0" />
                  <span>Penjadwalan sidang klarifikasi &amp; mediasi</span>
                </li>
                <li className="flex items-center space-x-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-accent shrink-0" />
                  <span>Penerbitan Perjanjian Bersama / Anjuran</span>
                </li>
              </ul>
            </div>
            <div className="mt-6 pt-4 border-t border-border">
              <Button asChild variant="outline" className="w-full text-xs justify-between group">
                <Link to="/applicant-portal?tab=new-dispute">
                  <span>Buat Laporan Pengaduan</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Service Workflow & Flowchart */}
      <section className="band-muted py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-8">
          <SectionHeading
            align="center"
            eyebrow="Alur Layanan"
            title="Alur Pelayanan Digital SIAP-HI Bangka"
            description="Prosedur terstandar pelayanan hubungan industrial dari pengajuan daring hingga penerbitan produk hukum resmi."
          />

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
            <div className="hidden md:block absolute left-[12%] right-[12%] top-[2.35rem] h-px bg-border" aria-hidden="true" />
            <div className="bg-card p-5 rounded-lg border border-border space-y-2 relative transition-all duration-300 hover:-translate-y-1 hover:shadow-md hover:border-accent/40">
              <div className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-xs font-mono ring-4 ring-accent/10">
                01
              </div>
              <h4 className="font-display font-bold text-sm text-foreground">Pengajuan Berkas Daring</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Pemohon mengisi formulir digital dan mengunggah berkas persyaratan (Draf PP/PKB atau Risalah Bipartit) melalui portal SIAP-HI.
              </p>
              <div className="text-[11px] font-mono text-accent pt-1">Otomatis Terbit Nomor Tiket</div>
            </div>

            <div className="bg-card p-5 rounded-lg border border-border space-y-2 relative transition-all duration-300 hover:-translate-y-1 hover:shadow-md hover:border-accent/40">
              <div className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-xs font-mono ring-4 ring-accent/10">
                02
              </div>
              <h4 className="font-display font-bold text-sm text-foreground">Telaah &amp; Verifikasi Hukum</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Petugas pemeriksa meneliti kesesuaian klausul dengan norma kerja daerah &amp; undang-undang. Jika ada kekurangan, diterbitkan catatan revisi.
              </p>
              <div className="text-[11px] font-mono text-accent pt-1">Maks. 3 Hari Kerja</div>
            </div>

            <div className="bg-card p-5 rounded-lg border border-border space-y-2 relative transition-all duration-300 hover:-translate-y-1 hover:shadow-md hover:border-accent/40">
              <div className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-xs font-mono ring-4 ring-accent/10">
                03
              </div>
              <h4 className="font-display font-bold text-sm text-foreground">Klarifikasi &amp; Mediasi</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Untuk kasus perselisihan, Mediator menjadwalkan sidang mediasi tatap muka di Kantor Disnakerindag Bangka untuk mencari kesepakatan damai.
              </p>
              <div className="text-[11px] font-mono text-accent pt-1">Panggilan Resmi Terjadwal</div>
            </div>

            <div className="bg-card p-5 rounded-lg border border-border space-y-2 relative transition-all duration-300 hover:-translate-y-1 hover:shadow-md hover:border-accent/40">
              <div className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-xs font-mono ring-4 ring-accent/10">
                04
              </div>
              <h4 className="font-display font-bold text-sm text-foreground">Penerbitan Produk Hukum</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Penerbitan Surat Keputusan Pengesahan PP/PKB bertanda tangan elektronik atau penerbitan Anjuran Tertulis Mediator Hubungan Industrial.
              </p>
              <div className="text-[11px] font-mono text-accent pt-1">Dilengkapi QR Code Validasi</div>
            </div>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions (FAQ) */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="space-y-4">
          <SectionHeading
            align="center"
            eyebrow="Pertanyaan Umum"
            title="Tanya Jawab Seputar Layanan Hubungan Industrial"
            description="Panduan praktis bagi pekerja, serikat buruh, dan perusahaan di Kabupaten Bangka."
          />
          <div className="ornament-divider mx-auto max-w-xs">
            <span />
          </div>
        </div>

        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="item-1">
            <AccordionTrigger className="text-left font-display font-semibold text-sm">
              Apakah perusahaan di Kabupaten Bangka wajib memiliki Peraturan Perusahaan (PP)?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-muted-foreground leading-relaxed">
              Ya, berdasarkan Pasal 108 UU No. 13 Tahun 2003 tentang Ketenagakerjaan, pengusaha yang mempekerjakan sekurang-kurangnya 10 (sepuluh) orang pekerja/buruh wajib membuat Peraturan Perusahaan yang mulai berlaku setelah disahkan oleh Kepala Dinas yang membidangi ketenagakerjaan setempat (Disnakerindag Kabupaten Bangka).
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-2">
            <AccordionTrigger className="text-left font-display font-semibold text-sm">
              Mengapa pengaduan perselisihan wajib melampirkan bukti perundingan bipartit?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-muted-foreground leading-relaxed">
              Berdasarkan Pasal 3 ayat (1) dan Pasal 4 UU No. 2 Tahun 2004, perselisihan hubungan industrial wajib diupayakan terlebih dahulu penyelesaiannya melalui perundingan bipartit secara musyawarah untuk mufakat antara pengusaha dan pekerja/serikat pekerja. Apabila perundingan bipartit gagal atau salah satu pihak menolak berunding selama 30 hari, perselisihan baru dapat dicatatkan ke Dinas Tenaga Kerja dengan melampirkan risalah bipartit.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-3">
            <AccordionTrigger className="text-left font-display font-semibold text-sm">
              Apakah ada biaya (retribusi) dalam pengajuan layanan di SIAP-HI?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-muted-foreground leading-relaxed">
              Seluruh proses pelayanan hubungan industrial di Disnakerindag Kabupaten Bangka, mulai dari pendaftaran PP/PKB, pencatatan LKS Bipartit, mediasi perselisihan, hingga konsultasi ketenagakerjaan diberikan secara <strong>GRATIS (Rp 0,- / Bebas Biaya)</strong> tanpa pungutan liar.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-4">
            <AccordionTrigger className="text-left font-display font-semibold text-sm">
              Bagaimana cara memverifikasi keaslian Surat Keputusan Pengesahan PP/PKB?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-muted-foreground leading-relaxed">
              Setiap dokumen pengesahan resmi yang diterbitkan melalui SIAP-HI dilengkapi dengan QR Code validasi digital. Anda atau pihak perbankan/mitra usaha dapat memindai QR Code tersebut secara langsung untuk melihat rekam jejak pengesahan pada pangkalan data resmi Disnakerindag Kabupaten Bangka.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>

      {/* Direct Contact Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="banner-deep text-primary-foreground rounded-md p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6 border border-primary/20">
          <div className="space-y-2 text-center md:text-left">
            <h3 className="font-display text-xl sm:text-2xl font-bold">
              Butuh Pendampingan atau Klarifikasi Aturan Ketenagakerjaan?
            </h3>
            <p className="text-xs sm:text-sm text-primary-foreground/80 max-w-xl">
              Tim Mediator Hubungan Industrial Disnakerindag Kabupaten Bangka siap memberikan penjelasan dan fasilitasi konsultasi norma kerja di kantor maupun daring.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Button asChild variant="secondary" className="font-medium text-xs">
              <Link to="/consultation">
                <MessageSquare className="w-3.5 h-3.5 mr-1.5" />
                Kirim Pertanyaan
              </Link>
            </Button>
            <Button
              variant="outline"
              className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 text-xs"
              onClick={() => alert('Call Center Disnakerindag Bangka: (0717) 92345')}
            >
              <PhoneCall className="w-3.5 h-3.5 mr-1.5" />
              (0717) 92345
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};
