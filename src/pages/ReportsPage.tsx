import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Building2,
  CalendarDays,
  CalendarRange,
  Download,
  Lock,
  MapPin,
  Printer,
  Scale,
  TrendingUp,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  CartesianGrid,
} from 'recharts';
import { SiapHiStorage } from '@/services/storage';
import { useDataRefresh } from '@/hooks/use-data-refresh';
import { BANGKA_LOGO_URL, BANGKA_LOGO_ALT } from '@/constants/brand';
import { toast } from 'sonner';
import type { DisputeApplication, DocumentApplication, SubmissionStatus } from '@/types/siap-hi';

const RESOLVED_STATUS: SubmissionStatus[] = ['APPROVED', 'COMPLETED', 'RECOMMENDATION_ISSUED'];
const IN_PROCESS_STATUS: SubmissionStatus[] = [
  'SUBMITTED',
  'IN_VERIFICATION',
  'SCHEDULED_MEDIATION',
  'IN_MEDIATION',
];

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

const DISPUTE_TYPE_LABEL: Record<string, string> = {
  PHK: 'PHK & Pesangon',
  HAK: 'Hak Upah & Lembur',
  KEPENTINGAN: 'Kepentingan & APD',
  ANTAR_SERIKAT: 'Antar Serikat',
};

const isResolved = (status: SubmissionStatus) => RESOLVED_STATUS.includes(status);
const isInProcess = (status: SubmissionStatus) => IN_PROCESS_STATUS.includes(status);

const docWorkers = (doc: DocumentApplication) =>
  doc.serviceCategory === 'PKWT'
    ? (doc.pkwtWorkerCountTotal ?? (doc.pkwtWorkerCountMale ?? 0) + (doc.pkwtWorkerCountFemale ?? 0))
    : (doc.totalMaleWorkers ?? 0) + (doc.totalFemaleWorkers ?? 0);

const monthKey = (iso?: string) => {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
};

