import React from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Printer,
  Users,
  ShieldCheck,
  Settings2,
  FileText,
  Upload,
  Hash,
  Search,
  ClipboardCheck,
  CalendarClock,
  FileCheck2,
  Database,
  BarChart3,
  Gauge,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Phone,
  Mail,
  MapPin,
  Lightbulb,
  HelpCircle,
  type LucideIcon,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

interface GuideStep {
  title: string;
  description: string;
  tip?: string;
  icon: LucideIcon;
}

interface RoleGuide {
  id: string;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  intro: string;
  steps: GuideStep[];
}

const ROLE_GUIDES: RoleGuide[] = [
  {
    id: 'pemohon',
    label: 'Pemohon, Perusahaan & Masyarakat',
    shortLabel: 'Pemohon',
    icon: Users,
    intro:
      'Panduan bagi pekerja, serikat pekerja, perwakilan perusahaan, dan masyarakat umum yang akan mengajukan layanan hubungan industrial secara daring.',
    steps: [
      {
        title: 'Siapkan Akun & Berkas Persyaratan',
        description:
          'Siapkan identitas pemohon (nama, email, nomor telepon) serta berkas persyaratan dalam format PDF, DOCX, JPG, atau PNG. Setiap berkas maksimal 2,5 MB agar proses unggah berjalan lancar.',
        tip: 'Pastikan hasil pindai dokumen terbaca jelas dan tidak terpotong.',
        icon: FileText,
      },
      {
        title: 'Pilih Jenis Layanan',
        description:
          'Buka menu Layanan Pemohon, lalu pilih kartu layanan yang sesuai: Pengesahan Peraturan Perusahaan (PP), Pendaftaran PKWT Online, Mediasi Perselisihan Hubungan Industrial, atau Konsultasi Ketenagakerjaan.',
        icon: ClipboardCheck,
      },
      {
        title: 'Isi Formulir & Unggah Berkas',
        description:
          'Lengkapi data perusahaan atau pihak yang bersengketa, sektor industri, dan kecamatan. Unggah berkas persyaratan — nama dan ukuran berkas akan tampil otomatis dan masih dapat diganti sebelum dikirim.',
        tip: 'Kolom bertanda wajib harus terisi; formulir tidak dapat dikirim jika berkas wajib belum dilampirkan.',
        icon: Upload,
      },
      {
        title: 'Kirim & Catat Nomor Registrasi',
        description:
          'Setelah formulir dikirim, sistem menerbitkan nomor registrasi unik, misalnya REG-2026-PP-0024 untuk dokumen atau DISP-2026-HI-0012 untuk perselisihan. Nomor ini menjadi kunci pelacakan status.',
        icon: Hash,
      },
      {
        title: 'Cetak Bukti Tanda Terima',
        description:
          'Pada dialog keberhasilan pengiriman, gunakan tombol Cetak Bukti Tanda Terima untuk mencetak atau menyimpan bukti resmi berukuran A4 yang dilengkapi kop dinas dan QR Code verifikasi.',
        icon: Printer,
      },
      {
        title: 'Pantau Progres & Lengkapi Revisi',
        description:
          'Pantau tahapan layanan melalui menu Pelacakan Status. Apabila status berkas menjadi Perlu Perbaikan Berkas, buka Portal Pemohon untuk mengunggah dokumen pengganti sesuai catatan petugas.',
        tip: 'Simpan nomor registrasi dan bukti tanda terima hingga dokumen resmi diterbitkan.',
        icon: Search,
      },
    ],
  },
  {
    id: 'petugas',
    label: 'Petugas, Verifikator & Mediator',
    shortLabel: 'Petugas',
    icon: ShieldCheck,
    intro:
      'Panduan bagi petugas dinas yang menangani verifikasi berkas, penjadwalan sidang mediasi, dan penerbitan produk hukum hubungan industrial.',
    steps: [
      {
        title: 'Masuk ke Panel Petugas',
        description:
          'Gunakan akun petugas pada halaman Login Admin. Nama dan NIP petugas yang sedang aktif otomatis tercatat pada jejak audit verifikasi dan konsultasi.',
        icon: ShieldCheck,
      },
      {
        title: 'Verifikasi Kelengkapan Berkas',
        description:
          'Buka Meja Mediasi & Telaah, lalu periksa kesesuaian dokumen dengan norma kerja. Tetapkan status: Dalam Verifikasi, Perlu Revisi (sertakan catatan perbaikan), atau Disahkan.',
        tip: 'Catatan revisi akan tampil pada portal pemohon, sehingga uraikan secara spesifik bagian yang harus diperbaiki.',
        icon: ClipboardCheck,
      },
      {
        title: 'Jadwalkan Sidang Mediasi',
        description:
          'Untuk perkara perselisihan, tetapkan mediator, tanggal sidang, dan ruang mediasi. Jadwal yang tersimpan otomatis tampil pada halaman pelacakan publik pemohon.',
        icon: CalendarClock,
      },
      {
        title: 'Terbitkan Dokumen & Anjuran',
        description:
          'Terbitkan Surat Keputusan Pengesahan PP/PKWT atau Anjuran Tertulis mediator. Setiap dokumen resmi dilengkapi QR Code validasi untuk memudahkan verifikasi keaslian.',
        icon: FileCheck2,
      },
    ],
  },
  {
    id: 'administrator',
    label: 'Administrator Sistem',
    shortLabel: 'Administrator',
    icon: Settings2,
    intro:
      'Panduan bagi administrator yang mengelola akun petugas, pangkalan data layanan, serta pelaporan kinerja pelayanan.',
    steps: [
      {
        title: 'Kelola Akun Petugas & Hak Akses',
        description:
          'Tambahkan akun petugas, verifikator, atau mediator beserta perannya pada menu Manajemen Akun. Pastikan setiap petugas menggunakan akun pribadi agar jejak audit tetap akurat.',
        icon: Users,
      },
      {
        title: 'Kelola Pangkalan Data Layanan',
        description:
          'Pantau seluruh permohonan dokumen dan perkara perselisihan pada Pangkalan Data Sengketa & Mediasi. Berkas lampiran pemohon dapat diunduh per berkas maupun sekaligus.',
        icon: Database,
      },
      {
        title: 'Susun Laporan & Statistik',
        description:
          'Gunakan menu Laporan & Statistik untuk melihat rekapitulasi layanan, distribusi sektor industri, sebaran dokumen per kecamatan, serta tingkat efektivitas penyelesaian berkas.',
        icon: BarChart3,
      },
      {
        title: 'Atur Kuota, Hari Kerja & Audit',
        description:
          'Sesuaikan kuota layanan harian dan kalender hari kerja, kemudian tinjau Log Audit Trail untuk memastikan setiap perubahan data dapat dipertanggungjawabkan.',
        icon: Gauge,
      },
    ],
  },
];

