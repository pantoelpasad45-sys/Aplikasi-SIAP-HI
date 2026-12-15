# Dokumen Kebutuhan

## 1. Ikhtisar Aplikasi

### 1.1 Nama Aplikasi
Sistem Informasi Akses Pelayanan Hubungan Industrial (SIAP-HI) Dinas Tenaga Kerja, Perindustrian dan Perdagangan Kabupaten Bangka.

### 1.2 Deskripsi Aplikasi
Aplikasi berbasis web untuk memfasilitasi akses pelayanan ketenagakerjaan di bidang hubungan industrial bagi pekerja/serikat pekerja, pengusaha/perusahaan (termasuk perusahaan penyedia jasa tenaga kerja / alih daya), dan masyarakat umum, meliputi pendaftaran perjanjian kerja waktu tertentu (PKWT) sesuai regulasi, pendaftaran PP, PKB, dan LKS Bipartit, pengaduan perselisihan hubungan industrial, konsultasi, panduan penggunaan publik interaktif, serta pengelolaan data layanan dan manajemen akun petugas secara terpadu oleh petugas dan administrator Dinas Tenaga Kerja, Perindustrian dan Perdagangan Kabupaten Bangka.

## 2. Pengguna dan Skenario Penggunaan

### 2.1 Pengguna Sasaran
1. Pemohon (Pekerja, Serikat Pekerja, Perwakilan Perusahaan/Pengusaha, Perusahaan Penyedia Jasa Tenaga Kerja / Alih Daya, Masyarakat Umum).
2. Petugas Dinas / Mediator Hubungan Industrial / Verifikator Berkas.
3. Administrator Sistem.

### 2.2 Skenario Penggunaan Utama
1. Pemohon dan masyarakat umum mengakses halaman panduan penggunaan untuk memahami alur pembuatan akun, pengajuan layanan (PP, PKWT, Mediasi, Konsultasi), tata cara pengunggahan berkas, pencetakan bukti tanda terima, pelacakan berkas berbasis nomor registrasi, serta membaca FAQ.
2. Pemohon mendaftar akun, mengajukan permohonan dokumen ketenagakerjaan dan pengaduan perselisihan, mengunggah berkas persyaratan langsung dari perangkat lokal, memantau status secara mandiri, dan mengunduh bukti pencatatan resmi/SK.
3. Petugas membaca panduan peran petugas, masuk portal pengelola untuk verifikasi berkas, penjadwalan sidang mediasi, dan penerbitan anjuran tertulis.
4. Administrator membaca panduan peran administrator, mengelola akun petugas, pangkalan data sengketa, konfigurasi sistem, dan memantau laporan statistik.

## 3. Struktur Halaman dan Deskripsi Fitur

### 3.1 Struktur Halaman

```
Sistem Informasi Akses Pelayanan Hubungan Industrial (SIAP-HI)
├── 1. Navigasi Global (Navbar Publik, Header & Footer)
├── 2. Beranda Publik & Pelacakan Status
├── 3. Halaman Panduan Penggunaan
│   ├── 3.1 Tab Panduan Pemohon / Perusahaan / Masyarakat
│   ├── 3.2 Tab Panduan Petugas
│   ├── 3.3 Tab Panduan Administrator
│   ├── 3.4 Penjelasan Pelacakan Status Mandiri
│   └── 3.5 Pertanyaan Umum (FAQ)
├── 4. Autentikasi Pengguna Publik
│   ├── 4.1 Registrasi & Profil Akun Pemohon
│   └── 4.2 Masuk Pemohon
├── 5. Portal Layanan Pemohon (Dashboard Pemohon)
│   ├── 5.1 Layanan Pendaftaran PKWT (PP No. 35 Tahun 2021 & Alih Daya)
│   ├── 5.2 Pengajuan Pendaftaran PP / PKB / LKS Bipartit
│   ├── 5.3 Pengaduan Perselisihan Hubungan Industrial
│   ├── 5.4 Konsultasi Hubungan Industrial
│   └── 5.5 Riwayat dan Pelacakan Status Pengajuan
├── 6. Autentikasi Pengelola (/admin/login)
│   └── 6.1 Halaman Login Administrator & Petugas
└── 7. Panel Manajemen Data Layanan (/admin/dashboard)
    ├── 7.1 Ringkasan Data Layanan (Dashboard Pengelola)
    ├── 7.2 Meja Telaah Mediasi & Pengelolaan Kasus Sengketa
    ├── 7.3 Pengelolaan Berkas Permohonan (PKWT / PP / PKB / LKS)
    ├── 7.4 Pengelolaan Konsultasi Layanan
    ├── 7.5 Manajemen Akun Pengguna & Petugas
    ├── 7.6 Pengaturan Kuota Layanan & Hari Kerja
    └── 7.7 Log Audit Trail Sistem
```

