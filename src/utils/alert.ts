import Swal from 'sweetalert2';

// Swal base instance dengan custom classes matching 60-30-10 palette
const swalCustom = Swal.mixin({
  customClass: {
    popup: 'rounded-2xl border border-slate-200 shadow-2xl p-6 font-sans bg-white',
    title: 'text-lg font-black text-slate-800 tracking-tight',
    htmlContainer: 'text-xs text-slate-600 leading-relaxed mt-2',
    confirmButton:
      'px-5 py-2.5 rounded-xl font-bold text-xs shadow-xs cursor-pointer mx-1.5 transition-all text-white focus:outline-none',
    cancelButton:
      'px-5 py-2.5 rounded-xl font-bold text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer mx-1.5 transition-all focus:outline-none',
  },
  buttonsStyling: false,
});

/**
 * Konfirmasi untuk aksi destruktif atau berisiko tinggi (Hapus, Kunci Periode)
 * Tombol konfirmasi menggunakan aksen LOUD (Orange/Amber)
 */
export const confirmDestructive = async ({
  title,
  text,
  confirmButtonText = 'Ya, Lanjutkan!',
  cancelButtonText = 'Batal',
}: {
  title: string;
  text: string;
  confirmButtonText?: string;
  cancelButtonText?: string;
}): Promise<boolean> => {
  const result = await swalCustom.fire({
    title,
    text,
    icon: 'warning',
    iconColor: '#f59e0b', // Amber-500 (10% loud)
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText,
    reverseButtons: true,
    customClass: {
      confirmButton:
        'px-5 py-2.5 rounded-xl font-bold text-xs bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-sm cursor-pointer mx-1.5 transition-all',
      cancelButton:
        'px-5 py-2.5 rounded-xl font-bold text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer mx-1.5 transition-all',
    },
  });

  return result.isConfirmed;
};

/**
 * Konfirmasi untuk aksi umum (Buka Periode, Import Data, Simpan Pengaturan, Logout)
 * Tombol konfirmasi menggunakan aksen SECONDARY (Emerald)
 */
export const confirmAction = async ({
  title,
  text,
  confirmButtonText = 'Ya, Lanjutkan!',
  cancelButtonText = 'Batal',
  icon = 'question',
}: {
  title: string;
  text: string;
  confirmButtonText?: string;
  cancelButtonText?: string;
  icon?: 'question' | 'info' | 'warning';
}): Promise<boolean> => {
  const result = await swalCustom.fire({
    title,
    text,
    icon,
    iconColor: '#059669', // Emerald-600 (30% secondary)
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText,
    reverseButtons: true,
    customClass: {
      confirmButton:
        'px-5 py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm cursor-pointer mx-1.5 transition-all',
      cancelButton:
        'px-5 py-2.5 rounded-xl font-bold text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer mx-1.5 transition-all',
    },
  });

  return result.isConfirmed;
};

/**
 * Notifikasi Sukses
 */
export const showSuccess = async (title: string, text?: string) => {
  return swalCustom.fire({
    title,
    text,
    icon: 'success',
    iconColor: '#10b981', // Emerald-500
    confirmButtonText: 'Selesai',
    customClass: {
      confirmButton:
        'px-5 py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm cursor-pointer transition-all',
    },
  });
};

/**
 * Notifikasi Toast Cepat (Muncul di pojok kanan atas)
 */
export const showToast = (title: string, icon: 'success' | 'error' | 'info' = 'success') => {
  const Toast = Swal.mixin({
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 2500,
    timerProgressBar: true,
    didOpen: (toast) => {
      toast.onmouseenter = Swal.stopTimer;
      toast.onmouseleave = Swal.resumeTimer;
    },
  });
  Toast.fire({
    icon,
    title,
  });
};

/**
 * Notifikasi Error
 */
export const showError = async (title: string, text?: string) => {
  return swalCustom.fire({
    title,
    text: text || 'Terjadi kesalahan pada sistem.',
    icon: 'error',
    iconColor: '#ef4444',
    confirmButtonText: 'Mengerti',
    customClass: {
      confirmButton:
        'px-5 py-2.5 rounded-xl font-bold text-xs bg-slate-800 hover:bg-slate-900 text-white shadow-sm cursor-pointer transition-all',
    },
  });
};

/**
 * Modal Kredensial Akun Baru
 */
export const showCredentials = async (
  title: string,
  username: string,
  password?: string,
) => {
  return swalCustom.fire({
    title,
    html: `
      <div class="text-left bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 mt-3 font-sans">
        <p class="text-xs text-slate-500">Kredensial login berikut telah dibuat:</p>
        <div class="flex justify-between py-1 border-b border-slate-200">
          <span class="font-bold text-slate-700 text-xs">Username / NRP:</span>
          <span class="font-mono font-black text-slate-900 text-xs">${username}</span>
        </div>
        <div class="flex justify-between py-1">
          <span class="font-bold text-slate-700 text-xs">Password Sementara:</span>
          <span class="font-mono font-black text-amber-600 text-xs">${password || '(Sesuai input)'}</span>
        </div>
      </div>
      <p class="text-[11px] text-slate-400 mt-2 text-left italic">
        * Harap sampaikan kredensial ini kepada personel yang bersangkutan.
      </p>
    `,
    icon: 'success',
    iconColor: '#10b981',
    confirmButtonText: 'Tutup',
    customClass: {
      confirmButton:
        'px-5 py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm cursor-pointer transition-all',
    },
  });
};
