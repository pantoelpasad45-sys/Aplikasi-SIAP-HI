import type {
  DocumentApplication,
  DisputeApplication,
  ConsultationTicket,
  UserProfile,
  SubmissionStatus,
  AdminAccount,
  SystemAuditLog,
  ServiceQuotaConfig,
  AttachedFile,
} from '@/types/siap-hi';
import { DEFAULT_USERS, INITIAL_CONSULTATIONS } from './mockData';
import { supabase } from '@/db/supabase';

const STORAGE_KEYS = {
  CURRENT_USER: 'siaphi_current_user',
  DOCUMENTS: 'siaphi_documents',
  DISPUTES: 'siaphi_disputes',
  CONSULTATIONS: 'siaphi_consultations',
  ADMIN_ACCOUNTS: 'siaphi_admin_accounts',
  ADMIN_SESSION: 'siaphi_admin_session',
  AUDIT_LOGS: 'siaphi_audit_logs',
  QUOTA_CONFIG: 'siaphi_quota_config',
};

const INITIAL_ADMIN_ACCOUNTS: AdminAccount[] = [
  {
    id: 'adm-01',
    name: 'Bambang Wijaya, S.STP., M.AP.',
    nip: '19810315 200212 1 003',
    username: 'superadmin',
    email: 'admin.hi@bangka.go.id',
    password: 'AdminBangka2026!',
    role: 'SUPER_ADMIN',
    position: 'Kepala Seksi Hubungan Industrial & Syarat Kerja',
    isActive: true,
    lastLogin: '2026-03-02 08:15',
  },
  {
    id: 'adm-02',
    name: 'Drs. Hendra Gunawan, M.Si.',
    nip: '19740512 199903 1 004',
    username: 'mediator_hendra',
    email: 'hendra.mediator@bangka.go.id',
    password: 'MediatorBangka2026!',
    role: 'MEDIATOR',
    position: 'Mediator Hubungan Industrial Ahli Madya',
    isActive: true,
    lastLogin: '2026-03-01 14:22',
  },
  {
    id: 'adm-03',
    name: 'Siti Rahmawati, S.Sos.',
    nip: '19840218 200902 2 003',
    username: 'verifikator_siti',
    email: 'siti.verifikator@bangka.go.id',
    password: 'Verifikator2026!',
    role: 'VERIFIER',
    position: 'Pengawas Ketenagakerjaan & Verifikator Berkas',
    isActive: true,
    lastLogin: '2026-03-02 09:05',
  },
];

const INITIAL_QUOTA_CONFIG: ServiceQuotaConfig = {
  ppDailyLimit: 15,
  pkbDailyLimit: 10,
  lksDailyLimit: 20,
  disputeDailyLimit: 8,
  maxProcessingDays: 7,
  operatingDays: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'],
  holidayNotice: 'Layanan tatap muka tutup pada hari libur nasional & cuti bersama Pemkab Bangka.',
  isOpenRegistration: true,
};


// ---------------------------------------------------------------------------
// Lapisan persistensi: cache in-memory yang dihidrasi dari Supabase.
// Data bisnis tersimpan di server sehingga tersinkron di setiap browser.
// Hanya sesi login (per-browser) yang tetap memakai localStorage.
// ---------------------------------------------------------------------------

const SESSION_KEYS: string[] = [STORAGE_KEYS.CURRENT_USER, STORAGE_KEYS.ADMIN_SESSION];

/** Nama event internal yang dipancarkan setiap cache data layanan selesai dimuat ulang. */
export const DATA_REFRESH_EVENT = 'siaphi:data-refreshed';

const cache: Record<string, unknown> = {};
let hydrated = false;
let hasSeeded = false;
let hydratePromise: Promise<void> | null = null;

function safeGetItem(key: string): string | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage.getItem(key);
  } catch (e) {
    console.warn('localStorage not accessible:', e);
    return null;
  }
}

function safeSetItem(key: string, val: string): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, val);
    }
  } catch (e) {
    console.warn('localStorage not accessible for saving:', e);
  }
}

