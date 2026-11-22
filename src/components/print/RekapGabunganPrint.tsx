import React from 'react';
import type { RekapGabunganData } from '../../types';

interface RekapGabunganPrintProps {
  data: RekapGabunganData;
}

export const RekapGabunganPrint: React.FC<RekapGabunganPrintProps> = ({ data }) => {
  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const getBulanNama = (bulan: number) => {
    const namaBulan = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
    ];
    return namaBulan[bulan - 1] || '';
  };

  return (
    <div className="print-page bg-white p-7 max-w-6xl mx-auto border border-slate-300 shadow-sm print:border-none print:shadow-none print:p-0">
      {/* KOP INSTANSI KEDINASAN */}
      <div className="border-b-2 border-slate-900 pb-3 mb-4 text-center">
        <h2 className="text-xs font-bold tracking-wider uppercase text-slate-800">
          {data.instansi?.namaSatuan || 'SATUAN KERJA KEDINASAN'}
        </h2>
        <h1 className="text-sm font-extrabold tracking-wide uppercase text-slate-900 mt-0.5">
          {data.instansi?.namaInstansi || 'MARKAS BESAR DINAS KEUANGAN'}
        </h1>
        <p className="text-[10px] text-slate-600 mt-0.5">
          {data.instansi?.alamat || 'Jl. Protokol Kedinasan No. 1'}
          {data.instansi?.telepon ? ` | Telp: ${data.instansi.telepon}` : ''}
        </p>
      </div>

      {/* JUDUL REKAPITULASI */}
      <div className="text-center my-3">
        <h3 className="text-sm font-black tracking-wider uppercase underline">
          DAFTAR REKAPITULASI PENGGAJIAN GABUNGAN (GAJI DAN TUNJANGAN KINERJA)
        </h3>
        <p className="text-[11px] font-semibold uppercase text-slate-700 mt-0.5">
          PERIODE: {getBulanNama(data.periode.bulan)} {data.periode.tahun}
        </p>
      </div>

      {/* TABEL REKAPITULASI MATRIX */}
      <div className="overflow-x-auto my-4 border border-slate-300 rounded">
        <table className="w-full text-left border-collapse text-[10px]">
          <thead>
            <tr className="bg-slate-800 text-white border-b border-slate-300 text-center">
              <th rowSpan={2} className="p-2 border-r border-slate-600 w-8">No</th>
              <th rowSpan={2} className="p-2 border-r border-slate-600 w-20">NRP/NIP</th>
              <th rowSpan={2} className="p-2 border-r border-slate-600">Nama Personel</th>
              <th rowSpan={2} className="p-2 border-r border-slate-600 w-20">Pangkat</th>
              <th rowSpan={2} className="p-2 border-r border-slate-600 w-24">No. Rekening</th>
              <th colSpan={3} className="p-1.5 border-r border-slate-600 bg-slate-700 font-bold">GAJI INDUK</th>
              <th colSpan={3} className="p-1.5 border-r border-slate-600 bg-teal-800 font-bold">TUNJANGAN KINERJA</th>
              <th rowSpan={2} className="p-2 bg-slate-900 font-black">TOTAL BERSIH (Rp)</th>
            </tr>
            <tr className="bg-slate-100 text-slate-800 border-b border-slate-300 text-center font-bold text-[9px]">
              <th className="p-1.5 border-r border-slate-300">Kotor</th>
              <th className="p-1.5 border-r border-slate-300 text-rose-700">Potongan</th>
              <th className="p-1.5 border-r border-slate-300 text-emerald-800">Bersih</th>
              <th className="p-1.5 border-r border-slate-300">Kotor</th>
              <th className="p-1.5 border-r border-slate-300 text-rose-700">Potongan</th>
              <th className="p-1.5 border-r border-slate-300 text-teal-800">Bersih</th>
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row, idx) => (
              <tr key={row.personelId || idx} className="border-b border-slate-200 hover:bg-slate-50">
                <td className="p-1.5 text-center border-r border-slate-200">{idx + 1}</td>
                <td className="p-1.5 font-mono text-center border-r border-slate-200">{row.nrp}</td>
                <td className="p-1.5 font-semibold text-slate-900 border-r border-slate-200">{row.nama}</td>
                <td className="p-1.5 border-r border-slate-200">{row.pangkat}</td>
                <td className="p-1.5 font-mono text-center border-r border-slate-200">{row.noRekening}</td>
                <td className="p-1.5 text-right font-mono border-r border-slate-200">{formatRupiah(row.gajiKotor)}</td>
                <td className="p-1.5 text-right font-mono text-rose-600 border-r border-slate-200">{formatRupiah(row.potonganGaji)}</td>
                <td className="p-1.5 text-right font-mono font-semibold text-emerald-700 border-r border-slate-200">{formatRupiah(row.gajiBersih)}</td>
                <td className="p-1.5 text-right font-mono border-r border-slate-200">{formatRupiah(row.tunkinKotor)}</td>
                <td className="p-1.5 text-right font-mono text-rose-600 border-r border-slate-200">{formatRupiah(row.potonganTunkin)}</td>
                <td className="p-1.5 text-right font-mono font-semibold text-teal-700 border-r border-slate-200">{formatRupiah(row.tunkinBersih)}</td>
                <td className="p-1.5 text-right font-mono font-black text-slate-900 bg-slate-50">{formatRupiah(row.totalBersih)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-slate-100 font-bold border-t-2 border-slate-900 text-slate-900">
              <td colSpan={5} className="p-2 text-center uppercase tracking-wider">
                JUMLAH TOTAL ({data.summary.totalPersonel} Personel)
              </td>
              <td className="p-2 text-right font-mono">{formatRupiah(data.summary.totalGajiKotor)}</td>
              <td className="p-2 text-right font-mono text-rose-600">{formatRupiah(data.summary.totalPotonganGaji)}</td>
              <td className="p-2 text-right font-mono text-emerald-700">{formatRupiah(data.summary.totalGajiBersih)}</td>
              <td className="p-2 text-right font-mono">{formatRupiah(data.summary.totalTunkinKotor)}</td>
              <td className="p-2 text-right font-mono text-rose-600">{formatRupiah(data.summary.totalPotonganTunkin)}</td>
              <td className="p-2 text-right font-mono text-teal-700">{formatRupiah(data.summary.totalTunkinBersih)}</td>
              <td className="p-2 text-right font-mono font-black text-slate-900 bg-slate-200">
                {formatRupiah(data.summary.grandTotalBersih)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* TERBILANG BOX */}
      <div className="p-2.5 bg-slate-50 border border-slate-300 rounded text-[11px] mb-4">
        <span className="font-bold text-slate-700">Terbilang Total Bersih: </span>
        <span className="italic font-semibold text-slate-900"># {data.summary.terbilangGrandTotal} #</span>
      </div>

      {/* TANDA TANGAN BENDAHARA */}
      <div className="flex justify-between items-end text-xs pt-2">
        <div className="text-[10px] text-slate-400">
          <p>Dicetak melalui Sistem Slipz</p>
          <p>Waktu Cetak: {new Date().toLocaleDateString('id-ID', { dateStyle: 'long' })}</p>
        </div>

        <div className="text-center w-56">
          <p className="text-slate-700 text-[11px]">
            {data.instansi?.kotaTtd || 'Jakarta'}, {new Date().toLocaleDateString('id-ID', { dateStyle: 'long' })}
          </p>
          <p className="text-slate-800 font-bold uppercase text-[11px] mt-0.5">
            {data.instansi?.jabatanBendahara || 'Bendahara Pengeluaran'}
          </p>
          <div className="h-14"></div>
          <p className="font-extrabold text-slate-900 underline text-xs">
            {data.instansi?.namaBendahara || 'Nama Bendahara'}
          </p>
          <p className="text-slate-600 text-[10px]">
            {data.instansi?.pangkatBendahara || 'Pangkat'} NRP {data.instansi?.nrpBendahara || '-'}
          </p>
        </div>
      </div>
    </div>
  );
};