const dayKey = (value?: string | Date) => {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const dayLabel = (key: string) => {
  const [, month, day] = key.split('-');
  return `${Number(day)} ${MONTH_LABELS[Number(month) - 1] ?? ''}`;
};

const monthLabel = (key: string) => {
  const [year, month] = key.split('-');
  return `${MONTH_LABELS[Number(month) - 1] ?? month} ${year}`;
};

const daysBetween = (start?: string, end?: string) => {
  if (!start || !end) return 0;
  const a = new Date(start).getTime();
  const b = new Date(end).getTime();
  if (Number.isNaN(a) || Number.isNaN(b) || b < a) return 0;
  return (b - a) / 86_400_000;
};

const EmptyChart: React.FC<{ message: string }> = ({ message }) => (
  <div className="h-64 flex flex-col items-center justify-center gap-2 text-center px-6">
    <BarChart3 className="w-7 h-7 text-muted-foreground/40" />
    <p className="text-xs text-muted-foreground max-w-xs text-pretty">{message}</p>
  </div>
);

export const ReportsPage: React.FC = () => {
  const navigate = useNavigate();
  const [adminSession] = useState(() => SiapHiStorage.getAdminSession());
  const [, setRefreshTick] = useState(0);

  useEffect(() => {
    if (!SiapHiStorage.getAdminSession()) {
      toast.error('Akses Terbatas: Menu Laporan & Statistik hanya untuk Petugas/Admin resmi.');
      navigate('/admin/login', { replace: true });
    }
  }, [navigate]);
  useDataRefresh(() => setRefreshTick((tick) => tick + 1));

  const docs = SiapHiStorage.getDocuments();
  const disputes = SiapHiStorage.getDisputes();

  const stats = useMemo(() => {
    const resolvedDisputes = disputes.filter((d) => isResolved(d.status)).length;
    const settlementRate = disputes.length > 0 ? (resolvedDisputes / disputes.length) * 100 : 0;

    const protectedWorkers = docs.reduce((total, doc) => total + docWorkers(doc), 0);

    const compliantCompanies = new Set(
      docs.filter((doc) => isResolved(doc.status)).map((doc) => doc.companyName.trim().toLowerCase()),
    ).size;

    const resolvedDocs = docs.filter((doc) => isResolved(doc.status));
    const avgDays =
      resolvedDocs.length > 0
        ? resolvedDocs.reduce((total, doc) => total + daysBetween(doc.submittedAt, doc.updatedAt), 0) /
          resolvedDocs.length
        : 0;

    return { settlementRate, protectedWorkers, compliantCompanies, avgDays };
  }, [docs, disputes]);

  const disputeCategoryData = useMemo(() => {
    const map = new Map<string, { count: number; resolved: number }>();
    for (const dispute of disputes) {
      const label = DISPUTE_TYPE_LABEL[dispute.disputeType] ?? dispute.disputeType;
      const entry = map.get(label) ?? { count: 0, resolved: 0 };
      entry.count += 1;
      if (isResolved(dispute.status)) entry.resolved += 1;
      map.set(label, entry);
    }
    return Array.from(map.entries()).map(([category, value]) => ({ category, ...value }));
  }, [disputes]);

  const sectorData = useMemo(() => {
    const map = new Map<string, number>();
    for (const doc of docs) {
      const sector = doc.businessSector?.trim() || 'Belum Terklasifikasi';
      map.set(sector, (map.get(sector) ?? 0) + 1);
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, value], index) => ({ name, value, fill: `hsl(var(--chart-${index + 1}))` }));
  }, [docs]);

  const districtData = useMemo(() => {
    const map = new Map<string, { pp: number; pkb: number; disputes: number }>();
    const ensure = (district: string) => {
      const key = district?.trim() || 'Lainnya';
      const entry = map.get(key) ?? { pp: 0, pkb: 0, disputes: 0 };
      map.set(key, entry);
      return entry;
    };
    for (const doc of docs) {
      const entry = ensure(doc.district);
      if (doc.serviceCategory === 'PP') entry.pp += 1;
      if (doc.serviceCategory === 'PKB') entry.pkb += 1;
    }
    for (const dispute of disputes) ensure(dispute.district).disputes += 1;
    return Array.from(map.entries())
      .map(([district, value]) => ({ district, ...value }))
      .sort((a, b) => b.pp + b.pkb + b.disputes - (a.pp + a.pkb + a.disputes));
  }, [docs, disputes]);

  const monthlyData = useMemo(() => {
    const map = new Map<string, { submissions: number; disputes: number; resolved: number }>();
    const ensure = (key: string) => {
      const entry = map.get(key) ?? { submissions: 0, disputes: 0, resolved: 0 };
      map.set(key, entry);
      return entry;
    };
    for (const doc of docs) {
      const key = monthKey(doc.submittedAt);
      if (!key) continue;
      const entry = ensure(key);
      entry.submissions += 1;
      if (isResolved(doc.status)) entry.resolved += 1;
    }
    for (const dispute of disputes) {
      const key = monthKey(dispute.submittedAt);
      if (!key) continue;
      const entry = ensure(key);
      entry.disputes += 1;
      if (isResolved(dispute.status)) entry.resolved += 1;
    }
    return Array.from(map.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-6)
      .map(([key, value]) => ({ month: monthLabel(key), ...value }));
  }, [docs, disputes]);

  const anchorDate = useMemo(() => {
    const stamps = [...docs.map((doc) => doc.submittedAt), ...disputes.map((dispute) => dispute.submittedAt)]
      .map((value) => (value ? new Date(value).getTime() : Number.NaN))
      .filter((value) => !Number.isNaN(value));
    return stamps.length > 0 ? new Date(Math.max(...stamps)) : new Date();
  }, [docs, disputes]);

  const reportYear = anchorDate.getFullYear();
  const selectedYear = String(reportYear);

  const dailyData = useMemo(() => {
    const map = new Map<string, { documents: number; disputes: number }>();
    const ensure = (key: string) => {
      const entry = map.get(key) ?? { documents: 0, disputes: 0 };
      map.set(key, entry);
      return entry;
    };
    for (const doc of docs) {
      const key = dayKey(doc.submittedAt);
      if (key) ensure(key).documents += 1;
    }
    for (const dispute of disputes) {
      const key = dayKey(dispute.submittedAt);
      if (key) ensure(key).disputes += 1;
    }

    const days: { day: string; fullDate: string; documents: number; disputes: number; total: number }[] = [];
    for (let offset = 13; offset >= 0; offset -= 1) {
      const cursor = new Date(anchorDate);
      cursor.setDate(cursor.getDate() - offset);
      const key = dayKey(cursor);
      const entry = map.get(key) ?? { documents: 0, disputes: 0 };
      days.push({
        day: dayLabel(key),
        fullDate: key,
        documents: entry.documents,
        disputes: entry.disputes,
        total: entry.documents + entry.disputes,
      });
    }
    return days;
  }, [docs, disputes, anchorDate]);

  const monthlyYearData = useMemo(() => {
    const map = new Map<string, { documents: number; disputes: number; resolved: number }>();
    const ensure = (key: string) => {
      const entry = map.get(key) ?? { documents: 0, disputes: 0, resolved: 0 };
      map.set(key, entry);
      return entry;
    };
    for (const doc of docs) {
      const key = monthKey(doc.submittedAt);
      if (!key) continue;
      const entry = ensure(key);
      entry.documents += 1;
      if (isResolved(doc.status)) entry.resolved += 1;
    }
    for (const dispute of disputes) {
      const key = monthKey(dispute.submittedAt);
      if (!key) continue;
      const entry = ensure(key);
      entry.disputes += 1;
      if (isResolved(dispute.status)) entry.resolved += 1;
    }

    return MONTH_LABELS.map((label, index) => {
      const key = `${reportYear}-${String(index + 1).padStart(2, '0')}`;
      const entry = map.get(key) ?? { documents: 0, disputes: 0, resolved: 0 };
      return { month: label, ...entry, total: entry.documents + entry.disputes };
    });
  }, [docs, disputes, reportYear]);

  const yearlyData = useMemo(() => {
    const map = new Map<string, { documents: number; disputes: number; resolved: number }>();
    const ensure = (key: string) => {
      const entry = map.get(key) ?? { documents: 0, disputes: 0, resolved: 0 };
      map.set(key, entry);
      return entry;
    };
    for (const doc of docs) {
      const key = monthKey(doc.submittedAt).slice(0, 4);
      if (!key) continue;
      const entry = ensure(key);
      entry.documents += 1;
      if (isResolved(doc.status)) entry.resolved += 1;
    }
    for (const dispute of disputes) {
      const key = monthKey(dispute.submittedAt).slice(0, 4);
      if (!key) continue;
      const entry = ensure(key);
      entry.disputes += 1;
      if (isResolved(dispute.status)) entry.resolved += 1;
    }

    const years = Array.from(map.keys()).sort();
    const latest = Math.max(reportYear, years.length > 0 ? Number(years[years.length - 1]) : reportYear);
    const earliest = years.length > 0 ? Number(years[0]) : latest;
    const from = Math.max(earliest, latest - 4);

    const rows: { year: string; documents: number; disputes: number; resolved: number; total: number }[] = [];
    for (let year = from; year <= latest; year += 1) {
      const entry = map.get(String(year)) ?? { documents: 0, disputes: 0, resolved: 0 };
      rows.push({ year: String(year), ...entry, total: entry.documents + entry.disputes });
    }
    return rows;
  }, [docs, disputes, reportYear]);

  const dailyTotal = dailyData.reduce((sum, item) => sum + item.total, 0);
  const dailyPeak = dailyData.reduce((best, item) => (item.total > best.total ? item : best), dailyData[0]);
  const monthlyTotal = monthlyYearData.reduce((sum, item) => sum + item.total, 0);
  const monthlyPeak = monthlyYearData.reduce((best, item) => (item.total > best.total ? item : best), monthlyYearData[0]);
  const yearlyTotal = yearlyData.reduce((sum, item) => sum + item.total, 0);
  const yearlyPeak = yearlyData.reduce((best, item) => (item.total > best.total ? item : best), yearlyData[0]);

  const recapRows = useMemo(() => {
    const build = (label: string, items: { status: SubmissionStatus }[]) => {
      const total = items.length;
      const resolved = items.filter((item) => isResolved(item.status)).length;
      const inProcess = items.filter((item) => isInProcess(item.status)).length;
      const revision = items.filter((item) => item.status === 'REVISION_REQUIRED').length;
      const effectiveness = total > 0 ? (resolved / total) * 100 : 0;
      return { label, total, resolved, inProcess, revision, effectiveness };
    };

    return [
      build('Peraturan Perusahaan (PP)', docs.filter((doc) => doc.serviceCategory === 'PP')),
      build('Perjanjian Kerja Bersama (PKB)', docs.filter((doc) => doc.serviceCategory === 'PKB')),
      build('Perjanjian Kerja Waktu Tertentu (PKWT)', docs.filter((doc) => doc.serviceCategory === 'PKWT')),
      build('LKS Bipartit Perusahaan', docs.filter((doc) => doc.serviceCategory === 'LKS_BIPARTIT')),
      build('Mediasi Perselisihan (PPHI)', disputes as DisputeApplication[]),
    ];
  }, [docs, disputes]);

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    const header = ['Kategori Layanan', 'Total Berkas', 'Disahkan/Selesai', 'Dalam Proses', 'Perlu Revisi', 'Efektivitas (%)'];
    const rows = recapRows.map((row) => [
      row.label,
      row.total,
      row.resolved,
      row.inProcess,
      row.revision,
      row.effectiveness.toFixed(1),
    ]);
    const csv = [header, ...rows].map((line) => line.map((cell) => `"${cell}"`).join(';')).join('\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rekapitulasi-siaphi-${selectedYear}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Rekapitulasi data resmi berhasil diekspor ke format spreadsheet (CSV).');
  };

  if (!adminSession) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 md:py-24 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-full bg-muted flex items-center justify-center">
          <Lock className="w-6 h-6 text-muted-foreground" />
        </div>
        <h1 className="font-display text-xl md:text-2xl font-bold text-foreground text-balance">
          Akses Terbatas
        </h1>
        <p className="text-sm text-muted-foreground text-pretty max-w-md mx-auto">
          Menu Laporan &amp; Statistik hanya dapat diakses oleh Petugas dan Administrator Disnakerindag
          Kabupaten Bangka yang telah login.
        </p>
        <Button
          onClick={() => navigate('/admin/login')}
          className="text-xs bg-primary text-primary-foreground font-medium"
        >
          Login Petugas
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 w-full print:p-0 print:m-0">
      <PageHeader
        className="print:hidden"
        eyebrow="Executive Analytics & Labor Relations Census"
        eyebrowIcon={<BarChart3 className="w-3.5 h-3.5" />}
        title="Laporan & Rekapitulasi Pelayanan Hubungan Industrial"
        description="Statistik ketenagakerjaan, tingkat penyelesaian perselisihan, dan kepatuhan norma kerja di Kabupaten Bangka."
        actions={
          <div className="flex items-center space-x-2 shrink-0 print:hidden">
            <Button variant="outline" size="sm" onClick={handleExportCSV} className="text-xs">
              <Download className="w-3.5 h-3.5 mr-1" />
              Ekspor Data
            </Button>
            <Button size="sm" onClick={handlePrint} className="text-xs bg-primary text-primary-foreground font-medium">
              <Printer className="w-3.5 h-3.5 mr-1" />
              Cetak Laporan Resmi
            </Button>
          </div>
        }
      />

      <div className="hidden print:block text-center pb-4 border-b-2 border-border mb-6">
        <img
          src={BANGKA_LOGO_URL}
          alt={BANGKA_LOGO_ALT}
          className="h-16 w-auto object-contain mx-auto mb-2"
        />
        <h2 className="text-xs font-bold uppercase">Pemerintah Kabupaten Bangka</h2>
        <h1 className="text-sm font-extrabold uppercase">
          Dinas Tenaga Kerja, Perindustrian dan Perdagangan
        </h1>
        <p className="text-[10px] text-muted-foreground">
          Bidang Hubungan Industrial • Jl. A. Yani (Jalur Dua), Kel. Parit Padang, Kec. Sungailiat, Bangka
        </p>
        <p className="text-[11px] font-bold mt-2 uppercase underline">
          REKAPITULASI PELAYANAN HUBUNGAN INDUSTRIAL TAHUN {selectedYear}
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="ed-card p-5 border border-border">
          <span className="text-[11px] font-mono uppercase text-muted-foreground">Tingkat Penyelesaian Sengketa</span>
          <div className="font-display text-3xl font-bold mt-2 text-accent">
            {stats.settlementRate.toFixed(1)}%
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {disputes.length > 0
              ? `${disputes.filter((d) => isResolved(d.status)).length} dari ${disputes.length} kasus selesai`
              : 'Belum ada pengaduan tercatat'}
          </p>
        </div>

        <div className="ed-card p-5 border border-border">
          <span className="text-[11px] font-mono uppercase text-muted-foreground">Tenaga Kerja Terlindungi</span>
          <div className="font-display text-3xl font-bold mt-2 text-foreground">
            {stats.protectedWorkers.toLocaleString('id-ID')}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Pekerja di bawah PP/PKB/PKWT terdaftar</p>
        </div>

        <div className="ed-card p-5 border border-border">
          <span className="text-[11px] font-mono uppercase text-muted-foreground">Perusahaan Kepatuhan PP/PKB</span>
          <div className="font-display text-3xl font-bold mt-2 text-primary">
            {stats.compliantCompanies} Perusahaan
          </div>
          <p className="text-xs text-muted-foreground mt-1">Memiliki norma kerja resmi aktif</p>
        </div>

        <div className="ed-card p-5 border border-border">
          <span className="text-[11px] font-mono uppercase text-muted-foreground">Rata-Rata Waktu Layanan</span>
          <div className="font-display text-3xl font-bold mt-2 text-primary">
            {stats.avgDays.toFixed(1)} Hari
          </div>
          <p className="text-xs text-muted-foreground mt-1">Standar SOP: Maks. 7 Hari Kerja</p>
        </div>
      </div>

      {/* Grafik Pelayanan: Harian, Bulanan, Tahunan */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-foreground flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-accent" />
              Grafik Pelayanan Hubungan Industrial
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Volume layanan berdasarkan tanggal pengajuan — rekapitulasi harian, bulanan, dan tahunan.
            </p>
          </div>
          <Badge variant="outline" className="text-[10px] font-mono">
            Periode aktif: {reportYear}
          </Badge>
        </div>

        <Card className="border-border">
          <CardHeader className="p-5 pb-2">
            <CardTitle className="font-display text-base flex items-center space-x-2">
              <CalendarDays className="w-4 h-4 text-accent" />
              <span>Pelayanan Harian (14 Hari Aktivitas Terakhir)</span>
            </CardTitle>
            <CardDescription className="text-xs">
              {dailyTotal > 0
                ? `Puncak layanan terjadi pada ${dailyPeak.day} dengan ${dailyPeak.total} layanan masuk.`
                : 'Belum ada layanan pada rentang 14 hari terakhir aktivitas.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 pt-2">
            {dailyTotal === 0 ? (
              <EmptyChart message="Belum ada berkas atau pengaduan yang masuk pada rentang ini. Grafik harian akan terisi otomatis." />
            ) : (
              <div className="w-full min-w-0 h-64 overflow-hidden">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="day" tick={{ fontSize: 10 }} interval={0} angle={-35} textAnchor="end" height={48} />
                    <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                    <Tooltip />
                    <Legend wrapperStyle={{ paddingTop: 8, fontSize: 11 }} />
                    <Bar dataKey="documents" name="Berkas Masuk" fill="hsl(var(--chart-1))" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="disputes" name="Pengaduan Sengketa" fill="hsl(var(--chart-2))" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="border-border">
            <CardHeader className="p-5 pb-2">
              <CardTitle className="font-display text-base flex items-center space-x-2">
                <CalendarRange className="w-4 h-4 text-accent" />
                <span>Pelayanan Bulanan ({reportYear})</span>
              </CardTitle>
              <CardDescription className="text-xs">
                {monthlyTotal > 0
                  ? `Bulan tersibuk: ${monthlyPeak.month} ${reportYear} dengan ${monthlyPeak.total} layanan.`
                  : `Belum ada layanan tercatat sepanjang tahun ${reportYear}.`}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-5 pt-2">
              {monthlyTotal === 0 ? (
                <EmptyChart message="Belum ada riwayat pengajuan pada tahun ini. Grafik bulanan akan terbentuk otomatis." />
              ) : (
                <div className="w-full min-w-0 h-64 overflow-hidden">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={monthlyYearData}>
                      <defs>
                        <linearGradient id="fillDocs" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0.02} />
                        </linearGradient>
                        <linearGradient id="fillDisputes" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0.02} />
                        </linearGradient>
                        <linearGradient id="fillResolved" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--chart-5))" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="hsl(var(--chart-5))" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                      <Tooltip />
                      <Legend wrapperStyle={{ paddingTop: 8, fontSize: 11 }} />
                      <Area
                        type="monotone"
                        dataKey="documents"
                        name="Berkas Masuk"
                        stroke="hsl(var(--chart-1))"
                        fill="url(#fillDocs)"
                        strokeWidth={2}
                      />
                      <Area
                        type="monotone"
                        dataKey="disputes"
                        name="Pengaduan Sengketa"
                        stroke="hsl(var(--chart-2))"
                        fill="url(#fillDisputes)"
                        strokeWidth={2}
                      />
                      <Area
                        type="monotone"
                        dataKey="resolved"
                        name="Selesai Ditangani"
                        stroke="hsl(var(--chart-5))"
                        fill="url(#fillResolved)"
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="p-5 pb-2">
              <CardTitle className="font-display text-base flex items-center space-x-2">
                <TrendingUp className="w-4 h-4 text-accent" />
                <span>Pelayanan Tahunan</span>
              </CardTitle>
              <CardDescription className="text-xs">
                {yearlyTotal > 0
                  ? `Tahun tersibuk: ${yearlyPeak.year} dengan ${yearlyPeak.total} layanan.`
                  : 'Belum ada layanan tahunan yang tercatat.'}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-5 pt-2">
              {yearlyTotal === 0 ? (
                <EmptyChart message="Belum ada data tahunan. Grafik akan terisi setelah layanan pertama tercatat." />
              ) : (
                <div className="w-full min-w-0 h-64 overflow-hidden">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={yearlyData}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                      <Tooltip />
                      <Legend wrapperStyle={{ paddingTop: 8, fontSize: 11 }} />
                      <Bar dataKey="documents" name="Berkas Masuk" fill="hsl(var(--chart-1))" radius={[3, 3, 0, 0]} />
                      <Bar dataKey="disputes" name="Pengaduan Sengketa" fill="hsl(var(--chart-2))" radius={[3, 3, 0, 0]} />
                      <Bar dataKey="resolved" name="Selesai Ditangani" fill="hsl(var(--chart-5))" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-border">
          <CardHeader className="p-5 pb-2">
            <CardTitle className="font-display text-base flex items-center space-x-2">
              <Scale className="w-4 h-4 text-accent" />
              <span>Klasifikasi Sengketa Hubungan Industrial</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Perbandingan total kasus masuk dan kasus yang berhasil diselesaikan secara damai/anjuran.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 pt-2">
            {disputeCategoryData.length === 0 ? (
              <EmptyChart message="Belum ada pengaduan perselisihan yang tercatat. Grafik akan terisi otomatis saat laporan masuk." />
            ) : (
              <div className="w-full min-w-0 h-64 overflow-hidden">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={disputeCategoryData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                    <Tooltip />
                    <Legend wrapperStyle={{ paddingTop: 8, fontSize: 11 }} />
                    <Bar dataKey="count" name="Total Pengaduan" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="resolved" name="Selesai Ditangani" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="p-5 pb-2">
            <CardTitle className="font-display text-base flex items-center space-x-2">
              <Building2 className="w-4 h-4 text-accent" />
              <span>Distribusi Sektor Industri di Kabupaten Bangka</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Proporsi perusahaan yang mendaftarkan PP/PKB/PKWT berdasarkan sektor ekonomi utama.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 pt-2">
            {sectorData.length === 0 ? (
              <EmptyChart message="Belum ada permohonan dokumen yang terdaftar. Distribusi sektor akan muncul setelah pendaftaran pertama." />
            ) : (
              <div className="w-full min-w-0 h-64 overflow-hidden flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={sectorData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={3}
                      dataKey="value"
                      label={({ name, percent }: { name?: string; percent?: number }) =>
                        `${name || ''}: ${((percent || 0) * 100).toFixed(0)}%`
                      }
                    >
                      {sectorData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-border md:col-span-2">
          <CardHeader className="p-5 pb-2">
            <CardTitle className="font-display text-base flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-accent" />
              <span>Sebaran Dokumen &amp; Sengketa per Kecamatan</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Peta cakupan pelayanan ketenagakerjaan di wilayah Kabupaten Bangka.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 pt-2">
            {districtData.length === 0 ? (
              <EmptyChart message="Belum ada data kecamatan. Sebaran wilayah akan terisi dari permohonan dan pengaduan yang masuk." />
            ) : (
              <div className="w-full min-w-0 h-64 overflow-hidden">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={districtData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="district" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                    <Tooltip />
                    <Legend wrapperStyle={{ paddingTop: 8, fontSize: 11 }} />
                    <Bar dataKey="pp" name="Peraturan Perusahaan (PP)" fill="hsl(var(--chart-1))" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="pkb" name="PKB" fill="hsl(var(--chart-3))" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="disputes" name="Kasus Mediasi" fill="hsl(var(--chart-2))" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

      </div>

      <Card className="border-border">
        <CardHeader className="p-5 pb-3">
          <CardTitle className="font-display text-lg">
            Rekapitulasi Layanan Ketenagakerjaan Terkini (Data Riil Sistem)
          </CardTitle>
          <CardDescription className="text-xs">
            Data aktual yang tercatat dalam pangkalan data SIAP-HI Disnakerindag Kabupaten Bangka.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-5 pt-0">
          <div className="w-full max-w-full overflow-x-auto bg-card rounded-md border border-border">
            <table className="w-full text-xs text-left">
              <thead className="bg-muted/50 text-muted-foreground uppercase font-mono text-[11px] border-b border-border">
                <tr>
                  <th className="py-2.5 px-4 whitespace-nowrap">Kategori Layanan</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Total Berkas</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Disahkan / Selesai</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Dalam Proses</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Perlu Revisi</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Tingkat Efektivitas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recapRows.map((row) => (
                  <tr key={row.label}>
                    <td className="py-3 px-4 font-medium whitespace-nowrap">{row.label}</td>
                    <td className="py-3 px-4 font-mono whitespace-nowrap">{row.total}</td>
                    <td className="py-3 px-4 font-mono text-primary font-bold whitespace-nowrap">{row.resolved}</td>
                    <td className="py-3 px-4 font-mono whitespace-nowrap">{row.inProcess}</td>
                    <td className="py-3 px-4 font-mono text-destructive whitespace-nowrap">{row.revision}</td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <Badge variant={row.effectiveness >= 80 ? 'default' : 'secondary'} className="text-[10px]">
                        {row.effectiveness.toFixed(1)}%
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
