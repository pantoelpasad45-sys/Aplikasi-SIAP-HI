export type ServiceCategory = 'PP' | 'PKB' | 'LKS_BIPARTIT' | 'PKWT' | 'DISPUTE' | 'CONSULTATION';

export type SubmissionStatus =
  | 'SUBMITTED'
  | 'IN_VERIFICATION'
  | 'REVISION_REQUIRED'
  | 'SCHEDULED_MEDIATION'
  | 'IN_MEDIATION'
  | 'APPROVED'
  | 'RECOMMENDATION_ISSUED'
  | 'COMPLETED'
  | 'REJECTED';

export type DisputeType = 'HAK' | 'KEPENTINGAN' | 'PHK' | 'ANTAR_SERIKAT';

export type UserRole = 'APPLICANT' | 'OFFICER' | 'ADMIN';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  organizationType: 'WORKER' | 'LABOR_UNION' | 'COMPANY' | 'OFFICIAL';
  organizationName: string;
  avatarUrl?: string;
}

export interface AttachedFile {
  id: string;
  name: string;
  sizeKb: number;
  type: string;
  uploadedAt: string;
  status: 'VALID' | 'NEEDS_REPLACEMENT' | 'PENDING';
  notes?: string;
  fileData?: string;
}

export interface AuditTimelineEvent {
  id: string;
  timestamp: string;
  title: string;
  description: string;
  actorName: string;
  actorRole: string;
  statusAfter: SubmissionStatus;
}

export interface DocumentApplication {
  id: string;
  ticketNumber: string; // e.g., REG-2026-PP-0012 or REG-2026-PKWT-0008
  serviceCategory: 'PP' | 'PKB' | 'LKS_BIPARTIT' | 'PKWT';
  companyName: string;
  companyAddress: string;
  companyNIB: string;
  businessSector: string; // e.g., Perkebunan Sawit, Pertambangan Timah, Perikanan, Perdagangan
  district: string; // e.g. Sungailiat, Belinyu, Merawang, Mendo Barat, Pemali, Bakam, Riau Silip, Puding Besar
  applicantName: string;
  applicantPhone: string;
  applicantEmail: string;
  totalMaleWorkers: number;
  totalFemaleWorkers: number;
  totalContractWorkers: number;
  unionName?: string;
  effectivePeriodStart?: string;
  effectivePeriodEnd?: string;
  registrationType: 'NEW' | 'RENEWAL' | 'AMENDMENT';
  status: SubmissionStatus;
  submittedAt: string;
  updatedAt: string;
  assignedOfficer?: string;
  officerNotes?: string;
  revisionChecklist?: string[];
  certificateNumber?: string;
  approvedDate?: string;
  // PKWT specific fields (PP No. 35/2021)
  pkwtContractDurationMonths?: number;
  pkwtJobPosition?: string;
  pkwtWorkerCountMale?: number;
  pkwtWorkerCountFemale?: number;
  pkwtWorkerCountTotal?: number;
  pkwtType?: 'WAKTU' | 'SELESAINYA_PEKERJAAN';
  pkwtRegistrationNumber?: string;
  attachedFiles: AttachedFile[];
  timeline: AuditTimelineEvent[];
}

export interface DisputeApplication {
  id: string;
  ticketNumber: string; // e.g., DISP-2026-HI-004
  serviceCategory: 'DISPUTE';
  disputeType: DisputeType;
  title: string;
  // Parties
  reportingPartyType: 'WORKER' | 'LABOR_UNION' | 'COMPANY';
  reportingPartyName: string;
  reportingPartyPhone: string;
  reportingPartyEmail: string;
  reportingPartyAddress: string;
  reportedPartyName: string; // usually company or union
  reportedPartyAddress: string;
  reportedPartyContact: string;
  // Dispute Details
  chronologySummary: string;
  bipartiteHeld: boolean;
  bipartiteDates?: string[];
  bipartiteResultSummary?: string;
  claimsRequested: string;
  financialClaimAmount?: number;
  affectedWorkersCount: number;
  district: string;
  // Status and Mediation
  status: SubmissionStatus;
  submittedAt: string;
  updatedAt: string;
  assignedMediator?: {
    name: string;
    nip: string;
    position: string;
  };
  mediationSession?: {
    sessionNumber: number;
    scheduledDate: string;
    room: string;
    notes: string;
    attendanceSummary?: string;
  };
  officerNotes?: string;
  recommendationNumber?: string; // Anjuran Tertulis
  recommendationSummary?: string;
  attachedFiles: AttachedFile[];
  timeline: AuditTimelineEvent[];
}

export interface ConsultationTicket {
  id: string;
  ticketNumber: string; // e.g., KONS-2026-008
  serviceCategory: 'CONSULTATION';
  applicantName: string;
  applicantCategory: 'WORKER' | 'LABOR_UNION' | 'COMPANY' | 'PUBLIC';
  organizationName?: string;
  email: string;
  phone: string;
  category: 'WAGE_AND_OVERTIME' | 'TERMINATION_RULES' | 'COMPANY_REGULATION' | 'MATERNITY_LEAVE' | 'OCCUPATIONAL_SAFETY' | 'GENERAL';
  subject: string;
  question: string;
  isPublicFaq: boolean;
  status: 'PENDING' | 'ANSWERED' | 'CLOSED';
  submittedAt: string;
  answeredAt?: string;
  answeredBy?: string;
  answerContent?: string;
}

export type AdminRole = 'SUPER_ADMIN' | 'MEDIATOR' | 'VERIFIER';

export interface AdminAccount {
  id: string;
  name: string;
  nip: string;
  username: string;
  email: string;
  password?: string;
  role: AdminRole;
  position: string;
  isActive: boolean;
  avatarUrl?: string;
  lastLogin?: string;
}

export interface SystemAuditLog {
  id: string;
  timestamp: string;
  actorName: string;
  actorNip: string;
  actorRole: string;
  module: 'PP_PKB' | 'DISPUTE' | 'USER_MGMT' | 'QUOTA_CONFIG' | 'AUTH' | 'CONSULTATION';
  action: string;
  details: string;
  ipAddress?: string;
}

export interface ServiceQuotaConfig {
  ppDailyLimit: number;
  pkbDailyLimit: number;
  lksDailyLimit: number;
  disputeDailyLimit: number;
  maxProcessingDays: number;
  operatingDays: string[];
  holidayNotice?: string;
  isOpenRegistration: boolean;
}

export interface StatisticSummary {
  totalDocumentSubmissions: number;
  totalDisputes: number;
  totalConsultations: number;
  activeMediations: number;
  approvedDocuments: number;
  resolvedDisputesPercent: number;
}
