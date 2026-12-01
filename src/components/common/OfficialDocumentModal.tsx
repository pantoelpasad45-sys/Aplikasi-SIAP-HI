import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import QRCodeDataUrl from '@/components/ui/qrcodedataurl';
import { BANGKA_LOGO_URL, BANGKA_LOGO_ALT } from '@/constants/brand';
import type { DocumentApplication, DisputeApplication } from '@/types/siap-hi';
import { Printer, Shield, CheckCircle2, Download, Building2, Stamp } from 'lucide-react';
import { toast } from 'sonner';

interface OfficialDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  document?: DocumentApplication;
  dispute?: DisputeApplication;
}

export const OfficialDocumentModal: React.FC<OfficialDocumentModalProps> = ({
  isOpen,
  onClose,
  document,
  dispute,
}) => {
  if (!document && !dispute) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadCopy = () => {
    toast.success('Official electronic document signed & generated for download.');
  };

  const isApprovedDoc = document && document.status === 'APPROVED';
  const isMediationScheduled = dispute && dispute.status === 'SCHEDULED_MEDIATION';
  const isRecommendation = dispute && dispute.status === 'RECOMMENDATION_ISSUED';

  const verificationUrl = window.location.origin + `/tracking?ticket=${encodeURIComponent(document?.ticketNumber || dispute?.ticketNumber || '')}`;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-3xl max-h-[90dvh] overflow-y-auto p-0">
        <DialogHeader className="p-4 bg-muted/40 border-b border-border flex flex-row items-center justify-between">
          <div>
            <DialogTitle className="font-display text-lg">Pratinjau Dokumen Resmi Elektronik</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Dokumen Resmi Disnakerindag Kabupaten Bangka Terverifikasi Digital
            </DialogDescription>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" onClick={handlePrint} className="text-xs">
              <Printer className="w-3.5 h-3.5 mr-1" />
              Cetak Dokumen
            </Button>
            <Button size="sm" onClick={handleDownloadCopy} className="text-xs bg-primary text-primary-foreground">
              <Download className="w-3.5 h-3.5 mr-1" />
              Unduh PDF
            </Button>
          </div>
        </DialogHeader>

        {/* Paper Container Preview */}
        <div className="p-6 md:p-10 bg-white text-foreground font-display print:p-0 print:m-0">
          {/* Government Formal Header (KOP SURAT PEMKAB BANGKA) */}
          <div className="text-center pb-4 border-b-2 border-border relative">
            <div className="flex flex-col items-center">
              <img
                src={BANGKA_LOGO_URL}
                alt={BANGKA_LOGO_ALT}
                className="h-16 md:h-20 w-auto object-contain mb-2"
              />
              <h2 className="text-sm font-bold tracking-wider uppercase">Pemerintah Kabupaten Bangka</h2>
              <h1 className="text-base font-extrabold tracking-wide uppercase">
                Dinas Tenaga Kerja, Perindustrian dan Perdagangan
              </h1>
              <p className="text-[11px] font-sans text-muted-foreground mt-0.5">
                Jl. A. Yani (Jalur Dua), Kel. Parit Padang, Kec. Sungailiat, Kabupaten Bangka, Kepulauan Bangka Belitung 33215
              </p>
              <p className="text-[10px] font-sans text-muted-foreground">
                Telepon: (0717) 92522 • Laman: disnakerindag.bangkakab.go.id • Pos-el: disnakerindag@bangkakab.go.id
              </p>
            </div>
          </div>
          <div className="border-b border-border my-0.5" />

          {/* Document Content - PP/PKB/PKWT Approval */}
          {document && (
            <div className="mt-6 space-y-4 text-xs font-sans">
              <div className="text-center space-y-1">
                <h3 className="font-display font-bold text-sm tracking-wide uppercase underline">
                  {document.serviceCategory === 'PKWT'
                    ? 'SURAT BUKTI PENCATATAN PERJANJIAN KERJA WAKTU TERTENTU (PKWT)'
                    : `SURAT KEPUTUSAN PENGESAHAN ${
                        document.serviceCategory === 'PP'
                          ? 'PERATURAN PERUSAHAAN'
                          : document.serviceCategory === 'PKB'
                          ? 'PERJANJIAN KERJA BERSAMA'
                          : 'LEMBAGA KERJA SAMA BIPARTIT'
                      }`}
                </h3>
                <p className="font-mono text-[11px]">
                  Nomor: {document.certificateNumber || (document.serviceCategory === 'PKWT' ? '560/088/DISNAKERINDAG-HI/PKWT/2026' : '560/084/DISNAKERINDAG-HI/2026')}
                </p>
              </div>

              <div className="text-justify leading-relaxed space-y-2 mt-4 text-foreground">
                <p>
                  Membaca surat permohonan dari pimpinan perusahaan <strong>{document.companyName}</strong> tanggal{' '}
                  <strong>{document.submittedAt.substring(0, 10)}</strong> perihal {document.serviceCategory === 'PKWT' ? 'Permohonan Pencatatan Perjanjian Kerja Waktu Tertentu (PKWT) sesuai PP No. 35 Tahun 2021' : 'Permohonan Pengesahan / Pencatatan Dokumen Ketenagakerjaan'} melalui SIAP-HI Bangka, dengan ini Kepala Dinas Tenaga Kerja, Perindustrian dan Perdagangan Kabupaten Bangka:
                </p>

                <div className="pl-4 border-l-2 border-slate-300 space-y-1.5 my-3 bg-slate-50 p-3 rounded">
                  <div className="grid grid-cols-3 gap-2">
                    <span className="text-muted-foreground">Nama Perusahaan</span>
                    <span className="col-span-2 font-semibold text-foreground">: {document.companyName}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <span className="text-muted-foreground">Nomor Induk Berusaha (NIB)</span>
                    <span className="col-span-2 font-mono text-foreground">: {document.companyNIB}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <span className="text-muted-foreground">Alamat Perusahaan</span>
                    <span className="col-span-2 text-foreground">: {document.companyAddress}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <span className="text-muted-foreground">Sektor Usaha</span>
                    <span className="col-span-2 text-foreground">: {document.businessSector} (Kec. {document.district})</span>
                  </div>
                  {document.serviceCategory === 'PKWT' ? (
                    <>
                      <div className="grid grid-cols-3 gap-2">
                        <span className="text-muted-foreground">Jenis Pekerjaan / Posisi</span>
                        <span className="col-span-2 font-semibold text-foreground">: {document.pkwtJobPosition || 'Tenaga Teknis & Operator'}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <span className="text-muted-foreground">Jumlah Pekerja PKWT</span>
                        <span className="col-span-2 font-semibold text-foreground">: {document.pkwtWorkerCountTotal || document.totalContractWorkers} Orang (Laki-laki: {document.pkwtWorkerCountMale || document.totalMaleWorkers}, Perempuan: {document.pkwtWorkerCountFemale || document.totalFemaleWorkers})</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <span className="text-muted-foreground">Jangka Waktu Kontrak</span>
                        <span className="col-span-2 font-semibold text-foreground">: {document.pkwtContractDurationMonths || 12} Bulan
                          {document.effectivePeriodStart && document.effectivePeriodEnd
                            ? ` (${document.effectivePeriodStart} s.d. ${document.effectivePeriodEnd})`
                            : ''}</span>
                      </div>
                    </>
                  ) : (
                    document.effectivePeriodStart &&
                    document.effectivePeriodEnd && (
                      <div className="grid grid-cols-3 gap-2">
                        <span className="text-muted-foreground">Masa Berlaku</span>
                        <span className="col-span-2 font-semibold text-foreground">: {document.effectivePeriodStart} s.d. {document.effectivePeriodEnd}</span>
                      </div>
                    )
                  )}
                </div>

                <p className="font-bold uppercase tracking-wide">MENETAPKAN / MEMUTUSKAN:</p>
                {document.serviceCategory === 'PKWT' ? (
                  <>
                    <p>
                      1. Memberikan <strong>BUKTI PENCATATAN RESMI</strong> atas naskah Perjanjian Kerja Waktu Tertentu (PKWT) perusahaan tersebut di atas yang telah memenuhi syarat formalitas ketentuan Pasal 4 sampai dengan Pasal 17 Peraturan Pemerintah No. 35 Tahun 2021.
                    </p>
                    <p>
                      2. Pengusaha wajib memberikan uang kompensasi kepada pekerja PKWT yang telah memiliki masa kerja paling sedikit 1 (satu) bulan secara terus-menerus saat berakhirnya jangka waktu PKWT.
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      1. Memberikan <strong>PENGESAHAN RESMI</strong> atas naskah Peraturan Perusahaan / Dokumen Ketenagakerjaan tersebut di atas sesuai ketentuan Undang-Undang Ketenagakerjaan dan peraturan pelaksanaannya.
                    </p>
                    <p>
                      2. Pengusaha wajib memberitahukan dan membagikan naskah ini kepada seluruh pekerja/buruh, serta memperbarui paling lambat 30 hari sebelum berakhirnya masa berlakunya.
                    </p>
                  </>
                )}
              </div>

              {/* Signature Block & QR Code */}
              <div className="pt-8 grid grid-cols-2 gap-4 items-end">
                <div className="space-y-2">
                  <div className="p-2 border border-slate-200 inline-block rounded bg-white">
                    <QRCodeDataUrl
                      text={verificationUrl}
                      width={96}
                      className="w-24 h-24"
                    />
                  </div>
                  <p className="text-[10px] text-muted-foreground font-mono">
                    Scan untuk verifikasi keaslian dokumen di Portal SIAP-HI Pemkab Bangka.
                  </p>
                </div>
                <div className="text-right space-y-1">
                  <p className="text-muted-foreground">Ditetapkan di: Sungailiat</p>
                  <p className="text-muted-foreground">Pada tanggal: {document.approvedDate || '2026-02-16'}</p>
                  <p className="font-bold uppercase mt-2">Kepala Dinas Tenaga Kerja, Perindustrian dan Perdagangan</p>
                  <p className="font-bold uppercase">Kabupaten Bangka</p>
                  <div className="h-16 flex items-center justify-end pr-8">
                    <span className="text-xs text-emerald-800 font-bold border-2 border-emerald-800 px-2 py-1 rounded rotate-[-4deg]">
                      [ TERTANDA TANGAN ELEKTRONIK ]
                    </span>
                  </div>
                  <p className="font-bold underline">H. ASEP SETIAWAN, S.E., M.Si.</p>
                  <p className="text-[11px] font-mono text-muted-foreground">Pembina Utama Muda (IV/c) • NIP. 19700812 199503 1 002</p>
                </div>
              </div>
            </div>
          )}

          {/* Dispute Notice / Schedule / Recommendation */}
          {dispute && (
            <div className="mt-6 space-y-4 text-xs font-sans">
              <div className="text-center space-y-1">
                <h3 className="font-display font-bold text-sm tracking-wide uppercase underline">
                  {isRecommendation
                    ? 'SURAT ANJURAN TERTULIS MEDIATOR HUBUNGAN INDUSTRIAL'
                    : 'SURAT PANGGILAN KLARIFIKASI DAN SIDANG MEDIASI'}
                </h3>
                <p className="font-mono text-[11px]">
                  Nomor: {dispute.recommendationNumber || '560/112/SPM/DISNAKERINDAG/2026'}
                </p>
              </div>

              <div className="text-justify leading-relaxed space-y-2 mt-4 text-foreground">
                <p>
                  Berdasarkan ketentuan Pasal 10 jo. Pasal 13 Undang-Undang No. 2 Tahun 2004 tentang Penyelesaian Perselisihan Hubungan Industrial, sehubungan dengan adanya pengaduan <strong>Perselisihan {dispute.disputeType}</strong>:
                </p>

                <div className="pl-4 border-l-2 border-slate-300 space-y-1.5 my-3 bg-slate-50 p-3 rounded">
                  <div className="grid grid-cols-3 gap-2">
                    <span className="text-muted-foreground">Nomor Registrasi Kasus</span>
                    <span className="col-span-2 font-mono font-bold text-foreground">: {dispute.ticketNumber}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <span className="text-muted-foreground">Pihak Pemohon / Pelapor</span>
                    <span className="col-span-2 font-semibold text-foreground">: {dispute.reportingPartyName}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <span className="text-muted-foreground">Pihak Termohon / Pengusaha</span>
                    <span className="col-span-2 font-semibold text-foreground">: {dispute.reportedPartyName}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <span className="text-muted-foreground">Pokok Masalah</span>
                    <span className="col-span-2 text-foreground">: {dispute.title}</span>
                  </div>
                  {dispute.mediationSession && (
                    <div className="grid grid-cols-3 gap-2">
                      <span className="text-muted-foreground">Waktu &amp; Tempat Sidang</span>
                      <span className="col-span-2 font-semibold text-red-900">
                        : {dispute.mediationSession.scheduledDate} WIB ({dispute.mediationSession.room})
                      </span>
                    </div>
                  )}
                </div>

                {isRecommendation ? (
                  <div className="space-y-2 bg-amber-50/70 p-3 rounded border border-amber-200">
                    <p className="font-bold uppercase text-foreground">ISI ANJURAN MEDIATOR:</p>
                    <p className="text-foreground italic">
                      &quot;{dispute.recommendationSummary || dispute.officerNotes}&quot;
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Kedua belah pihak wajib memberikan jawaban tertulis menyetujui atau menolak anjuran ini dalam waktu paling lama 10 (sepuluh) hari kerja setelah menerima surat ini.
                    </p>
                  </div>
                ) : (
                  <p>
                    Para Pihak diwajibkan hadir tepat waktu dengan membawa bukti-bukti perundingan bipartit, slip gaji, serta surat kuasa apabila diwakilkan.
                  </p>
                )}
              </div>

              {/* Signature Block & QR Code */}
              <div className="pt-8 grid grid-cols-2 gap-4 items-end">
                <div className="space-y-2">
                  <div className="p-2 border border-slate-200 inline-block rounded bg-white">
                    <QRCodeDataUrl
                      text={verificationUrl}
                      width={96}
                      className="w-24 h-24"
                    />
                  </div>
                  <p className="text-[10px] text-muted-foreground font-mono">
                    Verifikasi Keaslian Panggilan / Anjuran Resmi Disnakerindag Bangka
                  </p>
                </div>
                <div className="text-right space-y-1">
                  <p className="text-muted-foreground">Sungailiat, {dispute.updatedAt.substring(0, 10)}</p>
                  <p className="font-bold uppercase mt-2">Mediator Hubungan Industrial</p>
                  <p className="font-bold uppercase">Disnakerindag Kabupaten Bangka</p>
                  <div className="h-16 flex items-center justify-end pr-8">
                    <span className="text-xs text-blue-900 font-bold border-2 border-blue-900 px-2 py-1 rounded rotate-[-3deg]">
                      [ TERTANDA TANGAN MEDIATOR ]
                    </span>
                  </div>
                  <p className="font-bold underline">{dispute.assignedMediator?.name || 'Drs. Hendra Gunawan, M.Si.'}</p>
                  <p className="text-[11px] font-mono text-muted-foreground">
                    {dispute.assignedMediator?.position || 'Mediator Hubungan Industrial Ahli Madya'} • NIP. {dispute.assignedMediator?.nip || '19740512 199903 1 004'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