### 3.2 Deskripsi Fitur per Halaman

#### 1. Navigasi Global (Navbar Publik, Header & Footer)
- Menampilkan logo dan identitas resmi Dinas Tenaga Kerja, Perindustrian dan Perdagangan Kabupaten Bangka.
- Menyediakan menu navigasi publik (Beranda, Layanan, Panduan Penggunaan, Pelacakan Status, Kontak).
- Menyediakan tautan akses halaman Panduan Penggunaan pada navbar utama dan footer aplikasi.
- Membatasi navigasi publik murni untuk layanan umum (tidak memuat menu Meja Mediasi & Telaah / Panel Petugas).
- Menampilkan status identitas pengguna terautentikasi dan tombol masuk/keluar sistem.
- Menyediakan tautan akses ke rute portal pengelola (`/admin/login` atau `/admin/dashboard`) sesuai status autentikasi.

#### 2. Beranda Publik & Pelacakan Status
- Menampilkan informasi resmi seluruh layanan hubungan industrial (pencatatan PKWT umum dan alih daya, PP, PKB, LKS, mediasi sengketa, dan konsultasi).
- Menampilkan panduan alur dan tahapan pengajuan layanan resmi.
- Formulir pencarian/pelacakan status permohonan mandiri dengan input nomor tiket/registrasi atau nama perusahaan tanpa komponen tiket demo.
- Menampilkan hasil pelacakan status permohonan berupa progres tahapan terkini.

#### 3. Halaman Panduan Penggunaan
- **Navigasi Tab Peran**: Bilah navigasi/pemilih peran interaktif untuk berpindah antar panduan (Pemohon/Masyarakat/Perusahaan, Petugas, Administrator).
- **Tombol Cetak Panduan**: Fasilitas tombol cetak dokumen panduan ke format cetak fisik atau PDF peramban.
- **Panduan Pemohon / Masyarakat & Perusahaan**:
  - Tata cara membuat akun dan masuk ke sistem.
  - Panduan memilih jenis layanan (Pengesahan Peraturan Perusahaan, Pendaftaran PKWT Online, Mediasi Perselisihan Hubungan Industrial, dan Konsultasi Ketenagakerjaan).
  - Petunjuk pengisian formulir data dan pengunggahan berkas persyaratan dari perangkat lokal.
  - Alur perolehan nomor registrasi/tiket permohonan.
  - Tata cara mencetak bukti tanda terima pendaftaran.
  - Petunjuk melacak status berkas secara mandiri tanpa login menggunakan nomor registrasi.
- **Panduan Petugas**:
  - Prosedur verifikasi berkas permohonan layanan ketenagakerjaan.
  - Tata cara penjadwalan sidang mediasi perselisihan.
  - Prosedur penerbitan anjuran tertulis dan dokumen hasil telaah.
- **Panduan Administrator**:
  - Tata cara pengelolaan akun petugas dan hak akses.
  - Manajemen pangkalan data sengketa dan permohonan layanan.
  - Pengelolaan laporan dan rekapitulasi data statistik.
- **Bagian Penjelasan Pelacakan Status Mandiri**: Penjelasan aturan privasi bahwa fitur pelacakan publik hanya menyajikan progres tahapan status layanan berbasis nomor registrasi tanpa membuka isi pokok sengketa atau identitas para pihak.
- **Pertanyaan Umum (FAQ)**: Komponen ringkas tanya-jawab seputar kendala umum akun, format berkas, nomor registrasi, dan durasi proses layanan.

#### 4. Autentikasi Pengguna Publik
- **Registrasi & Profil Akun Pemohon**: Formulir pendaftaran akun pemohon dengan identitas, kategori pemohon, email, kontak, kata sandi, serta pilihan sektor bidang usaha (Umum / Non-Alih Daya atau 「Jasa Penyediaan Tenaga Kerja」).
- **Masuk Pemohon**: Akses masuk bagi pemohon menggunakan email dan kata sandi.

#### 5. Portal Layanan Pemohon (Dashboard Pemohon)
- **Komponen Unggah Berkas Universal**:
  - Pemilih file dari penyimpanan lokal pengguna dengan format PDF, DOCX, JPG, PNG.
  - Penayangan metadata nama file asli dan ukuran berkas otomatis.
  - Indikator status berhasil unggah serta tombol hapus dan ganti berkas sebelum submit.
  - Penyimpanan berkas terunggah ke data permohonan di server backend.
