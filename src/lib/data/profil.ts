import { SITE } from "@/lib/site";

export const VISI = SITE.visi;

export const MISI = [
  "Menyelenggarakan pendidikan berkualitas berlandaskan nilai religius dan pendidikan karakter.",
  "Meningkatkan prestasi akademik dan nonakademik siswa secara berkelanjutan.",
  "Membudayakan hidup sehat, kedisiplinan, dan lingkungan sekolah yang bersih.",
  "Menumbuhkan kreativitas, inovasi, dan semangat kompetitif siswa.",
  "Mengembangkan kompetensi guru, tenaga kependidikan, dan keterlibatan orang tua.",
  "Memanfaatkan teknologi secara adaptif untuk menunjang pembelajaran.",
];

export const TUJUAN_PENDIDIKAN = [
  "Siswa beriman, bertakwa kepada Tuhan Yang Maha Esa, dan berakhlak mulia.",
  "Siswa berpikir kritis, kreatif, dan mampu menyelesaikan masalah.",
  "Siswa menguasai ilmu pengetahuan dan teknologi sebagai bekal bersaing.",
  "Siswa berprestasi dalam akademik maupun nonakademik.",
  "Siswa disiplin, bertanggung jawab, dan berbudaya hidup sehat.",
  "Siswa memiliki jiwa sosial, gotong royong, dan peduli lingkungan.",
  "Siswa siap melanjutkan pendidikan ke jenjang berikutnya.",
];

export const SEJARAH = `
<p>SMP Empat Lima 3 Kedungpring adalah Sekolah Menengah Pertama di Majenang, Kecamatan Kedungpring, Kabupaten Lamongan, Jawa Timur.
Sekolah ini berada di bawah naungan <strong>Yayasan Pendidikan dan Sosial Al-Ma'arif Nurul Huda Majenang</strong>, sebuah lembaga pendidikan
yang berkomitmen memajukan pendidikan berlandaskan nilai religius.</p>
<p><em>Catatan: rincian historis (tahun berdiri, narasi perjalanan, dan data-data resmi) belum diisi administrator dan akan dilengkapi melalui dashboard.
Kami tidak mencantumkan angka atau fakta yang belum dapat diverifikasi.</em></p>
`.trim();

export const IDENTITAS = [
  { label: "Nama Sekolah", value: SITE.name },
  { label: "Jenjang", value: "Sekolah Menengah Pertama (SMP)" },
  { label: "Nama Yayasan", value: SITE.foundation },
  { label: "Kepala Sekolah", value: SITE.principal },
  { label: "NPSN", value: "[diisi administrator]" },
  { label: "Akreditasi", value: "[diisi administrator]" },
  { label: "Kurikulum", value: "Kurikulum Merdeka" },
  { label: "Kelurahan/Desa", value: SITE.address.kelurahan },
  { label: "Kecamatan", value: SITE.address.kecamatan },
  { label: "Kabupaten", value: SITE.address.kota },
  { label: "Provinsi", value: SITE.address.provinsi },
  { label: "Negara", value: "Indonesia" },
];

export const STRUKTUR_ORGANISASI = [
  { label: "Kepala Sekolah", nama: SITE.principal, children: ["Waka Kurikulum", "Waka Kesiswaan", "Waka Sarana & Prasarana", "Tata Usaha"] },
];
