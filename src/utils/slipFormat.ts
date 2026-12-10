export interface SlipPotonganItem {
  id: string;
  masterPotonganId: string;
  nama: string;
  kode: string;
  grup?: string | null;
  nominal: number;
}

export interface PotonganGroupSection {
  grup: string | null;
  items: Array<SlipPotonganItem & { no: number }>;
}

const BULAN_NAMA = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export const getBulanTitle = (bulan: number): string => {
  return BULAN_NAMA[bulan - 1] || '';
};

export const getBulanUpper = (bulan: number): string => {
  return getBulanTitle(bulan).toUpperCase();
};

/**
 * Format angka akuntansi seperti pada slip cetak Juru Bayar:
 * - 0 -> '-'
 * - positif -> '425.200'
 * - negatif -> '(425.200)'
 */
export const formatSlipAccounting = (val: number): string => {
  const num = Number(val) || 0;
  if (num === 0) return '-';
  const formatted = new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0,
  }).format(Math.abs(num));
  return num < 0 ? `(${formatted})` : formatted;
};

/**
 * Mengelompokkan item potongan berdasarkan `grup` berurutan sambil
 * mempertahankan nomor urut kontinu 1..N sepanjang daftar potongan.
 */
export const groupPotonganWithNumbers = (
  items: SlipPotonganItem[],
): PotonganGroupSection[] => {
  const sections: PotonganGroupSection[] = [];
  let currentNo = 1;

  items.forEach((item) => {
    const grupName = item.grup?.trim() ? item.grup.trim().toUpperCase() : null;
    const lastSection = sections[sections.length - 1];

    if (lastSection && lastSection.grup === grupName) {
      lastSection.items.push({ ...item, no: currentNo++ });
    } else {
      sections.push({
        grup: grupName,
        items: [{ ...item, no: currentNo++ }],
      });
    }
  });

  return sections;
};

/**
 * Memecah daftar item menjadi grup per N item (misal 4 slip per halaman A4 Portrait).
 */
export const chunkItems = <T>(items: T[], chunkSize: number): T[][] => {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += chunkSize) {
    chunks.push(items.slice(i, i + chunkSize));
  }
  return chunks;
};
