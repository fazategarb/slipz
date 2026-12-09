---
name: slipz-development
description: >-
  Standard development workflows, UI conventions, state management, printing layouts,
  and routing guidelines for the frontend application (slipz) built with Vite, React 19,
  TypeScript, Tailwind CSS v4, and TanStack Query.
---

# Panduan Pengembangan Frontend `slipz`

Repo `slipz` merupakan antarmuka web (frontend) untuk Aplikasi Slip Gaji & Tunkin Kedinasan yang dibangun dengan **Vite 8**, **React 19**, **TypeScript 5.7+**, dan **Tailwind CSS v4**.

---

## 1. Spesifikasi Tech Stack & Library

- **Framework & Bundler**: Vite 8 + React 19 + TypeScript 5.7+
- **Styling**: Tailwind CSS v4 via `@tailwindcss/vite` (menggunakan `@import "tailwindcss";` di `src/index.css`)
- **Routing**: React Router v7 (`react-router-dom`)
- **Server State & Data Fetching**: `@tanstack/react-query` v5 + `axios`
- **Ikonografi**: `lucide-react`
- **Olah Data Excel**: `xlsx` (browser preview) dan Axios Blob download

---

## 2. Struktur Direktori Lengkap

```text
src/
├── main.tsx
├── App.tsx                       # Router, QueryClientProvider, AuthProvider
├── index.css                     # Tailwind v4 import & print utilities (@media print)
├── types/
│   └── index.ts                  # Type-safe definisi entitas (User, Personel, SlipData, dll.)
├── api/
│   ├── client.ts                 # Axios instance (Bearer token interceptor & 401 redirect)
│   ├── auth.api.ts               # login, getMe, refresh
│   ├── personel.api.ts           # CRUD master personel
│   ├── potongan.api.ts           # CRUD master potongan (Gaji & Tunkin)
│   ├── periode.api.ts            # Kelola periode bulanan
│   ├── gaji.api.ts               # Download template (blob), preview Excel, import batch
│   ├── tunkin.api.ts             # Download template (blob), preview Excel, import batch
│   ├── laporan.api.ts            # Fetch data cetak slip & rekap potongan (blob export)
│   └── settings.api.ts           # Kop instansi & manajemen akun pengguna
├── constants/
│   └── personel.ts               # Urutan hierarki Pangkat TNI/PNS & Korp dropdown
├── contexts/
│   └── AuthContext.tsx           # State user, role, token, login, logout, refreshSession, 24h tracking
├── utils/
│   ├── alert.ts                  # Wrapper SweetAlert2 terpusat (konfirmasi, toast, error, kredensial)
│   └── slipFormat.ts             # Format akuntansi slip (Rp -, Rp (xxx)) & pengelompokan potongan
├── components/
│   ├── auth/
│   │   └── SessionTimeoutWatcher.tsx # Pengawas idle 30 menit (countdown 20 dtk) & batas 24 jam
│   ├── layout/
│   │   ├── AppLayout.tsx         # Sidebar responsif berbasis role, Topbar info
│   │   └── ProtectedRoute.tsx    # Route guard multi-role (ADMIN, JURU_BAYAR, PERSONEL)
│   ├── excel/
│   │   ├── ExcelUploadModal.tsx  # Modal dropzone file, tabel preview & status validasi gaji/tunkin
│   │   └── PersonelUploadModal.tsx # Modal upload massal Master Personel (BARU/UPDATE/SAMA/ERROR)
│   └── print/
│       ├── SlipGajiPrint.tsx     # Template lembar Slip Gaji resmi A4/A5
│       ├── SlipTunkinPrint.tsx   # Template lembar Slip Tunkin resmi A4/A5
│       ├── SlipGabunganPrint.tsx # Template lembar Slip Gabungan (Gaji + Tunkin) 1 Lembar
│       ├── RekapPotonganPrint.tsx# Template lembar rekapitulasi potongan per vendor
│       └── RekapGabunganPrint.tsx# Template lembar rekapitulasi penggajian gabungan se-Satker
└── pages/
    ├── auth/Login.tsx            # Halaman masuk sistem
    ├── dashboard/Dashboard.tsx   # KPI cards, periode aktif, dan shortcut alur kerja
    ├── personel/PersonelList.tsx # Tabel personel, pencarian, dan aktivasi akun login
    ├── potongan/PotonganList.tsx # Master jenis potongan dinamis (Gaji & Tunkin)
    ├── periode/PeriodeList.tsx   # Buka periode baru & kunci periode
    ├── gaji/GajiManagement.tsx   # Rekapitulasi gaji bulanan, download template prefill, upload Excel, input manual
    ├── tunkin/TunkinManagement.tsx # Rekapitulasi tunkin bulanan, download template prefill, upload Excel, input manual
    ├── laporan/CetakSlip.tsx     # Cetak lembar slip satuan & massal (Gabungan, Gaji, Tunkin)
    ├── laporan/CetakRekapPotongan.tsx # Laporan rekap potongan per vendor (Print & Excel)
    ├── laporan/CetakRekapGabungan.tsx # Laporan rekap penggajian gabungan Satker (Print & Excel)
    ├── settings/InstansiSettings.tsx  # Konfigurasi Kop dinas & Pejabat penandatangan
    └── personel-portal/SlipSaya.tsx   # Portal mandiri personel untuk cek & cetak slip pribadi (Gabungan/Gaji/Tunkin)
```