function safeRemoveItem(key: string): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
    }
  } catch (e) {
    console.warn('localStorage not accessible for removing:', e);
  }
}

function loadData<T>(key: string, fallback: T): T {
  if (SESSION_KEYS.includes(key)) {
    try {
      const raw = safeGetItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return (parsed ?? fallback) as T;
    } catch (e) {
      console.error('Failed to load session key:', key, e);
      return fallback;
    }
  }

  const cached = cache[key];
  if (cached === undefined || cached === null) return fallback;
  return cached as T;
}

function saveData<T>(key: string, data: T): void {
  if (SESSION_KEYS.includes(key)) {
    try {
      safeSetItem(key, JSON.stringify(data));
    } catch (e) {
      console.error('Failed to save session key:', key, e);
    }
    return;
  }

  cache[key] = data;
  void persist(key, data);
}

// ---------------------------- Server synchronisation ----------------------------

type RecordKind = 'DOCUMENT' | 'DISPUTE' | 'CONSULTATION';

interface SyncableRecord {
  id: string;
  ticketNumber?: string;
  status?: string;
}

/** Identitas petugas yang sedang login, dipakai sebagai aktor jejak audit. */
export interface OfficerActor {
  name: string;
  nip?: string;
  position?: string;
  role?: string;
}

async function syncRecords(kind: RecordKind, items: SyncableRecord[]): Promise<void> {
  const rows = items.filter(Boolean).map((item) => ({
    id: item.id,
    kind,
    ticket_number: item.ticketNumber ?? '',
    status: item.status ?? '',
    data: item,
    updated_at: new Date().toISOString(),
  }));

  if (rows.length === 0) return;

  const { error } = await supabase.from('service_records').upsert(rows, { onConflict: 'id' });
  if (error) throw error;
}

/** Menghapus satu catatan di server secara eksplisit (dipakai saat arsip dihapus). */
async function deleteRecordFromServer(id: string): Promise<void> {
  try {
    const { error } = await supabase.from('service_records').delete().eq('id', id);
    if (error) throw error;
  } catch (e) {
    console.error('Gagal menghapus catatan dari server:', id, e);
  }
}

async function syncAccounts(accounts: AdminAccount[]): Promise<void> {
  const payload = accounts.filter(Boolean).map((account) => ({ ...account }));
  const { data, error } = await supabase.rpc('admin_sync_accounts', { p_accounts: payload });
  if (error) throw error;
  const result = data as { success?: boolean; error?: string } | null;
  if (result && result.success === false) {
    throw new Error(result.error || 'Gagal menyimpan akun petugas.');
  }
}

async function syncAuditLogs(logs: SystemAuditLog[]): Promise<void> {
  const rows = logs.filter(Boolean).map((log) => ({
    id: log.id,
    timestamp: log.timestamp,
    actor_name: log.actorName,
    actor_nip: log.actorNip,
    actor_role: log.actorRole,
    module: log.module,
    action: log.action,
    details: log.details,
    ip_address: log.ipAddress ?? null,
  }));

  if (rows.length === 0) return;
  const { error } = await supabase.from('audit_logs').upsert(rows, { onConflict: 'id' });
  if (error) throw error;
}

async function syncQuotaConfig(config: ServiceQuotaConfig): Promise<void> {
  const { error } = await supabase
    .from('app_settings')
    .upsert({ key: 'quota_config', value: config, updated_at: new Date().toISOString() }, { onConflict: 'key' });
  if (error) throw error;
}