const TRACKING_VISIBLE = [
  'Nomor registrasi atau nomor tiket',
  'Jenis layanan dan tanggal pengajuan',
  'Status terkini serta tahapan yang sudah dilalui',
  'Jadwal sidang mediasi dan nama mediator',
];

const TRACKING_HIDDEN = [
  'Isi, judul, dan kronologi sengketa',
  'Identitas para pihak, termasuk pihak terlapor',
  'Jumlah pekerja terdampak',
  'Nilai tuntutan finansial dan dokumen internal',
];

const FILE_RULES = [
  { label: 'Format Berkas', value: 'PDF, DOCX, JPG, PNG' },
  { label: 'Ukuran Maksimal', value: '2,5 MB per berkas' },
  { label: 'Keterbacaan', value: 'Pindai tegak, tidak terpotong' },
  { label: 'Penamaan', value: 'Sesuai jenis dokumen' },
];

const FAQ_ITEMS = [
  {
    q: 'Apakah layanan SIAP-HI dikenakan biaya?',
    a: 'Seluruh layanan hubungan industrial pada SIAP-HI tidak dipungut biaya (Rp 0,-). Petugas dilarang menerima pungutan dalam bentuk apa pun.',
  },
  {
    q: 'Berapa lama proses pengesahan dokumen?',
    a: 'Telaah dan verifikasi hukum berkas ditargetkan selesai maksimal 3 hari kerja setelah berkas dinyatakan lengkap. Apabila terdapat kekurangan, pemohon akan menerima catatan revisi.',
  },
  {
    q: 'Bagaimana jika nomor registrasi hilang?',
    a: 'Nomor registrasi tercantum pada bukti tanda terima elektronik. Apabila bukti tersebut tidak ditemukan, hubungi petugas dengan menyebutkan identitas pemohon dan tanggal pengajuan.',
  },
  {
    q: 'Apakah status berkas dapat dicek tanpa login?',
    a: 'Ya. Pelacakan mandiri tersedia melalui menu Pelacakan Status dengan memasukkan nomor registrasi. Demi privasi, hasil pelacakan hanya menampilkan progres tahapan layanan.',
  },
  {
    q: 'Berkas saya berstatus perlu revisi, apa langkah berikutnya?',
    a: 'Buka Portal Pemohon, pilih berkas terkait, lalu unggah dokumen pengganti sesuai catatan petugas. Status akan kembali ke tahap verifikasi setelah berkas perbaikan dikirim.',
  },
  {
    q: 'Bagaimana memastikan dokumen yang saya terima asli?',
    a: 'Setiap dokumen resmi dilengkapi QR Code validasi. Pindai kode tersebut untuk melihat rekam jejak pengesahan pada pangkalan data resmi Disnakerindag Kabupaten Bangka.',
  },
];

