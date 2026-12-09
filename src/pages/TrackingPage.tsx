import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Clock,
  CheckCircle2,
  AlertCircle,
  Shield,
  Share2,
  Calendar,
  UserCheck,
  Building2,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { SiapHiStorage } from '@/services/storage';
import { cn } from '@/lib/utils';
import type { DocumentApplication, DisputeApplication, SubmissionStatus } from '@/types/siap-hi';
import { toast } from 'sonner';

const STATUS_LABEL: Record<SubmissionStatus, string> = {
  SUBMITTED: 'Menunggu Verifikasi',
  IN_VERIFICATION: 'Dalam Verifikasi',
  REVISION_REQUIRED: 'Perlu Perbaikan Berkas',
  SCHEDULED_MEDIATION: 'Mediasi Dijadwalkan',
  IN_MEDIATION: 'Dalam Mediasi',
  APPROVED: 'Disahkan',
  RECOMMENDATION_ISSUED: 'Anjuran Terbit',
  COMPLETED: 'Selesai',
  REJECTED: 'Ditolak',
};

const DOC_STAGES = [
  'Permohonan Diterima',
  'Verifikasi Berkas',
  'Pengesahan Kepala Dinas',
  'Dokumen Terbit',
];

const DISPUTE_STAGES = [
  'Pengaduan Diterima',
  'Verifikasi & Telaah',
  'Penjadwalan Mediasi',
  'Sidang Mediasi',
  'Anjuran Mediator',
  'Selesai',
];

const DOC_STAGE_INDEX: Record<SubmissionStatus, number> = {
  SUBMITTED: 0,
  IN_VERIFICATION: 1,
  REVISION_REQUIRED: 1,
  SCHEDULED_MEDIATION: 1,
  IN_MEDIATION: 1,
  APPROVED: 2,
  RECOMMENDATION_ISSUED: 2,
  COMPLETED: 3,
  REJECTED: 1,
};

const DISPUTE_STAGE_INDEX: Record<SubmissionStatus, number> = {
  SUBMITTED: 0,
  IN_VERIFICATION: 1,
  REVISION_REQUIRED: 1,
  SCHEDULED_MEDIATION: 2,
  IN_MEDIATION: 3,
  RECOMMENDATION_ISSUED: 4,
  APPROVED: 5,
  COMPLETED: 5,
  REJECTED: 1,
};

const StageProgress: React.FC<{ stages: string[]; currentIndex: number; rejected?: boolean }> = ({
  stages,
  currentIndex,
  rejected,
}) => (
  <ol className="space-y-0" aria-label="Progres tahapan layanan">
    {stages.map((label, idx) => {
      const done = idx < currentIndex;
      const current = idx === currentIndex;
      return (
        <li key={label} className="flex gap-3">
          <div className="flex flex-col items-center shrink-0">
            <span
              className={cn(
                'w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold border',
                done && 'bg-primary text-primary-foreground border-primary',
                current && !rejected && 'bg-accent text-accent-foreground border-accent',
                current && rejected && 'bg-destructive text-destructive-foreground border-destructive',
                !done && !current && 'bg-muted text-muted-foreground border-border',
              )}
            >
              {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : idx + 1}
            </span>
            {idx < stages.length - 1 && (
              <span className={cn('w-0.5 flex-1 min-h-6', done ? 'bg-primary' : 'bg-border')} />
            )}
          </div>
          <div className="pb-5 min-w-0">
            <p
              className={cn(
                'text-xs font-semibold',
                done || current ? 'text-foreground' : 'text-muted-foreground',
              )}
            >
              {label}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {done ? 'Selesai' : current ? (rejected ? 'Tidak dilanjutkan' : 'Sedang diproses') : 'Menunggu'}
            </p>
          </div>
        </li>
      );
    })}
  </ol>
);

const PrivacyNotice: React.FC = () => (
  <div className="flex items-start gap-2.5 rounded-lg border border-border bg-muted/30 p-3">
    <Shield className="w-4 h-4 shrink-0 text-accent mt-0.5" />
    <p className="text-[11px] leading-relaxed text-muted-foreground text-pretty">
      Demi melindungi privasi para pihak, pelacakan publik hanya menampilkan progres tahapan layanan.
      Rincian perkara, identitas para pihak, jumlah pekerja terdampak, dan nilai tuntutan finansial hanya
      dapat diakses oleh pemohon melalui Portal Pemohon atau petugas Disnakerindag Kabupaten Bangka.
    </p>
  </div>
);

const InfoRow: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="flex items-start justify-between gap-3 py-1.5 border-b border-border/60 last:border-0">
    <span className="text-muted-foreground shrink-0">{label}</span>
    <span className="font-medium text-foreground text-right break-words">{value}</span>
  </div>
);