async function persist(key: string, data: unknown): Promise<void> {
  try {
    if (key === STORAGE_KEYS.DOCUMENTS) {
      await syncRecords('DOCUMENT', data as DocumentApplication[]);
    } else if (key === STORAGE_KEYS.DISPUTES) {
      await syncRecords('DISPUTE', data as DisputeApplication[]);
    } else if (key === STORAGE_KEYS.CONSULTATIONS) {
      await syncRecords('CONSULTATION', data as ConsultationTicket[]);
    } else if (key === STORAGE_KEYS.ADMIN_ACCOUNTS) {
      await syncAccounts(data as AdminAccount[]);
    } else if (key === STORAGE_KEYS.AUDIT_LOGS) {
      await syncAuditLogs(data as SystemAuditLog[]);
    } else if (key === STORAGE_KEYS.QUOTA_CONFIG) {
      await syncQuotaConfig(data as ServiceQuotaConfig);
    }
  } catch (e) {
    console.error('Gagal menyinkronkan data ke server:', key, e);
  }
}

/**
 * Memuat seluruh data bisnis dari Supabase ke cache in-memory.
 * Dipanggil sekali sebelum aplikasi dirender agar semua halaman
 * membaca data yang sama di browser mana pun.
 */
export async function hydrateStorage(allowSeed = true): Promise<void> {
  if (hydrated) return;
  if (hydratePromise) return hydratePromise;

  hydratePromise = (async () => {
    const [recordsRes, accountsRes, logsRes, settingsRes] = await Promise.all([
      supabase.from('service_records').select('kind,data').order('created_at', { ascending: false }),
      supabase.rpc('list_admin_accounts'),
      supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(500),
      supabase.from('app_settings').select('value').eq('key', 'quota_config').maybeSingle(),
    ]);

    const records = (recordsRes.data ?? []) as Array<{ kind: string; data: unknown }>;
    const pick = (kind: string) => records.filter((row) => row.kind === kind).map((row) => row.data);

    const documents = pick('DOCUMENT') as DocumentApplication[];
    const disputes = pick('DISPUTE') as DisputeApplication[];
    const consultations = pick('CONSULTATION') as ConsultationTicket[];

    cache[STORAGE_KEYS.DOCUMENTS] = documents;
    cache[STORAGE_KEYS.DISPUTES] = disputes;
    cache[STORAGE_KEYS.CONSULTATIONS] = consultations;

    const accounts = (accountsRes.data ?? []) as AdminAccount[];
    cache[STORAGE_KEYS.ADMIN_ACCOUNTS] = accounts.length > 0 ? accounts : INITIAL_ADMIN_ACCOUNTS;

    const logs = ((logsRes.data ?? []) as Array<Record<string, string | null>>).map((row) => ({
      id: row.id as string,
      timestamp: row.timestamp as string,
      actorName: row.actor_name as string,
      actorNip: row.actor_nip as string,
      actorRole: row.actor_role as string,
      module: row.module as SystemAuditLog['module'],
      action: row.action as string,
      details: row.details as string,
      ipAddress: (row.ip_address as string) ?? undefined,
    }));
    cache[STORAGE_KEYS.AUDIT_LOGS] = logs;

    const quota = settingsRes.data?.value as ServiceQuotaConfig | undefined;
    cache[STORAGE_KEYS.QUOTA_CONFIG] = quota ?? INITIAL_QUOTA_CONFIG;

    // Isi basis data sekali saja bila masih kosong, agar semua browser konsisten.
    if (allowSeed && !hasSeeded) {
      hasSeeded = true;
      if (consultations.length === 0) void persist(STORAGE_KEYS.CONSULTATIONS, INITIAL_CONSULTATIONS);
      if (accounts.length === 0) void persist(STORAGE_KEYS.ADMIN_ACCOUNTS, INITIAL_ADMIN_ACCOUNTS);
    }

    hydrated = true;
  })();

  try {
    await hydratePromise;
  } finally {
    hydratePromise = null;
  }
}

/** Memuat ulang cache dari server tanpa mengisi ulang data awal. */
export async function refreshStorage(): Promise<void> {
  hydrated = false;
  await hydrateStorage(false);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(DATA_REFRESH_EVENT));
  }
}

/** Berlangganan perubahan data dari browser/perangkat lain. */
export function subscribeToDataChanges(onChange: () => void): () => void {
  const channel = supabase
    .channel('siap-hi-sync')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'service_records' }, () => onChange())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'audit_logs' }, () => onChange())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'app_settings' }, () => onChange())
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}

