import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  FileText,
  Scale,
  PlusCircle,
  Upload,
  CheckCircle2,
  AlertCircle,
  FileCheck2,
  Building2,
  UserRound,
  Users2,
  FileClock,
  ArrowRight,
  Eye,
  RefreshCw,
  Info,
  Calendar,
  DollarSign,
  AlertTriangle,
  Download,
  Trash2,
  Paperclip,
  Check,
  FileSpreadsheet,
  FileImage,
  Printer,
} from 'lucide-react';
import {
  processLocalFiles,
  downloadAttachedFile,
  getRequiredDocumentList,
} from '@/utils/fileUploadHelper';
import { PageHeader } from '@/components/layout/PageHeader';
import { ReceiptModal } from '@/components/common/ReceiptModal';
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
import { toast } from 'sonner';
import { SiapHiStorage } from '@/services/storage';
import { useDataRefresh } from '@/hooks/use-data-refresh';
import { OfficialDocumentModal } from '@/components/common/OfficialDocumentModal';
import type {
  DocumentApplication,
  DisputeApplication,
  ServiceCategory,
  DisputeType,
  AttachedFile,
} from '@/types/siap-hi';

const BANGKA_DISTRICTS = [
  'Sungailiat',
  'Belinyu',
  'Merawang',
  'Pemali',
  'Bakam',
  'Riau Silip',
  'Puding Besar',
  'Mendo Barat',
];

const BANGKA_SECTORS = [
  'Jasa Penyediaan Tenaga Kerja',
  'Perkebunan & Pengolahan Kelapa Sawit',
  'Pertambangan & Peleburan Timah',
  'Perikanan, Kelautan & Cold Storage',
  'Perdagangan Besar, Eceran & Ritel',
  'Transportasi & Logistik',
  'Pariwisata, Perhotelan & Restoran',
  'Konstruksi & Real Estate',
  'Jasa Keuangan & Koperasi',
  'Industri Pengolahan',
];

const generateDefaultDocFiles = (serviceCategory: string, companyName: string): AttachedFile[] => {
  const isPkwt = serviceCategory === 'PKWT';
  const cName = companyName ? companyName.replace(/\s+/g, '_') : 'Perusahaan';
  return isPkwt
    ? [
        {
          id: `f-${Date.now()}-1`,
          name: `Naskah_Kontrak_Kerja_PKWT_${cName}.pdf`,
          sizeKb: 2150,
          type: 'application/pdf',
          uploadedAt: new Date().toISOString().substring(0, 10),
          status: 'VALID',
        },
        {
          id: `f-${Date.now()}-2`,
          name: `Daftar_Nama_Pekerja_PKWT_${cName}.xlsx`,
          sizeKb: 450,
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          uploadedAt: new Date().toISOString().substring(0, 10),
          status: 'VALID',
        },
        {
          id: `f-${Date.now()}-3`,
          name: `Legalitas_NIB_dan_Izin_Usaha_${cName}.pdf`,
          sizeKb: 1350,
          type: 'application/pdf',
          uploadedAt: new Date().toISOString().substring(0, 10),
          status: 'VALID',
        },
      ]
    : [
        {
          id: `f-${Date.now()}-1`,
          name: `Naskah_Draf_${serviceCategory}_${cName}.pdf`,
          sizeKb: 2150,
          type: 'application/pdf',
          uploadedAt: new Date().toISOString().substring(0, 10),
          status: 'VALID',
        },
        {
          id: `f-${Date.now()}-2`,
          name: `Bukti_Saran_Pertimbangan_Wakil_Pekerja_${serviceCategory}.pdf`,
          sizeKb: 920,
          type: 'application/pdf',
          uploadedAt: new Date().toISOString().substring(0, 10),
          status: 'VALID',
        },
        {
          id: `f-${Date.now()}-3`,
          name: `Legalitas_NIB_dan_Izin_Usaha_${cName}.pdf`,
          sizeKb: 1350,
          type: 'application/pdf',
          uploadedAt: new Date().toISOString().substring(0, 10),
          status: 'VALID',
        },
      ];
};

const generateDefaultDisputeFiles = (): AttachedFile[] => {
  return [
    {
      id: `f-${Date.now()}-disp1`,
      name: 'Risalah_Perundingan_Bipartit_Wajib_Deadlock.pdf',
      sizeKb: 1480,
      type: 'application/pdf',
      uploadedAt: new Date().toISOString().substring(0, 10),
      status: 'VALID',
    },
    {
      id: `f-${Date.now()}-disp2`,
      name: 'Bukti_Surat_Kontrak_Kerja_dan_Slip_Gaji.pdf',
      sizeKb: 2100,
      type: 'application/pdf',
      uploadedAt: new Date().toISOString().substring(0, 10),
      status: 'VALID',
    },
  ];
};

interface FileRequirementsUploaderProps {
  title: string;
  category: string;
  isOutsourcing?: boolean;
  files: AttachedFile[];
  onAddFiles: (newFiles: AttachedFile[]) => void;
  onRemoveFile: (id: string) => void;
  onLoadDefaultSample?: () => void;
  sampleButtonLabel?: string;
}

