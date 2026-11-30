import type {
  DocumentApplication,
  DisputeApplication,
  ConsultationTicket,
  UserProfile,
} from '@/types/siap-hi';

export const DEFAULT_USERS: UserProfile[] = [
  {
    id: 'user-applicant-1',
    name: 'Budi Santoso, S.H.',
    email: 'budi.hrd@bangka-agro.co.id',
    phone: '0812-7890-1234',
    role: 'APPLICANT',
    organizationType: 'COMPANY',
    organizationName: 'PT Bangka Agro Mandiri',
  },
  {
    id: 'user-worker-1',
    name: 'Syaiful Anwar',
    email: 'syaiful.fsp@gmail.com',
    phone: '0852-6789-5432',
    role: 'APPLICANT',
    organizationType: 'LABOR_UNION',
    organizationName: 'Serikat Pekerja Mandiri Tambang Bangka',
  },
  {
    id: 'user-officer-1',
    name: 'Drs. Hendra Gunawan, M.Si.',
    email: 'hendra.mediator@bangkakab.go.id',
    phone: '0813-7312-8899',
    role: 'OFFICER',
    organizationType: 'OFFICIAL',
    organizationName: 'Disnakerindag Kabupaten Bangka (Bidang Hubungan Industrial)',
  },
  {
    id: 'user-admin-1',
    name: 'Administrator SIAP-HI',
    email: 'admin.siaphi@bangkakab.go.id',
    phone: '0811-7100-9988',
    role: 'ADMIN',
    organizationType: 'OFFICIAL',
    organizationName: 'Dinas Tenaga Kerja, Perindustrian dan Perdagangan Kab. Bangka',
  },
];

export const INITIAL_DOCUMENTS: DocumentApplication[] = [];

export const INITIAL_DISPUTES: DisputeApplication[] = [];

export const INITIAL_CONSULTATIONS: ConsultationTicket[] = [
  {
    id: 'kons-001',
    ticketNumber: 'KONS-2026-0041',
    serviceCategory: 'CONSULTATION',
    applicantName: 'Fitri Handayani',
    applicantCategory: 'WORKER',
    email: 'fitri.handayani@yahoo.com',
    phone: '0822-4455-6677',
    category: 'MATERNITY_LEAVE',
    subject: 'Hak Cuti Melahirkan dan Pembayaran Upah Penuh Berdasarkan UU KIA',
    question: 'Selamat siang Bapak/Ibu Petugas HI Disnaker Bangka. Saya bekerja di pabrik pengolahan kelapa sawit di Bakam sudah 2 tahun. Saya hendak mengambil cuti melahirkan selama 3 bulan. Apakah perusahaan wajib membayarkan gaji penuh 100% dan bagaimana aturan jikalau ada rekomendasi dokter untuk istirahat tambahan?',
    isPublicFaq: true,
    status: 'ANSWERED',
    submittedAt: '2026-02-25 10:20:00',
    answeredAt: '2026-02-26 09:15:00',
    answeredBy: 'Drs. Hendra Gunawan, M.Si. (Mediator HI Bangka)',
    answerContent: 'Halo Ibu Fitri. Berdasarkan Pasal 82 UU No. 13/2003 jo. UU Kesejahteraan Ibu dan Anak (KIA) No. 4/2024, pekerja perempuan berhak memperoleh istirahat melahirkan sekurang-kurangnya 3 (tiga) bulan dengan tetap menerima upah penuh (100% untuk 3 bulan pertama). Apabila terdapat kondisi medis khusus yang dibuktikan dengan surat keterangan dokter, dapat diberikan perpanjangan cuti dengan ketentuan upah sesuai regulasi yang berlaku. Perusahaan dilarang melakukan PHK selama pekerja menjalani masa cuti melahirkan.'
  },
  {
    id: 'kons-002',
    ticketNumber: 'KONS-2026-0045',
    serviceCategory: 'CONSULTATION',
    applicantName: 'Taufik Rahman (Staf HRD)',
    applicantCategory: 'COMPANY',
    organizationName: 'CV Bangka Mandiri Sejahtera',
    email: 'taufik.hrd@bangkamandiri.id',
    phone: '0812-3344-5566',
    category: 'COMPANY_REGULATION',
    subject: 'Masa Berlaku Peraturan Perusahaan (PP) dan Batas Waktu Pembaruan',
    question: 'Apakah perpanjangan Peraturan Perusahaan (PP) wajib diajukan sebelum masa berlakunya 2 tahun berakhir, dan apa sanksinya jika ada keterlambatan pengesahan?',
    isPublicFaq: true,
    status: 'ANSWERED',
    submittedAt: '2026-02-28 14:00:00',
    answeredAt: '2026-03-01 11:30:00',
    answeredBy: 'Siti Rahmawati, S.Sos.',
    answerContent: 'Berdasarkan Permenaker No. 28 Tahun 2014, masa berlaku Peraturan Perusahaan paling lama 2 (dua) tahun. Pengusaha wajib memperbarui dan mengajukan permohonan pengesahan draf baru paling lambat 30 (tiga puluh) hari sebelum masa berlaku PP yang lama berakhir. Keterlambatan dapat mengakibatkan kekosongan norma kerja formal serta sanksi administratif teguran tertulis dari Dinas Tenaga Kerja.'
  },
  {
    id: 'kons-003',
    ticketNumber: 'KONS-2026-0049',
    serviceCategory: 'CONSULTATION',
    applicantName: 'Agus Salim',
    applicantCategory: 'WORKER',
    email: 'agussalim.belinyu@gmail.com',
    phone: '0852-1144-8899',
    category: 'WAGE_AND_OVERTIME',
    subject: 'Penetapan Upah Minimum Kabupaten (UMK) Bangka dan Perhitungan Lembur Hari Libur',
    question: 'Berapa besaran resmi UMK Kabupaten Bangka tahun 2026 dan bagaimana rumus perhitungan upah lembur jika dipekerjakan pada hari libur resmi keagamaan?',
    isPublicFaq: false,
    status: 'PENDING',
    submittedAt: '2026-03-03 08:30:00'
  }
];
