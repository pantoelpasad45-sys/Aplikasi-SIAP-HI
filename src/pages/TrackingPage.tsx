import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  FileText,
  Scale,
  Calendar,
  Building,
  User,
  Clock,
  CheckCircle2,
  AlertCircle,
  Info,
  FileCheck2,
  Printer,
  Download,
  Upload,
  ArrowRight,
  Shield,
  MapPin,
  Share2,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { SiapHiStorage } from '@/services/storage';
import { OfficialDocumentModal } from '@/components/common/OfficialDocumentModal';
import type { DocumentApplication, DisputeApplication } from '@/types/siap-hi';
import { downloadAttachedFile } from '@/utils/fileUploadHelper';
import { toast } from 'sonner';

export const TrackingPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const ticketParam = searchParams.get('ticket') || '';

  const [inputTicket, setInputTicket] = useState(ticketParam);
  const [activeTicket, setActiveTicket] = useState(ticketParam);

  const [docResult, setDocResult] = useState<DocumentApplication | null>(null);
  const [disputeResult, setDisputeResult] = useState<DisputeApplication | null>(null);
  const [searched, setSearched] = useState(false);

  // Official document modal
  const [officialDocOpen, setOfficialDocOpen] = useState(false);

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
          description="Transparansi penanganan permohonan pengesahan dokumen dan penyelesaian sengketa ketenagakerjaan di Dinas Tenaga Kerja, Perindustrian dan Perdagangan Kabupaten Bangka."
        />

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2 pt-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={inputTicket}
              onChange={(e) => setInputTicket(e.target.value)}
              placeholder="Masukkan Nomor Registrasi / Tiket atau Nama Perusahaan"
              className="pl-10 h-12 text-sm font-mono"
            />
          </div>
          <Button type="submit" size="lg" className="h-12 px-6 bg-primary text-primary-foreground font-medium shrink-0">
            Lacak Berkas
          </Button>
        </form>
      </div>

      {/* RESULT VIEW: DOCUMENT APPLICATION */}
      {docResult && (
        <div className="space-y-6 pt-4 max-w-5xl mx-auto">
          {/* Main Info Card */}
          <Card className="border-border">
            <CardHeader className="p-6 border-b border-border bg-muted/20">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="font-mono text-xs text-accent border-accent/40">
                      {docResult.serviceCategory} ({docResult.registrationType})
                    </Badge>
                    <span className="font-mono text-xs text-muted-foreground">
                      Diajukan: {docResult.submittedAt}
                    </span>
                  </div>
                  <CardTitle className="font-display text-2xl text-foreground">
                    {docResult.companyName}
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Nomor Tiket: <strong className="font-mono text-foreground text-sm">{docResult.ticketNumber}</strong>
                  </CardDescription>
                </div>

                <div className="flex items-center space-x-2">
                  <Badge
                    variant={
                      docResult.status === 'APPROVED'
                        ? 'default'
                        : docResult.status === 'REVISION_REQUIRED'
                        ? 'destructive'
                        : 'secondary'
                    }
                    className="text-xs px-3 py-1 font-mono uppercase tracking-wider"
                  >
                    {docResult.status}
                  </Badge>
                  <Button variant="outline" size="sm" onClick={handleShareLink} className="text-xs">
                    <Share2 className="w-3.5 h-3.5 mr-1" />
                    Bagi Tautan
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-6 md:p-8 space-y-6">
              {/* Status Alert Banner */}
              {docResult.status === 'APPROVED' && (
                <div className="p-4 rounded-lg bg-primary/10 border border-primary/30 flex items-start justify-between gap-4">
                  <div className="flex items-start space-x-3 text-xs">
                    <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-emerald-900 dark:text-emerald-300">
                        Surat Keputusan Pengesahan Telah Terbit Resmi
                      </p>
                      <p className="text-emerald-800 dark:text-emerald-400 mt-0.5">
                        Nomor SK: <span className="font-mono font-bold">{docResult.certificateNumber}</span> • Tanggal: {docResult.approvedDate}
                      </p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => setOfficialDocOpen(true)}
                    className="shrink-0 bg-primary hover:bg-primary/90 text-primary-foreground text-xs"
                  >
                    <FileCheck2 className="w-3.5 h-3.5 mr-1.5" />
                    Buka Dokumen Resmi SK
                  </Button>
                </div>
              )}

              {docResult.status === 'REVISION_REQUIRED' && (
                <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/30 space-y-2 text-xs">
                  <div className="flex items-center space-x-2 text-destructive font-bold">
                    <AlertCircle className="w-4 h-4" />
                    <span>Catatan Perbaikan dari Verifikator Disnakerindag Bangka:</span>
                  </div>
                  <p className="text-foreground">{docResult.officerNotes}</p>
                  {docResult.revisionChecklist && (
                    <ul className="list-disc pl-5 space-y-1 text-muted-foreground pt-1">
                      {docResult.revisionChecklist.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  )}
                  <div className="pt-2">
                    <Button asChild size="sm" variant="outline" className="border-destructive text-destructive text-xs">
                      <Link to="/applicant-portal?tab=new-doc">
                        <Upload className="w-3.5 h-3.5 mr-1" />
                        Unggah Ulang Berkas Revisi di Portal Pemohon
                      </Link>
                    </Button>
                  </div>
                </div>
              )}

              {/* Company & Registration Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-muted/20 p-5 rounded-lg border border-border text-xs">
                <div className="space-y-3">
                  <h4 className="font-display font-bold text-sm text-foreground">Detail Perusahaan</h4>
                  <div className="space-y-1.5">
                    <div className="flex justify-between py-1 border-b border-border/60">
                      <span className="text-muted-foreground">Nomor Induk Berusaha (NIB)</span>
                      <span className="font-mono font-bold">{docResult.companyNIB}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-border/60">
                      <span className="text-muted-foreground">Sektor Industri</span>
                      <span className="font-medium">{docResult.businessSector}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-border/60">
                      <span className="text-muted-foreground">Kecamatan</span>
                      <span className="font-medium">Kec. {docResult.district}, Kab. Bangka</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-muted-foreground">Alamat Kantor</span>
                      <span className="text-right max-w-xs">{docResult.companyAddress}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-display font-bold text-sm text-foreground">Profil Ketenagakerjaan</h4>
                  <div className="space-y-1.5">
                    <div className="flex justify-between py-1 border-b border-border/60">
                      <span className="text-muted-foreground">Tenaga Kerja Laki-Laki</span>
                      <span className="font-medium">{docResult.totalMaleWorkers} Orang</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-border/60">
                      <span className="text-muted-foreground">Tenaga Kerja Perempuan</span>
                      <span className="font-medium">{docResult.totalFemaleWorkers} Orang</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-border/60">
                      <span className="text-muted-foreground">Pekerja PKWT / Kontrak</span>
                      <span className="font-medium">{docResult.totalContractWorkers} Orang</span>
                    </div>
                    {docResult.effectivePeriodStart && docResult.effectivePeriodEnd && (
                      <div className="flex justify-between py-1">
                        <span className="text-muted-foreground">Masa Berlaku Dokumen</span>
                        <span className="font-mono font-bold text-accent">
                          {docResult.effectivePeriodStart} s.d. {docResult.effectivePeriodEnd}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Audit Timeline */}
              <div className="space-y-4 pt-4 border-t border-border">
                <h4 className="font-display font-bold text-sm text-foreground flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-accent" />
                  <span>Rekam Jejak Audit Penanganan (Audit Trail)</span>
                </h4>

                <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-border">
                  {(docResult.timeline || []).map((evt, idx) => (
                    <div key={evt.id || idx} className="relative space-y-1">
                      <span className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-accent ring-4 ring-background" />
                      <div className="flex items-center space-x-2 text-xs">
                        <span className="font-bold text-foreground">{evt.title}</span>
                        <span className="font-mono text-[11px] text-muted-foreground">({evt.timestamp})</span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{evt.description}</p>
                      <p className="text-[11px] text-muted-foreground font-mono">
                        Aktor: {evt.actorName} ({evt.actorRole})
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* RESULT VIEW: DISPUTE APPLICATION */}
      {disputeResult && (
        <div className="space-y-6 pt-4 max-w-5xl mx-auto">
          <Card className="border-border">
            <CardHeader className="p-6 border-b border-border bg-muted/20">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="font-mono text-xs text-destructive border-destructive/40">
                      Kasus Perselisihan {disputeResult.disputeType}
                    </Badge>
                    <span className="font-mono text-xs text-muted-foreground">
                      Terdaftar: {disputeResult.submittedAt}
                    </span>
                  </div>
                  <CardTitle className="font-display text-2xl text-foreground">
                    {disputeResult.title}
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Nomor Registrasi: <strong className="font-mono text-foreground text-sm">{disputeResult.ticketNumber}</strong>
                  </CardDescription>
                </div>

                <div className="flex items-center space-x-2">
                  <Badge
                    variant={
                      disputeResult.status === 'RECOMMENDATION_ISSUED' || disputeResult.status === 'COMPLETED'
                        ? 'default'
                        : disputeResult.status === 'SCHEDULED_MEDIATION'
                        ? 'secondary'
                        : 'outline'
                    }
                    className="text-xs px-3 py-1 font-mono uppercase tracking-wider"
                  >
                    {disputeResult.status}
                  </Badge>
                  <Button variant="outline" size="sm" onClick={handleShareLink} className="text-xs">
                    <Share2 className="w-3.5 h-3.5 mr-1" />
                    Bagi Tautan
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-6 md:p-8 space-y-6">
              {/* Scheduled Mediation Banner */}
              {disputeResult.status === 'SCHEDULED_MEDIATION' && disputeResult.mediationSession && (
                <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center space-x-2 text-blue-900 dark:text-blue-300 font-bold">
                      <Calendar className="w-4 h-4 text-primary" />
                      <span>Jadwal Sidang Mediasi ke-{disputeResult.mediationSession.sessionNumber} Ditetapkan</span>
                    </div>
                    <p className="text-foreground">
                      Waktu: <strong>{disputeResult.mediationSession.scheduledDate} WIB</strong>
                    </p>
                    <p className="text-muted-foreground">
                      Tempat: {disputeResult.mediationSession.room}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => setOfficialDocOpen(true)}
                    className="shrink-0 bg-primary hover:bg-primary/90 text-primary-foreground text-xs"
                  >
                    <Printer className="w-3.5 h-3.5 mr-1.5" />
                    Cetak Surat Panggilan Sidang
                  </Button>
                </div>
              )}

              {/* Recommendation Issued Banner */}
              {disputeResult.status === 'RECOMMENDATION_ISSUED' && (
                <div className="p-4 rounded-lg bg-accent/10 border border-accent/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center space-x-2 text-amber-900 dark:text-amber-300 font-bold">
                      <Scale className="w-4 h-4 text-accent" />
                      <span>Surat Anjuran Tertulis Mediator Resmi Diterbitkan</span>
                    </div>
                    <p className="text-foreground font-mono">
                      No. Anjuran: {disputeResult.recommendationNumber || '560/ANJ-04/DISNAKERINDAG/2026'}
                    </p>
                    <p className="text-muted-foreground italic">
                      &quot;{disputeResult.recommendationSummary}&quot;
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => setOfficialDocOpen(true)}
                    className="shrink-0 bg-accent hover:bg-accent/90 text-accent-foreground text-xs"
                  >
                    <FileCheck2 className="w-3.5 h-3.5 mr-1.5" />
                    Buka Surat Anjuran
                  </Button>
                </div>
              )}

              {/* Parties and Claims Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-muted/20 p-5 rounded-lg border border-border text-xs">
                <div className="space-y-3">
                  <h4 className="font-display font-bold text-sm text-foreground">Pihak yang Berselisih</h4>
                  <div className="space-y-2">
                    <div className="p-3 rounded bg-card border border-border space-y-1">
                      <span className="text-[10px] uppercase font-mono text-accent">Pihak Pelapor</span>
                      <p className="font-bold text-foreground">{disputeResult.reportingPartyName}</p>
                      <p className="text-muted-foreground">{disputeResult.reportingPartyAddress}</p>
                      <p className="text-muted-foreground font-mono">Kontak: {disputeResult.reportingPartyPhone}</p>
                    </div>

                    <div className="p-3 rounded bg-card border border-border space-y-1">
                      <span className="text-[10px] uppercase font-mono text-muted-foreground">Pihak Terlapor</span>
                      <p className="font-bold text-foreground">{disputeResult.reportedPartyName}</p>
                      <p className="text-muted-foreground">{disputeResult.reportedPartyAddress}</p>
                      <p className="text-muted-foreground font-mono">Kontak: {disputeResult.reportedPartyContact}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-display font-bold text-sm text-foreground">Pokok Perkara &amp; Tuntutan</h4>
                  <div className="space-y-2">
                    <div className="p-3 rounded bg-card border border-border space-y-1.5">
                      <span className="text-muted-foreground">Jumlah Pekerja Terdampak:</span>
                      <p className="font-bold text-foreground">{disputeResult.affectedWorkersCount} Orang</p>
                      <span className="text-muted-foreground">Nilai Tuntutan Finansial:</span>
                      <p className="font-mono font-bold text-base text-accent">
                        {disputeResult.financialClaimAmount
                          ? `Rp ${disputeResult.financialClaimAmount.toLocaleString('id-ID')}`
                          : 'Tidak disebutkan'}
                      </p>
                      <span className="text-muted-foreground">Tuntutan Pokok:</span>
                      <p className="text-foreground">{disputeResult.claimsRequested || 'Tidak disebutkan'}</p>
                    </div>

                    {/* Assigned Mediator Profile */}
                    {disputeResult.assignedMediator && (
                      <div className="p-3 rounded bg-card border border-border space-y-1">
                        <span className="text-[10px] uppercase font-mono text-accent">Mediator Resmi Ditugaskan</span>
                        <p className="font-bold text-foreground">{disputeResult.assignedMediator.name}</p>
                        <p className="text-muted-foreground text-[11px] font-mono">
                          NIP: {disputeResult.assignedMediator.nip}
                        </p>
                        <p className="text-muted-foreground text-[11px]">{disputeResult.assignedMediator.position}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Bipartite Status and Chronology */}
              <div className="space-y-3">
                <h4 className="font-display font-bold text-sm text-foreground">
                  Catatan Perundingan Bipartit &amp; Kronologi
                </h4>
                <div className="p-4 rounded-md border border-border bg-card text-xs space-y-2 leading-relaxed">
                  {disputeResult.bipartiteDates && disputeResult.bipartiteDates.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-2 text-accent font-semibold">
                      <CheckCircle2 className="w-4 h-4 text-primary" />
                      <span>Perundingan Bipartit Telah Dilaksanakan</span>
                      <span className="text-muted-foreground font-mono">
                        (Tanggal: {disputeResult.bipartiteDates.join(', ')})
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2 text-muted-foreground font-semibold">
                      <Info className="w-4 h-4" />
                      <span>Perundingan Bipartit Belum Dilaporkan</span>
                    </div>
                  )}
                  <p className="text-muted-foreground">
                    <strong className="text-foreground">Hasil Bipartit: </strong>
                    {disputeResult.bipartiteResultSummary || 'Belum diisi'}
                  </p>
                  <p className="text-muted-foreground">
                    <strong className="text-foreground">Kronologi Kasus: </strong>
                    {disputeResult.chronologySummary || 'Belum diisi'}
                  </p>
                </div>
              </div>

              {/* Audit Timeline */}
              <div className="space-y-4 pt-4 border-t border-border">
                <h4 className="font-display font-bold text-sm text-foreground flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-accent" />
                  <span>Kronologi Mediasi &amp; Rekam Jejak Audit</span>
                </h4>

                <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-border">
                  {(disputeResult.timeline || []).map((evt, idx) => (
                    <div key={evt.id || idx} className="relative space-y-1">
                      <span className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-accent ring-4 ring-background" />
                      <div className="flex items-center space-x-2 text-xs">
                        <span className="font-bold text-foreground">{evt.title}</span>
                        <span className="font-mono text-[11px] text-muted-foreground">({evt.timestamp})</span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{evt.description}</p>
                      <p className="text-[11px] text-muted-foreground font-mono">
                        Aktor: {evt.actorName} ({evt.actorRole})
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* NOT FOUND NOTIFICATION */}
      {searched && !docResult && !disputeResult && (
        <div className="max-w-md mx-auto text-center py-12 space-y-3 bg-muted/20 border border-border rounded-xl p-6">
          <AlertCircle className="w-10 h-10 text-muted-foreground mx-auto" />
          <h3 className="font-display font-bold text-lg text-foreground">
            Nomor Tiket &quot;{activeTicket}&quot; Tidak Ditemukan
          </h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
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

      {/* Official Certificate / Notice Modal */}
      <OfficialDocumentModal
        isOpen={officialDocOpen}
        onClose={() => setOfficialDocOpen(false)}
        document={docResult || undefined}
        dispute={disputeResult || undefined}
      />
    </div>
  );
};
