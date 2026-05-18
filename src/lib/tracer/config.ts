// LLDIKTI Tracer Study — config-driven field definitions
// All field codes are official and must NOT be renamed.

export type FieldType =
  | "text"
  | "email"
  | "number"
  | "integer"
  | "date"
  | "select"
  | "radio"
  | "checkbox-group"
  | "province"
  | "city"
  | "scale-pair"; // A/B 1-5 pair

export interface Option {
  value: number | string;
  label: string;
}

export interface FieldDef {
  code: string; // e.g. "f8" or "nimhsmsmh"
  label: string;
  type: FieldType;
  options?: Option[];
  required?: boolean;
  // Conditional visibility based on other field values
  showIf?: (values: Record<string, unknown>) => boolean;
  // Conditional requiredness
  requiredIf?: (values: Record<string, unknown>) => boolean;
  placeholder?: string;
  help?: string;
  min?: number;
  max?: number;
  // For scale-pair: aCode + bCode
  pair?: { aCode: string; bCode: string; aLabel?: string; bLabel?: string };
  // For checkbox-group: list of {code, label}
  items?: { code: string; label: string }[];
  // "other" code that becomes required when this field's option matches otherValue
  otherCode?: string;
  otherValue?: number | string;
  // Default value for the field
  defaultValue?: string | number;
}

export interface Section {
  id: string;
  title: string;
  description?: string;
  fields: FieldDef[];
}

const inWorking = (v: Record<string, unknown>) => v.f8 === 1;
const inEntrepreneur = (v: Record<string, unknown>) => v.f8 === 3;
const inWorkOrBiz = (v: Record<string, unknown>) => v.f8 === 1 || v.f8 === 3;
const inStudying = (v: Record<string, unknown>) => v.f8 === 4;

export const F8_OPTIONS: Option[] = [
  { value: 1, label: "Bekerja (full time / part time)" },
  { value: 2, label: "Belum memungkinkan bekerja" },
  { value: 3, label: "Wiraswasta" },
  { value: 4, label: "Melanjutkan Pendidikan" },
  { value: 5, label: "Tidak kerja tetapi sedang mencari kerja" },
];

const F1101_OPTIONS: Option[] = [
  { value: 1, label: "Instansi pemerintah" },
  { value: 2, label: "Organisasi non-profit/LSM" },
  { value: 3, label: "Perusahaan swasta" },
  { value: 4, label: "Wiraswasta/perusahaan sendiri" },
  { value: 6, label: "BUMN/BUMD" },
  { value: 7, label: "Institusi/Organisasi Multilateral" },
  { value: 5, label: "Lainnya" },
];

const F1201_OPTIONS: Option[] = [
  { value: 1, label: "Biaya Sendiri/Keluarga" },
  { value: 2, label: "Beasiswa ADIK" },
  { value: 3, label: "Beasiswa BIDIKMISI" },
  { value: 4, label: "Beasiswa PPA" },
  { value: 5, label: "Beasiswa AFIRMASI" },
  { value: 6, label: "Beasiswa Perusahaan/Swasta" },
  { value: 7, label: "Lainnya" },
];

const F5D_OPTIONS: Option[] = [
  { value: 1, label: "Lokal/Wilayah/Wiraswasta tidak berbadan hukum" },
  { value: 2, label: "Nasional/Wiraswasta berbadan hukum" },
  { value: 3, label: "Multinasional/Internasional" },
];

const F18A_OPTIONS: Option[] = [
  { value: 1, label: "Biaya Sendiri/Keluarga" },
  { value: 2, label: "Beasiswa" },
  { value: 3, label: "Lainnya" },
];

const F14_OPTIONS: Option[] = [
  { value: 1, label: "Sangat Erat" },
  { value: 2, label: "Erat" },
  { value: 3, label: "Cukup Erat" },
  { value: 4, label: "Kurang Erat" },
  { value: 5, label: "Tidak Sama Sekali" },
];

const F15_OPTIONS: Option[] = [
  { value: 1, label: "Setingkat Lebih Tinggi" },
  { value: 2, label: "Tingkat yang Sama" },
  { value: 3, label: "Setingkat Lebih Rendah" },
  { value: 4, label: "Tidak Perlu Pendidikan Tinggi" },
];

const SCALE_5: Option[] = [
  { value: 1, label: "1" },
  { value: 2, label: "2" },
  { value: 3, label: "3" },
  { value: 4, label: "4" },
  { value: 5, label: "5" },
];

