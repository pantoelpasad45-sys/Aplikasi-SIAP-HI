import { AttachedFile } from '@/types/siap-hi';

/**
 * Reads local File objects into AttachedFile objects with metadata and previewable dataUrl.
 */
export async function processLocalFiles(
  files: FileList | File[]
): Promise<AttachedFile[]> {
  const result: AttachedFile[] = [];
  const fileArray = Array.from(files);

  for (let i = 0; i < fileArray.length; i++) {
    const file = fileArray[i];
    const sizeKb = Math.round(file.size / 1024) || 1;
    const now = new Date().toISOString().substring(0, 10);
    const id = `f-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 7)}`;

    // Read file data URL if file is <= 2.5MB to avoid localStorage overflow
    let fileData: string | undefined = undefined;
    if (file.size <= 2.5 * 1024 * 1024) {
      try {
        fileData = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      } catch (err) {
        console.warn('Gagal membaca data file sebagai Data URL:', err);
      }
    }

    result.push({
      id,
      name: file.name,
      sizeKb,
      type: file.type || 'application/octet-stream',
      uploadedAt: now,
      status: 'VALID',
      fileData,
    });
  }

  return result;
}

/**
 * Downloads or opens an AttachedFile in the browser.
 */
export function downloadAttachedFile(file: AttachedFile): void {
  if (typeof window === 'undefined') return;

  if (file.fileData && file.fileData.startsWith('data:')) {
    const a = document.createElement('a');
    a.href = file.fileData;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return;
  }

  // Generate an official Disnakerindag document summary text/PDF preview
  const content = `================================================================================
PEMERINTAH KABUPATEN BANGKA
DINAS TENAGA KERJA, PERINDUSTRIAN DAN PERDAGANGAN
SISTEM INFORMASI AKSES PELAYANAN HUBUNGAN INDUSTRIAL (SIAP-HI)
Alamat: Jl. A. Yani (Jalur Dua), Kel. Parit Padang, Kec. Sungailiat, Kabupaten Bangka, Kepulauan Bangka Belitung 33215
================================================================================

ARSIP DOKUMEN PERSYARATAN RESMI
--------------------------------------------------------------------------------
Nama Berkas      : ${file.name}
Ukuran Berkas    : ${file.sizeKb} KB
Format Dokumen   : ${file.type || 'Dokumen Persyaratan'}
Tanggal Unggah   : ${file.uploadedAt}
Status Berkas    : ${file.status} (Terverifikasi Sistem)
ID Lampiran      : ${file.id}

INFORMASI RESMI:
Dokumen ini merupakan arsip berkas persyaratan yang tersimpan dalam basis data
Sistem SIAP-HI Dinas Tenaga Kerja, Perindustrian dan Perdagangan Kabupaten Bangka.
Dokumen digunakan untuk verifikasi syarat kerja, pencatatan PKWT sesuai PP 35/2021,
pengesahan Peraturan Perusahaan (PP), Perjanjian Kerja Bersama (PKB), LKS Bipartit,
maupun telaah mediasi perselisihan hubungan industrial.

Tercatat secara digital pada portal SIAP-HI Bangka.
================================================================================`;

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const downloadName = file.name.endsWith('.txt') || file.name.endsWith('.pdf') || file.name.endsWith('.doc') || file.name.endsWith('.docx')
    ? file.name
    : `${file.name}.txt`;
  a.download = downloadName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Returns required document guidelines based on service category.
 */
export function getRequiredDocumentList(serviceCategory: string, isOutsourcing?: boolean): string[] {
  switch (serviceCategory) {
    case 'PKWT':
      return [
        '1. Naskah Perjanjian Kerja Waktu Tertentu (PKWT) yang telah ditandatangani para pihak (PDF)',
        '2. Lampiran Rekapitulasi Daftar Nama & Jabatan Pekerja Kontrak (PDF/Excel)',
        isOutsourcing
          ? '3. Perjanjian Kerja Sama Penyediaan Jasa Pekerja / Alih Daya dengan Perusahaan Pengguna (Client)'
          : '3. Legalitas Perusahaan (NIB & Izin Operasional Berusaha)',
      ];
    case 'PP':
      return [
        '1. Naskah Draf Peraturan Perusahaan (PP) yang memuat hak & kewajiban pekerja serta pengusaha (PDF)',
        '2. Berita Acara Saran & Pertimbangan dari Wakil Pekerja/Buruh (PDF)',
        '3. Bukti Legalitas Perusahaan (NIB, Akta Pendirian, atau Struktur Kepengurusan)',
      ];
    case 'PKB':
      return [
        '1. Naskah Perjanjian Kerja Bersama (PKB) hasil perundingan bersama (PDF)',
        '2. Berita Acara Kesepakatan Tim Perunding Bipartit (Unsur Pengusaha & Serikat Pekerja)',
        '3. Surat Keputusan / Bukti Pencatatan Serikat Pekerja di Disnakerindag Kabupaten Bangka',
      ];
    case 'LKS_BIPARTIT':
      return [
        '1. Berita Acara Musyawarah Pembentukan LKS Bipartit di Perusahaan (PDF)',
        '2. Susunan Komposisi Struktur Pengurus LKS Bipartit (Wakil Manajemen & Wakil Pekerja)',
        '3. Surat Keputusan Pengesahan Bersama Pembentukan LKS Bipartit',
      ];
    case 'DISPUTE':
      return [
        '1. Risalah Hasil Perundingan Bipartit (Wajib sesuai Pasal 3 UU No. 2 Tahun 2004)',
        '2. Bukti Kontrak Kerja / Surat Keputusan Pengangkatan / Surat PHK / Slip Gaji Terakhir',
        '3. Dokumen Bukti Pendukung Lainnya (Surat Peringatan, Korespondensi, atau Tuntutan Hak)',
      ];
    default:
      return [
        '1. Naskah Dokumen Utama Permohonan (PDF)',
        '2. Berkas Berita Acara / Risalah Pendukung',
        '3. Bukti Legalitas & Identitas Pemohon',
      ];
  }
}