const StepList: React.FC<{ steps: GuideStep[] }> = ({ steps }) => (
  <ol className="space-y-3">
    {steps.map((step, idx) => (
      <li
        key={step.title}
        className="guide-card flex gap-3 md:gap-4 rounded-lg border border-border bg-card p-4 md:p-5"
      >
        <div className="flex flex-col items-center shrink-0">
          <span className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-mono text-xs font-bold">
            {String(idx + 1).padStart(2, '0')}
          </span>
          {idx < steps.length - 1 && <span className="hidden md:block w-px flex-1 bg-border mt-2" aria-hidden="true" />}
        </div>
        <div className="min-w-0 space-y-1.5">
          <div className="flex items-start gap-2">
            <step.icon className="w-4 h-4 text-accent shrink-0 mt-0.5" />
            <h3 className="font-display font-bold text-sm md:text-base text-foreground text-balance">
              {step.title}
            </h3>
          </div>
          <p className="text-xs md:text-sm text-muted-foreground leading-relaxed text-pretty">
            {step.description}
          </p>
          {step.tip && (
            <div className="flex items-start gap-1.5 rounded-md bg-muted/50 px-2.5 py-2 text-[11px] text-muted-foreground">
              <Lightbulb className="w-3.5 h-3.5 text-accent shrink-0 mt-0.5" />
              <span className="text-pretty">{step.tip}</span>
            </div>
          )}
        </div>
      </li>
    ))}
  </ol>
);