const FileRequirementsUploader: React.FC<FileRequirementsUploaderProps> = ({
  title,
  category,
  isOutsourcing,
  files,
  onAddFiles,
  onRemoveFile,
  onLoadDefaultSample,
  sampleButtonLabel = 'Muat Draf Sampel Dokumen',
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const requiredList = getRequiredDocumentList(category, isOutsourcing);

  const handleFiles = async (selectedFiles: FileList | null) => {
    if (!selectedFiles || selectedFiles.length === 0) return;
    setIsProcessing(true);
    try {
      const processed = await processLocalFiles(selectedFiles);
      onAddFiles(processed);
      toast.success(`${processed.length} berkas berhasil ditambahkan.`);
    } catch {
      toast.error('Gagal memproses berkas pilihan.');
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4 pt-2 border-t border-border">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h3 className="font-display font-bold text-sm text-foreground flex items-center space-x-2">
          <Upload className="w-4 h-4 text-accent" />
          <span>{title}</span>
        </h3>
        {onLoadDefaultSample && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onLoadDefaultSample}
            className="h-7 text-[11px] text-muted-foreground hover:text-accent self-start sm:self-auto"
          >
            <Paperclip className="w-3.5 h-3.5 mr-1" />
            {sampleButtonLabel}
          </Button>
        )}
      </div>

      {/* Document requirements guidance box */}
      <div className="p-3.5 rounded-md bg-muted/40 border border-border space-y-1.5">
        <p className="text-xs font-semibold text-foreground flex items-center space-x-1.5">
          <Info className="w-3.5 h-3.5 text-accent" />
          <span>Daftar Dokumen Persyaratan Wajib Layanan {category}:</span>
        </p>
        <ul className="text-[11px] text-muted-foreground space-y-1 pl-5 list-disc">
          {requiredList.map((req, idx) => (
            <li key={idx} className="leading-relaxed">{req}</li>
          ))}
        </ul>
      </div>

      {/* Interactive Dropzone & File Input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".pdf,.docx,.doc,.xlsx,.xls,.jpg,.jpeg,.png"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all ${
          isDragging
            ? 'border-accent bg-accent/5 scale-[0.99]'
            : 'border-border bg-muted/20 hover:border-accent/60 hover:bg-muted/40'
        }`}
      >
        <div className="w-10 h-10 rounded-full bg-accent/10 text-accent flex items-center justify-center mx-auto mb-2.5">
          <Upload className="w-5 h-5" />
        </div>
        <p className="text-xs font-semibold text-foreground">
          {isProcessing ? 'Sedang Memproses Berkas...' : 'Klik untuk Memilih Berkas dari Komputer atau Tarik ke Sini'}
        </p>
        <p className="text-[11px] text-muted-foreground mt-1">
          Mendukung format PDF, DOCX, DOC, XLSX, JPG, PNG (Maksimal 10MB per berkas)
        </p>
        <div className="mt-3 inline-flex items-center space-x-2">
          <Badge variant="outline" className="text-[10px] font-mono">
            {files.length} Berkas Dipilih
          </Badge>
          <span className="text-[10px] text-accent font-medium underline">
            Jelajahi File Lokal
          </span>
        </div>
      </div>
    </div>
  );
};

export const ApplicantPortalPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const tabParam = searchParams.get('tab') || 'new-doc';
  const typeParam = searchParams.get('type') || 'PP';

  const [activeTab, setActiveTab] = useState(tabParam);
  const currentUser = SiapHiStorage.getCurrentUser();
  const officerAccounts = SiapHiStorage.getAdminAccounts();
  const officerOnDuty =
    officerAccounts.find((acc) => acc.isActive && acc.role === 'MEDIATOR') ??
    officerAccounts.find((acc) => acc.isActive);

  const [documents, setDocuments] = useState<DocumentApplication[]>([]);
  const [disputes, setDisputes] = useState<DisputeApplication[]>([]);

  // Preview official document modal state
  const [selectedDoc, setSelectedDoc] = useState<DocumentApplication | null>(null);
  const [selectedDispute, setSelectedDispute] = useState<DisputeApplication | null>(null);
  const [docModalOpen, setDocModalOpen] = useState(false);

  // Success Ticket Modal state
  const [createdTicketInfo, setCreatedTicketInfo] = useState<{
    ticketNumber: string;
    type: string;
    title: string;
    document?: DocumentApplication;
    dispute?: DisputeApplication;
  } | null>(null);

  // Receipt (bukti tanda terima) modal state
  const [receiptRecord, setReceiptRecord] = useState<{
    document?: DocumentApplication;
    dispute?: DisputeApplication;
  } | null>(null);

  // Revision Re-upload Modal state
  const [revisionDoc, setRevisionDoc] = useState<DocumentApplication | null>(null);
  const [revisionNote, setRevisionNote] = useState('');
  const [isRevisionUploading, setIsRevisionUploading] = useState(false);
  const [revisionUploadedFiles, setRevisionUploadedFiles] = useState<AttachedFile[]>([]);

  // Form State: Document Registration (PP / PKB / LKS / PKWT)
  const [docForm, setDocForm] = useState({
    serviceCategory: (typeParam as 'PP' | 'PKB' | 'LKS_BIPARTIT' | 'PKWT') || 'PP',
    companyName: '',
    companyAddress: '',
    companyNIB: '',
    businessSector: '',
    district: '',
    applicantName: '',
    applicantPhone: '',
    applicantEmail: '',
    totalMaleWorkers: '' as string | number,
    totalFemaleWorkers: '' as string | number,
    totalContractWorkers: '' as string | number,
    unionName: '',
    registrationType: 'NEW' as 'NEW' | 'RENEWAL' | 'AMENDMENT',
    // PKWT fields
    pkwtContractDurationMonths: 12,
    pkwtJobPosition: 'Operator Alat Berat & Tenaga Kerja Teknis Pengolahan',
    pkwtWorkerCountMale: 15,
    pkwtWorkerCountFemale: 5,
    pkwtType: 'WAKTU' as 'WAKTU' | 'SELESAINYA_PEKERJAAN',
  });

  // Attached Files state for Document Registration
  const [docUploadedFiles, setDocUploadedFiles] = useState<AttachedFile[]>(() =>
    generateDefaultDocFiles(typeParam || 'PP', currentUser.organizationName || 'PT Bangka Sejahtera Abadi')
  );

  // Attached Files state for Dispute Reporting
  const [disputeUploadedFiles, setDisputeUploadedFiles] = useState<AttachedFile[]>([]);

  useEffect(() => {
    // Sync default required files when category changes if using samples
    setDocUploadedFiles((prev) => {
      // If user has manually uploaded custom files, preserve them; otherwise adapt template
      const hasCustom = prev.some((f) => f.fileData);
      if (hasCustom) return prev;
      return generateDefaultDocFiles(docForm.serviceCategory, docForm.companyName);
    });
  }, [docForm.serviceCategory]);

  // Form State: Dispute Reporting
  const [disputeForm, setDisputeForm] = useState({
    disputeType: '' as DisputeType | '',
    title: '',
    reportingPartyType: 'WORKER' as 'WORKER' | 'LABOR_UNION' | 'COMPANY',
    reportingPartyName: '',
    reportingPartyPhone: '',
    reportingPartyEmail: '',
    reportingPartyAddress: '',
    reportedPartyName: '',
    reportedPartyAddress: '',
    reportedPartyContact: '',
    district: '',
    chronologySummary: '',
    bipartiteHeld: true,
    bipartiteDates: '',
    bipartiteResultSummary: '',
    claimsRequested: '',
    financialClaimAmount: '' as string | number,
    affectedWorkersCount: '' as string | number,
  });

  const loadData = () => {
    setDocuments(SiapHiStorage.getDocuments());
    setDisputes(SiapHiStorage.getDisputes());
  };

  useEffect(() => {
    loadData();
  }, []);
  useDataRefresh(loadData);

  const handleTabChange = (val: string) => {
    setActiveTab(val);
    setSearchParams({ tab: val });
  };

  // Submit Document Application
  const handleDocumentSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!docForm.applicantName.trim()) {
      toast.error('Mohon isi nama lengkap pemohon yang mengajukan berkas.');
      return;
    }

    if (!docForm.companyName.trim() || !docForm.companyNIB.trim()) {
      toast.error('Mohon isi nama perusahaan dan NIB secara lengkap.');
      return;
    }

    if (!docForm.businessSector || !docForm.district) {
      toast.error('Mohon pilih sektor bidang usaha dan wilayah kecamatan perusahaan.');
      return;
    }

    if (docUploadedFiles.length === 0) {
      toast.error('Mohon unggah minimal 1 berkas naskah/dokumen persyaratan sebelum mengirimkan permohonan.');
      return;
    }

    const isPkwt = docForm.serviceCategory === 'PKWT';

    const newDoc = SiapHiStorage.addDocument({
      serviceCategory: docForm.serviceCategory,
      companyName: docForm.companyName,
      companyAddress: docForm.companyAddress,
      companyNIB: docForm.companyNIB,
      businessSector: docForm.businessSector,
      district: docForm.district,
      applicantName: docForm.applicantName,
      applicantPhone: docForm.applicantPhone,
      applicantEmail: docForm.applicantEmail,
      totalMaleWorkers: isPkwt ? Number(docForm.pkwtWorkerCountMale) : Number(docForm.totalMaleWorkers),
      totalFemaleWorkers: isPkwt ? Number(docForm.pkwtWorkerCountFemale) : Number(docForm.totalFemaleWorkers),
      totalContractWorkers: isPkwt ? (Number(docForm.pkwtWorkerCountMale) + Number(docForm.pkwtWorkerCountFemale)) : Number(docForm.totalContractWorkers),
      unionName: docForm.unionName || undefined,
      registrationType: docForm.registrationType,
      status: 'SUBMITTED',
      pkwtContractDurationMonths: isPkwt ? Number(docForm.pkwtContractDurationMonths) : undefined,
      pkwtJobPosition: isPkwt ? docForm.pkwtJobPosition : undefined,
      pkwtWorkerCountMale: isPkwt ? Number(docForm.pkwtWorkerCountMale) : undefined,
      pkwtWorkerCountFemale: isPkwt ? Number(docForm.pkwtWorkerCountFemale) : undefined,
      pkwtWorkerCountTotal: isPkwt ? (Number(docForm.pkwtWorkerCountMale) + Number(docForm.pkwtWorkerCountFemale)) : undefined,
      pkwtType: isPkwt ? docForm.pkwtType : undefined,
      attachedFiles: docUploadedFiles,
    });

    loadData();
    setCreatedTicketInfo({
      ticketNumber: newDoc.ticketNumber,
      type: `Pendaftaran ${newDoc.serviceCategory}`,
      title: newDoc.companyName,
      document: newDoc,
    });
    toast.success(`Permohonan ${newDoc.serviceCategory} berhasil dikirim! Nomor Tiket: ${newDoc.ticketNumber}`);
  };

  // Submit Dispute Application
  const handleDisputeSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!disputeForm.bipartiteHeld) {
      toast.error('Perhatian: Berdasarkan UU No. 2/2004, perundingan bipartit wajib dilakukan sebelum mediasi dicatatkan.');
      return;
    }

    if (!disputeForm.disputeType) {
      toast.error('Mohon pilih jenis perselisihan yang dilaporkan.');
      return;
    }

    if (!disputeForm.district) {
      toast.error('Mohon pilih wilayah kecamatan tempat perselisihan terjadi.');
      return;
    }

    if (!disputeForm.reportingPartyName.trim() || !disputeForm.reportedPartyName.trim()) {
      toast.error('Mohon isi nama pihak pelapor dan pihak terlapor.');
      return;
    }

    const newDispute = SiapHiStorage.addDispute({
      serviceCategory: 'DISPUTE',
      disputeType: disputeForm.disputeType as DisputeType,
      title: disputeForm.title,
      reportingPartyType: disputeForm.reportingPartyType,
      reportingPartyName: disputeForm.reportingPartyName,
      reportingPartyPhone: disputeForm.reportingPartyPhone,
      reportingPartyEmail: disputeForm.reportingPartyEmail,
      reportingPartyAddress: disputeForm.reportingPartyAddress,
      reportedPartyName: disputeForm.reportedPartyName,
      reportedPartyAddress: disputeForm.reportedPartyAddress,
      reportedPartyContact: disputeForm.reportedPartyContact,
      district: disputeForm.district,
      chronologySummary: disputeForm.chronologySummary,
      bipartiteHeld: disputeForm.bipartiteHeld,
      bipartiteDates: disputeForm.bipartiteDates
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      bipartiteResultSummary: disputeForm.bipartiteResultSummary,
      claimsRequested: disputeForm.claimsRequested,
      financialClaimAmount: Number(disputeForm.financialClaimAmount) || undefined,
      affectedWorkersCount: Number(disputeForm.affectedWorkersCount) || 1,
      status: 'SUBMITTED',
      attachedFiles: disputeUploadedFiles,
    });

    loadData();
    setCreatedTicketInfo({
      ticketNumber: newDispute.ticketNumber,
      type: `Pengaduan Perselisihan ${newDispute.disputeType}`,
      title: newDispute.title,
      dispute: newDispute,
    });
    toast.success(`Pengaduan perselisihan berhasil dicatat! Nomor Tiket: ${newDispute.ticketNumber}`);
  };

  // Handle re-uploading revision files
  const handleOpenRevisionModal = (doc: DocumentApplication) => {
    setRevisionDoc(doc);
    setRevisionNote('');
    setRevisionUploadedFiles(doc.attachedFiles || []);
  };

  const handleConfirmRevisionSubmit = () => {
    if (!revisionDoc) return;
    if (revisionUploadedFiles.length === 0) {
      toast.error('Mohon lampirkan berkas naskah perbaikan yang telah diperbarui.');
      return;
    }
    setIsRevisionUploading(true);

    setTimeout(() => {
      SiapHiStorage.updateDocumentAttachedFiles(
        revisionDoc.id,
        revisionUploadedFiles,
        revisionNote || 'Pemohon telah mengunggah berkas revisi perbaikan terbaru.'
      );
      setIsRevisionUploading(false);
      setRevisionDoc(null);
      loadData();
      toast.success('Berkas revisi berhasil dikirim! Status kembali dalam pemeriksaan verifikator.');
    }, 600);
  };

  const handleViewOfficialDoc = (doc: DocumentApplication) => {
    setSelectedDoc(doc);
    setSelectedDispute(null);
    setDocModalOpen(true);
  };

  const handleViewDisputeNotice = (disp: DisputeApplication) => {
    setSelectedDispute(disp);
    setSelectedDoc(null);
    setDocModalOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 w-full">
      <PageHeader
        eyebrow="Portal Pelayanan Mandiri (Applicant Service Desk)"
        eyebrowIcon={<Building2 className="w-3.5 h-3.5" />}
        title="Layanan Permohonan & Pengaduan Ketenagakerjaan"
        description="Pengajuan pendaftaran dokumen hubungan industrial dan pelaporan perselisihan kerja di Kabupaten Bangka."
        actions={
          <Badge variant="outline" className="text-xs font-mono py-1 px-2.5">
            Petugas Layanan:{' '}
            <span className="font-bold text-foreground ml-1">
              {officerOnDuty?.name ?? 'Petugas Hubungan Industrial'}
            </span>
          </Badge>
        }
      />

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
        <TabsList className="grid grid-cols-2 max-w-xl">
          <TabsTrigger value="new-doc" className="text-xs">{"Pendaftaran PP/Pencatatan PKWT"}</TabsTrigger>
          <TabsTrigger value="new-dispute" className="text-xs">
            <Scale className="w-3.5 h-3.5 mr-1.5" />
            Lapor Perselisihan
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: SUBMISSIONS LIST */}

        {/* TAB 2: NEW DOCUMENT FORM (PP / PKB / LKS) */}
        <TabsContent value="new-doc" className="space-y-6">
          <Card className="max-w-4xl mx-auto">
            <CardHeader className="p-6 border-b border-border bg-muted/20">
              <div className="flex items-center justify-between">
                <div>
                  <Badge variant="outline" className="font-mono text-xs text-accent border-accent/40 mb-1">
                    Formulir Registrasi Ketenagakerjaan
                  </Badge>
                  <CardTitle className="font-display text-xl sm:text-2xl">{"Permohonan Pendaftaran PP "}</CardTitle>
                  <CardDescription className="text-xs text-muted-foreground mt-1">
                    Layanan pendaftaran dan penerbitan Surat Keputusan Pengesahan Disnakerindag Kabupaten Bangka.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-6 md:p-8 space-y-6">
              <form onSubmit={handleDocumentSubmit} className="space-y-6">
                {/* 1. Category and Type */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold">Jenis Layanan Ketenagakerjaan *</Label>
                    <Select
                      value={docForm.serviceCategory}
                      onValueChange={(val: 'PP' | 'PKB' | 'LKS_BIPARTIT') =>
                        setDocForm({ ...docForm, serviceCategory: val })
                      }
                    >
                      <SelectTrigger className="text-xs">
                        <SelectValue placeholder="Pilih Jenis Layanan" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PP">Peraturan Perusahaan (PP)</SelectItem>
                        <SelectItem value="PKWT">Pencatatan / Pendaftaran PKWT (PP No. 35/2021)</SelectItem>
                        <SelectItem value="PKB">Perjanjian Kerja Bersama (PKB)</SelectItem>
                        <SelectItem value="LKS_BIPARTIT">Pencatatan LKS Bipartit</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-semibold">Tipe Pengajuan *</Label>
                    <Select
                      value={docForm.registrationType}
                      onValueChange={(val: 'NEW' | 'RENEWAL' | 'AMENDMENT') =>
                        setDocForm({ ...docForm, registrationType: val })
                      }
                    >
                      <SelectTrigger className="text-xs">
                        <SelectValue placeholder="Pilih Tipe Pengajuan" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="NEW">Pembuatan Baru</SelectItem>
                        <SelectItem value="RENEWAL">Perpanjangan (Setiap 2 Tahun)</SelectItem>
                        <SelectItem value="AMENDMENT">Perubahan / Amandemen Klausul</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Section Khusus PKWT (PP No. 35 Tahun 2021) */}
                {docForm.serviceCategory === 'PKWT' && (
                  <div className="bg-accent/10 border border-accent/30 p-4 rounded-lg space-y-3">
                    <div className="flex items-center space-x-2">
                      <Badge className="bg-accent text-accent-foreground text-[10px] font-mono">Regulasi PP 35/2021</Badge>
                      <span className="text-xs font-semibold text-foreground">Parameter Wajib Pencatatan PKWT</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold">Jenis / Sifat PKWT *</Label>
                        <Select
                          value={docForm.pkwtType}
                          onValueChange={(val: 'WAKTU' | 'SELESAINYA_PEKERJAAN') =>
                            setDocForm({ ...docForm, pkwtType: val })
                          }
                        >
                          <SelectTrigger className="text-xs">
                            <SelectValue placeholder="Pilih Jenis PKWT" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="WAKTU">Berdasarkan Jangka Waktu (Maks. 5 Tahun)</SelectItem>
                            <SelectItem value="SELESAINYA_PEKERJAAN">Berdasarkan Selesainya Suatu Pekerjaan Tertentu</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold">Masa / Durasi Kontrak (Bulan) *</Label>
                        <Input
                          type="number"
                          min={1}
                          max={60}
                          value={docForm.pkwtContractDurationMonths}
                          onChange={(e) => setDocForm({ ...docForm, pkwtContractDurationMonths: Number(e.target.value) })}
                          className="text-xs"
                          placeholder="Contoh: 12"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Posisi / Jenis Pekerjaan yang Diperjanjikan *</Label>
                      <Input
                        value={docForm.pkwtJobPosition}
                        onChange={(e) => setDocForm({ ...docForm, pkwtJobPosition: e.target.value })}
                        placeholder="Contoh: Operator Alat Berat, Staf Sortir TBS Sawit, atau Analis Lab"
                        className="text-xs"
                      />
                      <p className="text-[11px] text-muted-foreground">
                        PKWT hanya diadakan untuk pekerjaan yang selesai dalam waktu tertentu dan tidak bersifat tetap.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold">Jumlah Pekerja PKWT Laki-Laki *</Label>
                        <Input
                          type="number"
                          min={0}
                          value={docForm.pkwtWorkerCountMale}
                          onChange={(e) => setDocForm({ ...docForm, pkwtWorkerCountMale: Number(e.target.value) })}
                          className="text-xs"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold">Jumlah Pekerja PKWT Perempuan *</Label>
                        <Input
                          type="number"
                          min={0}
                          value={docForm.pkwtWorkerCountFemale}
                          onChange={(e) => setDocForm({ ...docForm, pkwtWorkerCountFemale: Number(e.target.value) })}
                          className="text-xs"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. Applicant Identity */}
                <div className="space-y-4 pt-2 border-t border-border">
                  <h3 className="font-display font-bold text-sm text-foreground flex items-center space-x-2">
                    <UserRound className="w-4 h-4 text-accent" />
                    <span>Identitas Pemohon</span>
                  </h3>
                  <p className="text-[11px] text-muted-foreground">
                    Nama pemohon yang tercatat sebagai pengaju berkas dan tercantum pada tanda terima registrasi.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs">Nama Lengkap Pemohon *</Label>
                      <Input
                        required
                        value={docForm.applicantName}
                        onChange={(e) => setDocForm({ ...docForm, applicantName: e.target.value })}
                        placeholder="Contoh: Budi Santoso"
                        className="text-xs"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-xs">Nomor Telepon / WhatsApp</Label>
                      <Input
                        value={docForm.applicantPhone}
                        onChange={(e) => setDocForm({ ...docForm, applicantPhone: e.target.value })}
                        placeholder="Contoh: 0812 3456 7890"
                        className="text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">Email Pemohon</Label>
                    <Input
                      type="email"
                      value={docForm.applicantEmail}
                      onChange={(e) => setDocForm({ ...docForm, applicantEmail: e.target.value })}
                      placeholder="Contoh: pemohon@perusahaan.co.id"
                      className="text-xs"
                    />
                  </div>
                </div>

                {/* 3. Company Identity */}
                <div className="space-y-4 pt-2 border-t border-border">
                  <h3 className="font-display font-bold text-sm text-foreground flex items-center space-x-2">
                    <Building2 className="w-4 h-4 text-accent" />
                    <span>Identitas Perusahaan Pemohon</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs">Nama Resmi Perusahaan (PT/CV/Firma) *</Label>
                      <Input
                        required
                        value={docForm.companyName}
                        onChange={(e) => setDocForm({ ...docForm, companyName: e.target.value })}
                        placeholder="Contoh: PT Bangka Agro Mandiri"
                        className="text-xs"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-xs">Nomor Induk Berusaha (NIB OSS) *</Label>
                      <Input
                        required
                        value={docForm.companyNIB}
                        onChange={(e) => setDocForm({ ...docForm, companyNIB: e.target.value })}
                        placeholder="Contoh: 9120003418291"
                        className="text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs">Sektor Bidang Usaha *</Label>
                      <Select
                        value={docForm.businessSector}
                        onValueChange={(val) => setDocForm({ ...docForm, businessSector: val })}
                      >
                        <SelectTrigger className="text-xs">
                          <SelectValue placeholder="Pilih Sektor Industri" />
                        </SelectTrigger>
                        <SelectContent>
                          {BANGKA_SECTORS.map((sec) => (
                            <SelectItem key={sec} value={sec}>{sec}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {docForm.businessSector === 'Jasa Penyediaan Tenaga Kerja' && (
                        <p className="text-[11px] text-accent font-medium mt-1">
                          ✓ Sektor Alih Daya / Penyedia Jasa Pekerja di wilayah Kabupaten Bangka.
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label className="text-xs">Wilayah Kecamatan di Kabupaten Bangka *</Label>
                      <Select
                        value={docForm.district}
                        onValueChange={(val) => setDocForm({ ...docForm, district: val })}
                      >
                        <SelectTrigger className="text-xs">
                          <SelectValue placeholder="Pilih Kecamatan" />
                        </SelectTrigger>
                        <SelectContent>
                          {BANGKA_DISTRICTS.map((dist) => (
                            <SelectItem key={dist} value={dist}>Kecamatan {dist}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">Alamat Lengkap Perusahaan / Lokasi Pabrik *</Label>
                    <Textarea
                      required
                      rows={2}
                      value={docForm.companyAddress}
                      onChange={(e) => setDocForm({ ...docForm, companyAddress: e.target.value })}
                      placeholder="Jalan, Kelurahan/Desa, Kecamatan, Kabupaten Bangka"
                      className="text-xs"
                    />
                  </div>
                </div>

                {/* 4. Workforce Profile */}
                <div className="space-y-4 pt-2 border-t border-border">
                  <h3 className="font-display font-bold text-sm text-foreground flex items-center space-x-2">
                    <Users2 className="w-4 h-4 text-accent" />
                    <span>Data Ketenagakerjaan &amp; Pekerja</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs">Jumlah Pekerja Laki-Laki</Label>
                      <Input
                        type="number"
                        min={0}
                        value={docForm.totalMaleWorkers}
                        onChange={(e) => setDocForm({ ...docForm, totalMaleWorkers: e.target.value })}
                        className="text-xs"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs">Jumlah Pekerja Perempuan</Label>
                      <Input
                        type="number"
                        min={0}
                        value={docForm.totalFemaleWorkers}
                        onChange={(e) => setDocForm({ ...docForm, totalFemaleWorkers: e.target.value })}
                        className="text-xs"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs">Pekerja Kontrak (PKWT)</Label>
                      <Input
                        type="number"
                        min={0}
                        value={docForm.totalContractWorkers}
                        onChange={(e) => setDocForm({ ...docForm, totalContractWorkers: e.target.value })}
                        className="text-xs"
                      />
                    </div>
                  </div>

                  {docForm.serviceCategory === 'PKB' && (
                    <div className="space-y-2 bg-secondary/40 p-4 rounded-lg border border-border">
                      <Label className="text-xs font-semibold text-accent">
                        Nama Serikat Pekerja / Serikat Buruh Terdaftar *
                      </Label>
                      <Input
                        value={docForm.unionName}
                        onChange={(e) => setDocForm({ ...docForm, unionName: e.target.value })}
                        placeholder="Contoh: Serikat Pekerja Mandiri Kelapa Sawit Bangka"
                        className="text-xs"
                      />
                      <p className="text-[11px] text-muted-foreground">
                        Wajib melampirkan Nomor Bukti Pencatatan Serikat Pekerja di Disnakerindag Kab. Bangka.
                      </p>
                    </div>
                  )}
                </div>

                {/* 5. File Upload Section */}
                <FileRequirementsUploader
                  title="Unggah Berkas Persyaratan Pelayanan (PDF/DOCX/Excel Maks. 10MB)"
                  category={docForm.serviceCategory}
                  isOutsourcing={docForm.businessSector === 'Jasa Penyediaan Tenaga Kerja'}
                  files={docUploadedFiles}
                  onAddFiles={(newFiles) => setDocUploadedFiles((prev) => [...prev, ...newFiles])}
                  onRemoveFile={(id) => setDocUploadedFiles((prev) => prev.filter((f) => f.id !== id))}
                  onLoadDefaultSample={() =>
                    setDocUploadedFiles(generateDefaultDocFiles(docForm.serviceCategory, docForm.companyName))
                  }
                  sampleButtonLabel="Muat Draf Sampel Dokumen"
                />

                <div className="flex items-center justify-end space-x-3 pt-4 border-t border-border">
                  <Button type="button" variant="outline" onClick={() => navigate('/')} className="text-xs">
                    Batal
                  </Button>
                  <Button type="submit" className="text-xs bg-primary text-primary-foreground font-medium px-6">
                    Kirim Permohonan &amp; Dapatkan Nomor Tiket
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 3: NEW DISPUTE REPORTING FORM */}
        <TabsContent value="new-dispute" className="space-y-6">
          <Card className="max-w-4xl mx-auto">
            <CardHeader className="p-6 border-b border-border bg-muted/20">
              <div className="flex items-center justify-between">
                <div>
                  <Badge variant="outline" className="font-mono text-xs text-destructive border-destructive/40 mb-1">
                    Layanan Mediasi Hubungan Industrial
                  </Badge>
                  <CardTitle className="font-display text-xl sm:text-2xl">
                    Formulir Pelaporan Pengaduan Perselisihan
                  </CardTitle>
                  <CardDescription className="text-xs text-muted-foreground mt-1">
                    Sesuai Undang-Undang No. 2 Tahun 2004 tentang Penyelesaian Perselisihan Hubungan Industrial (PPHI).
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-6 md:p-8 space-y-6">
              {/* Mandatory Legal Warning Notice */}
              <div className="p-4 rounded-lg bg-accent/10 border border-accent/30 flex items-start space-x-3 text-xs">
                <AlertTriangle className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-amber-900 dark:text-amber-400">
                    Kewajiban Perundingan Bipartit (Pasal 3 &amp; 4 UU No. 2/2004)
                  </p>
                  <p className="text-amber-800 dark:text-amber-300 leading-relaxed">
                    Setiap perselisihan hubungan industrial wajib diupayakan penyelesaiannya terlebih dahulu melalui musyawarah bipartit. Pengaduan ke Disnakerindag Bangka hanya dapat diproses apabila telah dilaksanakan perundingan bipartit yang dibuktikan dengan Risalah Bipartit.
                  </p>
                </div>
              </div>

              <form onSubmit={handleDisputeSubmit} className="space-y-6">
                {/* 1. Dispute Category */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold">Jenis Perselisihan *</Label>
                    <Select
                      value={disputeForm.disputeType}
                      onValueChange={(val: DisputeType) => setDisputeForm({ ...disputeForm, disputeType: val })}
                    >
                      <SelectTrigger className="text-xs">
                        <SelectValue placeholder="Pilih Jenis Perselisihan" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PHK">Perselisihan Pemutusan Hubungan Kerja (PHK &amp; Pesangon)</SelectItem>
                        <SelectItem value="HAK">Perselisihan Hak (Upah, Lembur, Jaminan Sosial/BPJS)</SelectItem>
                        <SelectItem value="KEPENTINGAN">Perselisihan Kepentingan (Syarat Kerja, Fasilitas)</SelectItem>
                        <SelectItem value="ANTAR_SERIKAT">Perselisihan Antar Serikat Pekerja</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-semibold">Wilayah Kejadian (Kecamatan di Bangka) *</Label>
                    <Select
                      value={disputeForm.district}
                      onValueChange={(val) => setDisputeForm({ ...disputeForm, district: val })}
                    >
                      <SelectTrigger className="text-xs">
                        <SelectValue placeholder="Pilih Kecamatan" />
                      </SelectTrigger>
                      <SelectContent>
                        {BANGKA_DISTRICTS.map((dist) => (
                          <SelectItem key={dist} value={dist}>Kecamatan {dist}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs">Judul Pokok Pengaduan *</Label>
                  <Input
                    required
                    value={disputeForm.title}
                    onChange={(e) => setDisputeForm({ ...disputeForm, title: e.target.value })}
                    placeholder="Contoh: Tuntutan Pembayaran Upah Lembur dan Hak Pesangon PHK"
                    className="text-xs"
                  />
                </div>

                {/* 2. Parties Involved */}
                <div className="space-y-4 pt-2 border-t border-border">
                  <h3 className="font-display font-bold text-sm text-foreground">
                    Data Pihak yang Berselisih
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-muted/20 p-4 rounded-lg border border-border">
                    {/* Reporting Party */}
                    <div className="space-y-3">
                      <span className="font-semibold text-xs text-accent uppercase tracking-wider">
                        Pihak Pelapor / Pemohon
                      </span>
                      <div className="space-y-2">
                        <Label className="text-xs">Nama Pekerja / Serikat Pekerja *</Label>
                        <Input
                          required
                          value={disputeForm.reportingPartyName}
                          onChange={(e) => setDisputeForm({ ...disputeForm, reportingPartyName: e.target.value })}
                          className="text-xs"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs">Nomor Kontak / WhatsApp *</Label>
                        <Input
                          required
                          value={disputeForm.reportingPartyPhone}
                          onChange={(e) => setDisputeForm({ ...disputeForm, reportingPartyPhone: e.target.value })}
                          className="text-xs"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs">Alamat Pelapor *</Label>
                        <Input
                          required
                          value={disputeForm.reportingPartyAddress}
                          onChange={(e) => setDisputeForm({ ...disputeForm, reportingPartyAddress: e.target.value })}
                          className="text-xs"
                        />
                      </div>
                    </div>

                    {/* Reported Party */}
                    <div className="space-y-3">
                      <span className="font-semibold text-xs text-accent uppercase tracking-wider">
                        Pihak Terlapor / Pengusaha
                      </span>
                      <div className="space-y-2">
                        <Label className="text-xs">Nama Perusahaan / Terlapor *</Label>
                        <Input
                          required
                          value={disputeForm.reportedPartyName}
                          onChange={(e) => setDisputeForm({ ...disputeForm, reportedPartyName: e.target.value })}
                          className="text-xs"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs">Kontak Terlapor (Telepon/HRD) *</Label>
                        <Input
                          required
                          value={disputeForm.reportedPartyContact}
                          onChange={(e) => setDisputeForm({ ...disputeForm, reportedPartyContact: e.target.value })}
                          className="text-xs"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs">Alamat Lengkap Perusahaan Terlapor *</Label>
                        <Input
                          required
                          value={disputeForm.reportedPartyAddress}
                          onChange={(e) => setDisputeForm({ ...disputeForm, reportedPartyAddress: e.target.value })}
                          className="text-xs"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. Bipartite Details & Chronology */}
                <div className="space-y-4 pt-2 border-t border-border">
                  <h3 className="font-display font-bold text-sm text-foreground flex flex-wrap items-center gap-2">
                    <span>Bukti Perundingan Bipartit &amp; Kronologi Kasus</span>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground border border-border rounded px-1.5 py-0.5">
                      Opsional
                    </span>
                  </h3>
                  <p className="text-[11px] text-muted-foreground">
                    Bagian ini tidak wajib diisi. Lengkapi bila sudah ada perundingan bipartit dan kronologi kejadian.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs">Tanggal Pelaksanaan Bipartit (Opsional)</Label>
                      <Input
                        value={disputeForm.bipartiteDates}
                        onChange={(e) => setDisputeForm({ ...disputeForm, bipartiteDates: e.target.value })}
                        placeholder="Contoh: 2026-02-15, 2026-02-28"
                        className="text-xs"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs">Jumlah Pekerja Terdampak</Label>
                      <Input
                        type="number"
                        min={1}
                        value={disputeForm.affectedWorkersCount}
                        onChange={(e) => setDisputeForm({ ...disputeForm, affectedWorkersCount: e.target.value })}
                        className="text-xs"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">Ringkasan Hasil Perundingan Bipartit / Alasan Deadlock (Opsional)</Label>
                    <Textarea
                      rows={2}
                      value={disputeForm.bipartiteResultSummary}
                      onChange={(e) => setDisputeForm({ ...disputeForm, bipartiteResultSummary: e.target.value })}
                      placeholder="Jelaskan mengapa musyawarah bipartit tidak mencapai kesepakatan damai..."
                      className="text-xs"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">Kronologi Singkat Perselisihan (Opsional)</Label>
                    <Textarea
                      rows={3}
                      value={disputeForm.chronologySummary}
                      onChange={(e) => setDisputeForm({ ...disputeForm, chronologySummary: e.target.value })}
                      placeholder="Uraikan fakta kejadian, tanggal mulai kerja, gaji terakhir, dan tindakan yang menimbulkan perselisihan..."
                      className="text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs">Tuntutan / Hak yang Dimohonkan (Opsional)</Label>
                      <Input
                        value={disputeForm.claimsRequested}
                        onChange={(e) => setDisputeForm({ ...disputeForm, claimsRequested: e.target.value })}
                        placeholder="Contoh: Uang pesangon 1x ketentuan, rapel lembur 3 bulan"
                        className="text-xs"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs">Estimasi Nilai Tuntutan Finansial (Rp)</Label>
                      <Input
                        type="number"
                        min={0}
                        value={disputeForm.financialClaimAmount}
                        onChange={(e) => setDisputeForm({ ...disputeForm, financialClaimAmount: e.target.value })}
                        placeholder="Contoh: 24500000"
                        className="text-xs font-mono"
                      />
                    </div>
                  </div>

                  {/* 4. Dispute Evidence & Bipartite Files Upload */}
                  <FileRequirementsUploader
                    title="Unggah Berkas Risalah Bipartit & Bukti Pendukung (Opsional)"
                    category="DISPUTE"
                    files={disputeUploadedFiles}
                    onAddFiles={(newFiles) => setDisputeUploadedFiles((prev) => [...prev, ...newFiles])}
                    onRemoveFile={(id) => setDisputeUploadedFiles((prev) => prev.filter((f) => f.id !== id))}
                    onLoadDefaultSample={() => setDisputeUploadedFiles(generateDefaultDisputeFiles())}
                    sampleButtonLabel="Muat Draf Sampel Risalah"
                  />
                </div>

                <div className="flex items-center justify-end space-x-3 pt-4 border-t border-border">
                  <Button type="button" variant="outline" onClick={() => navigate('/')} className="text-xs">
                    Batal
                  </Button>
                  <Button type="submit" className="text-xs bg-primary text-primary-foreground font-medium px-6">
                    Kirim Pengaduan Perselisihan
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Success Ticket Created Modal */}
      {createdTicketInfo && (
        <Dialog open={!!createdTicketInfo} onOpenChange={() => setCreatedTicketInfo(null)}>
          <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-md max-h-[90dvh] overflow-y-auto text-center p-6 space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <DialogHeader className="text-center space-y-1">
              <DialogTitle className="font-display text-xl">Pengajuan Berhasil Dicatat!</DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Tanda terima elektronik resmi Sistem SIAP-HI Disnakerindag Kabupaten Bangka.
              </DialogDescription>
            </DialogHeader>

            <div className="bg-muted p-4 rounded-lg font-mono text-center space-y-1 border border-border">
              <p className="text-[11px] text-muted-foreground uppercase">Nomor Registrasi / Tiket:</p>
              <p className="text-xl font-bold text-accent tracking-wider">{createdTicketInfo.ticketNumber}</p>
              <p className="text-xs text-foreground font-sans font-medium mt-1">{createdTicketInfo.title}</p>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              Simpan nomor tiket ini untuk melacak perkembangan telaah berkas dan jadwal sidang klarifikasi mediasi secara real-time.
            </p>

            <Button
              variant="outline"
              onClick={() => {
                setReceiptRecord({
                  document: createdTicketInfo.document,
                  dispute: createdTicketInfo.dispute,
                });
                setCreatedTicketInfo(null);
              }}
              className="w-full text-xs border-accent/60 text-accent hover:bg-accent/10"
            >
              <Printer className="w-4 h-4 mr-1.5" />
              Cetak Bukti Tanda Terima (PDF)
            </Button>

            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => {
                  setCreatedTicketInfo(null);
                  navigate('/');
                }}
                className="flex-1 text-xs"
              >
                Kembali ke Beranda
              </Button>
              <Button
                onClick={() => {
                  const t = createdTicketInfo.ticketNumber;
                  setCreatedTicketInfo(null);
                  navigate(`/tracking?ticket=${encodeURIComponent(t)}`);
                }}
                className="flex-1 text-xs bg-primary text-primary-foreground"
              >
                Buka Pelacakan Tiket
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Bukti Tanda Terima Elektronik (Cetak PDF) */}
      <ReceiptModal
        isOpen={!!receiptRecord}
        onClose={() => setReceiptRecord(null)}
        document={receiptRecord?.document}
        dispute={receiptRecord?.dispute}
      />

      {/* Revision Re-upload Modal */}
      {revisionDoc && (
        <Dialog open={!!revisionDoc} onOpenChange={() => setRevisionDoc(null)}>
          <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg p-6 space-y-4">
            <DialogHeader>
              <div className="flex items-center space-x-2 text-xs font-mono text-destructive">
                <AlertCircle className="w-4 h-4" />
                <span>Perbaikan Berkas Permohonan</span>
              </div>
              <DialogTitle className="font-display text-lg">
                Unggah Berkas Revisi: {revisionDoc.ticketNumber}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Perusahaan: {revisionDoc.companyName}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 text-xs">
              {/* Revision Checklist from Officer */}
              <div className="p-3 rounded bg-destructive/10 border border-destructive/20 space-y-2">
                <p className="font-semibold text-destructive">Catatan Verifikator Disnaker:</p>
                <p className="text-foreground">{revisionDoc.officerNotes}</p>
                {revisionDoc.revisionChecklist && revisionDoc.revisionChecklist.length > 0 && (
                  <ul className="list-disc pl-4 space-y-1 text-muted-foreground pt-1">
                    {revisionDoc.revisionChecklist.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-semibold">Keterangan Tambahan Pemohon</Label>
                <Textarea
                  rows={3}
                  value={revisionNote}
                  onChange={(e) => setRevisionNote(e.target.value)}
                  placeholder="Contoh: Berita acara perwakilan pekerja shift malam telah ditandatangani dan diunggah ulang..."
                  className="text-xs"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold">Berkas Revisi Perbaikan ({revisionUploadedFiles.length} berkas)</Label>
                  <label className="cursor-pointer inline-flex items-center text-xs font-medium text-accent hover:underline">
                    <Upload className="w-3.5 h-3.5 mr-1" />
                    <span>Pilih Berkas Lokal</span>
                    <input
                      type="file"
                      multiple
                      accept=".pdf,.docx,.doc,.xlsx,.xls,.jpg,.jpeg,.png"
                      className="hidden"
                      onChange={async (e) => {
                        if (!e.target.files?.length) return;
                        const added = await processLocalFiles(e.target.files);
                        setRevisionUploadedFiles((prev) => [...prev, ...added]);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>

                <div className="border border-border rounded-lg p-3 bg-muted/20 space-y-2">
                  {revisionUploadedFiles.length === 0 ? (
                    <div className="text-center py-4 text-muted-foreground">
                      <Upload className="w-5 h-5 mx-auto mb-1 text-accent" />
                      <p className="text-xs">Belum ada berkas revisi yang dipilih.</p>
                      <p className="text-[10px]">Klik &quot;Pilih Berkas Lokal&quot; di atas untuk memilih berkas dari komputer Anda.</p>
                    </div>
                  ) : (
                    revisionUploadedFiles.map((rf) => (
                      <div key={rf.id} className="flex items-center justify-between p-2 rounded bg-card border border-border text-xs">
                        <div className="flex items-center space-x-2 truncate mr-2">
                          <FileText className="w-3.5 h-3.5 text-accent shrink-0" />
                          <span className="font-medium truncate">{rf.name}</span>
                          <span className="text-[10px] text-muted-foreground font-mono">({rf.sizeKb} KB)</span>
                        </div>
                        <div className="flex items-center space-x-1 shrink-0">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => downloadAttachedFile(rf)}
                            className="h-6 px-1.5 text-[11px] text-muted-foreground hover:text-accent"
                          >
                            <Download className="w-3 h-3 mr-0.5" /> Unduh
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setRevisionUploadedFiles((prev) => prev.filter((f) => f.id !== rf.id))}
                            className="h-6 w-6 p-0 text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-border">
              <Button variant="outline" size="sm" onClick={() => setRevisionDoc(null)} className="text-xs">
                Batal
              </Button>
              <Button
                size="sm"
                onClick={handleConfirmRevisionSubmit}
                disabled={isRevisionUploading}
                className="text-xs bg-primary text-primary-foreground"
              >
                {isRevisionUploading ? 'Mengirimkan...' : 'Kirim Perbaikan'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Official Certificate & Decree Modal */}
      <OfficialDocumentModal
        isOpen={docModalOpen}
        onClose={() => setDocModalOpen(false)}
        document={selectedDoc || undefined}
        dispute={selectedDispute || undefined}
      />
    </div>
  );
};
