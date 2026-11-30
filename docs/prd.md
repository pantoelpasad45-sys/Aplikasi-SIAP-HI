# Dokumen Kebutuhan

## 1. Ikhtisar Aplikasi

### 1.1 Nama Aplikasi
Sistem Informasi Akses Pelayanan Hubungan Industrial (SIAP-HI) Dinas Tenaga Kerja, Perindustrian dan Perdagangan Kabupaten Bangka.

### 1.2 Deskripsi Aplikasi
Aplikasi berbasis web untuk memfasilitasi akses pelayanan ketenagakerjaan di bidang hubungan industrial bagi pekerja/serikat pekerja, pengusaha/perusahaan (termasuk perusahaan penyedia jasa tenaga kerja / alih daya), dan masyarakat umum, meliputi pendaftaran perjanjian kerja waktu tertentu (PKWT) sesuai regulasi, pendaftaran PP, PKB, dan LKS Bipartit, serta pengelolaan data layanan dan manajemen akun petugas secara terpadu oleh petugas dan administrator Dinas Tenaga Kerja, Perindustrian dan Perdagangan Kabupaten Bangka.

## 2. Pengguna dan Skenario Penggunaan

### 2.1 Pengguna Sasaran
1. Pemohon (Pekerja, Serikat Pekerja, Perwakilan Perusahaan/Pengusaha, Perusahaan Penyedia Jasa Tenaga Kerja / Alih Daya).
2. Petugas Dinas / Mediator Hubungan Industrial / Verifikator Berkas.
3. Administrator Sistem.

### 2.2 Skenario Penggunaan Utama
1. Pemohon mendaftar akun dengan mengisi identitas dan sektor bidang usaha, melihat informasi layanan resmi serta alur pengajuan, mengajukan permohonan pendaftaran dokumen ketenagakerjaan (PP, PKB, LKS Bipartit, pencatatan PKWT), pengaduan perselisihan hubungan industrial, konsultasi, serta memantau status secara daring.
2. Pemohon memilih dan mengunggah berkas persyaratan langsung dari perangkat lokal (PDF/DOCX/JPG/PNG), memantau status berkas terunggah, serta mengganti atau menghapus berkas sebelum mengirimkan permohonan.
3. Pemohon mengunduh bukti pencatatan/pengesahan resmi ber-barcode/SK setelah berkas diverifikasi dan disetujui.
4. Administrator dan Petugas masuk melalui portal login resmi untuk meninjau data permohonan, memeriksa dan mengunduh berkas fisik yang diunggah pemohon, serta memproses verifikasi dan mediasi.
5. Administrator mengelola data akun pengguna dan petugas, konfigurasi kuota layanan/hari kerja, dan meninjau log audit trail.

## 3. Struktur Halaman dan Deskripsi Fitur

### 3.1 Struktur Halaman

```
Sistem Informasi Akses Pelayanan Hubungan Industrial (SIAP-HI)
├── 1. Navigasi Global (Navbar Publik & Header)
├── 2. Beranda Publik & Pelacakan Status
├── 3. Autentikasi Pengguna Publik
│   ├── 3.1 Registrasi & Profil Akun Pemohon
│   └── 3.2 Masuk Pemohon
├── 4. Portal Layanan Pemohon (Dashboard Pemohon)
│   ├── 4.1 Layanan Pendaftaran PKWT (PP No. 35 Tahun 2021 & Alih Daya)
│   ├── 4.2 Pengajuan Pendaftaran PP / PKB / LKS Bipartit
│   ├── 4.3 Pengaduan Perselisihan Hubungan Industrial
│   ├── 4.4 Konsultasi Hubungan Industrial
│   └── 4.5 Riwayat dan Pelacakan Status Pengajuan
├── 5. Autentikasi Pengelola (/admin/login)
│   └── 5.1 Halaman Login Administrator & Petugas
└── 6. Panel Manajemen Data Layanan (/admin/dashboard)
    ├── 6.1 Ringkasan Data Layanan (Dashboard Pengelola)
    ├── 6.2 Meja Telaah Mediasi & Pengelolaan Kasus Sengketa
    ├── 6.3 Pengelolaan Berkas Permohonan (PKWT / PP / PKB / LKS)
    ├── 6.4 Pengelolaan Konsultasi Layanan
    ├── 6.5 Manajemen Akun Pengguna & Petugas
    ├── 6.6 Pengaturan Kuota Layanan & Hari Kerja
    └── 6.7 Log Audit Trail Sistem
```

### 3.2 Deskripsi Fitur per Halaman

