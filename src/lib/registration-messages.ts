"use client";

import { getJsonSetting } from "@/lib/services/settings-store";

/** Teks pesan alur pendaftaran akun yang dapat diedit administrator
 *  (Admin → Pengaturan website, tersimpan di site_settings.data.registrationMessages). */
export interface RegistrationMessages {
  /** Pesan pembuka pada halaman registrasi. */
  intro: string;
  /** Pesan sukses setelah akun dibuat lewat email & kata sandi. */
  successEmail: string;
  /** Pesan sukses setelah akun dibuat lewat Google Login. */
  successGoogle: string;
  /** Pesan status menunggu persetujuan pada halaman akun pengguna. */
  pending: string;
}

export const DEFAULT_REGISTRATION_MESSAGES: RegistrationMessages = {
  intro: "Hanya identitas yang tercatat di database induk sekolah yang dapat dibuatkan akun. Setelah terverifikasi, akun Anda berstatus Viewer sampai disetujui sekolah.",
  successEmail: "Periksa kotak masuk email Anda lalu klik tautan verifikasi. Setelah terverifikasi, Anda dapat login sebagai Viewer sambil menunggu persetujuan sekolah.",
  successGoogle: "Profil akun Anda telah dibuat dan menunggu persetujuan sekolah. Anda dapat langsung login sebagai Viewer.",
  pending: "Akun Anda sedang menunggu persetujuan sekolah. Anda dapat membuka halaman publik dan halaman status ini sebagai Viewer. Dashboard khusus akan terbuka setelah disetujui sekolah.",
};

const clean = (v: unknown, fallback: string): string => {
  const s = typeof v === "string" ? v.trim() : "";
  return s ? s.slice(0, 1000) : fallback;
};

/** Ambil pesan registrasi dari pengaturan situs; nilai kosong memakai teks bawaan. */
export async function fetchRegistrationMessages(): Promise<RegistrationMessages> {
  try {
    const { data } = await getJsonSetting<{ registrationMessages?: Partial<RegistrationMessages> }>("site_settings");
    const reg = (data.registrationMessages ?? {}) as Partial<RegistrationMessages>;
    return {
      intro: clean(reg.intro, DEFAULT_REGISTRATION_MESSAGES.intro),
      successEmail: clean(reg.successEmail, DEFAULT_REGISTRATION_MESSAGES.successEmail),
      successGoogle: clean(reg.successGoogle, DEFAULT_REGISTRATION_MESSAGES.successGoogle),
      pending: clean(reg.pending, DEFAULT_REGISTRATION_MESSAGES.pending),
    };
  } catch {
    return { ...DEFAULT_REGISTRATION_MESSAGES };
  }
}
