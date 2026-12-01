import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import QRCodeDataUrl from '@/components/ui/qrcodedataurl';
import {
  SIAP_HI_LOGO_URL,
  SIAP_HI_LOGO_ALT,
  BANGKA_LOGO_URL,
  BANGKA_LOGO_ALT,
} from '@/constants/brand';
import type { DocumentApplication, DisputeApplication } from '@/types/siap-hi';
import { Printer, X, ShieldCheck } from 'lucide-react';

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  document?: DocumentApplication;
  dispute?: DisputeApplication;
}

const SERVICE_LABEL: Record<string, string> = {
  PP: 'Pendaftaran & Pengesahan Peraturan Perusahaan (PP)',
  PKB: 'Pendaftaran Perjanjian Kerja Bersama (PKB)',
  LKS_BIPARTIT: 'Pencatatan Lembaga Kerja Sama (LKS) Bipartit',
  PKWT: 'Pencatatan & Pendaftaran PKWT',
};

const DISPUTE_TYPE_LABEL: Record<string, string> = {
  HAK: 'Perselisihan Hak (Upah, Lembur, BPJS)',
  KEPENTINGAN: 'Perselisihan Kepentingan',
  PHK: 'Perselisihan Pemutusan Hubungan Kerja (PHK)',
  ANTAR_SERIKAT: 'Perselisihan Antar Serikat Pekerja',
};

const PARTY_TYPE_LABEL: Record<string, string> = {
  WORKER: 'Pekerja / Buruh',
  LABOR_UNION: 'Serikat Pekerja',
  COMPANY: 'Pengusaha / Perusahaan',
};

const MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const formatDateTime = (value?: string): string => {
  if (!value) return '-';
  const normalized = value.includes('T') ? value : value.replace(' ', 'T');
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return value;
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}, ${hours}.${minutes} WIB`;
};

const formatRupiah = (value?: number): string =>
  typeof value === 'number' && value > 0
    ? `Rp ${value.toLocaleString('id-ID')},-`
    : 'Tidak ada tuntutan nominal';

interface ReceiptRow {
  label: string;
  value: string;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ isOpen, onClose, document, dispute }) => {
  if (!document && !dispute) return null;

  const record = document ?? dispute;
  const ticketNumber = record?.ticketNumber ?? '-';
  const submittedAt = record?.submittedAt;
  const attachedFiles = record?.attachedFiles ?? [];
  const verificationUrl = `${window.location.origin}/tracking?ticket=${encodeURIComponent(ticketNumber)}`;

  const rows: ReceiptRow[] = document
    ? [
        { label: 'Nomor Registrasi', value: document.ticketNumber },
        { label: 'Jenis Layanan', value: SERVICE_LABEL[document.serviceCategory] ?? document.serviceCategory },
        { label: 'Nama Pemohon', value: document.applicantName || '-' },
        { label: 'Perusahaan / Instansi', value: document.companyName || '-' },
        { label: 'NIB Perusahaan', value: document.companyNIB || '-' },
        { label: 'Sektor Bidang Usaha', value: document.businessSector || '-' },
        { label: 'Wilayah Kecamatan', value: document.district || '-' },
        {
          label: 'Kontak Pemohon',
          value: [document.applicantPhone, document.applicantEmail].filter(Boolean).join(' / ') || '-',
        },
        { label: 'Tanggal & Waktu Pengajuan', value: formatDateTime(submittedAt) },
        { label: 'Jumlah Berkas Terlampir', value: `${attachedFiles.length} berkas` },
        { label: 'Status Berkas', value: 'TERKIRIM — Menunggu Verifikasi Petugas' },
      ]
    : [
        { label: 'Nomor Registrasi', value: dispute!.ticketNumber },
        { label: 'Jenis Layanan', value: 'Pengaduan Perselisihan Hubungan Industrial' },
        { label: 'Kategori Perselisihan', value: DISPUTE_TYPE_LABEL[dispute!.disputeType] ?? dispute!.disputeType },
        {
          label: 'Pihak Pelapor',
          value: `${dispute!.reportingPartyName || '-'} (${PARTY_TYPE_LABEL[dispute!.reportingPartyType] ?? dispute!.reportingPartyType})`,
        },
        { label: 'Pihak Terlapor', value: dispute!.reportedPartyName || '-' },
        { label: 'Wilayah Kecamatan', value: dispute!.district || '-' },
        {
          label: 'Kontak Pelapor',
          value: [dispute!.reportingPartyPhone, dispute!.reportingPartyEmail].filter(Boolean).join(' / ') || '-',
        },
        { label: 'Jumlah Pekerja Terdampak', value: `${dispute!.affectedWorkersCount || 1} orang` },
        { label: 'Nilai Tuntutan', value: formatRupiah(dispute!.financialClaimAmount) },
        { label: 'Tanggal & Waktu Pengajuan', value: formatDateTime(submittedAt) },
        { label: 'Jumlah Berkas Terlampir', value: `${attachedFiles.length} berkas` },
        { label: 'Status Berkas', value: 'TERKIRIM — Menunggu Penugasan Mediator' },
      ];

  const applicantName = document ? document.applicantName : dispute!.reportingPartyName;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-3xl max-h-[90dvh] overflow-y-auto p-0 print:max-h-none print:overflow-visible print:transform-none print:shadow-none print:border-0">
        <DialogHeader className="no-print p-4 bg-muted/40 border-b border-border flex flex-row items-center justify-between gap-3">
          <div className="min-w-0">
            <DialogTitle className="font-display text-base md:text-lg">Bukti Tanda Terima Elektronik</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Pratinjau tanda terima resmi. Gunakan tombol cetak untuk menyimpan sebagai PDF.
            </DialogDescription>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button size="sm" onClick={() => window.print()} className="text-xs bg-primary text-primary-foreground">
              <Printer className="w-3.5 h-3.5 mr-1" />
              Cetak / Simpan PDF
            </Button>
            <Button variant="outline" size="sm" onClick={onClose} className="text-xs">
              <X className="w-3.5 h-3.5" />
              <span className="sr-only md:not-sr-only md:ml-1">Tutup</span>
            </Button>
          </div>
        </DialogHeader>

        <div className="p-4 md:p-6">
          <div className="print-area receipt-paper mx-auto w-full max-w-[210mm] p-6 md:p-8 border border-border rounded-md">
            {/* Kop Surat */}
            <div className="flex items-center gap-3 md:gap-4 pb-3 border-b-2 border-foreground/80">
              <img
                src={BANGKA_LOGO_URL}
                alt={BANGKA_LOGO_ALT}
                className="h-16 md:h-20 w-auto object-contain shrink-0"
              />
              <div className="min-w-0 text-center flex-1">
                <p className="text-[11px] md:text-xs font-semibold uppercase tracking-wide">
                  Pemerintah Kabupaten Bangka
                </p>
                <p className="text-sm md:text-base font-bold uppercase leading-tight">
                  Dinas Tenaga Kerja, Perindustrian dan Perdagangan
                </p>
                <p className="text-[10px] md:text-[11px] leading-snug">
                  Sistem Informasi Akses Pelayanan Hubungan Industrial (SIAP-HI)
                </p>
              </div>
              <img
                src={SIAP_HI_LOGO_URL}
                alt={SIAP_HI_LOGO_ALT}
                className="hidden md:block h-9 w-auto object-contain shrink-0"
              />
            </div>
            <div className="h-[2px] bg-foreground/80 mt-[2px]" />

            {/* Judul */}
            <div className="text-center mt-5 space-y-1">
              <h2 className="text-sm md:text-base font-bold uppercase tracking-[0.12em] underline underline-offset-4">
                Bukti Tanda Terima Elektronik
              </h2>
              <p className="text-[11px] md:text-xs font-mono">Nomor: {ticketNumber}</p>
            </div>

            <p className="text-[11px] md:text-xs leading-relaxed mt-4 text-justify">
              Telah diterima pengajuan layanan hubungan industrial secara elektronik melalui portal SIAP-HI
              Disnakerindag Kabupaten Bangka dengan rincian sebagai berikut:
            </p>

            {/* Rincian */}
            <table className="w-full mt-3 text-[11px] md:text-xs border-collapse">
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label} className="align-top">
                    <td className="py-1.5 pr-3 w-[42%] border-b border-dashed border-foreground/25">{row.label}</td>
                    <td className="py-1.5 w-[3%] border-b border-dashed border-foreground/25">:</td>
                    <td className="py-1.5 font-semibold border-b border-dashed border-foreground/25 break-words">
                      {row.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Berkas terlampir */}
            <div className="mt-4">
              <p className="text-[11px] md:text-xs font-semibold">Berkas Persyaratan Terlampir:</p>
              {attachedFiles.length > 0 ? (
                <ol className="mt-1.5 space-y-1 text-[11px] md:text-xs list-decimal list-inside">
                  {attachedFiles.map((file) => (
                    <li key={file.id} className="break-words">
                      {file.name}
                      <span className="opacity-70"> ({file.sizeKb} KB)</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-1.5 text-[11px] md:text-xs italic opacity-80">
                  Tidak ada berkas yang dilampirkan pada pengajuan ini.
                </p>
              )}
            </div>

            {/* Catatan */}
            <div className="mt-4 flex items-start gap-2 border border-foreground/30 rounded-sm p-2.5">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-[1px]" />
              <p className="text-[10px] md:text-[11px] leading-relaxed text-justify">
                Dokumen ini diterbitkan secara elektronik dan sah tanpa tanda tangan basah maupun cap dinas.
                Keasliannya dapat diverifikasi dengan memindai kode QR atau memasukkan nomor registrasi pada
                menu Pelacakan Status Berkas SIAP-HI. Simpan bukti ini sebagai dasar penelusuran berkas.
              </p>
            </div>

            {/* Tanda tangan & QR */}
            <div className="mt-5 flex items-start justify-between gap-4">
              <div className="text-center space-y-1">
                <QRCodeDataUrl text={verificationUrl} width={88} />
                <p className="text-[9px] md:text-[10px] leading-tight max-w-[110px]">
                  Pindai untuk verifikasi keaslian dokumen
                </p>
              </div>
              <div className="text-center text-[11px] md:text-xs space-y-1">
                <p>
                  Bangka, {formatDateTime(submittedAt).split(',')[0]}
                </p>
                <p>Pemohon / Pelapor,</p>
                <div className="h-12" />
                <p className="font-semibold underline underline-offset-2">{applicantName || '-'}</p>
                <p className="text-[10px] opacity-80">Tanda tangan elektronik</p>
              </div>
            </div>

            <p className="mt-4 pt-2 border-t border-foreground/25 text-[9px] md:text-[10px] text-center opacity-80">
              Dicetak dari SIAP-HI Bangka pada {formatDateTime(new Date().toISOString())} — Dokumen ini
              dihasilkan oleh sistem dan tidak memerlukan tanda tangan basah.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