---

## 3. Aturan Teknis Penting

### A. Konvensi `verbatimModuleSyntax: true`
Proyek menggunakan TypeScript `verbatimModuleSyntax: true`. Setiap import yang hanya berupa type/interface **wajib** menggunakan sintaks `import type`:
```typescript
import type { Personel, SlipData, Role } from '../types';
```

### B. Pola Unduh File Biner (Excel / Blob)
Untuk menghindari error `401 Unauthorized` pada endpoint unduhan file, **jangan gunakan** `window.open('/api/...')` secara langsung. Gunakan pattern Axios blob:
```typescript
const res = await api.get('/penggajian-gaji/template', { responseType: 'blob' });
const blob = new Blob([res.data], {
  type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
});
const url = window.URL.createObjectURL(blob);
const link = document.createElement('a');
link.href = url;
link.setAttribute('download', 'nama_file.xlsx');
document.body.appendChild(link);
link.click();
link.remove();
window.URL.revokeObjectURL(url);
```

### C. Styling Cetak Resmi Kedinasan
- `.no-print`: Disembunyikan saat dialog cetak browser aktif (`@media print`).
- `.print-page`: Memaksa pemisah halaman antar personel (`page-break-after: always`).
- Format lembar cetak telah distandarisasi mencakup: Kop Surat resmi, biodata personel, rincian penghasilan kotor, rincian item potongan, penerimaan bersih, terbilang rupiah, dan blok tanda tangan resmi.

### D. Standar Color Palette 60-30-10
Aplikasi menerapkan aturan desain rasio warna 60-30-10:
- **60% Primary (Putih)**: Background utama canvas, panel, kartu, tabel, dan sidebar light modern (`bg-white`, `border-slate-200`, `bg-slate-50`).
- **30% Secondary (Emerald)**: Identitas jenama, navigasi aktif, header, tombol aksi utama ("Tambah Data", "Simpan", "Download Template", "Cetak"), dan status aktif (`emerald-600`, `emerald-700`, `emerald-50`).
- **10% Loud (Orange/Yellow)**: Pemicu aksi berisiko/krusial ("Upload Excel", "Kunci Periode", badge "DRAFT", warning confirmation icons SweetAlert) menggunakan `amber-500`, `orange-500`, `amber-100/800`.

### E. Standar Konfirmasi Aksi (Pencegahan Ke-pencet via SweetAlert2)
Seluruh tombol aksi destruktif atau mutasi penting **wajib** menggunakan utilitas `src/utils/alert.ts`:
- `confirmDestructive(...)`: Untuk hapus data atau kunci periode penggajian.
- `confirmAction(...)`: Untuk buka periode baru, import batch Excel, atau logout.
- `showSuccess(...)`, `showError(...)`, `showToast(...)`: Untuk feedback status eksekusi.
- `showCredentials(...)`: Menampilkan kredensial akun baru untuk personel.
*Dilarang keras menggunakan native `window.alert()` atau `window.confirm()`.*

### F. Manajemen Sesi & Dropdown Hierarki Pangkat/Korp
- **Session & Idle Timeout**: `AuthContext` + `SessionTimeoutWatcher` memberlakukan auto-logout jika tidak ada aktivitas login selama 1 hari (24 jam) serta popup konfirmasi idle setelah 30 menit dengan hitung mundur 20 detik.
- **Dropdown Personel**: Pangkat diurutkan dari `Kolonel` s/d `Prada` diikuti `PNS IV/e` s/d `PNS II/a` (tanpa `Mayor`), sedangkan Korp menyediakan `-` (untuk PNS) diikuti `Inf`, `Arm`, `Arh`, `Cpl`, `Cba`, `Cke`, `Chk`, `Ckm`, `Cku`, `Caj`.

---

## 4. Perintah Pengembangan Utama

```bash
# Menjalankan server development (Port 3000, proxy /api ke port 4000)
npm run dev

# Memeriksa type TypeScript dan build untuk produksi
npm run build

# Menjalankan linter
npm run lint

# Pratinjau hasil build produksi
npm run preview
```
