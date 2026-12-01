import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Shield,
  FileCheck2,
  Scale,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  Clock,
  Calendar,
  Filter,
  Eye,
  PlusCircle,
  FileText,
  UserCheck,
  Send,
  Building2,
  FolderSync,
  AlertTriangle,
  Lock,
  Download,
  Trash2,
} from 'lucide-react';
import { downloadAttachedFile } from '@/utils/fileUploadHelper';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import { SiapHiStorage } from '@/services/storage';
import { useDataRefresh } from '@/hooks/use-data-refresh';
import { OfficialDocumentModal } from '@/components/common/OfficialDocumentModal';
import type {
  DocumentApplication,
  DisputeApplication,
  ConsultationTicket,
  SubmissionStatus,
} from '@/types/siap-hi';

const MEDIATOR_LIST = [
  {
    name: 'Drs. Hendra Gunawan, M.Si.',
    nip: '19740512 199903 1 004',
    position: 'Mediator Hubungan Industrial Ahli Madya',
  },
  {
    name: 'Iwan Setiawan, S.H.',
    nip: '19790814 200501 1 009',
    position: 'Mediator Hubungan Industrial Ahli Muda',
  },
  {
    name: 'Siti Rahmawati, S.Sos.',
    nip: '19840218 200902 2 003',
    position: 'Pengawas Ketenagakerjaan & Verifikator HI',
  },
];