- **Layanan Pendaftaran PKWT (PP No. 35 Tahun 2021 & Alih Daya)**: Formulir data perusahaan, pilihan sektor usaha, rincian tenaga kerja alih daya (jika berlaku), rincian jumlah pekerja, jangka waktu kontrak, serta modul unggah berkas kontrak dan daftar pekerja.
- **Pengajuan Pendaftaran PP / PKB / LKS Bipartit**: Formulir pengajuan pengesahan dokumen ketenagakerjaan dan modul unggah draf naskah atau SK kepengurusan.
- **Pengaduan Perselisihan Hubungan Industrial**: Formulir pelaporan kasus perselisihan kerja, identitas para pihak, pokok masalah, serta unggah risalah bipartit dan bukti pendukung.
- **Riwayat dan Pelacakan Status Pengajuan**: Daftar riwayat permohonan, modul perbaikan berkas berstatus 「Perlu Revisi」, serta unduh tanda bukti pencatatan resmi ber-barcode/SK.
- **Konsultasi Hubungan Industrial**: Formulir pengiriman pertanyaan regulasi ketenagakerjaan.

#### 6. Autentikasi Pengelola (`/admin/login`)
- **Formulir Login Petugas & Administrator**: Input NIP/Username/Email beserta Password.
- **Fitur Keamanan**: Opsi Ingat Saya, tombol Tampilkan/Sembunyikan Kata Sandi, dan validasi kredensial.

#### 7. Panel Manajemen Data Layanan (`/admin/dashboard`)
- **Ringkasan Data Layanan**: Statistik total permohonan, rekapitulasi data pendaftaran PKWT (Umum dan Alih Daya), PP/PKB/LKS, kasus sengketa aktif, jadwal mediasi, dan konsultasi.
- **Meja Telaah Mediasi & Pengelolaan Kasus Sengketa**: Telaah berkas laporan sengketa dan bukti lampiran, pencatatan jadwal sidang mediasi, pembaruan status, dan unggah risalah/anjuran tertulis.
- **Pengelolaan Berkas Permohonan (PKWT / PP / PKB / LKS)**: Modul verifikasi dokumen, unduh berkas asli pemohon, filter data sektor usaha, penetapan status (Diterima, Perlu Revisi, Disetujui/Disahkan), catatan revisi, dan penerbitan dokumen resmi ber-barcode.
- **Pengelolaan Konsultasi Layanan**: Daftar pertanyaan konsultasi dan pengiriman respons jawaban resmi.
- **Manajemen Akun Pengguna & Petugas**: Pengelolaan akun pemohon dan petugas dinas, tambah akun baru, dan edit data/hak akses petugas.
- **Pengaturan Kuota Layanan & Hari Kerja**: Konfigurasi batas kuota harian dan kalender operasional.
- **Log Audit Trail Sistem**: Catatan riwayat aktivitas operasional sistem.
- **Fungsi Logout Aman**: Penghentian sesi login pengelola dan pembersihan otorisasi sesi.

## 4. Aturan Bisnis dan Logika Inti

1. Halaman Panduan Penggunaan bersifat publik dan dapat diakses kapan saja tanpa kewajiban autentikasi akun.
2. Navigasi menuju Halaman Panduan Penggunaan wajib tersedia pada bilah navigasi utama (navbar) dan footer situs.
3. Konten panduan terbagi ke dalam 3 kelompok peran (Pemohon/Masyarakat/Perusahaan, Petugas, Administrator) dan dapat beralih tampilan melalui tab navigasi interaktif.
4. Fitur cetak pada Halaman Panduan Penggunaan mengeksekusi perintah cetak dokumen yang rapi dan terformat sesuai tampilan panduan yang aktif.
5. Informasi pelacakan status mandiri pada kanal publik secara ketat dibatasi hanya menampilkan nomor registrasi, nama layanan, dan riwayat progres tahapan berkas, tanpa mengekspos isi perselisihan, pokok perkara, maupun identitas pribadi para pihak yang bersengketa.
6. Seluruh formulir pengajuan layanan dan perbaikan revisi berkas menyediakan komponen pengunggah file lokal (PDF, DOCX, JPG, PNG) dengan validasi format dan pembacaan metadata ukuran/nama file.
7. Berkas berstatus 「Perlu Revisi」 mengizinkan pemohon mengunggah dokumen pengganti, sedangkan status 「Disetujui/Disahkan」 mengunci dokumen dari perubahan.
8. Seluruh formulir layanan ketenagakerjaan dan registrasi akun menyediakan pilihan sektor usaha 「Jasa Penyediaan Tenaga Kerja」 (Alih Daya) dan 「Umum / Non-Alih Daya」.
9. Pengajuan PKWT sektor Alih Daya mewajibkan pengisian nama perusahaan pengguna jasa dan jenis pekerjaan alih daya.
10. Akses modul Meja Mediasi & Telaah serta panel pengelolaan internal eksklusif berada pada rute internal (`/admin/dashboard`) dan dilarang muncul pada navigasi publik.

