import { useEffect, useRef } from 'react';
import { DATA_REFRESH_EVENT } from '@/services/storage';

/**
 * Menjalankan ulang pemuat data setiap cache layanan diperbarui dari server
 * (realtime Supabase atau saat tab kembali aktif), sehingga daftar pada
 * dasbor petugas selalu menampilkan pengajuan terbaru tanpa perlu reload.
 */
export function useDataRefresh(callback: () => void): void {
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    const handler = () => callbackRef.current();
    window.addEventListener(DATA_REFRESH_EVENT, handler);
    return () => window.removeEventListener(DATA_REFRESH_EVENT, handler);
  }, []);
}
