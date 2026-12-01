import {
  Activity,
  AlertTriangle,
  Building2,
  Calendar,
  CheckCircle2,
  Download,
  Edit,
  FileCheck2,
  Filter,
  FolderSync,
  History,
  Layers,
  Lock,
  LogOut,
  Paperclip,
  PlusCircle,
  RefreshCw,
  Scale,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { SiapHiStorage } from '@/services/storage';
import { downloadAttachedFile } from '@/utils/fileUploadHelper';
import { useDataRefresh } from '@/hooks/use-data-refresh';
import type {
  AdminAccount,
  DisputeApplication,
  DocumentApplication,
  ServiceQuotaConfig,
  SystemAuditLog,
} from '@/types/siap-hi';

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [adminSession, setAdminSession] = useState<AdminAccount | null>(null);

  // Data states
  const [activeTab, setActiveTab] = useState('overview');
  const [documents, setDocuments] = useState<DocumentApplication[]>([]);
  const [disputes, setDisputes] = useState<DisputeApplication[]>([]);
  const [accounts, setAccounts] = useState<AdminAccount[]>([]);
  const [auditLogs, setAuditLogs] = useState<SystemAuditLog[]>([]);
  const [quotaConfig, setQuotaConfig] = useState<ServiceQuotaConfig>(SiapHiStorage.getQuotaConfig());

  // Search & Filter
  const [docSearch, setDocSearch] = useState('');
  const [docFilterCategory, setDocFilterCategory] = useState<string>('ALL');
  const [disputeSearch, setDisputeSearch] = useState('');
  const [auditSearch, setAuditSearch] = useState('');

  // Dialogs
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [newUserForm, setNewUserForm] = useState({
    name: '',
    nip: '',
    username: '',
    email: '',
    password: '',
    role: 'VERIFIER' as AdminAccount['role'],
    position: '',
  });

  const [editUserModalOpen, setEditUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminAccount | null>(null);
  const [editUserForm, setEditUserForm] = useState({
    name: '',
    nip: '',
    username: '',
    email: '',
    password: '',
    role: 'VERIFIER' as AdminAccount['role'],
    position: '',
    isActive: true,
  });

  const [disputeFilesTarget, setDisputeFilesTarget] = useState<DisputeApplication | null>(null);

  const [deleteConfirmTarget, setDeleteConfirmTarget] = useState<{
    type: 'DOC' | 'DISPUTE' | 'ACCOUNT';
    id: string;
    label: string;
  } | null>(null);

  // Load data & verify authentication
  const reloadData = () => {
    const session = SiapHiStorage.getAdminSession();
    if (!session) {
      navigate('/admin/login', { replace: true });
      return;
    }
    setAdminSession(session);
    setDocuments(SiapHiStorage.getDocuments());
    setDisputes(SiapHiStorage.getDisputes());
    setAccounts(SiapHiStorage.getAdminAccounts());
    setAuditLogs(SiapHiStorage.getAuditLogs());
    setQuotaConfig(SiapHiStorage.getQuotaConfig());
  };

  useEffect(() => {
    reloadData();
  }, []);
  useDataRefresh(reloadData);

  const handleLogout = () => {
    SiapHiStorage.clearAdminSession();
    toast.info('Sesi administrator telah berakhir.');
    navigate('/admin/login', { replace: true });
  };

  // Quota configuration save
  const handleSaveQuota = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminSession) return;
    SiapHiStorage.saveQuotaConfig(quotaConfig, adminSession.name);
    reloadData();
    toast.success('Pengaturan kuota layanan dan hari kerja berhasil diperbarui.');
  };

  // Create new officer account
  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminSession) return;
    if (!newUserForm.name || !newUserForm.nip || !newUserForm.username) {
      toast.error('Mohon lengkapi data nama, NIP, dan username.');
      return;
    }

    const newAcc: AdminAccount = {
      id: `adm-${Date.now()}`,
      name: newUserForm.name,
      nip: newUserForm.nip,
      username: newUserForm.username,
      email: newUserForm.email || `${newUserForm.username}@bangka.go.id`,
      password: newUserForm.password || 'Bangka2026!',
      role: newUserForm.role,
      position: newUserForm.position || 'Staf Bidang Hubungan Industrial',
      isActive: true,
      lastLogin: '-',
    };

    const updated = [...accounts, newAcc];
    SiapHiStorage.saveAdminAccounts(updated);
    SiapHiStorage.addAuditLog({
      actorName: adminSession.name,
      actorNip: adminSession.nip,
      actorRole: adminSession.role,
      module: 'USER_MGMT',
      action: 'CREATE_USER',
      details: `Menambahkan akun petugas baru: ${newAcc.name} (${newAcc.role}).`,
    });

    setUserModalOpen(false);
    setNewUserForm({
      name: '',
      nip: '',
      username: '',
      email: '',
      password: '',
      role: 'VERIFIER',
      position: '',
    });
    reloadData();
    toast.success(`Akun petugas ${newAcc.name} berhasil dibuat.`);
  };

  // Toggle user active status
  const handleToggleUserActive = (acc: AdminAccount) => {
    if (!adminSession) return;
    if (acc.id === adminSession.id) {
      toast.error('Anda tidak dapat menonaktifkan akun yang sedang aktif digunakan.');
      return;
    }

    const updated = accounts.map((a) => (a.id === acc.id ? { ...a, isActive: !a.isActive } : a));
    SiapHiStorage.saveAdminAccounts(updated);
    SiapHiStorage.addAuditLog({
      actorName: adminSession.name,
      actorNip: adminSession.nip,
      actorRole: adminSession.role,
      module: 'USER_MGMT',
      action: 'TOGGLE_STATUS',
      details: `Mengubah status akun ${acc.name} menjadi ${!acc.isActive ? 'AKTIF' : 'NONAKTIF'}.`,
    });
    reloadData();
    toast.success(`Status akun ${acc.name} berhasil diubah.`);
  };

  // Open edit user modal
  const handleOpenEditUser = (acc: AdminAccount) => {
    setEditingUser(acc);
    setEditUserForm({
      name: acc.name,
      nip: acc.nip,
      username: acc.username,
      email: acc.email,
      password: '',
      role: acc.role,
      position: acc.position,
      isActive: acc.isActive,
    });
    setEditUserModalOpen(true);
  };

  // Save edited user
  const handleSaveEditUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminSession || !editingUser) return;
    if (
      !editUserForm.name.trim() ||
      !editUserForm.nip.trim() ||
      !editUserForm.username.trim() ||
      !editUserForm.email.trim()
    ) {
      toast.error('Mohon lengkapi nama, NIP, username, dan email petugas.');
      return;
    }

    // Check duplicate username, nip, or email with other accounts
    const isDuplicate = accounts.some(
      (a) =>
        a.id !== editingUser.id &&
        (a.username.toLowerCase() === editUserForm.username.trim().toLowerCase() ||
          a.nip.replace(/\s+/g, '') === editUserForm.nip.replace(/\s+/g, '') ||
          a.email.toLowerCase() === editUserForm.email.trim().toLowerCase())
    );
    if (isDuplicate) {
      toast.error('NIP, Username, atau Email sudah digunakan oleh petugas lain.');
      return;
    }

    const updatedAccount: AdminAccount = {
      ...editingUser,
      name: editUserForm.name.trim(),
      nip: editUserForm.nip.trim(),
      username: editUserForm.username.trim(),
      email: editUserForm.email.trim(),
      role: editUserForm.role,
      position: editUserForm.position.trim(),
      isActive: editUserForm.isActive,
      password: editUserForm.password.trim() ? editUserForm.password.trim() : editingUser.password,
    };

    const updatedList = accounts.map((a) => (a.id === editingUser.id ? updatedAccount : a));
    SiapHiStorage.saveAdminAccounts(updatedList);

    // If edited user is the current session account, update session too
    if (adminSession.id === editingUser.id) {
      SiapHiStorage.setAdminSession(updatedAccount);
      setAdminSession(updatedAccount);
    }

    SiapHiStorage.addAuditLog({
      actorName: adminSession.name,
      actorNip: adminSession.nip,
      actorRole: adminSession.role,
      module: 'USER_MGMT',
      action: 'EDIT_USER',
      details: `Memperbarui profil & hak akses akun petugas ${updatedAccount.name} (${updatedAccount.role}, NIP: ${updatedAccount.nip}).`,
    });

    reloadData();
    setEditUserModalOpen(false);
    setEditingUser(null);
    toast.success(`Data akun dan hak akses petugas ${updatedAccount.name} berhasil diperbarui.`);
  };

  // Delete document or dispute handler
  const handleConfirmDelete = () => {
    if (!deleteConfirmTarget || !adminSession) return;

    if (deleteConfirmTarget.type !== 'ACCOUNT' && adminSession.role !== 'SUPER_ADMIN') {
      toast.error('Hanya Super Administrator yang berwenang menghapus arsip berkas.');
      setDeleteConfirmTarget(null);
      return;
    }

    if (deleteConfirmTarget.type === 'DOC') {
      SiapHiStorage.deleteDocument(deleteConfirmTarget.id, adminSession.name);
      toast.success(`Arsip berkas ${deleteConfirmTarget.label} berhasil dihapus dari pangkalan data.`);
    } else if (deleteConfirmTarget.type === 'DISPUTE') {
      SiapHiStorage.deleteDispute(deleteConfirmTarget.id, adminSession.name);
      toast.success(`Arsip pengaduan ${deleteConfirmTarget.label} berhasil dihapus dari pangkalan data.`);
    } else {
      if (deleteConfirmTarget.id === adminSession.id) {
        toast.error('Anda tidak dapat menghapus akun yang sedang digunakan.');
        setDeleteConfirmTarget(null);
        return;
      }
      const updatedAccounts = accounts.filter((a) => a.id !== deleteConfirmTarget.id);
      SiapHiStorage.saveAdminAccounts(updatedAccounts);
      SiapHiStorage.addAuditLog({
        actorName: adminSession.name,
        actorNip: adminSession.nip,
        actorRole: adminSession.role,
        module: 'USER_MGMT',
        action: 'DELETE_ACCOUNT',
        details: `Menghapus akun petugas ${deleteConfirmTarget.label}.`,
      });
      toast.success(`Akun petugas ${deleteConfirmTarget.label} berhasil dihapus.`);
    }

    setDeleteConfirmTarget(null);
    reloadData();
  };

  // Filtered Documents
  const filteredDocs = documents.filter((d) => {
    if (docFilterCategory !== 'ALL' && d.serviceCategory !== docFilterCategory) return false;
    if (docSearch.trim()) {
      const q = docSearch.toLowerCase();
      return (
        d.ticketNumber.toLowerCase().includes(q) ||
        d.companyName.toLowerCase().includes(q) ||
        d.district.toLowerCase().includes(q) ||
        d.businessSector.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Filtered Disputes
  const filteredDisputes = disputes.filter((disp) => {
    if (disputeSearch.trim()) {
      const q = disputeSearch.toLowerCase();
      return (
        disp.ticketNumber.toLowerCase().includes(q) ||
        disp.reportingPartyName.toLowerCase().includes(q) ||
        disp.reportedPartyName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Filtered Audit Logs
  const filteredAudit = auditLogs.filter((log) => {
    if (auditSearch.trim()) {
      const q = auditSearch.toLowerCase();
      return (
        log.actorName.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.details.toLowerCase().includes(q) ||
        log.module.toLowerCase().includes(q)
      );
    }
    return true;
  });

  if (!adminSession) return null;

  const isSuperAdmin = adminSession.role === 'SUPER_ADMIN';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 w-full">
      {/* Admin Masthead Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-border bg-card p-5 rounded-lg border shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center space-x-2 text-xs font-mono uppercase text-accent tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            <span>Pusat Administrasi &amp; Tata Kelola Data Layanan Hubungan Industrial</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
            Konsol Manajemen Data Layanan (SIAP-HI Bangka)
          </h1>
          <p className="text-xs text-muted-foreground">
            Dinas Tenaga Kerja, Perindustrian dan Perdagangan Kabupaten Bangka
          </p>
        </div>

        {/* User Badge & Actions */}
        <div className="flex items-center space-x-3 shrink-0">
          <div className="text-right hidden sm:block">
            <div className="text-xs font-bold text-foreground">{adminSession.name}</div>
            <div className="text-[11px] font-mono text-muted-foreground">NIP: {adminSession.nip}</div>
          </div>
          <Badge variant="outline" className="text-xs font-mono border-accent text-accent">
            {adminSession.role}
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="text-xs border-destructive/40 text-destructive hover:bg-destructive/10"
          >
            <LogOut className="w-3.5 h-3.5 mr-1" />
            Keluar Sesi
          </Button>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList
          className={
            isSuperAdmin
              ? 'grid grid-cols-3 md:grid-cols-6 max-w-4xl'
              : 'grid grid-cols-3 md:grid-cols-5 max-w-4xl'
          }
        >
          <TabsTrigger value="overview" className="text-xs">
            <Activity className="w-3.5 h-3.5 mr-1.5" />
            Ringkasan
          </TabsTrigger>
          <TabsTrigger value="documents" className="text-xs">
            <FileCheck2 className="w-3.5 h-3.5 mr-1.5" />
            Berkas PP/PKB ({documents.length})
          </TabsTrigger>
          <TabsTrigger value="disputes" className="text-xs">
            <Scale className="w-3.5 h-3.5 mr-1.5" />
            Sengketa ({disputes.length})
          </TabsTrigger>
          {isSuperAdmin && (
            <TabsTrigger value="users" className="text-xs">
              <Users className="w-3.5 h-3.5 mr-1.5" />
              Akun Petugas ({accounts.length})
            </TabsTrigger>
          )}
          <TabsTrigger value="quota" className="text-xs">
            <Settings className="w-3.5 h-3.5 mr-1.5" />
            Kuota &amp; Operasional
          </TabsTrigger>
          <TabsTrigger value="audit" className="text-xs">
            <History className="w-3.5 h-3.5 mr-1.5" />
            Audit Trail ({auditLogs.length})
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: OVERVIEW */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="border-border">
              <CardHeader className="p-4 pb-1">
                <span className="text-[11px] font-mono uppercase text-muted-foreground">Total Berkas Layanan</span>
              </CardHeader>
              <CardContent className="p-4 pt-1">
                <div className="font-display text-3xl font-bold text-foreground">{documents.length}</div>
                <p className="text-[11px] text-muted-foreground mt-1">PP, PKB &amp; LKS Bipartit terdaftar</p>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardHeader className="p-4 pb-1">
                <span className="text-[11px] font-mono uppercase text-muted-foreground">Sengketa Masuk</span>
              </CardHeader>
              <CardContent className="p-4 pt-1">
                <div className="font-display text-3xl font-bold text-accent">{disputes.length}</div>
                <p className="text-[11px] text-muted-foreground mt-1">Perselisihan hubungan industrial</p>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardHeader className="p-4 pb-1">
                <span className="text-[11px] font-mono uppercase text-muted-foreground">Petugas &amp; Mediator</span>
              </CardHeader>
              <CardContent className="p-4 pt-1">
                <div className="font-display text-3xl font-bold text-primary">{accounts.length}</div>
                <p className="text-[11px] text-muted-foreground mt-1">Akun staf dinas aktif</p>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardHeader className="p-4 pb-1">
                <span className="text-[11px] font-mono uppercase text-muted-foreground">Status Pendaftaran</span>
              </CardHeader>
              <CardContent className="p-4 pt-1">
                <div className="font-display text-xl font-bold text-primary">
                  {quotaConfig.isOpenRegistration ? 'Terbuka' : 'Ditutup Sementara'}
                </div>
                <p className="text-[11px] text-muted-foreground mt-1">Batas kuota PP: {quotaConfig.ppDailyLimit}/hari</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Quick Actions Panel */}
            <Card className="border-border">
              <CardHeader className="p-5 pb-3">
                <CardTitle className="font-display text-base">Aksi Cepat Pengelolaan Data</CardTitle>
                <CardDescription className="text-xs">
                  Pintasan langsung ke meja verifikasi dan konfigurasi sistem.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-5 pt-0 space-y-2">
                <Button
                  onClick={() => navigate('/officer-panel')}
                  variant="outline"
                  className="w-full justify-start text-xs h-10"
                >
                  <FileCheck2 className="w-4 h-4 mr-2 text-accent" />
                  Buka Meja Kerja Verifikasi Berkas &amp; Sidang Mediasi
                </Button>
                {isSuperAdmin && (
                  <Button
                    onClick={() => setActiveTab('users')}
                    variant="outline"
                    className="w-full justify-start text-xs h-10"
                  >
                    <Users className="w-4 h-4 mr-2 text-primary" />
                    Kelola Hak Akses Petugas &amp; Penugasan NIP
                  </Button>
                )}
                <Button
                  onClick={() => setActiveTab('quota')}
                  variant="outline"
                  className="w-full justify-start text-xs h-10"
                >
                  <Settings className="w-4 h-4 mr-2 text-accent" />
                  Atur Kuota Harian &amp; Pengumuman Hari Libur Dinas
                </Button>
              </CardContent>
            </Card>

            {/* Recent Audit Activities */}
            <Card className="border-border">
              <CardHeader className="p-5 pb-3 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="font-display text-base">Aktivitas Terkini (Audit Trail)</CardTitle>
                  <CardDescription className="text-xs">Log audit mutasi data terbaru.</CardDescription>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setActiveTab('audit')} className="text-xs text-accent">
                  Lihat Semua
                </Button>
              </CardHeader>
              <CardContent className="p-5 pt-0">
                <div className="space-y-2.5">
                  {auditLogs.slice(0, 4).map((l) => (
                    <div key={l.id} className="p-2.5 rounded bg-muted/40 border border-border text-xs space-y-1">
                      <div className="flex items-center justify-between text-muted-foreground text-[11px]">
                        <span className="font-mono font-semibold text-foreground">{l.actorName}</span>
                        <span>{l.timestamp}</span>
                      </div>
                      <p className="text-foreground">{l.details}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* TAB 2: MASTER DOCUMENTS MANAGEMENT */}
        <TabsContent value="documents" className="space-y-4">
          <Card className="border-border">
            <CardHeader className="p-5 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle className="font-display text-lg">{"Pangkalan Data Dokumen (PP, PKWT)"}</CardTitle>
                <CardDescription className="text-xs">
                  Kelola, telusuri, dan arsipkan seluruh berkas ketenagakerjaan perusahaan di Kabupaten Bangka.
                </CardDescription>
              </div>

              {/* Search & Category Filter */}
              <div className="flex flex-col sm:flex-row items-center gap-2">
                <div className="relative w-full sm:w-60">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <Input
                    value={docSearch}
                    onChange={(e) => setDocSearch(e.target.value)}
                    placeholder="Cari tiket / nama PT..."
                    className="pl-8 text-xs h-8"
                  />
                </div>
                <Select value={docFilterCategory} onValueChange={setDocFilterCategory}>
                  <SelectTrigger className="w-[140px] h-8 text-xs">
                    <SelectValue placeholder="Kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Semua Kategori</SelectItem>
                    <SelectItem value="PP">Peraturan Perusahaan</SelectItem>
                    <SelectItem value="PKWT">Pencatatan PKWT (PP 35/2021)</SelectItem>
                    <SelectItem value="PKB">PKB</SelectItem>
                    <SelectItem value="LKS_BIPARTIT">LKS Bipartit</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>

            <CardContent className="p-5 pt-0">
              <div className="w-full max-w-full overflow-x-auto bg-card rounded-md border border-border">
                <table className="w-full text-xs text-left">
                  <thead className="bg-muted/50 text-muted-foreground uppercase font-mono text-[11px] border-b border-border">
                    <tr>
                      <th className="py-3 px-4 whitespace-nowrap">No. Registrasi</th>
                      <th className="py-3 px-4 whitespace-nowrap">Layanan</th>
                      <th className="py-3 px-4 whitespace-nowrap">Nama Perusahaan</th>
                      <th className="py-3 px-4 whitespace-nowrap">Pemohon</th>
                      <th className="py-3 px-4 whitespace-nowrap">Kecamatan</th>
                      <th className="py-3 px-4 whitespace-nowrap">Tanggal Masuk</th>
                      <th className="py-3 px-4 whitespace-nowrap">Status</th>
                      <th className="py-3 px-4 whitespace-nowrap text-right">Tindakan Admin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredDocs.map((doc) => (
                      <tr key={doc.id} className="hover:bg-muted/30">
                        <td className="py-3 px-4 font-mono font-bold text-accent whitespace-nowrap">
                          {doc.ticketNumber}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <Badge variant="outline" className="text-[10px] font-mono">
                            {doc.serviceCategory}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap font-medium">{doc.companyName}</td>
                        <td className="py-3 px-4 whitespace-nowrap text-muted-foreground">{doc.applicantName}</td>
                        <td className="py-3 px-4 whitespace-nowrap text-muted-foreground">{doc.district}</td>
                        <td className="py-3 px-4 whitespace-nowrap text-muted-foreground font-mono">
                          {doc.submittedAt}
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
                          <div className="flex items-center justify-end space-x-1">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => navigate('/officer-panel')}
                              className="h-7 text-xs px-2"
                              title="Buka Verifikasi"
                            >
                              <Edit className="w-3.5 h-3.5 mr-1" />
                              Telaah
                            </Button>
                            {isSuperAdmin && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  setDeleteConfirmTarget({
                                    type: 'DOC',
                                    id: doc.id,
                                    label: `${doc.ticketNumber} (${doc.companyName})`,
                                  })
                                }
                                className="h-7 text-xs px-2 text-destructive hover:bg-destructive/10"
                                title="Hapus Arsip"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                                        <tr>
                        <td colSpan={8} className="py-10 px-4 text-center">
                          <FileCheck2 className="w-6 h-6 mx-auto mb-2 text-muted-foreground/40" />
                          <p className="text-xs text-muted-foreground">Belum ada berkas permohonan yang terdaftar.</p>
                        </td>
                      </tr>
</tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 3: DISPUTE MANAGEMENT */}
        <TabsContent value="disputes" className="space-y-4">
          <Card className="border-border">
            <CardHeader className="p-5 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle className="font-display text-lg">Pangkalan Data Sengketa &amp; Mediasi Hubungan Industrial</CardTitle>
                <CardDescription className="text-xs">
                  Pengawasan penanganan perkara perselisihan hak, kepentingan, PHK, dan antar serikat pekerja.
                </CardDescription>
              </div>

              <div className="relative w-full sm:w-60">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <Input
                  value={disputeSearch}
                  onChange={(e) => setDisputeSearch(e.target.value)}
                  placeholder="Cari nomor perkara / pihak..."
                  className="pl-8 text-xs h-8"
                />
              </div>
            </CardHeader>

            <CardContent className="p-5 pt-0">
              <div className="w-full max-w-full overflow-x-auto bg-card rounded-md border border-border">
                <table className="w-full text-xs text-left">
                  <thead className="bg-muted/50 text-muted-foreground uppercase font-mono text-[11px] border-b border-border">
                    <tr>
                      <th className="py-3 px-4 whitespace-nowrap">No. Registrasi</th>
                      <th className="py-3 px-4 whitespace-nowrap">Jenis Sengketa</th>
                      <th className="py-3 px-4 whitespace-nowrap">Para Pihak</th>
                      <th className="py-3 px-4 whitespace-nowrap">Mediator</th>
                      <th className="py-3 px-4 whitespace-nowrap">Status Penanganan</th>
                      <th className="py-3 px-4 whitespace-nowrap text-right">Tindakan Admin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredDisputes.map((disp) => (
                      <tr key={disp.id} className="hover:bg-muted/30">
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
                          <Badge variant="secondary" className="text-[10px]">
                            {disp.status}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-right">
                          <div className="flex items-center justify-end space-x-1">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setDisputeFilesTarget(disp)}
                              className="h-7 text-xs px-2"
                            >
                              <Paperclip className="w-3.5 h-3.5 mr-1" />
                              Berkas ({disp.attachedFiles?.length ?? 0})
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => navigate('/officer-panel')}
                              className="h-7 text-xs px-2"
                            >
                              <Calendar className="w-3.5 h-3.5 mr-1" />
                              Sidang
                            </Button>
                            {isSuperAdmin && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  setDeleteConfirmTarget({
                                    type: 'DISPUTE',
                                    id: disp.id,
                                    label: `${disp.ticketNumber} (${disp.reportingPartyName})`,
                                  })
                                }
                                className="h-7 text-xs px-2 text-destructive hover:bg-destructive/10"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredDisputes.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-10 px-4 text-center">
                          <Scale className="w-6 h-6 mx-auto mb-2 text-muted-foreground/40" />
                          <p className="text-xs text-muted-foreground">Belum ada pengaduan perselisihan yang terdaftar.</p>
                        </td>
                      </tr>
                    )}
</tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 4: USERS & OFFICERS MANAGEMENT */}
        {isSuperAdmin && (
        <TabsContent value="users" className="space-y-4">
          <Card className="border-border">
            <CardHeader className="p-5 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle className="font-display text-lg">Manajemen Akun Petugas &amp; Hak Akses</CardTitle>
                <CardDescription className="text-xs">
                  Daftar akun staf dinas, mediator hubungan industrial, dan pengawas ketenagakerjaan Kabupaten Bangka.
                </CardDescription>
              </div>

              <Button
                size="sm"
                onClick={() => setUserModalOpen(true)}
                className="text-xs bg-primary text-primary-foreground font-medium"
              >
                <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
                Tambah Akun Petugas Baru
              </Button>
            </CardHeader>

            <CardContent className="p-5 pt-0">
              <div className="w-full max-w-full overflow-x-auto bg-card rounded-md border border-border">
                <table className="w-full text-xs text-left">
                  <thead className="bg-muted/50 text-muted-foreground uppercase font-mono text-[11px] border-b border-border">
                    <tr>
                      <th className="py-3 px-4 whitespace-nowrap">Nama &amp; Jabatan</th>
                      <th className="py-3 px-4 whitespace-nowrap">NIP Pegawai</th>
                      <th className="py-3 px-4 whitespace-nowrap">Username / Email</th>
                      <th className="py-3 px-4 whitespace-nowrap">Peran Otorisasi</th>
                      <th className="py-3 px-4 whitespace-nowrap">Status Akun</th>
                      <th className="py-3 px-4 whitespace-nowrap">Aktivitas Terakhir</th>
                      <th className="py-3 px-4 whitespace-nowrap text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {accounts.map((acc) => (
                      <tr key={acc.id} className="hover:bg-muted/30">
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="font-bold text-foreground">{acc.name}</div>
                          <div className="text-[11px] text-muted-foreground">{acc.position}</div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap font-mono text-muted-foreground">{acc.nip}</td>
                        <td className="py-3 px-4 whitespace-nowrap font-mono">
                          <div>{acc.username}</div>
                          <div className="text-[11px] text-muted-foreground">{acc.email}</div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <Badge variant="outline" className="text-[10px] font-mono border-accent text-accent">
                            {acc.role}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <Badge
                            variant={acc.isActive ? 'default' : 'secondary'}
                            className="text-[10px]"
                          >
                            {acc.isActive ? 'Aktif' : 'Nonaktif'}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap font-mono text-muted-foreground text-[11px]">
                          {acc.lastLogin || '-'}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-right space-x-1.5">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenEditUser(acc)}
                            className="h-7 text-xs px-2.5 text-accent border-accent/40 hover:bg-accent/10"
                          >
                            <Edit className="w-3 h-3 mr-1" />
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleToggleUserActive(acc)}
                            className="h-7 text-xs px-2"
                          >
                            {acc.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={acc.id === adminSession?.id}
                            onClick={() =>
                              setDeleteConfirmTarget({
                                type: 'ACCOUNT',
                                id: acc.id,
                                label: `${acc.name} (${acc.username})`,
                              })
                            }
                            className="h-7 text-xs px-2 text-destructive hover:bg-destructive/10 disabled:opacity-40"
                            title={
                              acc.id === adminSession?.id
                                ? 'Akun yang sedang digunakan tidak dapat dihapus'
                                : 'Hapus Akun Petugas'
                            }
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                                        <tr>
                        <td colSpan={8} className="py-10 px-4 text-center">
                          <Users className="w-6 h-6 mx-auto mb-2 text-muted-foreground/40" />
                          <p className="text-xs text-muted-foreground">Belum ada akun petugas yang terdaftar.</p>
                        </td>
                      </tr>
</tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        )}

        {/* TAB 5: SERVICE QUOTA & WORKING DAYS CONFIG */}
        <TabsContent value="quota" className="space-y-4">
          <Card className="border-border">
            <CardHeader className="p-5 pb-3">
              <CardTitle className="font-display text-lg">Konfigurasi Kuota Layanan &amp; Operasional Dinas</CardTitle>
              <CardDescription className="text-xs">
                Batasi beban verifikasi per hari kerja untuk menjaga kualitas telaah yuridis sesuai standar SOP.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-5">
              <form onSubmit={handleSaveQuota} className="space-y-6 max-w-2xl text-xs">
                {/* Registration switch */}
                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/30 border border-border">
                  <div className="space-y-0.5">
                    <div className="font-semibold text-foreground text-sm">Status Penerimaan Pendaftaran Publik</div>
                    <div className="text-xs text-muted-foreground">
                      Buka atau tutup sementara pengajuan baru dari masyarakat/perusahaan jika sistem sedang audit.
                    </div>
                  </div>
                  <Switch
                    checked={quotaConfig.isOpenRegistration}
                    onCheckedChange={(checked) =>
                      setQuotaConfig({ ...quotaConfig, isOpenRegistration: checked })
                    }
                  />
                </div>

                {/* Quotas */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Batas Harian Berkas Peraturan Perusahaan (PP)</Label>
                    <Input
                      type="number"
                      min={1}
                      max={100}
                      value={quotaConfig.ppDailyLimit}
                      onChange={(e) =>
                        setQuotaConfig({ ...quotaConfig, ppDailyLimit: Number(e.target.value) })
                      }
                      className="text-xs font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs">Batas Harian Perjanjian Kerja Bersama (PKB)</Label>
                    <Input
                      type="number"
                      min={1}
                      max={100}
                      value={quotaConfig.pkbDailyLimit}
                      onChange={(e) =>
                        setQuotaConfig({ ...quotaConfig, pkbDailyLimit: Number(e.target.value) })
                      }
                      className="text-xs font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs">Batas Harian LKS Bipartit</Label>
                    <Input
                      type="number"
                      min={1}
                      max={100}
                      value={quotaConfig.lksDailyLimit}
                      onChange={(e) =>
                        setQuotaConfig({ ...quotaConfig, lksDailyLimit: Number(e.target.value) })
                      }
                      className="text-xs font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs">Batas Kuota Pengaduan Sengketa / Hari</Label>
                    <Input
                      type="number"
                      min={1}
                      max={50}
                      value={quotaConfig.disputeDailyLimit}
                      onChange={(e) =>
                        setQuotaConfig({ ...quotaConfig, disputeDailyLimit: Number(e.target.value) })
                      }
                      className="text-xs font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Target Maksimal Penyelesaian Berkas (Hari Kerja)</Label>
                  <Input
                    type="number"
                    min={1}
                    max={30}
                    value={quotaConfig.maxProcessingDays}
                    onChange={(e) =>
                      setQuotaConfig({ ...quotaConfig, maxProcessingDays: Number(e.target.value) })
                    }
                    className="text-xs font-mono"
                  />
                  <p className="text-[11px] text-muted-foreground">Standar pelayanan publik Disnakerindag Kab. Bangka: 7 hari kerja.</p>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs">Pengumuman Operasional / Libur Resmi Pemkab</Label>
                  <Textarea
                    rows={3}
                    value={quotaConfig.holidayNotice || ''}
                    onChange={(e) =>
                      setQuotaConfig({ ...quotaConfig, holidayNotice: e.target.value })
                    }
                    placeholder="Contoh: Layanan tatap muka tutup pada hari libur nasional..."
                    className="text-xs"
                  />
                </div>

                <Button type="submit" className="text-xs bg-primary text-primary-foreground font-medium">
                  Simpan Perubahan Konfigurasi
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 6: AUDIT TRAIL LOGS */}
        <TabsContent value="audit" className="space-y-4">
          <Card className="border-border">
            <CardHeader className="p-5 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle className="font-display text-lg">Catatan Jejak Audit Sistem (Audit Trail)</CardTitle>
                <CardDescription className="text-xs">
                  Rekaman seluruh tindakan penting pengguna dan staf dinas untuk akuntabilitas integritas publik.
                </CardDescription>
              </div>

              <div className="relative w-full sm:w-60">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <Input
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  placeholder="Cari aktor / aksi / detail..."
                  className="pl-8 text-xs h-8"
                />
              </div>
            </CardHeader>

            <CardContent className="p-5 pt-0">
              <div className="w-full max-w-full overflow-x-auto bg-card rounded-md border border-border">
                <table className="w-full text-xs text-left">
                  <thead className="bg-muted/50 text-muted-foreground uppercase font-mono text-[11px] border-b border-border">
                    <tr>
                      <th className="py-3 px-4 whitespace-nowrap">Waktu Kejadian</th>
                      <th className="py-3 px-4 whitespace-nowrap">Aktor / Pegawai</th>
                      <th className="py-3 px-4 whitespace-nowrap">Peran</th>
                      <th className="py-3 px-4 whitespace-nowrap">Modul</th>
                      <th className="py-3 px-4 whitespace-nowrap">Aksi</th>
                      <th className="py-3 px-4 whitespace-nowrap">Rincian Perubahan</th>
                      <th className="py-3 px-4 whitespace-nowrap">Alamat IP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredAudit.map((log) => (
                      <tr key={log.id} className="hover:bg-muted/30">
                        <td className="py-3 px-4 whitespace-nowrap font-mono text-[11px] text-muted-foreground">
                          {log.timestamp}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap font-medium text-foreground">
                          {log.actorName}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <Badge variant="outline" className="text-[10px] font-mono">
                            {log.actorRole}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap font-mono text-[10px] text-accent">
                          {log.module}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap font-mono text-[11px] font-bold">
                          {log.action}
                        </td>
                        <td className="py-3 px-4 text-xs text-muted-foreground max-w-xs truncate">
                          {log.details}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap font-mono text-[11px] text-muted-foreground">
                          {log.ipAddress || '-'}
                        </td>
                      </tr>
                    ))}
                                        <tr>
                        <td colSpan={8} className="py-10 px-4 text-center">
                          <History className="w-6 h-6 mx-auto mb-2 text-muted-foreground/40" />
                          <p className="text-xs text-muted-foreground">Belum ada catatan aktivitas sistem.</p>
                        </td>
                      </tr>
</tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* MODAL: ADD OFFICER ACCOUNT */}
      <Dialog open={userModalOpen} onOpenChange={setUserModalOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg p-6 space-y-4">
          <DialogHeader>
            <div className="flex items-center space-x-2 text-xs font-mono text-accent">
              <UserCheck className="w-4 h-4" />
              <span>Registrasi Akun Staf Dinas</span>
            </div>
            <DialogTitle className="font-display text-xl">Tambah Akun Petugas Baru</DialogTitle>
            <DialogDescription className="text-xs">
              Buatkan akun staf verifikator atau mediator untuk mengelola layanan SIAP-HI.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateUser} className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <Label className="text-xs">Nama Lengkap &amp; Gelar Pegawai *</Label>
              <Input
                required
                value={newUserForm.name}
                onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                placeholder="Contoh: Rahmat Hidayat, S.H."
                className="text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Nomor Induk Pegawai (NIP) *</Label>
              <Input
                required
                value={newUserForm.nip}
                onChange={(e) => setNewUserForm({ ...newUserForm, nip: e.target.value })}
                placeholder="19850101 201001 1 002"
                className="text-xs font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Username Dinas *</Label>
                <Input
                  required
                  value={newUserForm.username}
                  onChange={(e) => setNewUserForm({ ...newUserForm, username: e.target.value })}
                  placeholder="rahmat_hi"
                  className="text-xs font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Peran Otorisasi *</Label>
                <Select
                  value={newUserForm.role}
                  onValueChange={(val: AdminAccount['role']) =>
                    setNewUserForm({ ...newUserForm, role: val })
                  }
                >
                  <SelectTrigger className="text-xs">
                    <SelectValue placeholder="Pilih Peran" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="VERIFIER">Verifikator Berkas</SelectItem>
                    <SelectItem value="MEDIATOR">Mediator Hubungan Industrial</SelectItem>
                    <SelectItem value="SUPER_ADMIN">Super Administrator</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Jabatan Struktural / Fungsional</Label>
              <Input
                value={newUserForm.position}
                onChange={(e) => setNewUserForm({ ...newUserForm, position: e.target.value })}
                placeholder="Mediator HI Ahli Pertama"
                className="text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Kata Sandi Awal</Label>
              <Input
                type="password"
                value={newUserForm.password}
                onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
                placeholder="Bila dikosongkan: Bangka2026!"
                className="text-xs"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setUserModalOpen(false)}>
                Batal
              </Button>
              <Button type="submit" size="sm" className="bg-primary text-primary-foreground font-medium">
                Buat Akun Petugas
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* EDIT USER MODAL */}
      <Dialog open={editUserModalOpen} onOpenChange={setEditUserModalOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg p-6 space-y-4 max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display text-lg">Edit Akun Petugas &amp; Hak Akses</DialogTitle>
            <DialogDescription className="text-xs">
              Ubah data profil pegawai, NIP, peran otorisasi, status keaktifan akun, atau perbarui kata sandi petugas.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveEditUser} className="space-y-3.5 text-xs">
            <div className="space-y-1.5">
              <Label className="text-xs">Nama Lengkap &amp; Gelar Pegawai *</Label>
              <Input
                value={editUserForm.name}
                onChange={(e) => setEditUserForm({ ...editUserForm, name: e.target.value })}
                placeholder="Rahmat Hidayat, S.H."
                className="text-xs"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">NIP Pegawai *</Label>
                <Input
                  value={editUserForm.nip}
                  onChange={(e) => setEditUserForm({ ...editUserForm, nip: e.target.value })}
                  placeholder="19870512 201101 1 002"
                  className="text-xs font-mono"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Alamat Email Dinas *</Label>
                <Input
                  type="email"
                  value={editUserForm.email}
                  onChange={(e) => setEditUserForm({ ...editUserForm, email: e.target.value })}
                  placeholder="rahmat.hi@bangka.go.id"
                  className="text-xs"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Username Akses *</Label>
                <Input
                  value={editUserForm.username}
                  onChange={(e) => setEditUserForm({ ...editUserForm, username: e.target.value })}
                  placeholder="rahmat_hi"
                  className="text-xs font-mono"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Peran Otorisasi (Hak Akses) *</Label>
                <Select
                  value={editUserForm.role}
                  onValueChange={(val: AdminAccount['role']) =>
                    setEditUserForm({ ...editUserForm, role: val })
                  }
                >
                  <SelectTrigger className="text-xs">
                    <SelectValue placeholder="Pilih Peran" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="VERIFIER">Verifikator Berkas</SelectItem>
                    <SelectItem value="MEDIATOR">Mediator Hubungan Industrial</SelectItem>
                    <SelectItem value="SUPER_ADMIN">Super Administrator</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Jabatan Struktural / Fungsional</Label>
              <Input
                value={editUserForm.position}
                onChange={(e) => setEditUserForm({ ...editUserForm, position: e.target.value })}
                placeholder="Mediator HI Ahli Pertama"
                className="text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Perbarui Kata Sandi (Opsional)</Label>
              <Input
                type="password"
                value={editUserForm.password}
                onChange={(e) => setEditUserForm({ ...editUserForm, password: e.target.value })}
                placeholder="Biarkan kosong jika tidak ingin mengubah kata sandi"
                className="text-xs"
              />
              <p className="text-[11px] text-muted-foreground">
                Kosongkan jika kata sandi akun petugas tetap sama.
              </p>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg border border-border bg-muted/20">
              <div className="space-y-0.5">
                <Label className="text-xs font-semibold">Status Keaktifan Akun</Label>
                <p className="text-[11px] text-muted-foreground">
                  Akun nonaktif tidak dapat masuk ke panel manajemen pengelola.
                </p>
              </div>
              <Switch
                checked={editUserForm.isActive}
                onCheckedChange={(checked) => setEditUserForm({ ...editUserForm, isActive: checked })}
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setEditUserModalOpen(false)}>
                Batal
              </Button>
              <Button type="submit" size="sm" className="bg-primary text-primary-foreground font-medium">
                Simpan Perubahan Akun
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* DISPUTE ATTACHED FILES DIALOG */}
      <Dialog open={!!disputeFilesTarget} onOpenChange={(open) => !open && setDisputeFilesTarget(null)}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display text-lg">Berkas Lampiran Pengaduan</DialogTitle>
            <DialogDescription className="text-xs">
              {disputeFilesTarget?.ticketNumber} &middot; {disputeFilesTarget?.reportingPartyName} vs{' '}
              {disputeFilesTarget?.reportedPartyName}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            {(disputeFilesTarget?.attachedFiles?.length ?? 0) === 0 ? (
              <div className="py-8 text-center border border-dashed border-border rounded-md">
                <Paperclip className="w-6 h-6 mx-auto mb-2 text-muted-foreground/40" />
                <p className="text-xs text-muted-foreground">
                  Pemohon tidak melampirkan berkas pada pengaduan ini.
                </p>
              </div>
            ) : (
              disputeFilesTarget?.attachedFiles.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-md border border-border bg-card"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-foreground truncate">{file.name}</p>
                    <p className="text-[11px] text-muted-foreground font-mono">
                      {file.sizeKb} KB &middot; {file.type || 'Dokumen'}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => downloadAttachedFile(file)}
                    className="h-7 text-xs px-2 shrink-0"
                  >
                    <Download className="w-3.5 h-3.5 mr-1" />
                    Unduh
                  </Button>
                </div>
              ))
            )}
          </div>

          <DialogFooter className="pt-2">
            <Button variant="outline" size="sm" onClick={() => setDisputeFilesTarget(null)}>
              Tutup
            </Button>
            <Button
              size="sm"
              disabled={(disputeFilesTarget?.attachedFiles?.length ?? 0) === 0}
              onClick={() => {
                const files = disputeFilesTarget?.attachedFiles ?? [];
                files.forEach((file, index) => {
                  window.setTimeout(() => downloadAttachedFile(file), index * 400);
                });
                toast.success(`${files.length} berkas lampiran sedang diunduh.`);
              }}
              className="bg-primary text-primary-foreground font-medium"
            >
              <Download className="w-3.5 h-3.5 mr-1.5" />
              Unduh Semua Berkas
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* CONFIRM DELETE DIALOG */}
      {deleteConfirmTarget && (
        <Dialog open={!!deleteConfirmTarget} onOpenChange={() => setDeleteConfirmTarget(null)}>
          <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-md p-6 space-y-4">
            <DialogHeader>
              <div className="flex items-center space-x-2 text-xs font-mono text-destructive">
                <AlertTriangle className="w-4 h-4" />
                <span>Konfirmasi Penghapusan Data Resmi</span>
              </div>
              <DialogTitle className="font-display text-lg">
                {deleteConfirmTarget.type === 'ACCOUNT' ? 'Hapus Akun Petugas' : 'Hapus Arsip Layanan'}
              </DialogTitle>
              <DialogDescription className="text-xs">
                {deleteConfirmTarget.type === 'ACCOUNT' ? (
                  <>
                    Apakah Anda yakin ingin menghapus akun petugas{' '}
                    <strong>{deleteConfirmTarget.label}</strong>? Akun tidak akan dapat digunakan untuk
                    masuk kembali dan tindakan ini dicatat dalam Audit Trail sistem.
                  </>
                ) : (
                  <>
                    Apakah Anda yakin ingin menghapus data{' '}
                    <strong>{deleteConfirmTarget.label}</strong>? Tindakan ini akan dicatat dalam Audit
                    Trail sistem.
                  </>
                )}
              </DialogDescription>
            </DialogHeader>

            <DialogFooter className="pt-2">
              <Button variant="outline" size="sm" onClick={() => setDeleteConfirmTarget(null)}>
                Batal
              </Button>
              <Button variant="destructive" size="sm" onClick={handleConfirmDelete}>
                Ya, Hapus Data
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};