#### 1. Navigasi Global (Navbar Publik & Header)
- Menampilkan logo dan identitas resmi Dinas Tenaga Kerja, Perindustrian dan Perdagangan Kabupaten Bangka.
- Menyediakan menu navigasi publik (Beranda, Layanan, Pelacakan Status, Kontak).
- Membatasi navigasi publik murni untuk layanan umum (tidak memuat menu Meja Mediasi & Telaah / Panel Petugas).
- Menampilkan status identitas pengguna terautentikasi dan tombol masuk/keluar sistem.
- Menyediakan tautan akses ke rute portal pengelola (`/admin/login` atau `/admin/dashboard`) sesuai status autentikasi.

#### 2. Beranda Publik & Pelacakan Status
- Menampilkan informasi resmi seluruh layanan hubungan industrial (pencatatan PKWT umum dan alih daya, PP, PKB, LKS, mediasi sengketa, dan konsultasi).
- Menampilkan panduan alur dan tahapan pengajuan layanan resmi.
- Formulir pencarian/pelacakan status permohonan mandiri dengan input nomor tiket atau nama perusahaan tanpa komponen tiket demo.
- Menampilkan hasil pelacakan status permohonan terkini berdasarkan data masukan.

#### 3. Autentikasi Pengguna Publik
- **Registrasi & Profil Akun Pemohon**: Formulir pendaftaran akun pemohon dengan identitas, kategori pemohon, email, kontak, kata sandi, serta pilihan sektor bidang usaha (Umum / Non-Alih Daya atau 「Jasa Penyediaan Tenaga Kerja」).
- **Masuk Pemohon**: Akses masuk bagi pemohon menggunakan email dan kata sandi.

#### 4. Portal Layanan Pemohon (Dashboard Pemohon)
- **Komponen Unggah Berkas Universal** (berlaku pada seluruh modul formulir):
  - Fasilitas pemilih file (file picker) dari komputer/perangkat lokal dengan dukungan format dokumen (PDF, DOCX) dan gambar (JPG, PNG).
  - Pembacaan dan penayangan nama file aktual serta ukuran file yang dipilih secara otomatis.
  - Indikator status/progres pengunggahan berkas yang berhasil diproses.
  - Tombol hapus dan ganti berkas sebelum formulir permohonan dikirimkan secara final.
  - Penyimpanan berkas secara utuh ke dalam entitas data permohonan di sisi backend.
- **Layanan Pendaftaran PKWT (PP No. 35 Tahun 2021 & Alih Daya)**:
  - Pilihan sektor bidang usaha: Umum / Non-Alih Daya atau 「Jasa Penyediaan Tenaga Kerja」 (Alih Daya / Outsourcing).
  - Formulir identitas perusahaan, isian khusus nama perusahaan pengguna jasa dan jenis pekerjaan alih daya (jika memilih sektor Alih Daya), rincian jumlah pekerja (laki-laki dan perempuan), serta jangka waktu kontrak.
  - Modul unggah berkas nyata untuk naskah kontrak kerja, perjanjian penyediaan jasa (untuk alih daya), dan lampiran daftar data pekerja.
- **Pengajuan Pendaftaran PP / PKB / LKS Bipartit**:
  - Formulir pengajuan pengesahan dokumen peraturan perusahaan (PP), perjanjian kerja bersama (PKB), atau pembentukan LKS Bipartit.
  - Pilihan sektor bidang usaha perusahaan pemohon.
  - Modul unggah berkas nyata untuk draf naskah PP/PKB atau bukti pembentukan dan susunan kepengurusan LKS Bipartit.
- **Pengaduan Perselisihan Hubungan Industrial**:
  - Formulir pelaporan kasus perselisihan kerja, identitas para pihak, dan pokok masalah.
  - Modul unggah berkas nyata untuk risalah bipartit dan dokumen bukti pendukung.
- **Riwayat dan Pelacakan Status Pengajuan**:
  - Daftar riwayat seluruh permohonan dan status proses verifikasi.
  - Modul perbaikan/revisi berkas: pemohon dapat mengunggah ulang dokumen baru untuk menggantikan dokumen sebelumnya jika berstatus 「Perlu Revisi」.
  - Fasilitas unduh tanda bukti pencatatan PKWT ber-barcode/SK atau dokumen pengesahan resmi yang telah disetujui.
- **Konsultasi Hubungan Industrial**: Formulir pengiriman pertanyaan regulasi ketenagakerjaan.

#### 5. Autentikasi Pengelola (`/admin/login`)
- **Formulir Login Manual Kredensial Resmi**: Input NIP, Username, atau Email beserta Password.
- **Fitur Keamanan**: Opsi Ingat Saya, tombol Tampilkan/Sembunyikan Kata Sandi, dan validasi formulir langsung.

