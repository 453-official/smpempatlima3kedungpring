/** Notifikasi popup untuk semua akun login (diatur Super Administrator). */
export interface GlobalNotice {
  enabled: boolean;
  title: string;
  body: string;
  /** Berubah setiap isi notifikasi disimpan ulang — kunci penutup di browser pengguna. */
  updatedAt: string;
}

export const DEFAULT_GLOBAL_NOTICE: GlobalNotice = { enabled: false, title: "", body: "", updatedAt: "" };

export function noticeStorageKey(notice: GlobalNotice): string {
  const stamp = notice.updatedAt || `${notice.title}|${notice.body}`;
  return `smp453.notice.dismissed:${stamp}`;
}