export const TrackingPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const ticketParam = searchParams.get('ticket') || '';

  const [inputTicket, setInputTicket] = useState(ticketParam);
  const [activeTicket, setActiveTicket] = useState(ticketParam);

  const [docResult, setDocResult] = useState<DocumentApplication | null>(null);
  const [disputeResult, setDisputeResult] = useState<DisputeApplication | null>(null);
  const [searched, setSearched] = useState(false);

  const performSearch = (ticketToSearch: string) => {
    const trimmed = ticketToSearch.trim();
    if (!trimmed) {
      setDocResult(null);
      setDisputeResult(null);
      setSearched(false);
      return;
    }

    const res = SiapHiStorage.searchTicket(trimmed);
    setDocResult(res?.document || null);
    setDisputeResult(res?.dispute || null);
    setSearched(true);
    setActiveTicket(trimmed);
    setSearchParams({ ticket: trimmed });
  };

  useEffect(() => {
    if (ticketParam) {
      setInputTicket(ticketParam);
      performSearch(ticketParam);
    }
  }, [ticketParam]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(inputTicket);
  };

  const handleShareLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Tautan pelacakan berhasil disalin ke papan klip!');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 w-full">
      {/* Header and Search Box */}
      <div className="space-y-4 max-w-3xl mx-auto">
        <PageHeader
          align="center"
          eyebrow="Sistem Pelacakan Terpadu SIAP-HI"
          eyebrowIcon={<Search className="w-3.5 h-3.5" />}
          title="Lacak Status Pelayanan Hubungan Industrial"
          description="Pelacakan mandiri berbasis nomor registrasi untuk memantau progres tahapan permohonan pengesahan dokumen dan penanganan perselisihan ketenagakerjaan di Disnakerindag Kabupaten Bangka."
        />

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2 pt-2">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={inputTicket}
              onChange={(e) => setInputTicket(e.target.value)}
              placeholder="Masukkan Nomor Registrasi / Tiket"
              className="pl-10 h-12 text-sm font-mono"
            />
          </div>
          <Button type="submit" size="lg" className="h-12 px-6 bg-primary text-primary-foreground font-medium shrink-0">
            Lacak Berkas
          </Button>
        </form>

        <p className="text-[11px] text-muted-foreground text-center text-pretty">
          Contoh nomor registrasi: REG-2026-PP-0024, DISP-2026-HI-0012, atau KONS-2026-0041.
        </p>
      </div>

      {/* RESULT VIEW: DOCUMENT APPLICATION (ringkas) */}
      {docResult && (
        <div className="space-y-6 pt-4 max-w-3xl mx-auto">
          <Card className="border-border">
            <CardHeader className="p-6 border-b border-border bg-muted/20">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <Badge variant="outline" className="font-mono text-xs text-accent border-accent/40">
                    {docResult.serviceCategory} • {docResult.registrationType}
                  </Badge>
                  <CardTitle className="font-display text-xl md:text-2xl text-foreground text-balance">
                    {docResult.companyName}
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Nomor Tiket:{' '}
                    <strong className="font-mono text-foreground text-sm">{docResult.ticketNumber}</strong>
                  </CardDescription>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Badge
                    variant={
                      docResult.status === 'REJECTED'
                        ? 'destructive'
                        : docResult.status === 'APPROVED' || docResult.status === 'COMPLETED'
                          ? 'default'
                          : 'secondary'
                    }
                    className="text-xs px-3 py-1 font-mono uppercase tracking-wider"
                  >
                    {STATUS_LABEL[docResult.status]}
                  </Badge>
                  <Button variant="outline" size="sm" onClick={handleShareLink} className="text-xs">
                    <Share2 className="w-3.5 h-3.5" />
                    <span className="sr-only md:not-sr-only md:ml-1">Bagi Tautan</span>
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-6 md:p-8 space-y-6">
              <div className="space-y-3">
                <h4 className="font-display font-bold text-sm text-foreground flex items-center gap-2">
                  <Clock className="w-4 h-4 text-accent" />
                  <span>Progres Tahapan Layanan</span>
                </h4>
                <StageProgress
                  stages={DOC_STAGES}
                  currentIndex={DOC_STAGE_INDEX[docResult.status]}
                  rejected={docResult.status === 'REJECTED'}
                />
              </div>

              <div className="rounded-lg border border-border bg-muted/20 p-4 text-xs">
                <InfoRow label="Jenis Layanan" value={`${docResult.serviceCategory} (${docResult.registrationType})`} />
                <InfoRow label="Tanggal Diajukan" value={docResult.submittedAt} />
                <InfoRow label="Terakhir Diperbarui" value={docResult.updatedAt} />
                <InfoRow label="Unit Pengelola" value="Disnakerindag Kabupaten Bangka" />
              </div>

              <PrivacyNotice />
            </CardContent>
          </Card>
        </div>
      )}

      {/* RESULT VIEW: DISPUTE APPLICATION (ringkas) */}
      {disputeResult && (
        <div className="space-y-6 pt-4 max-w-3xl mx-auto">
          <Card className="border-border">
            <CardHeader className="p-6 border-b border-border bg-muted/20">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <Badge variant="outline" className="font-mono text-xs text-accent border-accent/40">
                    Mediasi Perselisihan Hubungan Industrial
                  </Badge>
                  <CardTitle className="font-display text-xl md:text-2xl text-foreground text-balance">
                    Progres Penanganan Perselisihan
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Nomor Registrasi:{' '}
                    <strong className="font-mono text-foreground text-sm">{disputeResult.ticketNumber}</strong>
                  </CardDescription>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Badge
                    variant={
                      disputeResult.status === 'REJECTED'
                        ? 'destructive'
                        : disputeResult.status === 'RECOMMENDATION_ISSUED' ||
                            disputeResult.status === 'COMPLETED'
                          ? 'default'
                          : 'secondary'
                    }
                    className="text-xs px-3 py-1 font-mono uppercase tracking-wider"
                  >
                    {STATUS_LABEL[disputeResult.status]}
                  </Badge>
                  <Button variant="outline" size="sm" onClick={handleShareLink} className="text-xs">
                    <Share2 className="w-3.5 h-3.5" />
                    <span className="sr-only md:not-sr-only md:ml-1">Bagi Tautan</span>
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-6 md:p-8 space-y-6">
              <div className="space-y-3">
                <h4 className="font-display font-bold text-sm text-foreground flex items-center gap-2">
                  <Clock className="w-4 h-4 text-accent" />
                  <span>Progres Tahapan Penanganan</span>
                </h4>
                <StageProgress
                  stages={DISPUTE_STAGES}
                  currentIndex={DISPUTE_STAGE_INDEX[disputeResult.status]}
                  rejected={disputeResult.status === 'REJECTED'}
                />
              </div>

              {disputeResult.mediationSession && (
                <div className="rounded-lg border border-border bg-muted/20 p-4 space-y-1.5 text-xs">
                  <div className="flex items-center gap-2 font-semibold text-foreground">
                    <Calendar className="w-4 h-4 text-accent" />
                    <span>Jadwal Sidang Mediasi ke-{disputeResult.mediationSession.sessionNumber}</span>
                  </div>
                  <p className="text-muted-foreground">
                    Waktu:{' '}
                    <strong className="text-foreground">{disputeResult.mediationSession.scheduledDate} WIB</strong>
                  </p>
                  <p className="text-muted-foreground">
                    Tempat: <strong className="text-foreground">{disputeResult.mediationSession.room}</strong>
                  </p>
                </div>
              )}

              {disputeResult.assignedMediator && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <UserCheck className="w-4 h-4 text-accent shrink-0" />
                  <span>
                    Mediator: <strong className="text-foreground">{disputeResult.assignedMediator.name}</strong>
                  </span>
                </div>
              )}

              <div className="rounded-lg border border-border bg-muted/20 p-4 text-xs">
                <InfoRow label="Jenis Layanan" value="Mediasi Perselisihan Hubungan Industrial" />
                <InfoRow label="Tanggal Terdaftar" value={disputeResult.submittedAt} />
                <InfoRow label="Terakhir Diperbarui" value={disputeResult.updatedAt} />
                <InfoRow label="Unit Pengelola" value="Disnakerindag Kabupaten Bangka" />
              </div>

              <PrivacyNotice />
            </CardContent>
          </Card>
        </div>
      )}

      {/* NOT FOUND NOTIFICATION */}
      {searched && !docResult && !disputeResult && (
        <div className="max-w-md mx-auto text-center py-12 space-y-3 bg-muted/20 border border-border rounded-xl p-6">
          <AlertCircle className="w-10 h-10 text-muted-foreground mx-auto" />
          <h3 className="font-display font-bold text-lg text-foreground text-balance">
            Nomor Tiket &quot;{activeTicket}&quot; Tidak Ditemukan
          </h3>
          <p className="text-xs text-muted-foreground leading-relaxed text-pretty">
            Periksa kembali nomor registrasi yang tertera pada bukti pendaftaran atau tanda terima berkas SIAP-HI Anda.
          </p>
          <div className="pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setInputTicket('REG-2026-PP-0024');
                performSearch('REG-2026-PP-0024');
              }}
              className="text-xs"
            >
              Coba Sampel: REG-2026-PP-0024
            </Button>
          </div>
        </div>
      )}

      {/* Privacy Footer Note */}
      <div className="max-w-3xl mx-auto flex items-start gap-2 text-[11px] text-muted-foreground">
        <Building2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
        <p className="text-pretty">
          Layanan pelacakan ini disediakan oleh Dinas Tenaga Kerja, Perindustrian dan Perdagangan Kabupaten
          Bangka. Untuk informasi rinci mengenai berkas atau perkara Anda, silakan hubungi petugas melalui
          kanal layanan resmi.
        </p>
      </div>
    </div>
  );
};