const F1001_OPTIONS: Option[] = [
  { value: 1, label: "Tidak" },
  { value: 2, label: "Tidak, tapi sedang menunggu hasil lamaran" },
  { value: 3, label: "Ya, akan mulai bekerja dalam 2 minggu ke depan" },
  { value: 4, label: "Ya, tapi belum pasti akan bekerja dalam 2 minggu ke depan" },
  { value: 5, label: "Lainnya" },
];

const F301_OPTIONS: Option[] = [
  { value: 1, label: "Sebelum lulus (sebutkan jumlah bulan)" },
  { value: 2, label: "Sesudah lulus (sebutkan jumlah bulan)" },
  { value: 3, label: "Saya tidak mencari kerja" },
];

const SECTIONS: Section[] = [
  {
    id: "identity",
    title: "Identitas",
    description: "Data dasar alumni",
    fields: [
      { code: "Kode Pt", label: "Kode PT", type: "text", required: true, defaultValue: "113101" },
      { code: "Kode Prodi", label: "Kode Prodi", type: "select", required: true, options: [
        { value: "13261", label: "13261 - S1 Administrasi Rumah Sakit" },
        { value: "15401", label: "15401 - Kebidanan" },
      ]},
      { code: "Nomor Mhs", label: "NIM (Nomor Mahasiswa)", type: "text", required: true },
      { code: "Nama", label: "Nama Lengkap", type: "text", required: true },
      { code: "Hp", label: "Nomor Telepon/HP", type: "text", required: true },
      { code: "Email", label: "Alamat Email", type: "email", required: true },
      { code: "Tahun Lulus", label: "Tahun Lulus", type: "integer", required: true, min: 1980, max: 2100 },
      { code: "NIK", label: "NIK", type: "text", required: true },
      { code: "NPWP", label: "NPWP", type: "text" },
    ],
  },
  {
    id: "status",
    title: "Status Saat Ini",
    description: "Pilih status yang paling sesuai",
    fields: [
      { code: "f8", label: "Status Anda saat ini", type: "radio", options: F8_OPTIONS, required: true },
    ],
  },
  {
    id: "work",
    title: "Pekerjaan / Wiraswasta",
    description: "Diisi jika Anda bekerja atau berwiraswasta",
    fields: [
      {
        code: "f502",
        label: "Berapa bulan setelah lulus mendapatkan pekerjaan / memulai wiraswasta?",
        type: "integer",
        showIf: inWorkOrBiz,
        requiredIf: inWorkOrBiz,
        min: 0,
        max: 120,
      },
      {
        code: "f505",
        label: "Rata-rata pendapatan per bulan (Rupiah)",
        type: "integer",
        showIf: inWorkOrBiz,
        requiredIf: inWorkOrBiz,
        min: 0,
      },
      { code: "f5a1", label: "Provinsi tempat bekerja", type: "province", showIf: inWorkOrBiz, requiredIf: inWorkOrBiz },
      { code: "f5a2", label: "Kota/Kabupaten tempat bekerja", type: "city", showIf: inWorkOrBiz, requiredIf: inWorkOrBiz },
      {
        code: "f1101",
        label: "Jenis perusahaan/instansi/institusi tempat bekerja",
        type: "select",
        options: F1101_OPTIONS,
        showIf: inWorking,
        requiredIf: inWorking,
        otherCode: "f1102",
        otherValue: 5,
      },
      {
        code: "f1102",
        label: "Sebutkan jenis perusahaan/instansi (Lainnya)",
        type: "text",
        showIf: (v) => inWorking(v) && v.f1101 === 5,
        requiredIf: (v) => inWorking(v) && v.f1101 === 5,
      },
      { code: "f5b", label: "Nama perusahaan/kantor", type: "text", showIf: inWorking, requiredIf: inWorking },
      { code: "f5c", label: "Posisi/jabatan (wiraswasta)", type: "text", showIf: inEntrepreneur, requiredIf: inEntrepreneur },
      {
        code: "f5d",
        label: "Tingkat tempat kerja",
        type: "select",
        options: F5D_OPTIONS,
        showIf: inWorkOrBiz,
        requiredIf: inWorkOrBiz,
      },
    ],
  },
  {
    id: "study",
    title: "Studi Lanjut",
    description: "Diisi jika Anda melanjutkan pendidikan",
    fields: [
      { code: "f18a", label: "Sumber biaya studi lanjut", type: "select", options: F18A_OPTIONS, showIf: inStudying, requiredIf: inStudying },
      { code: "f18b", label: "Perguruan Tinggi", type: "text", showIf: inStudying, requiredIf: inStudying },
      { code: "f18c", label: "Program Studi", type: "text", showIf: inStudying, requiredIf: inStudying },
      { code: "f18d", label: "Tanggal Masuk", type: "date", showIf: inStudying, requiredIf: inStudying },
    ],
  },
  {
    id: "funding",
    title: "Sumber Dana Kuliah",
    fields: [
      {
        code: "f1201",
        label: "Sumber dana pembiayaan kuliah",
        type: "select",
        options: F1201_OPTIONS,
        required: true,
        otherCode: "f1202",
        otherValue: 7,
      },
      {
        code: "f1202",
        label: "Sebutkan sumber dana (Lainnya)",
        type: "text",
        showIf: (v) => v.f1201 === 7,
        requiredIf: (v) => v.f1201 === 7,
      },
    ],
  },
  {
    id: "relevance",
    title: "Relevansi Pendidikan",
    description: "Diisi jika Anda bekerja",
    fields: [
      { code: "f14", label: "Eratnya hubungan bidang studi dengan pekerjaan", type: "radio", options: F14_OPTIONS, showIf: inWorking, requiredIf: inWorking },
      { code: "f15", label: "Tingkat pendidikan paling sesuai untuk pekerjaan", type: "radio", options: F15_OPTIONS, showIf: inWorking, requiredIf: inWorking },
    ],
  },
  {
    id: "competence",
    title: "Kompetensi (A: dikuasai saat lulus, B: diperlukan dalam pekerjaan)",
    fields: [
      { code: "_f176_etika", label: "Etika", type: "scale-pair", pair: { aCode: "f1761", bCode: "f1762" } },
      { code: "_f176_bidang", label: "Keahlian berdasarkan bidang ilmu", type: "scale-pair", pair: { aCode: "f1763", bCode: "f1764" } },
      { code: "_f176_inggris", label: "Bahasa Inggris", type: "scale-pair", pair: { aCode: "f1765", bCode: "f1766" } },
      { code: "_f176_ti", label: "Penggunaan Teknologi Informasi", type: "scale-pair", pair: { aCode: "f1767", bCode: "f1768" } },
      { code: "_f176_komunikasi", label: "Komunikasi", type: "scale-pair", pair: { aCode: "f1769", bCode: "f1770" } },
      { code: "_f176_tim", label: "Kerja sama tim", type: "scale-pair", pair: { aCode: "f1771", bCode: "f1772" } },
      { code: "_f176_pengembangan", label: "Pengembangan diri", type: "scale-pair", pair: { aCode: "f1773", bCode: "f1774" } },
    ],
  },
  {
    id: "method",
    title: "Penekanan Metode Pembelajaran (1: Sangat Besar — 5: Tidak Sama Sekali)",
    fields: [
      { code: "f21", label: "Perkuliahan", type: "radio", options: SCALE_5 },
      { code: "f22", label: "Demonstrasi", type: "radio", options: SCALE_5 },
      { code: "f23", label: "Partisipasi dalam proyek riset", type: "radio", options: SCALE_5 },
      { code: "f24", label: "Magang", type: "radio", options: SCALE_5 },
      { code: "f25", label: "Praktikum", type: "radio", options: SCALE_5 },
      { code: "f26", label: "Kerja Lapangan", type: "radio", options: SCALE_5 },
      { code: "f27", label: "Diskusi", type: "radio", options: SCALE_5 },
    ],
  },
  {
    id: "search",
    title: "Pencarian Kerja",
    fields: [
      { code: "f301", label: "Kapan Anda mulai mencari pekerjaan?", type: "radio", options: F301_OPTIONS },
      { code: "f302", label: "Bulan sebelum lulus", type: "integer", showIf: (v) => v.f301 === 1, requiredIf: (v) => v.f301 === 1, min: 0 },
      { code: "f303", label: "Bulan sesudah lulus", type: "integer", showIf: (v) => v.f301 === 2, requiredIf: (v) => v.f301 === 2, min: 0 },
      {
        code: "_f4_methods",
        label: "Bagaimana Anda mencari pekerjaan? (boleh lebih dari satu)",
        type: "checkbox-group",
        items: [
          { code: "f401", label: "Iklan koran/majalah/brosur" },
          { code: "f402", label: "Melamar tanpa mengetahui lowongan" },
          { code: "f403", label: "Bursa/pameran kerja" },
          { code: "f404", label: "Internet/iklan online/milis" },
          { code: "f405", label: "Dihubungi perusahaan" },
          { code: "f406", label: "Menghubungi Kemenakertrans" },
          { code: "f407", label: "Agen tenaga kerja swasta" },
          { code: "f408", label: "Pusat karir fakultas/universitas" },
          { code: "f409", label: "Kantor kemahasiswaan/alumni" },
          { code: "f410", label: "Jejaring sejak masih kuliah" },
          { code: "f411", label: "Relasi (dosen, keluarga, teman)" },
          { code: "f412", label: "Membangun bisnis sendiri" },
          { code: "f413", label: "Penempatan kerja/magang" },
          { code: "f414", label: "Tempat kerja semasa kuliah" },
          { code: "f415", label: "Lainnya" },
        ],
      },
      { code: "f416", label: "Sebutkan cara pencarian kerja lainnya", type: "text", showIf: (v) => v.f415 === 1, requiredIf: (v) => v.f415 === 1 },
      { code: "f6", label: "Jumlah perusahaan yang dilamar", type: "integer", min: 0 },
      { code: "f7", label: "Jumlah perusahaan yang merespons", type: "integer", min: 0 },
      { code: "f7a", label: "Jumlah perusahaan yang mengundang wawancara", type: "integer", min: 0 },
      { code: "f1001", label: "Apakah aktif mencari pekerjaan dalam 4 minggu terakhir?", type: "radio", options: F1001_OPTIONS, otherCode: "f1002", otherValue: 5 },
      { code: "f1002", label: "Sebutkan (Lainnya)", type: "text", showIf: (v) => v.f1001 === 5, requiredIf: (v) => v.f1001 === 5 },
    ],
  },
  {
    id: "mismatch",
    title: "Alasan Pekerjaan Tidak Sesuai Pendidikan (boleh lebih dari satu)",
    fields: [
      {
        code: "_f16",
        label: "Alasan",
        type: "checkbox-group",
        items: [
          { code: "f1601", label: "Pekerjaan saya sudah sesuai pendidikan" },
          { code: "f1602", label: "Belum mendapat pekerjaan yang lebih sesuai" },
          { code: "f1603", label: "Prospek karir lebih baik" },
          { code: "f1604", label: "Lebih suka di area pekerjaan yang berbeda" },
          { code: "f1605", label: "Dipromosikan ke posisi yang kurang berhubungan" },
          { code: "f1606", label: "Pendapatan lebih tinggi" },
          { code: "f1607", label: "Lebih aman/terjamin" },
          { code: "f1608", label: "Lebih menarik" },
          { code: "f1609", label: "Memungkinkan pekerjaan tambahan/jadwal fleksibel" },
          { code: "f1610", label: "Lokasi lebih dekat dari rumah" },
          { code: "f1611", label: "Lebih menjamin kebutuhan keluarga" },
          { code: "f1612", label: "Awal karir, harus terima yang ada" },
          { code: "f1613", label: "Lainnya" },
        ],
      },
      { code: "f1614", label: "Sebutkan alasan lainnya", type: "text", showIf: (v) => v.f1613 === 1, requiredIf: (v) => v.f1613 === 1 },
    ],
  },
];

export const TRACER_SECTIONS = SECTIONS;

// Flat list of all official field codes (for export ordering when no template is loaded)
export function getAllFieldCodes(): string[] {
  const codes: string[] = [];
  for (const s of SECTIONS) {
    for (const f of s.fields) {
      if (f.type === "scale-pair" && f.pair) {
        codes.push(f.pair.aCode, f.pair.bCode);
      } else if (f.type === "checkbox-group" && f.items) {
        for (const it of f.items) codes.push(it.code);
      } else if (!f.code.startsWith("_")) {
        codes.push(f.code);
      }
    }
  }
  return codes;
}

// Returns visible (after conditional logic) field codes only
export function isFieldVisible(field: FieldDef, values: Record<string, unknown>): boolean {
  return field.showIf ? field.showIf(values) : true;
}

export function isFieldRequired(field: FieldDef, values: Record<string, unknown>): boolean {
  if (field.requiredIf) return field.requiredIf(values);
  return !!field.required;
}