#### 6. Panel Manajemen Data Layanan (`/admin/dashboard`)
- **Ringkasan Data Layanan**: Statistik total permohonan masuk, rekapitulasi data pendaftaran PKWT (kategori Umum dan Alih Daya), rekapitulasi PP/PKB/LKS, kasus perselisihan aktif, jadwal mediasi, dan konsultasi.
- **Meja Telaah Mediasi & Pengelolaan Kasus Sengketa**: Modul petugas/mediator untuk menelaah berkas laporan sengketa dan dokumen bukti lampiran terunggah, pencatatan jadwal mediasi, pembaruan status penanganan, serta unggah risalah/anjuran.
- **Pengelolaan Berkas Permohonan (PKWT / PP / PKB / LKS)**:
  - Modul verifikasi dokumen pengajuan PKWT, PP, PKB, dan LKS Bipartit.
  - Fitur peninjauan dan pengunduhan berkas persyaratan asli yang diunggah pemohon.
  - Filter data pengajuan berdasarkan sektor bidang usaha dan status verifikasi.
  - Tampilan kolom rincian sektor usaha, nama perusahaan pengguna jasa, dan jenis pekerjaan alih daya.
  - Penetapan status berkas (Diterima, Perlu Revisi, Disetujui/Disahkan) dan pengisian catatan revisi.
  - Pengunggahan dan penerbitan dokumen tanda bukti pencatatan PKWT ber-barcode/SK resmi.
- **Pengelolaan Konsultasi Layanan**: Daftar pertanyaan konsultasi dan pengiriman respons jawaban resmi.
- **Manajemen Akun Pengguna & Petugas**: Pengelolaan akun pemohon dan petugas dinas, tombol tambah akun baru, formulir edit akun petugas (nama, NIP, peran, email, status aktif/nonaktif, serta ubah kata sandi).
- **Pengaturan Kuota Layanan & Hari Kerja**: Konfigurasi batasan kuota antrean harian dan kalender hari kerja operasional.
- **Log Audit Trail Sistem**: Catatan riwayat aktivitas operasional sistem.
- **Fungsi Logout Aman**: Penghentian sesi login pengelola dan pembersihan otorisasi sesi.

## 4. Aturan Bisnis dan Logika Inti

1. Seluruh formulir pengajuan layanan (PKWT, PP, PKB, LKS Bipartit, Pengaduan Mediasi) serta perbaikan revisi berkas menyediakan komponen pengunggah file nyata yang membaca file dari penyimpanan lokal pengguna.
2. Sistem menerima berkas dengan format PDF, DOCX, JPG, dan PNG, serta memvalidasi kesesuaian format saat berkas dipilih.
3. Sistem membaca dan menampilkan metadata nama file asli dan ukuran berkas secara tepat pada antarmuka setelah file dipilih.
4. Pengguna dapat membatalkan, menghapus, atau mengganti berkas yang telah dipilih sebelum menekan tombol submit pengajuan.
5. Berkas yang berhasil diserahkan disimpan ke dalam rekaman data permohonan di server dan dapat diakses/diunduh oleh petugas verifikator pada panel pengelola.
6. Seluruh formulir layanan ketenagakerjaan dan formulir registrasi akun pemohon wajib menyediakan pilihan sektor bidang usaha 「Jasa Penyediaan Tenaga Kerja」 (Alih Daya / Outsourcing) dan 「Umum / Non-Alih Daya」.
7. Apabila sektor yang dipilih pada PKWT adalah 「Jasa Penyediaan Tenaga Kerja」, pemohon wajib mengisi nama perusahaan pengguna jasa dan jenis pekerjaan alih daya.
8. Setiap permohonan layanan yang berhasil dikirimkan akan menghasilkan Nomor Registrasi/Tiket unik untuk pelacakan status mandiri.
9. Berkas permohonan berstatus 「Perlu Revisi」 mengizinkan pemohon untuk mengunggah ulang dokumen pengganti, sedangkan status 「Disetujui/Disahkan」 mengunci dokumen dari segala perubahan.
10. Akses modul Meja Mediasi & Telaah eksklusif berada di dalam panel internal pengelola (`/admin/dashboard`) dan dilarang muncul pada navigasi publik.
11. Pengubahan data akun petugas, hak akses, status keaktifan, dan pembaruan kata sandi petugas hanya dapat dilakukan oleh peran Administrator/Super Admin melalui panel admin.
12. Setiap aktivitas operasional penting (perubahan status berkas, disposisi/jadwal mediasi, pembaruan akun petugas, dan penyesuaian konfigurasi) tercatat otomatis dalam log audit trail sistem.

