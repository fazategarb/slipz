# SLIPZ — Frontend Aplikasi Slip Gaji & Tunjangan Kinerja

Antarmuka web (**Frontend**) untuk Aplikasi Slip Gaji & Tunjangan Kinerja Kedinasan (**SLIPZ APP**), dibangun dengan **Vite 8**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **TanStack React Query v5**, dan **SweetAlert2**.

---

## 1. Prasyarat Sistem

1. **Node.js (Versi LTS: v20.x atau v22.x)**
   - Unduh dari [https://nodejs.org/](https://nodejs.org/), instal dengan opsi *"Add to PATH"* aktif, lalu verifikasi di terminal:
     ```bash
     node -v
     npm -v
     ```
2. **Backend Service (`slipzdb`) sudah aktif**:
   - Pastikan server backend `slipzdb` sudah berjalan secara lokal di `http://localhost:4000/api` (lihat panduan pada `../slipzdb/README.md`) **atau** Anda memiliki URL backend produksi yang aktif.

---

## 2. Langkah Instalasi & Menjalankan Project Lokal

### A. Masuk ke Folder Repo & Install Dependencies
```bash
cd slipz
npm install
```

### B. Konfigurasi File `.env` (Lokal vs Production)
Salin file `.env.example` menjadi `.env` (jika belum ada):
```bash
cp .env.example .env
```

> [!IMPORTANT]
> **Perhatikan Isi `slipz/.env` Saat Mengembangkan Secara Lokal!**
> File `src/api/client.ts` membaca `import.meta.env.VITE_API_URL || '/api'`.
> - **Untuk Development Lokal** (menyambungkan frontend ke backend lokal `slipzdb` di port `4000` dengan database Neon dev Anda):
>   Isi `.env` dengan:
>   ```env
>   VITE_API_URL="http://localhost:4000/api"
>   ```
>   *(Atau hapus/kosongkan variabel `VITE_API_URL` agar Vite proxy di `vite.config.ts` otomatis meneruskan `/api` ke `http://localhost:4000`.)*
> - **Untuk Production Build** (misal deploy ke Vercel):
>   Arahkan ke URL backend production, misalnya:
>   ```env
>   VITE_API_URL="https://domain-backend-anda.onrender.com/api"
>   ```

### C. Menjalankan Development Server
```bash
npm run dev
```
Aplikasi frontend dapat diakses di browser pada alamat:
`http://localhost:3000`

Gunakan akun hasil seeder backend (`admin` / `admin123` atau `jurubayar` / `bayar123`) untuk masuk pertama kali.

---

## 3. Perintah Build, Linting, & Deployment

```bash
# Menjalankan dev server (Port 3000)
npm run dev

# Verifikasi TypeScript (tsc -b) dan build produksi ke folder dist/
npm run build

# Menjalankan ESLint
npm run lint

# Pratinjau lokal hasil build folder dist/
npm run preview
```

### Catatan Deployment (Vercel)
Repositori ini sudah dilengkapi `vercel.json` berisi aturan rewrite SPA (`/(.*) -> /index.html`) sehingga refresh halaman pada sub-rute seperti `/laporan/slip` atau `/personel` tidak mengalami error `404 Not Found`. Pada dashboard Environment Variables Vercel, cukup daftarkan `VITE_API_URL`.

---

## 4. Struktur Direktori & Fitur Frontend

```text
src/
├── App.tsx                       # Router multi-role + SessionTimeoutWatcher
├── index.css                     # Tailwind v4 + aturan cetak A4 Portrait bebas scrollbar
├── types/index.ts                # Definisi tipe TypeScript entitas sistem
├── constants/personel.ts         # Daftar baku hierarki Pangkat TNI/PNS & Korp
├── api/                          # Client Axios (Bearer token + 401 redirect) & endpoint per modul
├── contexts/AuthContext.tsx      # State sesi, login, logout, refreshSession, batas 24 jam
├── utils/
│   ├── alert.ts                  # Wrapper SweetAlert2 (konfirmasi destruktif, kredensial, toast)
│   └── slipFormat.ts             # Pemformat akuntansi slip (Rp -, Rp (xxx)), chunk 4 slip/A4
├── components/
│   ├── auth/SessionTimeoutWatcher.tsx # Pengawas idle 30 menit (countdown 20 detik) & 24 jam
│   ├── excel/
│   │   ├── ExcelUploadModal.tsx       # Modal import massal potongan Gaji & Tunkin
│   │   └── PersonelUploadModal.tsx    # Modal import massal Master Personel (BARU/UPDATE/SAMA/ERROR)
│   ├── layout/AppLayout.tsx           # Sidebar palet 60-30-10 & tampilan username/nama depan
│   └── print/
│       ├── SlipGajiPrint.tsx          # Cetak 4 Slip Gaji per A4 Portrait (Grid 2x2)
│       ├── SlipTunkinPrint.tsx        # Cetak 4 Slip Tunkin per A4 Portrait (Grid 2x2)
│       ├── SlipGabunganPrint.tsx      # Cetak 4 Slip Gabungan (Gaji + Tunkin) per A4 Portrait (Grid 2x2)
│       ├── RekapPotonganPrint.tsx     # Cetak Rekap Potongan format tabel klasik Juru Bayar
│       └── RekapGabunganPrint.tsx     # Cetak Rekap Penggajian Gabungan format klasik
└── pages/                        # Halaman Login, Dashboard, Master Data, Gaji, Tunkin, Laporan, Portal Personel
```

---

## 5. Konvensi Wajib untuk Developer Penerus

1. **Konvensi `verbatimModuleSyntax: true`**:
   Setiap import tipe/interface TypeScript **wajib** memakai `import type { ... }` agar `tsc -b` saat `npm run build` tidak gagal.
2. **Pencegahan Salah Klik dengan SweetAlert2**:
   Dilarang memakai `window.alert()` atau `window.confirm()`. Gunakan helper di `src/utils/alert.ts` (`confirmDestructive`, `confirmAction`, `showSuccess`, `showError`).
3. **Unduhan File Excel (`.xlsx`)**:
   Wajib menggunakan Axios `{ responseType: 'blob' }` di modul `src/api/*.api.ts` agar header `Authorization: Bearer` ikut terkirim (jangan pakai `window.open('/api/...')`).
4. **Palet Warna 60-30-10**:
   - **60% Primary**: Putih bersih / `slate-50` (canvas, sidebar, kartu).
   - **30% Secondary**: Emerald (`emerald-600`, `emerald-50`) untuk navigasi aktif & aksi utama.
   - **10% Loud**: Amber/Orange (`amber-500`) untuk tombol krusial (*Upload/Import Excel*, *Kunci Periode*, *Export Excel*).
5. **Tata Letak Cetak Resmi**:
   - Pembungkus halaman di `AppLayout.tsx` dan `index.css` memaksa `overflow: visible` saat `@media print` agar cetak massal tidak memunculkan scrollbar.
   - `SlipGajiPrint`, `SlipTunkinPrint`, dan `SlipGabunganPrint` otomatis memecah daftar slip menjadi **4 slip per halaman A4 Portrait (Grid 2×2)**.