export const SiapHiStorage = {
  // Current user
  getCurrentUser(): UserProfile {
    return loadData<UserProfile>(STORAGE_KEYS.CURRENT_USER, DEFAULT_USERS[0]);
  },
  setCurrentUser(user: UserProfile): void {
    saveData(STORAGE_KEYS.CURRENT_USER, user);
  },
  getAvailableUsers(): UserProfile[] {
    return DEFAULT_USERS;
  },

  // Documents (PP, PKB, LKS Bipartit, PKWT)
  getDocuments(): DocumentApplication[] {
    const list = loadData<DocumentApplication[]>(STORAGE_KEYS.DOCUMENTS, []);
    if (!Array.isArray(list)) return [];
    return list.map((doc) => ({
      ...doc,
      attachedFiles: Array.isArray(doc.attachedFiles) ? doc.attachedFiles : [],
      timeline: Array.isArray(doc.timeline) ? doc.timeline : [],
    }));
  },
  saveDocuments(docs: DocumentApplication[]): void {
    saveData(STORAGE_KEYS.DOCUMENTS, docs);
  },
  getDocumentById(id: string): DocumentApplication | undefined {
    if (!id) return undefined;
    const list = this.getDocuments();
    const target = id.trim().toUpperCase();
    return list.find((item) => item?.id === id || (item?.ticketNumber && item.ticketNumber.toUpperCase() === target));
  },
  addDocument(doc: Omit<DocumentApplication, 'id' | 'ticketNumber' | 'submittedAt' | 'updatedAt' | 'timeline'>): DocumentApplication {
    const list = this.getDocuments();
    const count = list.length + 1;
    const pad = String(count).padStart(4, '0');
    const ticketNumber = `REG-2026-${doc.serviceCategory}-${pad}`;
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    const newDoc: DocumentApplication = {
      ...doc,
      id: `doc-${Date.now()}`,
      ticketNumber,
      submittedAt: now,
      updatedAt: now,
      status: 'SUBMITTED',
      timeline: [
        {
          id: `t-${Date.now()}`,
          timestamp: now.substring(0, 16),
          title: 'Permohonan Berhasil Didaftarkan',
          description: `Permohonan pendaftaran ${doc.serviceCategory} diajukan oleh ${doc.applicantName}. Tiket: ${ticketNumber}`,
          actorName: doc.applicantName,
          actorRole: 'Pemohon',
          statusAfter: 'SUBMITTED',
        },
      ],
    };

    list.unshift(newDoc);
    this.saveDocuments(list);
    return newDoc;
  },
  updateDocumentStatus(
    id: string,
    status: SubmissionStatus,
    officerNotes?: string,
    revisionChecklist?: string[],
    certificateNumber?: string,
    actor?: OfficerActor
  ): DocumentApplication | null {
    const list = this.getDocuments();
    const index = list.findIndex((d) => d.id === id);
    if (index === -1) return null;

    const current = list[index];
    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const currentUser = this.getCurrentUser();
    const actorName = actor?.name || currentUser.name;
    const actorRole =
      actor?.position || (currentUser.role === 'OFFICER' ? 'Petugas Verifikator' : 'Administrator');

    let eventTitle = 'Pembaruan Status Permohonan';
    let eventDesc = officerNotes || `Status diperbarui menjadi ${status}.`;
    if (status === 'IN_VERIFICATION') {
      eventTitle = 'Pemeriksaan Berkas Kelengkapan';
      eventDesc = 'Petugas sedang meneliti dokumen dan persyaratan administrasi.';
    } else if (status === 'REVISION_REQUIRED') {
      eventTitle = 'Permintaan Perbaikan Berkas (Revisi)';
      eventDesc = officerNotes || 'Terdapat dokumen yang perlu diperbaiki oleh pemohon.';
    } else if (status === 'APPROVED') {
      eventTitle = 'Pengesahan / Pencatatan Resmi Diterbitkan';
      eventDesc = `SK Pengesahan resmi diterbitkan dengan nomor ${certificateNumber || '560/DISNAKERINDAG/2026'}.`;
    }

    const updated: DocumentApplication = {
      ...current,
      status,
      updatedAt: now,
      officerNotes: officerNotes || current.officerNotes,
      revisionChecklist: revisionChecklist || current.revisionChecklist,
      certificateNumber: certificateNumber || current.certificateNumber,
      approvedDate: status === 'APPROVED' ? now.substring(0, 10) : current.approvedDate,
      assignedOfficer: actorName,
      timeline: [
        ...current.timeline,
        {
          id: `t-${Date.now()}`,
          timestamp: now,
          title: eventTitle,
          description: eventDesc,
          actorName,
          actorRole,
          statusAfter: status,
        },
      ],
    };

    list[index] = updated;
    this.saveDocuments(list);
    return updated;
  },
  updateDocumentAttachedFiles(
    id: string,
    files: AttachedFile[],
    note?: string
  ): DocumentApplication | null {
    const list = this.getDocuments();
    const index = list.findIndex((d) => d.id === id);
    if (index === -1) return null;
    const current = list[index];
    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const updated: DocumentApplication = {
      ...current,
      attachedFiles: files,
      status: 'IN_VERIFICATION',
      updatedAt: now,
      timeline: [
        ...current.timeline,
        {
          id: `t-${Date.now()}`,
          timestamp: now,
          title: 'Unggah Ulang Berkas Revisi',
          description: note || `Pemohon telah memperbarui ${files.length} berkas persyaratan.`,
          actorName: current.applicantName,
          actorRole: 'Pemohon',
          statusAfter: 'IN_VERIFICATION',
        },
      ],
    };
    list[index] = updated;
    this.saveDocuments(list);
    return updated;
  },

  // Disputes
  getDisputes(): DisputeApplication[] {
    const list = loadData<DisputeApplication[]>(STORAGE_KEYS.DISPUTES, []);
    if (!Array.isArray(list)) return [];
    return list.map((disp) => ({
      ...disp,
      attachedFiles: Array.isArray(disp.attachedFiles) ? disp.attachedFiles : [],
      timeline: Array.isArray(disp.timeline) ? disp.timeline : [],
    }));
  },
  saveDisputes(disputes: DisputeApplication[]): void {
    saveData(STORAGE_KEYS.DISPUTES, disputes);
  },
  getDisputeById(id: string): DisputeApplication | undefined {
    if (!id) return undefined;
    const list = this.getDisputes();
    const target = id.trim().toUpperCase();
    return list.find((d) => d?.id === id || (d?.ticketNumber && d.ticketNumber.toUpperCase() === target));
  },
  addDispute(disp: Omit<DisputeApplication, 'id' | 'ticketNumber' | 'submittedAt' | 'updatedAt' | 'timeline'>): DisputeApplication {
    const list = this.getDisputes();
    const count = list.length + 1;
    const pad = String(count).padStart(4, '0');
    const ticketNumber = `DISP-2026-HI-${pad}`;
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    const newDispute: DisputeApplication = {
      ...disp,
      id: `disp-${Date.now()}`,
      ticketNumber,
      submittedAt: now,
      updatedAt: now,
      status: 'SUBMITTED',
      timeline: [
        {
          id: `t-${Date.now()}`,
          timestamp: now.substring(0, 16),
          title: 'Pengaduan Perselisihan Didaftarkan',
          description: `Pengaduan perselisihan kategori ${disp.disputeType} berhasil dicatat oleh sistem dengan nomor ${ticketNumber}.`,
          actorName: disp.reportingPartyName,
          actorRole: 'Pelapor / Pemohon',
          statusAfter: 'SUBMITTED',
        },
      ],
    };

    list.unshift(newDispute);
    this.saveDisputes(list);
    return newDispute;
  },
  updateDisputeMediation(
    id: string,
    status: SubmissionStatus,
    mediator: { name: string; nip: string; position: string },
    session?: { sessionNumber: number; scheduledDate: string; room: string; notes: string },
    officerNotes?: string,
    recommendationNumber?: string,
    recommendationSummary?: string
  ): DisputeApplication | null {
    const list = this.getDisputes();
    const index = list.findIndex((d) => d.id === id);
    if (index === -1) return null;

    const current = list[index];
    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);

    let eventTitle = 'Pembaruan Penanganan Perselisihan';
    let eventDesc = officerNotes || `Status diubah menjadi ${status}`;

    if (status === 'SCHEDULED_MEDIATION' && session) {
      eventTitle = `Sidang Mediasi ke-${session.sessionNumber} Dijadwalkan`;
      eventDesc = `Mediasi dijadwalkan pada ${session.scheduledDate} bertempat di ${session.room}. Mediator: ${mediator.name}.`;
    } else if (status === 'RECOMMENDATION_ISSUED') {
      eventTitle = 'Surat Anjuran Tertulis Diterbitkan';
      eventDesc = `Anjuran Tertulis Mediator diterbitkan dengan No: ${recommendationNumber || '560/ANJ/2026'}.`;
    } else if (status === 'COMPLETED') {
      eventTitle = 'Perselisihan Hubungan Industrial Selesai (PB Disepakati)';
      eventDesc = 'Telah dicapai Perjanjian Bersama (PB) dan didaftarkan pada Pengadilan Hubungan Industrial.';
    }

    const updated: DisputeApplication = {
      ...current,
      status,
      updatedAt: now,
      assignedMediator: mediator,
      mediationSession: session || current.mediationSession,
      officerNotes: officerNotes || current.officerNotes,
      recommendationNumber: recommendationNumber || current.recommendationNumber,
      recommendationSummary: recommendationSummary || current.recommendationSummary,
      timeline: [
        ...current.timeline,
        {
          id: `t-${Date.now()}`,
          timestamp: now,
          title: eventTitle,
          description: eventDesc,
          actorName: mediator.name,
          actorRole: 'Mediator HI Disnakerindag',
          statusAfter: status,
        },
      ],
    };

    list[index] = updated;
    this.saveDisputes(list);
    return updated;
  },

  // Consultations
  getConsultations(): ConsultationTicket[] {
    return loadData<ConsultationTicket[]>(STORAGE_KEYS.CONSULTATIONS, INITIAL_CONSULTATIONS);
  },
  saveConsultations(list: ConsultationTicket[]): void {
    saveData(STORAGE_KEYS.CONSULTATIONS, list);
  },
  addConsultation(c: Omit<ConsultationTicket, 'id' | 'ticketNumber' | 'submittedAt' | 'status'>): ConsultationTicket {
    const list = this.getConsultations();
    const pad = String(list.length + 1).padStart(4, '0');
    const ticketNumber = `KONS-2026-${pad}`;
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    const newTicket: ConsultationTicket = {
      ...c,
      id: `kons-${Date.now()}`,
      ticketNumber,
      submittedAt: now,
      status: 'PENDING',
    };

    list.unshift(newTicket);
    this.saveConsultations(list);
    return newTicket;
  },
  answerConsultation(
    id: string,
    answerContent: string,
    isPublicFaq = false,
    actor?: OfficerActor
  ): ConsultationTicket | null {
    const list = this.getConsultations();
    const index = list.findIndex((c) => c.id === id);
    if (index === -1) return null;

    const user = this.getCurrentUser();
    const now = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const updated: ConsultationTicket = {
      ...list[index],
      status: 'ANSWERED',
      answerContent,
      answeredAt: now,
      answeredBy: actor
        ? `${actor.name} (${actor.position || 'Petugas Disnakerindag'})`
        : `${user.name} (${user.organizationName})`,
      isPublicFaq,
    };

    list[index] = updated;
    this.saveConsultations(list);
    return updated;
  },

  // Global search by ticket number or company name
  searchTicket(query: string): {
    document?: DocumentApplication;
    dispute?: DisputeApplication;
    consultation?: ConsultationTicket;
  } | null {
    if (!query) return null;
    const q = query.trim().toUpperCase();
    if (!q) return null;

    const docs = this.getDocuments();
    const docMatch = docs.find(
      (d) =>
        (d?.ticketNumber && d.ticketNumber.toUpperCase() === q) ||
        (d?.companyName && d.companyName.toUpperCase().includes(q))
    );

    const disputes = this.getDisputes();
    const disputeMatch = disputes.find(
      (d) =>
        (d?.ticketNumber && d.ticketNumber.toUpperCase() === q) ||
        (d?.reportingPartyName && d.reportingPartyName.toUpperCase().includes(q)) ||
        (d?.reportedPartyName && d.reportedPartyName.toUpperCase().includes(q))
    );

    const consultations = this.getConsultations();
    const consultMatch = consultations.find((c) => c?.ticketNumber && c.ticketNumber.toUpperCase() === q);

    if (!docMatch && !disputeMatch && !consultMatch) {
      return null;
    }

    return {
      document: docMatch,
      dispute: disputeMatch,
      consultation: consultMatch,
    };
  },

  resetDefaults(): void {
    safeRemoveItem(STORAGE_KEYS.CURRENT_USER);
    safeRemoveItem(STORAGE_KEYS.ADMIN_SESSION);

    cache[STORAGE_KEYS.DOCUMENTS] = [];
    cache[STORAGE_KEYS.DISPUTES] = [];
    cache[STORAGE_KEYS.CONSULTATIONS] = INITIAL_CONSULTATIONS;
    cache[STORAGE_KEYS.AUDIT_LOGS] = [];
    cache[STORAGE_KEYS.ADMIN_ACCOUNTS] = INITIAL_ADMIN_ACCOUNTS;
    cache[STORAGE_KEYS.QUOTA_CONFIG] = INITIAL_QUOTA_CONFIG;

    void persist(STORAGE_KEYS.DOCUMENTS, []);
    void persist(STORAGE_KEYS.DISPUTES, []);
    void persist(STORAGE_KEYS.CONSULTATIONS, INITIAL_CONSULTATIONS);
    void persist(STORAGE_KEYS.AUDIT_LOGS, []);
    void persist(STORAGE_KEYS.ADMIN_ACCOUNTS, INITIAL_ADMIN_ACCOUNTS);
    void persist(STORAGE_KEYS.QUOTA_CONFIG, INITIAL_QUOTA_CONFIG);
  },

  // Admin Accounts & Authentication
  getAdminAccounts(): AdminAccount[] {
    return loadData<AdminAccount[]>(STORAGE_KEYS.ADMIN_ACCOUNTS, INITIAL_ADMIN_ACCOUNTS);
  },
  saveAdminAccounts(accounts: AdminAccount[]): void {
    saveData(STORAGE_KEYS.ADMIN_ACCOUNTS, accounts);
  },
  getAdminSession(): AdminAccount | null {
    return loadData<AdminAccount | null>(STORAGE_KEYS.ADMIN_SESSION, null);
  },
  setAdminSession(account: AdminAccount, rememberMe: boolean = false): void {
    saveData(STORAGE_KEYS.ADMIN_SESSION, account);
    if (rememberMe) {
      localStorage.setItem('siaphi_remember_admin', account.username);
    } else {
      localStorage.removeItem('siaphi_remember_admin');
    }
  },
  clearAdminSession(): void {
    const session = this.getAdminSession();
    if (session) {
      this.addAuditLog({
        actorName: session.name,
        actorNip: session.nip,
        actorRole: session.role,
        module: 'AUTH',
        action: 'LOGOUT',
        details: 'Pengguna mengakhiri sesi kerja administrator.',
      });
    }
    localStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
  },
  getRememberedAdmin(): string | null {
    return localStorage.getItem('siaphi_remember_admin');
  },
  async authenticateAdmin(
    identifier: string,
    password: string
  ): Promise<{ success: boolean; account?: AdminAccount; error?: string }> {
    try {
      const { data, error } = await supabase.rpc('authenticate_admin', {
        p_identifier: identifier,
        p_password: password,
      });
      if (error) throw error;

      const result = data as { success?: boolean; account?: AdminAccount; error?: string } | null;
      if (!result?.success || !result.account) {
        return { success: false, error: result?.error || 'Autentikasi gagal. Silakan periksa kembali data Anda.' };
      }

      const account = result.account;
      const accounts = this.getAdminAccounts();
      cache[STORAGE_KEYS.ADMIN_ACCOUNTS] = accounts.map((a) =>
        a.id === account.id ? { ...a, lastLogin: account.lastLogin } : a
      );

      this.addAuditLog({
        actorName: account.name,
        actorNip: account.nip,
        actorRole: account.role,
        module: 'AUTH',
        action: 'LOGIN_SUCCESS',
        details: `Autentikasi pengelola berhasil melalui kredensial resmi (${account.role}).`,
      });

      return { success: true, account };
    } catch (e) {
      console.error('Gagal melakukan autentikasi ke server:', e);
      return {
        success: false,
        error: 'Tidak dapat menghubungi server autentikasi. Periksa koneksi internet Anda.',
      };
    }
  },

  // Audit Logs
  getAuditLogs(): SystemAuditLog[] {
    return loadData<SystemAuditLog[]>(STORAGE_KEYS.AUDIT_LOGS, []);
  },
  addAuditLog(entry: Omit<SystemAuditLog, 'id' | 'timestamp'>): SystemAuditLog {
    const logs = this.getAuditLogs();
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const newLog: SystemAuditLog = {
      ...entry,
      id: `log-${Date.now()}`,
      timestamp: now,
      ipAddress: entry.ipAddress || '10.12.4.' + Math.floor(Math.random() * 80 + 20),
    };
    logs.unshift(newLog);
    saveData(STORAGE_KEYS.AUDIT_LOGS, logs);
    return newLog;
  },

  // Quota & Operation Configuration
  getQuotaConfig(): ServiceQuotaConfig {
    return loadData<ServiceQuotaConfig>(STORAGE_KEYS.QUOTA_CONFIG, INITIAL_QUOTA_CONFIG);
  },
  saveQuotaConfig(config: ServiceQuotaConfig, updatedBy: string): void {
    saveData(STORAGE_KEYS.QUOTA_CONFIG, config);
    this.addAuditLog({
      actorName: updatedBy,
      actorNip: '-',
      actorRole: 'SUPER_ADMIN',
      module: 'QUOTA_CONFIG',
      action: 'UPDATE_CONFIG',
      details: `Pembaruan kuota layanan: PP(${config.ppDailyLimit}), PKB(${config.pkbDailyLimit}), Mediasi(${config.disputeDailyLimit}).`,
    });
  },

  // Deletion helper for admin master oversight
  deleteDocument(id: string, actorName: string): boolean {
    const list = this.getDocuments();
    const target = list.find((d) => d.id === id);
    if (!target) return false;

    const filtered = list.filter((d) => d.id !== id);
    this.saveDocuments(filtered);
    void deleteRecordFromServer(id);
    this.addAuditLog({
      actorName,
      actorNip: '-',
      actorRole: 'ADMIN',
      module: 'PP_PKB',
      action: 'DELETE_RECORD',
      details: `Penghapusan data arsip berkas ${target.ticketNumber} (${target.companyName}).`,
    });
    return true;
  },
  deleteDispute(id: string, actorName: string): boolean {
    const list = this.getDisputes();
    const target = list.find((d) => d.id === id);
    if (!target) return false;

    const filtered = list.filter((d) => d.id !== id);
    this.saveDisputes(filtered);
    void deleteRecordFromServer(id);
    this.addAuditLog({
      actorName,
      actorNip: '-',
      actorRole: 'ADMIN',
      module: 'DISPUTE',
      action: 'DELETE_RECORD',
      details: `Penghapusan arsip sengketa ${target.ticketNumber} (${target.reportingPartyName} vs ${target.reportedPartyName}).`,
    });
    return true;
  },

};