## 5. Situasi Pengecualian dan Batas Alur

| Skenario | Kondisi | Penanganan Sistem |
| :--- | :--- | :--- |
| Format file tidak didukung | Pengguna memilih file selain format PDF, DOCX, JPG, atau PNG | Sistem menolak file, membatalkan seleksi, dan menampilkan pesan format tidak sesuai |
| Lampiran berkas persyaratan kosong | Pemohon mengirimkan permohonan tanpa melampirkan berkas yang diwajibkan | Sistem memvalidasi kelengkapan, menolak pengiriman, dan menandai kolom unggah yang belum diisi |
| Pembatalan/penghapusan berkas terunggah | Pemohon menekan tombol hapus pada berkas yang telah dipilih | Sistem menghapus berkas dari daftar lampiran sementara dan mengembalikan slot unggah ke kondisi kosong |
| Sektor usaha tidak dipilih | Pemohon tidak memilih sektor bidang usaha pada registrasi atau formulir | Sistem memvalidasi kolom wajib dan memunculkan notifikasi peringatan |
| Data Alih Daya PKWT tidak diisi | Sektor Alih Daya dipilih namun nama perusahaan pengguna atau jenis pekerjaan kosong | Sistem menolak pengiriman dan menandai kolom wajib alih daya yang harus dilengkapi |
| Pencarian nomor tiket/perusahaan tidak ditemukan | Pengguna memasukkan nomor tiket atau nama perusahaan yang tidak terdaftar | Sistem menampilkan pesan data tidak ditemukan tanpa menyajikan data sampel |
| Akses modul internal tanpa login | Pengguna publik membuka URL modul mediasi atau panel admin secara langsung | Sistem menolak akses dan mengalihkan pengguna ke `/admin/login` |
| Kredensial login pengelola tidak valid | NIP/Username/Email atau Password salah pada `/admin/login` | Menolak akses dan menampilkan pesan kegagalan autentikasi |
| Perubahan NIP/Email petugas duplikat | Admin mengubah NIP atau email petugas ke nilai yang telah terdaftar | Sistem menampilkan notifikasi validasi bahwa NIP/Email sudah digunakan |
| Batas kuota layanan harian penuh | Jumlah pengajuan pada tanggal tertentu mencapai batas kuota | Menampilkan pemberitahuan kuota penuh dan mengarahkan ke tanggal kerja berikutnya |

## 6. Kriteria Penerimaan

1. Pemohon dapat memilih file persyaratan langsung dari perangkat lokal (PDF/DOCX/JPG/PNG) pada layanan pendaftaran PKWT, PP, PKB, LKS Bipartit, pengaduan mediasi, serta pengunggahan revisi dokumen.
2. Sistem membaca dan menampilkan informasi nama berkas aktual beserta ukuran file segera setelah file dipilih dari komputer pengguna.
3. Sistem menampilkan status/indikator berhasil unggah dan menyediakan tombol aksi untuk menghapus atau mengganti berkas yang telah dipilih.
4. Berkas persyaratan yang diunggah tersimpan secara utuh pada data permohonan dan dapat diunduh serta ditinjau oleh petugas di panel pengelola (`/admin/dashboard`).
5. Pemohon dapat memilih sektor bidang usaha (Umum vs Jasa Penyediaan Tenaga Kerja / Alih Daya) pada registrasi akun dan formulir layanan, serta mengisi atribut khusus alih daya pada permohonan PKWT.
6. Sistem menerbitkan nomor tiket unik untuk setiap pengajuan layanan dan menyediakan fasilitas pencarian pelacakan status mandiri tanpa komponen tiket demo.
7. Panel admin menyediakan filter sektor usaha dan menyajikan seluruh data pengajuan layanan beserta berkas lampiran yang diunggah pemohon.
8. Administrator dapat memperbarui data akun petugas (nama, NIP, peran, email, status aktif/nonaktif, dan kata sandi baru) melalui formulir edit di panel admin.
9. Bilah navigasi publik dan beranda tidak memuat tautan menuju Meja Mediasi & Telaah, serta rute pengelola hanya dapat diakses setelah autentikasi yang valid.

## 7. Fitur yang Belum Diimplementasikan pada Tahap Ini

1. Integrasi data ketenagakerjaan langsung ke sistem terpusat Kementerian Ketenagakerjaan (SIAPkerja/Wajib Lapor Ketenagakerjaan).
2. Pelaksanaan panggilan video langsung (telekonferensi daring) di dalam platform untuk sidang mediasi.
3. Fitur tanda tangan digital berbasis sertifikat elektronik pihak ketiga (BSrE/instansi sertifikasi eksternal).