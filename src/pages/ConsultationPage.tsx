import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  HelpCircle,
  Send,
  CheckCircle2,
  Clock,
  Shield,
  Search,
  BookOpen,
  Filter,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { SiapHiStorage } from '@/services/storage';
import { useDataRefresh } from '@/hooks/use-data-refresh';
import type { ConsultationTicket } from '@/types/siap-hi';

export const ConsultationPage: React.FC = () => {
  const [consultations, setConsultations] = useState<ConsultationTicket[]>([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('ALL');

  const currentUser = SiapHiStorage.getCurrentUser();

  // New question form
  const [questionForm, setQuestionForm] = useState({
    applicantName: currentUser.name,
    applicantCategory: (currentUser.organizationType === 'COMPANY' ? 'COMPANY' : 'WORKER') as 'WORKER' | 'LABOR_UNION' | 'COMPANY' | 'PUBLIC',
    organizationName: currentUser.organizationName,
    email: currentUser.email,
    phone: currentUser.phone,
    category: 'WAGE_AND_OVERTIME' as ConsultationTicket['category'],
    subject: '',
    question: '',
  });

  const loadData = () => {
    setConsultations(SiapHiStorage.getConsultations());
  };

  useEffect(() => {
    loadData();
  }, []);
  useDataRefresh(loadData);

  const handleSubmitQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionForm.subject.trim() || !questionForm.question.trim()) {
      toast.error('Mohon isi subjek dan pertanyaan konsultasi Anda.');
      return;
    }

    const newTicket = SiapHiStorage.addConsultation({
      serviceCategory: 'CONSULTATION',
      applicantName: questionForm.applicantName,
      applicantCategory: questionForm.applicantCategory,
      organizationName: questionForm.organizationName,
      email: questionForm.email,
      phone: questionForm.phone,
      category: questionForm.category,
      subject: questionForm.subject,
      question: questionForm.question,
      isPublicFaq: false,
    });

    loadData();
    setQuestionForm({
      ...questionForm,
      subject: '',
      question: '',
    });
    toast.success(`Pertanyaan berhasil dikirim! Nomor Tiket Anda: ${newTicket.ticketNumber}. Mediator akan merespons dalam 1-2 hari kerja.`);
  };

  const filteredConsultations = consultations.filter((c) => {
    if (filterCategory !== 'ALL' && c.category !== filterCategory) return false;
    if (searchKeyword.trim()) {
      const q = searchKeyword.toLowerCase();
      return (
        c.subject.toLowerCase().includes(q) ||
        c.question.toLowerCase().includes(q) ||
        (c.answerContent && c.answerContent.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 w-full">
      <PageHeader
        align="center"
        eyebrow="Layanan Konsultasi & Edukasi Norma Kerja"
        eyebrowIcon={<BookOpen className="w-3.5 h-3.5" />}
        title="Pusat Konsultasi Hubungan Industrial Bangka"
        description="Fasilitas tanya-jawab langsung dengan Mediator Hubungan Industrial Disnakerindag Kabupaten Bangka terkait regulasi upah, lembur, pemutusan hubungan kerja, dan tata cara pembuatan PP/PKB."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Form to submit question */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-border sticky top-24">
            <CardHeader className="p-5 border-b border-border bg-muted/20">
              <CardTitle className="font-display text-lg flex items-center space-x-2">
                <MessageSquare className="w-4 h-4 text-accent" />
                <span>Ajukan Pertanyaan Baru</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Konsultasikan kendala norma kerja Anda secara rahasia dan tepercaya.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-5">
              <form onSubmit={handleSubmitQuestion} className="space-y-4 text-xs">
                <div className="space-y-1.5">
                  <Label className="text-xs">Nama Lengkap Pemohon *</Label>
                  <Input
                    required
                    value={questionForm.applicantName}
                    onChange={(e) => setQuestionForm({ ...questionForm, applicantName: e.target.value })}
                    className="text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Kategori Pemohon *</Label>
                  <Select
                    value={questionForm.applicantCategory}
                    onValueChange={(val: 'WORKER' | 'LABOR_UNION' | 'COMPANY' | 'PUBLIC') =>
                      setQuestionForm({ ...questionForm, applicantCategory: val })
                    }
                  >
                    <SelectTrigger className="text-xs">
                      <SelectValue placeholder="Pilih Kategori" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="WORKER">Pekerja / Karyawan</SelectItem>
                      <SelectItem value="LABOR_UNION">Pengurus Serikat Pekerja</SelectItem>
                      <SelectItem value="COMPANY">Pihak Manajemen / HRD Perusahaan</SelectItem>
                      <SelectItem value="PUBLIC">Masyarakat Umum / Akademisi</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Nomor WhatsApp / Kontak Aktif *</Label>
                  <Input
                    required
                    value={questionForm.phone}
                    onChange={(e) => setQuestionForm({ ...questionForm, phone: e.target.value })}
                    className="text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Topik Ketenagakerjaan *</Label>
                  <Select
                    value={questionForm.category}
                    onValueChange={(val: ConsultationTicket['category']) =>
                      setQuestionForm({ ...questionForm, category: val })
                    }
                  >
                    <SelectTrigger className="text-xs">
                      <SelectValue placeholder="Pilih Topik" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="WAGE_AND_OVERTIME">Upah Minimum (UMK) &amp; Lembur</SelectItem>
                      <SelectItem value="TERMINATION_RULES">Ketentuan PHK &amp; Pesangon (PP 35/2021)</SelectItem>
                      <SelectItem value="COMPANY_REGULATION">Peraturan Perusahaan &amp; PKB</SelectItem>
                      <SelectItem value="MATERNITY_LEAVE">Hak Cuti Melahirkan &amp; Sakit</SelectItem>
                      <SelectItem value="OCCUPATIONAL_SAFETY">Keselamatan Kerja (K3) &amp; BPJS</SelectItem>
                      <SelectItem value="GENERAL">Aturan Ketenagakerjaan Umum</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Subjek Pertanyaan *</Label>
                  <Input
                    required
                    value={questionForm.subject}
                    onChange={(e) => setQuestionForm({ ...questionForm, subject: e.target.value })}
                    placeholder="Contoh: Perhitungan pesangon setelah 5 tahun kerja"
                    className="text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Uraian Pertanyaan Lengkap *</Label>
                  <Textarea
                    required
                    rows={4}
                    value={questionForm.question}
                    onChange={(e) => setQuestionForm({ ...questionForm, question: e.target.value })}
                    placeholder="Jelaskan situasi kerja, status kontrak, dan hal yang ingin dikonsultasikan..."
                    className="text-xs"
                  />
                </div>

                <Button type="submit" className="w-full text-xs bg-primary text-primary-foreground font-medium">
                  <Send className="w-3.5 h-3.5 mr-1.5" />
                  Kirimkan Pertanyaan
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Knowledge Base & Answered Q&A Feed */}
        <div className="lg:col-span-2 space-y-6">
          {/* Filters Bar */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-card p-4 rounded-lg border border-border">
            <div className="relative flex-1 w-full sm:w-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="Cari topik tanya jawab (cth: cuti melahirkan, UMK, pesangon)..."
                className="pl-9 text-xs h-9"
              />
            </div>
            <div className="flex items-center space-x-2 w-full sm:w-auto shrink-0">
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="w-[180px] h-9 text-xs">
                  <SelectValue placeholder="Semua Kategori" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Semua Topik</SelectItem>
                  <SelectItem value="WAGE_AND_OVERTIME">Upah &amp; Lembur</SelectItem>
                  <SelectItem value="TERMINATION_RULES">PHK &amp; Pesangon</SelectItem>
                  <SelectItem value="COMPANY_REGULATION">Peraturan Perusahaan</SelectItem>
                  <SelectItem value="MATERNITY_LEAVE">Cuti Melahirkan</SelectItem>
                  <SelectItem value="OCCUPATIONAL_SAFETY">K3 &amp; BPJS</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* List of Consultations */}
          <div className="space-y-4">
            {filteredConsultations.map((c) => (
              <Card key={c.id} className="border-border hover:border-accent transition-colors">
                <CardHeader className="p-5 pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-xs font-bold text-accent">{c.ticketNumber}</span>
                        <Badge variant="outline" className="text-[10px]">{c.category}</Badge>
                        <span className="text-[11px] text-muted-foreground">• {c.submittedAt}</span>
                      </div>
                      <CardTitle className="font-display text-base text-foreground">
                        {c.subject}
                      </CardTitle>
                      <p className="text-xs text-muted-foreground">
                        Oleh: <strong>{c.applicantName}</strong> ({c.applicantCategory})
                      </p>
                    </div>

                    <Badge
                      variant={c.status === 'ANSWERED' ? 'default' : 'secondary'}
                      className="text-[10px]"
                    >
                      {c.status === 'ANSWERED' ? 'Terjawab' : 'Sedang Ditelaah'}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="p-5 pt-2 space-y-3 text-xs">
                  <div className="p-3 rounded bg-muted/40 border-l-2 border-accent text-foreground italic">
                    &quot;{c.question}&quot;
                  </div>

                  {c.answerContent ? (
                    <div className="bg-primary/10 border border-primary/20 p-4 rounded-md space-y-2">
                      <div className="flex items-center justify-between text-emerald-900 dark:text-emerald-300 font-semibold">
                        <span className="flex items-center space-x-1.5">
                          <CheckCircle2 className="w-4 h-4 text-primary" />
                          <span>Jawaban Resmi Mediator Disnakerindag Bangka:</span>
                        </span>
                        <span className="text-[11px] font-mono text-muted-foreground">{c.answeredAt}</span>
                      </div>
                      <p className="text-foreground leading-relaxed pl-5">{c.answerContent}</p>
                      <p className="text-[11px] text-muted-foreground pl-5 font-mono">
                        Dijawab oleh: {c.answeredBy}
                      </p>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2 text-muted-foreground py-2 text-[11px]">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Pertanyaan ini sedang dalam kajian regulasi oleh tim Mediator Hubungan Industrial.</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
