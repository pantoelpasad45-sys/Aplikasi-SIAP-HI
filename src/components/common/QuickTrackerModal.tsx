import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SiapHiStorage } from '@/services/storage';
import {
  Search,
  FileText,
  Scale,
  MessageSquare,
  ArrowRight,
  Clock,
  Calendar,
  Building,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';

interface QuickTrackerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QuickTrackerModal: React.FC<QuickTrackerModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [searchCode, setSearchCode] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof SiapHiStorage.searchTicket>>(null);
  const navigate = useNavigate();

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchCode.trim()) return;

    const res = SiapHiStorage.searchTicket(searchCode);
    setResult(res);
    setHasSearched(true);
  };

  const handleOpenDetail = (ticket: string) => {
    onClose();
    navigate(`/tracking?ticket=${encodeURIComponent(ticket)}`);
  };

  const resetForm = () => {
    setSearchCode('');
    setHasSearched(false);
    setResult(null);
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          resetForm();
          onClose();
        }
      }}
    >
      <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-xl max-h-[90dvh] overflow-y-auto p-0">
        <DialogHeader className="p-6 pb-2 border-b border-border bg-muted/20">
          <div className="flex items-center space-x-2 text-xs font-mono uppercase text-accent tracking-wider">
            <Search className="w-3.5 h-3.5" />
            <span>Public Tracking Portal</span>
          </div>
          <DialogTitle className="font-display text-xl">Lacak Status Layanan Hubungan Industrial</DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Masukkan Nomor Tiket Registrasi (contoh: REG-2026-PP-0024, DISP-2026-HI-0012, KONS-2026-0041).
          </DialogDescription>
        </DialogHeader>

        <div className="p-6 space-y-5">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={searchCode}
                onChange={(e) => setSearchCode(e.target.value)}
                placeholder="Masukkan Nomor Registrasi / Tiket"
                className="pl-9 text-sm"
                autoFocus
              />
            </div>
            <Button type="submit" className="shrink-0 bg-primary text-primary-foreground">
              Cari Berkas
            </Button>
          </form>

          {/* Result view */}
          {hasSearched && (
            <div className="border-t border-border pt-4">
              {!result?.document && !result?.dispute && !result?.consultation ? (
                <div className="text-center py-6 space-y-2">
                  <AlertCircle className="w-8 h-8 text-muted-foreground mx-auto" />
                  <p className="text-sm font-semibold">Nomor Tiket Tidak Ditemukan</p>
                  <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                    Pastikan nomor tiket yang Anda masukkan sudah benar sesuai tanda terima elektronik SIAP-HI.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Hasil Pencarian Terkait:
                  </p>

                  {/* Document Application Match */}
                  {result.document && (
                    <div className="border border-border rounded-lg p-4 bg-card hover:border-accent transition-colors">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center space-x-2">
                          <FileText className="w-4 h-4 text-accent" />
                          <span className="font-mono text-xs font-bold">{result.document.ticketNumber}</span>
                          <Badge variant="outline" className="text-[10px]">{result.document.serviceCategory}</Badge>
                        </div>
                        <Badge
                          variant={result.document.status === 'APPROVED' ? 'default' : 'secondary'}
                          className="text-[10px]"
                        >
                          {result.document.status}
                        </Badge>
                      </div>
                      <h4 className="font-display font-bold text-sm text-foreground">{result.document.companyName}</h4>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                        Sektor: {result.document.businessSector} • Wilayah: Kec. {result.document.district}
                      </p>
                      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground border-t border-border pt-2">
                        <span className="flex items-center space-x-1">
                          <Clock className="w-3 h-3" />
                          <span>Update: {result.document.updatedAt}</span>
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDetail(result.document!.ticketNumber)}
                          className="h-7 text-xs text-accent font-semibold px-2 hover:bg-muted"
                        >
                          Lihat Progres Tahapan
                          <ArrowRight className="w-3 h-3 ml-1" />
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Dispute Application Match */}
                  {result.dispute && (
                    <div className="border border-border rounded-lg p-4 bg-card hover:border-accent transition-colors">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center space-x-2">
                          <Scale className="w-4 h-4 text-accent" />
                          <span className="font-mono text-xs font-bold">{result.dispute.ticketNumber}</span>
                          <Badge variant="outline" className="text-[10px]">Perselisihan {result.dispute.disputeType}</Badge>
                        </div>
                        <Badge variant="secondary" className="text-[10px]">
                          {result.dispute.status}
                        </Badge>
                      </div>
                      <h4 className="font-display font-bold text-sm text-foreground">
                        Mediasi Perselisihan Hubungan Industrial
                      </h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        Progres tahapan penanganan perkara tersedia pada halaman pelacakan.
                      </p>
                      {result.dispute.assignedMediator && (
                        <p className="text-xs text-accent font-medium mt-1">
                          Mediator: {result.dispute.assignedMediator.name}
                        </p>
                      )}
                      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground border-t border-border pt-2">
                        <span>Diajukan: {result.dispute.submittedAt}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDetail(result.dispute!.ticketNumber)}
                          className="h-7 text-xs text-accent font-semibold px-2 hover:bg-muted"
                        >
                          Lihat Progres Tahapan
                          <ArrowRight className="w-3 h-3 ml-1" />
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Consultation Match */}
                  {result.consultation && (
                    <div className="border border-border rounded-lg p-4 bg-card hover:border-accent transition-colors">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center space-x-2">
                          <MessageSquare className="w-4 h-4 text-accent" />
                          <span className="font-mono text-xs font-bold">{result.consultation.ticketNumber}</span>
                          <Badge variant="outline" className="text-[10px]">Konsultasi</Badge>
                        </div>
                        <Badge variant={result.consultation.status === 'ANSWERED' ? 'default' : 'secondary'} className="text-[10px]">
                          {result.consultation.status}
                        </Badge>
                      </div>
                      <h4 className="font-display font-bold text-sm text-foreground">{result.consultation.subject}</h4>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {result.consultation.question}
                      </p>
                      <div className="mt-3 flex items-center justify-end text-xs text-muted-foreground border-t border-border pt-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            onClose();
                            navigate('/consultation');
                          }}
                          className="h-7 text-xs text-accent font-semibold px-2 hover:bg-muted"
                        >
                          Buka Halaman Konsultasi
                          <ArrowRight className="w-3 h-3 ml-1" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