export const GuidePage: React.FC = () => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      <div className="guide-print space-y-8">
        <PageHeader
          eyebrow="Panduan Penggunaan"
          eyebrowIcon={<BookOpen className="w-3.5 h-3.5" />}
          title="Panduan Penggunaan SIAP-HI Bangka"
          description="Langkah praktis penggunaan Sistem Informasi Akses Pelayanan Hubungan Industrial bagi pemohon, petugas dinas, dan administrator sistem."
          actions={
            <Button onClick={handlePrint} variant="outline" className="no-print text-xs">
              <Printer className="w-4 h-4" />
              <span className="ml-1.5">Cetak Panduan</span>
            </Button>
          }
        />

        {/* Quick actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Button asChild variant="outline" className="h-auto justify-between py-3 text-xs group">
            <Link to="/applicant-portal">
              <span className="flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-accent" />
                Ajukan Layanan
              </span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-auto justify-between py-3 text-xs group">
            <Link to="/tracking">
              <span className="flex items-center gap-2">
                <Search className="w-4 h-4 text-accent" />
                Lacak Status Berkas
              </span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-auto justify-between py-3 text-xs group">
            <Link to="/consultation">
              <span className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-accent" />
                Konsultasi Ketenagakerjaan
              </span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </Button>
        </div>

        {/* Role based guide */}
        <Tabs defaultValue="pemohon" className="space-y-5">
          <TabsList className="grid w-full grid-cols-3 h-auto p-1 gap-1">
            {ROLE_GUIDES.map((role) => (
              <TabsTrigger
                key={role.id}
                value={role.id}
                className="flex items-center justify-center gap-1.5 py-2 text-xs md:text-sm"
              >
                <role.icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{role.shortLabel}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {ROLE_GUIDES.map((role) => (
            <TabsContent key={role.id} value={role.id} className="space-y-4">
              <Card className="guide-card border-border">
                <CardHeader className="p-5 pb-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                      <role.icon className="w-5 h-5 text-accent" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <CardTitle className="font-display text-base md:text-lg text-balance">
                        Panduan {role.label}
                      </CardTitle>
                      <CardDescription className="text-xs leading-relaxed text-pretty">
                        {role.intro}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-5 pt-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                    <Badge variant="secondary" className="font-mono text-[10px]">
                      {role.steps.length} langkah
                    </Badge>
                    <span>Ikuti langkah secara berurutan untuk hasil terbaik.</span>
                  </div>
                </CardContent>
              </Card>

              <StepList steps={role.steps} />
            </TabsContent>
          ))}
        </Tabs>

        {/* Tracking privacy */}
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg md:text-xl font-bold text-foreground text-balance">
              Pelacakan Status Mandiri
            </h2>
            <p className="text-xs md:text-sm text-muted-foreground leading-relaxed text-pretty">
              Pelacakan dapat dilakukan tanpa login menggunakan nomor registrasi. Demi melindungi privasi para
              pihak, informasi yang ditampilkan dibatasi pada progres tahapan layanan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="guide-card border-border">
              <CardHeader className="p-5 pb-3">
                <CardTitle className="font-display text-sm flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  <span>Informasi yang Ditampilkan</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 pt-0">
                <ul className="space-y-2">
                  {TRACKING_VISIBLE.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-xs text-muted-foreground">
                      <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                      <span className="text-pretty">{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="guide-card border-border">
              <CardHeader className="p-5 pb-3">
                <CardTitle className="font-display text-sm flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-destructive" />
                  <span>Tidak Ditampilkan pada Halaman Publik</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 pt-0">
                <ul className="space-y-2">
                  {TRACKING_HIDDEN.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-xs text-muted-foreground">
                      <XCircle className="w-3.5 h-3.5 text-destructive shrink-0 mt-0.5" />
                      <span className="text-pretty">{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* File requirements */}
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg md:text-xl font-bold text-foreground text-balance">
              Ketentuan Berkas Persyaratan
            </h2>
            <p className="text-xs md:text-sm text-muted-foreground leading-relaxed text-pretty">
              Ketentuan berikut berlaku untuk seluruh layanan agar berkas dapat diverifikasi tanpa perbaikan
              berulang.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            {FILE_RULES.map((rule) => (
              <div key={rule.label} className="guide-card rounded-lg border border-border bg-card p-4 space-y-1">
                <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                  {rule.label}
                </p>
                <p className="text-sm font-semibold text-foreground text-pretty">{rule.value}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg md:text-xl font-bold text-foreground text-balance">
              Pertanyaan Umum
            </h2>
            <p className="text-xs md:text-sm text-muted-foreground leading-relaxed text-pretty">
              Kendala yang paling sering ditanyakan pengguna SIAP-HI Bangka.
            </p>
          </div>

          <Card className="guide-card border-border">
            <CardContent className="p-5">
              <Accordion type="single" collapsible className="w-full">
                {FAQ_ITEMS.map((item, idx) => (
                  <AccordionItem key={item.q} value={`guide-faq-${idx}`}>
                    <AccordionTrigger className="text-left font-display font-semibold text-xs md:text-sm">
                      {item.q}
                    </AccordionTrigger>
                    <AccordionContent className="text-xs text-muted-foreground leading-relaxed text-pretty">
                      {item.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        </section>

        {/* Help banner */}
        <section className="banner-deep text-primary-foreground rounded-md p-6 sm:p-8 border border-primary/20">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-2 min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-bold text-balance">
                Masih Membutuhkan Pendampingan?
              </h2>
              <p className="text-xs sm:text-sm text-primary-foreground/85 leading-relaxed text-pretty">
                Hubungi petugas Seksi Hubungan Industrial &amp; Syarat Kerja pada hari kerja pukul 08.00–16.00 WIB.
              </p>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-xs text-primary-foreground/90 pt-1">
                <span className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 shrink-0" />
                  (0717) 92522
                </span>
                <span className="flex items-center gap-1.5 break-all">
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  disnakerindag@bangkakab.go.id
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  Sungailiat, Kabupaten Bangka
                </span>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 shrink-0 no-print">
              <Button
                asChild
                variant="ghost"
                className="border border-primary-foreground/60 text-primary-foreground hover:bg-primary-foreground/10"
              >
                <Link to="/applicant-portal">Mulai Pengajuan</Link>
              </Button>
              <Button
                asChild
                variant="ghost"
                className="border border-primary-foreground/60 text-primary-foreground hover:bg-primary-foreground/10"
              >
                <Link to="/consultation">Kirim Konsultasi</Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