export const OfficerDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [adminSession, setAdminSession] = useState(SiapHiStorage.getAdminSession());
  const [activeTab, setActiveTab] = useState('doc-queue');
  const [documents, setDocuments] = useState<DocumentApplication[]>([]);
  const [disputes, setDisputes] = useState<DisputeApplication[]>([]);
  const [consultations, setConsultations] = useState<ConsultationTicket[]>([]);

  useEffect(() => {
    const session = SiapHiStorage.getAdminSession();
    setAdminSession(session);
    if (!session) {
      toast.error('Akses Terbatas: Silakan login sebagai Petugas/Admin resmi untuk mengakses Meja Mediasi & Telaah.');
      navigate('/admin/login', { replace: true });
    }
  }, [navigate]);

  // Filter states
  const [docFilter, setDocFilter] = useState<string>('ALL');
  const [disputeFilter, setDisputeFilter] = useState<string>('ALL');

  // Document Verification Dialog
  const [selectedDoc, setSelectedDoc] = useState<DocumentApplication | null>(null);
  const [docActionStatus, setDocActionStatus] = useState<SubmissionStatus>('IN_VERIFICATION');
  const [docNotes, setDocNotes] = useState('');
  const [certificateNum, setCertificateNum] = useState('');
  const [revisionItems, setRevisionItems] = useState<string[]>([
    'Lampirkan naskah draf terbaru bertanda tangan pimpinan perusahaan',
    'Lengkapi berita acara saran dan pertimbangan wakil pekerja',
    'Sertakan struktur dan skala upah sesuai PP No. 36/2021',
  ]);
  const [selectedRevisionItems, setSelectedRevisionItems] = useState<string[]>([]);

  // Dispute Mediation Scheduling Dialog
  const [selectedDispute, setSelectedDispute] = useState<DisputeApplication | null>(null);
  const [disputeActionStatus, setDisputeActionStatus] = useState<SubmissionStatus>('SCHEDULED_MEDIATION');
  const [assignedMediatorIndex, setAssignedMediatorIndex] = useState(0);
  const [sessionNum, setSessionNum] = useState(1);
  const [sessionDate, setSessionDate] = useState('2026-03-12 09:30');
  const [sessionRoom, setSessionRoom] = useState('Ruang Mediasi 1, Kantor Disnakerindag Kab. Bangka');
  const isSuperAdmin = adminSession?.role === 'SUPER_ADMIN';
  const [hearingNotes, setHearingNotes] = useState('');
  const [recommendationNumber, setRecommendationNumber] = useState('');
  const [recommendationSummary, setRecommendationSummary] = useState('');

  // Consultation Answer Dialog
  const [selectedConsult, setSelectedConsult] = useState<ConsultationTicket | null>(null);
  const [consultAnswer, setConsultAnswer] = useState('');
  const [publishFaq, setPublishFaq] = useState(true);

  // Preview official document modal
  const [previewDoc, setPreviewDoc] = useState<DocumentApplication | null>(null);
  const [previewDispute, setPreviewDispute] = useState<DisputeApplication | null>(null);
  const [officialModalOpen, setOfficialModalOpen] = useState(false);

  // Delete confirmation state
  const [docToDelete, setDocToDelete] = useState<DocumentApplication | null>(null);
  const [disputeToDelete, setDisputeToDelete] = useState<DisputeApplication | null>(null);

  // Daftar petugas aktif diambil dari akun petugas resmi (tersinkron dengan data akun)
  const officerAccounts = SiapHiStorage.getAdminAccounts().filter((acc) => acc.isActive);
  const officerList =
    officerAccounts.length > 0
      ? officerAccounts.map((acc) => ({ name: acc.name, nip: acc.nip, position: acc.position }))
      : MEDIATOR_LIST;

  const loadAll = () => {
    setDocuments(SiapHiStorage.getDocuments());
    setDisputes(SiapHiStorage.getDisputes());
    setConsultations(SiapHiStorage.getConsultations());
  };

  useEffect(() => {
    loadAll();
  }, []);
  useDataRefresh(loadAll);

  // Filtered lists
  const filteredDocs = documents.filter((d) => {
    if (docFilter === 'ALL') return true;
    return d.status === docFilter;
  });

  const filteredDisputes = disputes.filter((disp) => {
    if (disputeFilter === 'ALL') return true;
    return disp.status === disputeFilter;
  });

  // Open Doc Verification Modal
  const handleOpenDocModal = (doc: DocumentApplication) => {
    setSelectedDoc(doc);
    setDocActionStatus(doc.status === 'SUBMITTED' ? 'IN_VERIFICATION' : doc.status);
    setDocNotes(doc.officerNotes || '');
    setCertificateNum(
      doc.certificateNumber ||
        `560/${String(Math.floor(Math.random() * 800 + 100))}/DISNAKERINDAG-HI/2026`
    );
    setSelectedRevisionItems(doc.revisionChecklist || []);
  };

  const handleSaveDocVerification = () => {
    if (!selectedDoc) return;

    SiapHiStorage.updateDocumentStatus(
      selectedDoc.id,
      docActionStatus,
      docNotes,
      docActionStatus === 'REVISION_REQUIRED' ? selectedRevisionItems : undefined,
      docActionStatus === 'APPROVED' ? certificateNum : undefined,
      adminSession
        ? {
            name: adminSession.name,
            nip: adminSession.nip,
            position: adminSession.position,
            role: adminSession.role,
          }
        : undefined
    );

    setSelectedDoc(null);
    loadAll();
    toast.success(`Status permohonan ${selectedDoc.ticketNumber} berhasil diperbarui menjadi ${docActionStatus}`);
  };

  // Open Dispute Mediation Modal
  const handleOpenDisputeModal = (disp: DisputeApplication) => {
    setSelectedDispute(disp);
    setDisputeActionStatus(
      disp.status === 'SUBMITTED' || disp.status === 'IN_VERIFICATION'
        ? 'SCHEDULED_MEDIATION'
        : disp.status
    );
    setSessionNum(disp.mediationSession ? disp.mediationSession.sessionNumber + 1 : 1);
    setSessionDate(disp.mediationSession?.scheduledDate || '2026-03-15 09:30');
    setSessionRoom(disp.mediationSession?.room || 'Ruang Mediasi 1, Kantor Disnakerindag Kab. Bangka');
    const selfIndex = officerList.findIndex(
      (officer) => officer.nip === adminSession?.nip || officer.name === adminSession?.name
    );
    setAssignedMediatorIndex(selfIndex >= 0 ? selfIndex : 0);
    setHearingNotes(disp.officerNotes || 'Kedua belah pihak wajib hadir dengan surat kuasa asli.');
    setRecommendationNumber(disp.recommendationNumber || `560/ANJ-${String(Math.floor(Math.random() * 50 + 1)).padStart(2, '0')}/DISNAKERINDAG/2026`);
    setRecommendationSummary(disp.recommendationSummary || '');
  };

  const handleSaveDisputeMediation = () => {
    if (!selectedDispute) return;

    const med = officerList[assignedMediatorIndex] ?? officerList[0];

    const sessionObj =
      disputeActionStatus === 'SCHEDULED_MEDIATION'
        ? {
            sessionNumber: sessionNum,
            scheduledDate: sessionDate,
            room: sessionRoom,
            notes: hearingNotes,
          }
        : undefined;

    SiapHiStorage.updateDisputeMediation(
      selectedDispute.id,
      disputeActionStatus,
      med,
      sessionObj,
      hearingNotes,
      disputeActionStatus === 'RECOMMENDATION_ISSUED' ? recommendationNumber : undefined,
      disputeActionStatus === 'RECOMMENDATION_ISSUED' ? recommendationSummary : undefined
    );

    setSelectedDispute(null);
    loadAll();
    toast.success(`Kasus perselisihan ${selectedDispute.ticketNumber} berhasil diperbarui.`);
  };

  // Open Consultation Modal
  const handleOpenConsultModal = (c: ConsultationTicket) => {
    setSelectedConsult(c);
    setConsultAnswer(c.answerContent || '');
    setPublishFaq(c.isPublicFaq);
  };

  const handleSaveConsultAnswer = () => {
    if (!selectedConsult) return;
    if (!consultAnswer.trim()) {
      toast.error('Mohon isi konten jawaban konsultasi sebelum mengirim.');
      return;
    }

    SiapHiStorage.answerConsultation(
      selectedConsult.id,
      consultAnswer,
      publishFaq,
      adminSession
        ? {
            name: adminSession.name,
            nip: adminSession.nip,
            position: adminSession.position,
            role: adminSession.role,
          }
        : undefined
    );
    setSelectedConsult(null);
    loadAll();
    toast.success(`Jawaban konsultasi untuk ${selectedConsult.applicantName} berhasil dikirim!`);
  };

  const handlePreviewSK = (doc: DocumentApplication) => {
    setPreviewDoc(doc);
    setPreviewDispute(null);
    setOfficialModalOpen(true);
  };

  const handlePreviewDispute = (disp: DisputeApplication) => {
    setPreviewDispute(disp);
    setPreviewDoc(null);
    setOfficialModalOpen(true);
  };

  const handleDeleteDocument = () => {
    if (!docToDelete) return;
    if (adminSession?.role !== 'SUPER_ADMIN') {
      toast.error('Hanya Super Administrator yang berwenang menghapus arsip berkas.');
      setDocToDelete(null);
      return;
    }
    const actorName = adminSession?.name || 'Petugas Disnakerindag';
    const deleted = SiapHiStorage.deleteDocument(docToDelete.id, actorName);
    if (deleted) {
      toast.success(`Berkas ${docToDelete.ticketNumber} (${docToDelete.companyName}) berhasil dihapus dari arsip.`);
      loadAll();
    } else {
      toast.error('Gagal menghapus berkas. Data tidak ditemukan.');
    }
    setDocToDelete(null);
  };

  const handleDeleteDispute = () => {
    if (!disputeToDelete) return;
    if (adminSession?.role !== 'SUPER_ADMIN') {
      toast.error('Hanya Super Administrator yang berwenang menghapus arsip sengketa.');
      setDisputeToDelete(null);
      return;
    }
    const actorName = adminSession?.name || 'Petugas Disnakerindag';
    const deleted = SiapHiStorage.deleteDispute(disputeToDelete.id, actorName);
    if (deleted) {
      toast.success(`Sengketa ${disputeToDelete.ticketNumber} berhasil dihapus dari arsip mediasi.`);
      loadAll();
    } else {
      toast.error('Gagal menghapus sengketa. Data tidak ditemukan.');
    }
    setDisputeToDelete(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 w-full">
      {/* Officer Workbench Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono uppercase text-accent tracking-wider mb-1">
            <Shield className="w-3.5 h-3.5" />
            <span>Panel Kerja Petugas &amp; Mediator Hubungan Industrial</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
            Meja Kerja Pelayanan Hubungan Industrial (Disnakerindag Bangka)
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Verifikasi berkas PP/PKB, penjadwalan sidang mediasi perselisihan ketenagakerjaan, dan penerbitan produk hukum resmi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="text-right min-w-0">
            <Badge variant="outline" className="text-xs font-mono border-accent text-accent py-1 px-2.5 max-w-full truncate">
              Petugas Aktif: {adminSession?.name || 'Belum login'}
            </Badge>
            <p className="text-[10px] font-mono text-muted-foreground mt-1">
              {adminSession?.position || '-'} &middot; NIP {adminSession?.nip || '-'}
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={loadAll} className="text-xs">
            <FolderSync className="w-3.5 h-3.5 mr-1" />
            Segarkan Data
          </Button>
        </div>
      </div>

      {/* KPI Cards for Officer */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-lg bg-card border border-border">
          <span className="text-[11px] font-mono uppercase text-muted-foreground">Berkas Masuk &amp; Telaah</span>
          <div className="font-display text-2xl font-bold mt-1 text-foreground">
            {documents.filter((d) => d.status === 'SUBMITTED' || d.status === 'IN_VERIFICATION').length}
          </div>
          <p className="text-[11px] text-muted-foreground mt-0.5">Memerlukan verifikasi petugas</p>
        </div>

        <div className="p-4 rounded-lg bg-card border border-border">
          <span className="text-[11px] font-mono uppercase text-muted-foreground">Mediasi Terjadwal</span>
          <div className="font-display text-2xl font-bold mt-1 text-accent">
            {disputes.filter((d) => d.status === 'SCHEDULED_MEDIATION' || d.status === 'IN_MEDIATION').length}
          </div>
          <p className="text-[11px] text-muted-foreground mt-0.5">Sidang klarifikasi aktif</p>
        </div>

        <div className="p-4 rounded-lg bg-card border border-border">
          <span className="text-[11px] font-mono uppercase text-muted-foreground">SK PP/PKB Disahkan</span>
          <div className="font-display text-2xl font-bold mt-1 text-primary">
            {documents.filter((d) => d.status === 'APPROVED').length}
          </div>
          <p className="text-[11px] text-muted-foreground mt-0.5">Dokumen legalitas berlaku</p>
        </div>

        <div className="p-4 rounded-lg bg-card border border-border">
          <span className="text-[11px] font-mono uppercase text-muted-foreground">Konsultasi Menunggu</span>
          <div className="font-display text-2xl font-bold mt-1 text-primary">
            {consultations.filter((c) => c.status === 'PENDING').length}
          </div>
          <p className="text-[11px] text-muted-foreground mt-0.5">Pertanyaan norma kerja pekerja</p>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid grid-cols-3 max-w-xl">
          <TabsTrigger value="doc-queue" className="text-xs">{"Antrean Dokumen PP/PKWT ( )"}</TabsTrigger>
          <TabsTrigger value="dispute-queue" className="text-xs">
            <Scale className="w-3.5 h-3.5 mr-1.5" />
            Mediasi Perselisihan ({disputes.length})
          </TabsTrigger>
          <TabsTrigger value="consult-queue" className="text-xs">
            <MessageSquare className="w-3.5 h-3.5 mr-1.5" />
            Konsultasi Daring ({consultations.length})
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: DOCUMENT VERIFICATION QUEUE */}
        <TabsContent value="doc-queue" className="space-y-4">
          <Card>
            <CardHeader className="p-5 pb-3 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle className="font-display text-lg">
                  Verifikasi Berkas Peraturan Perusahaan, PKB &amp; LKS Bipartit
                </CardTitle>
                <CardDescription className="text-xs">
                  Periksa kelengkapan klausul, terbitkan catatan revisi, atau sahkan Surat Keputusan resmi.
                </CardDescription>
              </div>

              {/* Status Filter */}
              <div className="flex items-center space-x-2">
                <span className="text-xs text-muted-foreground">Filter:</span>
                <Select value={docFilter} onValueChange={setDocFilter}>
                  <SelectTrigger className="w-[170px] h-8 text-xs">
                    <SelectValue placeholder="Semua Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Semua Berkas ({documents.length})</SelectItem>
                    <SelectItem value="SUBMITTED">Permohonan Masuk</SelectItem>
                    <SelectItem value="IN_VERIFICATION">Sedang Diverifikasi</SelectItem>
                    <SelectItem value="REVISION_REQUIRED">Perlu Revisi</SelectItem>
                    <SelectItem value="APPROVED">Telah Disahkan</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>

            <CardContent className="p-5 pt-0">
              <div className="w-full max-w-full overflow-x-auto bg-card rounded-md border border-border mt-4">
                <table className="w-full text-xs text-left">
                  <thead className="bg-muted/50 text-muted-foreground uppercase font-mono text-[11px] border-b border-border">
                    <tr>
                      <th className="py-3 px-4 whitespace-nowrap">No. Registrasi</th>
                      <th className="py-3 px-4 whitespace-nowrap">Layanan</th>
                      <th className="py-3 px-4 whitespace-nowrap">Perusahaan</th>
                      <th className="py-3 px-4 whitespace-nowrap">Pemohon</th>
                      <th className="py-3 px-4 whitespace-nowrap">Petugas Verifikator</th>
                      <th className="py-3 px-4 whitespace-nowrap">Sektor / Lokasi</th>
                      <th className="py-3 px-4 whitespace-nowrap">Jumlah Pekerja</th>
                      <th className="py-3 px-4 whitespace-nowrap">Status</th>
                      <th className="py-3 px-4 whitespace-nowrap text-right">Aksi Petugas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredDocs.map((doc) => (
                      <tr key={doc.id} className="hover:bg-muted/30 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-accent whitespace-nowrap">
                          {doc.ticketNumber}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <Badge variant="outline" className="text-[10px] font-mono">
                            {doc.serviceCategory}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap font-medium">
                          {doc.companyName}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-muted-foreground">
                          {doc.applicantName}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          {doc.assignedOfficer ? (
                            <span className="text-foreground">{doc.assignedOfficer}</span>
                          ) : (
                            <span className="text-muted-foreground italic">Belum ditugaskan</span>
                          )}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-muted-foreground">
                          {doc.businessSector} (Kec. {doc.district})
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          {doc.totalMaleWorkers + doc.totalFemaleWorkers} Org
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <Badge
                            variant={
                              doc.status === 'APPROVED'
                                ? 'default'
                                : doc.status === 'REVISION_REQUIRED'
                                ? 'destructive'
                                : 'secondary'
                            }
                            className="text-[10px]"
                          >
                            {doc.status}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-right">
                          <div className="flex items-center justify-end space-x-1.5">
                            <Button
                              variant="default"
                              size="sm"
                              onClick={() => handleOpenDocModal(doc)}
                              className="h-7 text-xs px-2.5 bg-primary text-primary-foreground"
                            >
                              <UserCheck className="w-3.5 h-3.5 mr-1" />
                              Verifikasi
                            </Button>

                            {doc.status === 'APPROVED' && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handlePreviewSK(doc)}
                                className="h-7 text-xs px-2 border-emerald-600 text-primary hover:bg-emerald-50"
                              >
                                <Eye className="w-3.5 h-3.5 mr-1" />
                                Pratinjau SK
                              </Button>
                            )}

                            {isSuperAdmin && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setDocToDelete(doc)}
                                className="h-7 text-xs px-2 border-destructive/60 text-destructive hover:bg-destructive/10"
                                title="Hapus berkas dari arsip"
                              >
                                <Trash2 className="w-3.5 h-3.5 mr-1" />
                                Hapus
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 2: DISPUTE MEDIATION QUEUE */}
        <TabsContent value="dispute-queue" className="space-y-4">
          <Card>
            <CardHeader className="p-5 pb-3 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle className="font-display text-lg">
                  Manajemen Sengketa &amp; Penjadwalan Sidang Mediasi
                </CardTitle>
                <CardDescription className="text-xs">
                  Penugasan mediator, pengaturan sidang klarifikasi/mediasi, dan penerbitan Anjuran Tertulis.
                </CardDescription>
              </div>

              {/* Dispute Filter */}
              <div className="flex items-center space-x-2">
                <span className="text-xs text-muted-foreground">Filter:</span>
                <Select value={disputeFilter} onValueChange={setDisputeFilter}>
                  <SelectTrigger className="w-[170px] h-8 text-xs">
                    <SelectValue placeholder="Semua Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Semua Kasus ({disputes.length})</SelectItem>
                    <SelectItem value="SUBMITTED">Laporan Masuk</SelectItem>
                    <SelectItem value="SCHEDULED_MEDIATION">Mediasi Dijadwalkan</SelectItem>
                    <SelectItem value="IN_MEDIATION">Sedang Sidang</SelectItem>
                    <SelectItem value="RECOMMENDATION_ISSUED">Anjuran Terbit</SelectItem>
                    <SelectItem value="COMPLETED">Selesai Damai (PB)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>

            <CardContent className="p-5 pt-0">
              <div className="w-full max-w-full overflow-x-auto bg-card rounded-md border border-border mt-4">
                <table className="w-full text-xs text-left">
                  <thead className="bg-muted/50 text-muted-foreground uppercase font-mono text-[11px] border-b border-border">
                    <tr>
                      <th className="py-3 px-4 whitespace-nowrap">No. Registrasi</th>
                      <th className="py-3 px-4 whitespace-nowrap">Kategori Sengketa</th>
                      <th className="py-3 px-4 whitespace-nowrap">Para Pihak</th>
                      <th className="py-3 px-4 whitespace-nowrap">Mediator</th>
                      <th className="py-3 px-4 whitespace-nowrap">Sidang Terjadwal</th>
                      <th className="py-3 px-4 whitespace-nowrap">Status</th>
                      <th className="py-3 px-4 whitespace-nowrap text-right">Tindakan Mediator</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredDisputes.map((disp) => (
                      <tr key={disp.id} className="hover:bg-muted/30 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-accent whitespace-nowrap">
                          {disp.ticketNumber}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <Badge variant="outline" className="text-[10px] font-mono">
                            {disp.disputeType}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="font-semibold text-foreground">{disp.reportingPartyName}</div>
                          <div className="text-[11px] text-muted-foreground">vs {disp.reportedPartyName}</div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-muted-foreground">
                          {disp.assignedMediator?.name || 'Belum ditugaskan'}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          {disp.mediationSession ? (
                            <span className="font-mono text-accent font-semibold">
                              {disp.mediationSession.scheduledDate}
                            </span>
                          ) : (
                            <span className="text-muted-foreground italic">Menunggu Jadwal</span>
                          )}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <Badge
                            variant={
                              disp.status === 'RECOMMENDATION_ISSUED' || disp.status === 'COMPLETED'
                                ? 'default'
                                : disp.status === 'SCHEDULED_MEDIATION'
                                ? 'secondary'
                                : 'outline'
                            }
                            className="text-[10px]"
                          >
                            {disp.status}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-right">
                          <div className="flex items-center justify-end space-x-1.5">
                            <Button
                              variant="default"
                              size="sm"
                              onClick={() => handleOpenDisputeModal(disp)}
                              className="h-7 text-xs px-2.5 bg-primary text-primary-foreground"
                            >
                              <Calendar className="w-3.5 h-3.5 mr-1" />
                              Kelola Sidang
                            </Button>

                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handlePreviewDispute(disp)}
                              className="h-7 text-xs px-2"
                            >
                              <Eye className="w-3.5 h-3.5 mr-1" />
                              Surat Resmi
                            </Button>

                            {isSuperAdmin && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setDisputeToDelete(disp)}
                                className="h-7 text-xs px-2 border-destructive/60 text-destructive hover:bg-destructive/10"
                                title="Hapus sengketa dari arsip"
                              >
                                <Trash2 className="w-3.5 h-3.5 mr-1" />
                                Hapus
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 3: CONSULTATIONS DESK */}
        <TabsContent value="consult-queue" className="space-y-4">
          <Card>
            <CardHeader className="p-5 pb-3 border-b border-border">
              <CardTitle className="font-display text-lg">
                Pusat Tanggapan Konsultasi Hukum Ketenagakerjaan
              </CardTitle>
              <CardDescription className="text-xs">
                Kirimkan advis hukum dan penjelasan normatif kepada pekerja atau HRD perusahaan.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-5">
              <div className="space-y-4">
                {consultations.map((c) => (
                  <div
                    key={c.id}
                    className="p-4 rounded-lg border border-border bg-card space-y-3 hover:border-accent transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-mono font-bold text-xs text-accent">{c.ticketNumber}</span>
                          <Badge variant="outline" className="text-[10px]">{c.category}</Badge>
                          <span className="text-[11px] text-muted-foreground">• {c.submittedAt}</span>
                        </div>
                        <h4 className="font-display font-bold text-sm text-foreground">{c.subject}</h4>
                        <p className="text-xs text-muted-foreground">
                          Dari: <strong>{c.applicantName}</strong> ({c.applicantCategory}) • {c.phone}
                        </p>
                      </div>

                      <Badge
                        variant={c.status === 'ANSWERED' ? 'default' : 'secondary'}
                        className="text-[10px]"
                      >
                        {c.status === 'ANSWERED' ? 'Sudah Dijawab' : 'Menunggu Jawaban'}
                      </Badge>
                    </div>

                    <div className="bg-muted/40 p-3 rounded text-xs text-foreground italic border-l-2 border-accent">
                      &quot;{c.question}&quot;
                    </div>

                    {c.answerContent && (
                      <div className="bg-primary/10 border border-primary/20 p-3 rounded text-xs space-y-1">
                        <div className="flex items-center justify-between text-emerald-800 dark:text-emerald-300 font-semibold">
                          <span>Jawaban Resmi Mediator ({c.answeredBy}):</span>
                          <span className="text-[11px] font-mono text-muted-foreground">{c.answeredAt}</span>
                        </div>
                        <p className="text-foreground leading-relaxed">{c.answerContent}</p>
                      </div>
                    )}

                    <div className="flex justify-end pt-2 border-t border-border">
                      <Button
                        size="sm"
                        onClick={() => handleOpenConsultModal(c)}
                        className="text-xs bg-primary text-primary-foreground"
                      >
                        <Send className="w-3.5 h-3.5 mr-1.5" />
                        {c.status === 'ANSWERED' ? 'Edit Tanggapan' : 'Tulis Tanggapan Resmi'}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* MODAL: DOCUMENT VERIFICATION WORKBENCH */}
      {selectedDoc && (
        <Dialog open={!!selectedDoc} onOpenChange={() => setSelectedDoc(null)}>
          <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-2xl max-h-[90dvh] overflow-y-auto p-6 space-y-4">
            <DialogHeader>
              <div className="flex items-center space-x-2 text-xs font-mono text-accent">
                <Shield className="w-4 h-4" />
                <span>Formulir Telaah Berkas Ketenagakerjaan</span>
              </div>
              <DialogTitle className="font-display text-xl">
                Verifikasi {selectedDoc.serviceCategory}: {selectedDoc.companyName}
              </DialogTitle>
              <DialogDescription className="text-xs">
                No. Registrasi: <span className="font-mono font-bold text-foreground">{selectedDoc.ticketNumber}</span> • Sektor: {selectedDoc.businessSector}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 text-xs">
              {/* Status Selector */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold">Tetapkan Status Pemeriksaan *</Label>
                <Select
                  value={docActionStatus}
                  onValueChange={(val: SubmissionStatus) => setDocActionStatus(val)}
                >
                  <SelectTrigger className="text-xs">
                    <SelectValue placeholder="Pilih Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="IN_VERIFICATION">Sedang Diverifikasi Petugas (In Verification)</SelectItem>
                    <SelectItem value="REVISION_REQUIRED">Memerlukan Perbaikan / Revisi Dokumen</SelectItem>
                    <SelectItem value="APPROVED">Sahkan &amp; Terbitkan Surat Keputusan Resmi</SelectItem>
                    <SelectItem value="REJECTED">Tolak Berkas (Tidak Memenuhi Norma Hukum)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* If Approved: Certificate Number */}
              {docActionStatus === 'APPROVED' && (
                <div className="p-4 rounded-lg bg-primary/10 border border-primary/30 space-y-3">
                  <div className="flex items-center space-x-2 text-emerald-800 dark:text-emerald-300 font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Penerbitan Surat Keputusan Pengesahan Disnakerindag Bangka</span>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Nomor Surat Keputusan (SK) Pengesahan Resmi</Label>
                    <Input
                      value={certificateNum}
                      onChange={(e) => setCertificateNum(e.target.value)}
                      className="text-xs font-mono"
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Dokumen SK digital akan otomatis diterbitkan dengan QR Code verifikasi Pemkab Bangka.
                  </p>
                </div>
              )}

              {/* If Revision Required: Checklist */}
              {docActionStatus === 'REVISION_REQUIRED' && (
                <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 space-y-3">
                  <div className="flex items-center space-x-2 text-destructive font-bold">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Daftar Periksa Kekurangan Berkas (Checklist Revisi)</span>
                  </div>

                  <div className="space-y-2">
                    {revisionItems.map((item, idx) => (
                      <div key={idx} className="flex items-center space-x-2">
                        <Checkbox
                          id={`rev-${idx}`}
                          checked={selectedRevisionItems.includes(item)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedRevisionItems([...selectedRevisionItems, item]);
                            } else {
                              setSelectedRevisionItems(selectedRevisionItems.filter((i) => i !== item));
                            }
                          }}
                        />
                        <label htmlFor={`rev-${idx}`} className="text-xs text-foreground cursor-pointer">
                          {item}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Officer Notes */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold">Catatan Resmi Petugas / Alasan Tindakan</Label>
                <Textarea
                  rows={3}
                  value={docNotes}
                  onChange={(e) => setDocNotes(e.target.value)}
                  placeholder="Ketik catatan telaah yuridis atau arahan perbaikan bagi pemohon..."
                  className="text-xs"
                />
              </div>

              {/* Uploaded Files to Review */}
              <div className="space-y-2 pt-2 border-t border-border">
                <span className="font-semibold text-xs">Berkas Pemohon yang Tersedia:</span>
                <div className="space-y-1.5">
                  {((selectedDoc && selectedDoc.attachedFiles) || []).map((f) => (
                    <div key={f.id} className="flex items-center justify-between p-2 rounded bg-muted/40 border border-border">
                      <div className="flex items-center space-x-2 truncate mr-2">
                        <FileText className="w-3.5 h-3.5 text-accent shrink-0" />
                        <span className="font-mono text-[11px] truncate">{f.name}</span>
                        <span className="text-[10px] text-muted-foreground">({f.sizeKb} KB)</span>
                      </div>
                      <div className="flex items-center space-x-1.5 shrink-0">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => downloadAttachedFile(f)}
                          className="h-6 px-1.5 text-[11px] text-accent hover:bg-accent/10"
                        >
                          <Download className="w-3 h-3 mr-1" />
                          Unduh
                        </Button>
                        <Badge variant="outline" className="text-[10px] font-mono">{f.status}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-4 border-t border-border">
              <Button variant="outline" size="sm" onClick={() => setSelectedDoc(null)} className="text-xs">
                Batal
              </Button>
              <Button size="sm" onClick={handleSaveDocVerification} className="text-xs bg-primary text-primary-foreground font-medium">
                Simpan &amp; Perbarui Status Berkas
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* MODAL: DISPUTE MEDIATION SCHEDULER */}
      {selectedDispute && (
        <Dialog open={!!selectedDispute} onOpenChange={() => setSelectedDispute(null)}>
          <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-2xl max-h-[90dvh] overflow-y-auto p-6 space-y-4">
            <DialogHeader>
              <div className="flex items-center space-x-2 text-xs font-mono text-accent">
                <Scale className="w-4 h-4" />
                <span>Pengaturan Sidang Mediasi Perselisihan</span>
              </div>
              <DialogTitle className="font-display text-xl">
                Kasus: {selectedDispute.ticketNumber}
              </DialogTitle>
              <DialogDescription className="text-xs">
                {selectedDispute.reportingPartyName} vs {selectedDispute.reportedPartyName}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 text-xs">
              {/* Status Action */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold">Status Penanganan Sengketa *</Label>
                <Select
                  value={disputeActionStatus}
                  onValueChange={(val: SubmissionStatus) => setDisputeActionStatus(val)}
                >
                  <SelectTrigger className="text-xs">
                    <SelectValue placeholder="Pilih Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SCHEDULED_MEDIATION">Jadwalkan Sidang Mediasi / Klarifikasi</SelectItem>
                    <SelectItem value="IN_MEDIATION">Sidang Mediasi Sedang Berlangsung</SelectItem>
                    <SelectItem value="RECOMMENDATION_ISSUED">Terbitkan Surat Anjuran Tertulis Mediator</SelectItem>
                    <SelectItem value="COMPLETED">Selesai Damai (Perjanjian Bersama / PB)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Mediator Assignment */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold">Pilih Mediator Hubungan Industrial Ditugaskan *</Label>
                <Select
                  value={String(assignedMediatorIndex)}
                  onValueChange={(val) => setAssignedMediatorIndex(Number(val))}
                >
                  <SelectTrigger className="text-xs">
                    <SelectValue placeholder="Pilih Mediator" />
                  </SelectTrigger>
                  <SelectContent>
                    {officerList.map((m, idx) => (
                      <SelectItem key={idx} value={String(idx)}>
                        {m.name} ({m.position})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Hearing Scheduling inputs */}
              {disputeActionStatus === 'SCHEDULED_MEDIATION' && (
                <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20 space-y-3">
                  <div className="flex items-center space-x-2 font-bold text-blue-900 dark:text-blue-300">
                    <Calendar className="w-4 h-4 text-primary" />
                    <span>Jadwal dan Lokasi Sidang Mediasi Tatap Muka</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Sidang Ke-</Label>
                      <Input
                        type="number"
                        min={1}
                        value={sessionNum}
                        onChange={(e) => setSessionNum(Number(e.target.value))}
                        className="text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Tanggal &amp; Waktu Sidang</Label>
                      <Input
                        value={sessionDate}
                        onChange={(e) => setSessionDate(e.target.value)}
                        placeholder="Contoh: 2026-03-15 09:30"
                        className="text-xs"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs">Ruangan Sidang</Label>
                    <Input
                      value={sessionRoom}
                      onChange={(e) => setSessionRoom(e.target.value)}
                      className="text-xs"
                    />
                  </div>
                </div>
              )}

              {/* If Recommendation Issued */}
              {disputeActionStatus === 'RECOMMENDATION_ISSUED' && (
                <div className="p-4 rounded-lg bg-accent/10 border border-accent/30 space-y-3">
                  <div className="flex items-center space-x-2 font-bold text-amber-900 dark:text-amber-300">
                    <Scale className="w-4 h-4 text-accent" />
                    <span>Penerbitan Surat Anjuran Tertulis (Pasal 13 UU No. 2/2004)</span>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs">Nomor Surat Anjuran Tertulis</Label>
                    <Input
                      value={recommendationNumber}
                      onChange={(e) => setRecommendationNumber(e.target.value)}
                      className="text-xs font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs">Ringkasan Anjuran Mediator</Label>
                    <Textarea
                      rows={3}
                      value={recommendationSummary}
                      onChange={(e) => setRecommendationSummary(e.target.value)}
                      placeholder="Menganjurkan agar pihak pengusaha membayarkan..."
                      className="text-xs"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label className="text-xs font-semibold">Catatan / Arahan Pemanggilan</Label>
                <Textarea
                  rows={2}
                  value={hearingNotes}
                  onChange={(e) => setHearingNotes(e.target.value)}
                  className="text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-4 border-t border-border">
              <Button variant="outline" size="sm" onClick={() => setSelectedDispute(null)} className="text-xs">
                Batal
              </Button>
              <Button size="sm" onClick={handleSaveDisputeMediation} className="text-xs bg-primary text-primary-foreground font-medium">
                Simpan &amp; Kirim Panggilan Mediasi
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* MODAL: ANSWER CONSULTATION */}
      {selectedConsult && (
        <Dialog open={!!selectedConsult} onOpenChange={() => setSelectedConsult(null)}>
          <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-xl p-6 space-y-4">
            <DialogHeader>
              <div className="flex items-center space-x-2 text-xs font-mono text-accent">
                <MessageSquare className="w-4 h-4" />
                <span>Konsultasi Hubungan Industrial: {selectedConsult.ticketNumber}</span>
              </div>
              <DialogTitle className="font-display text-lg">
                {selectedConsult.subject}
              </DialogTitle>
              <DialogDescription className="text-xs">
                Penanya: {selectedConsult.applicantName} ({selectedConsult.applicantCategory})
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded bg-muted/40 border border-border">
                <p className="font-semibold text-foreground mb-1">Pertanyaan:</p>
                <p className="text-muted-foreground">{selectedConsult.question}</p>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-semibold">Jawaban &amp; Advis Hukum Mediator *</Label>
                <Textarea
                  rows={5}
                  value={consultAnswer}
                  onChange={(e) => setConsultAnswer(e.target.value)}
                  placeholder="Uraikan dasar hukum UU Ketenagakerjaan / PP 35/2021 dan saran praktis bagi pemohon..."
                  className="text-xs"
                />
              </div>

              <div className="flex items-center space-x-2 pt-1">
                <Checkbox
                  id="pub-faq"
                  checked={publishFaq}
                  onCheckedChange={(c) => setPublishFaq(!!c)}
                />
                <label htmlFor="pub-faq" className="text-xs text-foreground cursor-pointer">
                  Terbitkan sebagai FAQ Publik untuk mengedukasi masyarakat Bangka
                </label>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-border">
              <Button variant="outline" size="sm" onClick={() => setSelectedConsult(null)} className="text-xs">
                Batal
              </Button>
              <Button size="sm" onClick={handleSaveConsultAnswer} className="text-xs bg-primary text-primary-foreground font-medium">
                Kirim Jawaban Resmi
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Delete Document Confirmation */}
      <AlertDialog open={!!docToDelete} onOpenChange={(open) => !open && setDocToDelete(null)}>
        <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
          <AlertDialogHeader>
            <div className="flex items-center space-x-2 text-destructive">
              <AlertTriangle className="w-4 h-4" />
              <span className="text-xs font-mono uppercase tracking-wider">Konfirmasi Penghapusan</span>
            </div>
            <AlertDialogTitle className="font-display text-lg">
              Hapus Berkas {docToDelete?.ticketNumber}?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-muted-foreground">
              Berkas permohonan <span className="font-semibold text-foreground">{docToDelete?.serviceCategory}</span> milik{' '}
              <span className="font-semibold text-foreground">{docToDelete?.companyName}</span> akan dihapus permanen dari arsip
              Disnakerindag Kabupaten Bangka. Tindakan ini tidak dapat dibatalkan dan akan tercatat pada log audit sistem.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="text-xs">Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteDocument}
              className="text-xs bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              <Trash2 className="w-3.5 h-3.5 mr-1" />
              Ya, Hapus Berkas
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Dispute Confirmation */}
      <AlertDialog open={!!disputeToDelete} onOpenChange={(open) => !open && setDisputeToDelete(null)}>
        <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
          <AlertDialogHeader>
            <div className="flex items-center space-x-2 text-destructive">
              <AlertTriangle className="w-4 h-4" />
              <span className="text-xs font-mono uppercase tracking-wider">Konfirmasi Penghapusan</span>
            </div>
            <AlertDialogTitle className="font-display text-lg">
              Hapus Sengketa {disputeToDelete?.ticketNumber}?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-muted-foreground">
              Arsip pengaduan perselisihan{' '}
              <span className="font-semibold text-foreground">{disputeToDelete?.disputeType}</span> antara{' '}
              <span className="font-semibold text-foreground">{disputeToDelete?.reportingPartyName}</span> dan{' '}
              <span className="font-semibold text-foreground">{disputeToDelete?.reportedPartyName}</span> akan dihapus permanen
              beserta jadwal sidang mediasinya. Tindakan ini tidak dapat dibatalkan dan akan tercatat pada log audit sistem.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="text-xs">Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteDispute}
              className="text-xs bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              <Trash2 className="w-3.5 h-3.5 mr-1" />
              Ya, Hapus Sengketa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Official Certificate & Decree Modal */}
      <OfficialDocumentModal
        isOpen={officialModalOpen}
        onClose={() => setOfficialModalOpen(false)}
        document={previewDoc || undefined}
        dispute={previewDispute || undefined}
      />
    </div>
  );
};