## 5. Situasi Pengecualian dan Batas Alur

| Skenario | Kondisi | Penanganan Sistem |
| :--- | :--- | :--- |
| Format file tidak didukung | Pengguna memilih file selain format PDF, DOCX, JPG, atau PNG | Sistem menolak file, membatalkan seleksi, dan menampilkan pesan format tidak sesuai |
| Lampiran berkas persyaratan kosong | Pemohon mengirimkan permohonan tanpa melampirkan berkas yang diwajibkan | Sistem memvalidasi kelengkapan, menolak pengiriman, dan menandai kolom unggah yang belum diisi |
| Pembatalan/penghapusan berkas terunggah | Pemohon menekan tombol hapus pada berkas yang telah dipilih | Sistem menghapus berkas dari daftar lampiran sementara dan mengembalikan slot unggah ke kondisi kosong |
| Sektor usaha tidak dipilih | Pemohon tidak memilih sektor bidang usaha pada registrasi atau formulir | Sistem memvalidasi kolom wajib dan memunculkan notifikasi peringatan |
| Data Alih Daya PKWT tidak diisi | Sektor Alih Daya dipilih namun nama perusahaan pengguna atau jenis pekerjaan kosong | Sistem menolak pengiriman dan menandai kolom wajib alih daya yang harus dilengkapi |
| Pencarian nomor tiket tidak ditemukan | Pengguna memasukkan nomor registrasi/tiket yang tidak terdaftar pada pelacakan publik | Sistem menampilkan notifikasi data tidak ditemukan tanpa menyajikan data sampel |
| Akses modul internal tanpa login | Pengguna publik membuka URL modul mediasi atau panel admin secara langsung | Sistem menolak akses dan mengalihkan pengguna ke `/admin/login` |
| Kredensial login pengelola tidak valid | NIP/Username/Email atau Password salah pada `/admin/login` | Menolak akses dan menampilkan pesan kegagalan autentikasi |

## 6. Kriteria Penerimaan

1. Pengguna publik dapat mengakses Halaman Panduan Penggunaan melalui menu navbar utama dan tautan footer aplikasi tanpa perlu login.
2. Halaman Panduan Penggunaan menyajikan tab pemilih peran untuk menampilkan konten panduan Pemohon/Masyarakat/Perusahaan, Petugas, dan Administrator secara terpisah dan responsif.
3. Halaman Panduan Penggunaan menyediakan tombol cetak yang berfungsi mencetak isi panduan secara langsung.
4. Halaman Panduan Penggunaan memuat konten tata cara pendaftaran akun, pemilihan layanan, pengunggahan berkas, perolehan nomor registrasi, cetak bukti tanda terima, penjelasan pembatasan privasi pelacakan status mandiri, serta daftar FAQ.
5. Pemohon dapat memilih berkas dari penyimpanan lokal (PDF/DOCX/JPG/PNG), melihat metadata nama dan ukuran berkas, serta menghapus/mengganti berkas sebelum mengirimkan permohonan.
6. Sistem menerbitkan nomor tiket unik untuk setiap pengajuan layanan dan menyajikan hasil pelacakan status publik berbasis tahapan tanpa mengekspos isi sengketa/identitas para pihak.
7. Petugas dan Administrator dapat masuk melalui `/admin/login` untuk mengakses panel manajemen berkas, mediasi sengketa, pangkalan data, dan pengelolaan akun.

## 7. Fitur yang Belum Diimplementasikan pada Tahap Ini

1. Integrasi data ketenagakerjaan langsung ke sistem terpusat Kementerian Ketenagakerjaan (SIAPkerja/Wajib Lapor Ketenagakerjaan).
2. Pelaksanaan panggilan video langsung (telekonferensi daring) di dalam platform untuk sidang mediasi.
3. Fitur tanda tangan digital berbasis sertifikat elektronik pihak ketiga (BSrE/instansi sertifikasi eksternal).