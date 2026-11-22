import React from 'react';
import type { SlipGabunganData } from '../../types';

interface SlipGabunganPrintProps {
  slips: SlipGabunganData[];
}

export const SlipGabunganPrint: React.FC<SlipGabunganPrintProps> = ({ slips }) => {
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
    <div className="print-container">
      {slips.map((slip, idx) => (
        <div
          key={slip.id || idx}
          className="print-page bg-white p-7 max-w-4xl mx-auto border border-slate-300 shadow-sm mb-8 print:border-none print:shadow-none print:mb-0 print:p-0"
        >
          {/* KOP SURAT KEDINASAN */}
          <div className="border-b-2 border-slate-900 pb-3 mb-3 text-center relative">
            <h2 className="text-xs font-bold tracking-wider uppercase text-slate-800">
              {slip.instansi?.namaSatuan || 'SATUAN KERJA KEDINASAN'}
            </h2>
            <h1 className="text-sm font-extrabold tracking-wide uppercase text-slate-900 mt-0.5">
              {slip.instansi?.namaInstansi || 'MARKAS BESAR DINAS KEUANGAN'}
            </h1>
            <p className="text-[10px] text-slate-600 mt-0.5">
              {slip.instansi?.alamat || 'Jl. Protokol Kedinasan No. 1'}
              {slip.instansi?.telepon ? ` | Telp: ${slip.instansi.telepon}` : ''}
            </p>
          </div>

          {/* JUDUL SLIP */}
          <div className="text-center my-3">
            <h3 className="text-sm font-black tracking-wider uppercase underline">
              SLIP PENGGAJIAN GABUNGAN (GAJI DAN TUNJANGAN KINERJA)
            </h3>
            <p className="text-[11px] font-semibold uppercase text-slate-700 mt-0.5">
              PERIODE: {getBulanNama(slip.periode.bulan)} {slip.periode.tahun}
            </p>
          </div>

          {/* BIODATA PERSONEL */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-[11px] mb-4 bg-slate-50 p-2.5 rounded border border-slate-200">
            <div className="flex">
              <span className="w-28 font-semibold text-slate-600">NRP / NIP</span>
              <span className="font-bold text-slate-900">: {slip.personel.nrp}</span>
            </div>
            <div className="flex">
              <span className="w-28 font-semibold text-slate-600">Nama Personel</span>
              <span className="font-bold text-slate-900">: {slip.personel.nama}</span>
            </div>
            <div className="flex">
              <span className="w-28 font-semibold text-slate-600">Pangkat / Korp</span>
              <span className="text-slate-800">
                : {slip.personel.pangkat} {slip.personel.korp ? `(${slip.personel.korp})` : ''}
              </span>
            </div>
            <div className="flex">
              <span className="w-28 font-semibold text-slate-600">Jabatan</span>
              <span className="text-slate-800">: {slip.personel.jabatan || '-'}</span>
            </div>
            <div className="flex">
              <span className="w-28 font-semibold text-slate-600">No. Rekening</span>
              <span className="text-slate-800">: {slip.personel.noRekening || '-'}</span>
            </div>
          </div>

          {/* BAGIAN RINCIAN GAJI & TUNKIN (BERDAMPINGAN DUA KOLOM) */}
          <div className="grid grid-cols-2 gap-3 text-[11px] mb-4">
            {/* 1. SEKSI GAJI INDUK */}
            <div className="border border-slate-300 rounded overflow-hidden flex flex-col justify-between">
              <div>
                <div className="bg-slate-800 text-white font-bold px-3 py-1.5 flex justify-between items-center text-xs">
                  <span>I. GAJI INDUK</span>
                  <span>{formatRupiah(slip.gaji.gajiKotor)}</span>
                </div>
                <div className="p-2.5 space-y-1.5">
                  <div className="flex justify-between py-0.5 border-b border-dashed border-slate-200 text-slate-600">
                    <span>Gaji Kotor</span>
                    <span className="font-medium text-slate-800">{formatRupiah(slip.gaji.gajiKotor)}</span>
                  </div>

                  <p className="font-bold text-[10px] text-slate-500 uppercase tracking-wider pt-1">
                    Daftar Potongan Gaji:
                  </p>
                  {slip.gaji.potongan.length > 0 ? (
                    slip.gaji.potongan.map((p) => (
                      <div key={p.id} className="flex justify-between py-0.5 text-slate-600">
                        <span className="truncate pr-2">
                          • {p.nama} <span className="text-[9px] text-slate-400">({p.kode})</span>
                        </span>
                        <span className="font-mono text-rose-600 shrink-0">
                          {formatRupiah(p.nominal)}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="text-slate-400 italic text-[10px] py-0.5">
                      Tidak ada potongan gaji
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-slate-100 p-2.5 border-t border-slate-300 space-y-1">
                <div className="flex justify-between text-rose-700 font-semibold text-[10px]">
                  <span>Total Potongan Gaji:</span>
                  <span>- {formatRupiah(slip.gaji.totalPotongan)}</span>
                </div>
                <div className="flex justify-between text-slate-900 font-bold border-t border-slate-200 pt-1">
                  <span>Gaji Bersih:</span>
                  <span className="text-emerald-700">{formatRupiah(slip.gaji.gajiBersih)}</span>
                </div>
              </div>
            </div>

            {/* 2. SEKSI TUNJANGAN KINERJA */}
            <div className="border border-slate-300 rounded overflow-hidden flex flex-col justify-between">
              <div>
                <div className="bg-teal-800 text-white font-bold px-3 py-1.5 flex justify-between items-center text-xs">
                  <span>II. TUNJANGAN KINERJA</span>
                  <span>{formatRupiah(slip.tunkin.tunkinKotor)}</span>
                </div>
                <div className="p-2.5 space-y-1.5">
                  <div className="flex justify-between py-0.5 border-b border-dashed border-slate-200 text-slate-600">
                    <span>Tunkin Kotor</span>
                    <span className="font-medium text-slate-800">{formatRupiah(slip.tunkin.tunkinKotor)}</span>
                  </div>

                  <p className="font-bold text-[10px] text-slate-500 uppercase tracking-wider pt-1">
                    Daftar Potongan Tunkin:
                  </p>
                  {slip.tunkin.potongan.length > 0 ? (
                    slip.tunkin.potongan.map((p) => (
                      <div key={p.id} className="flex justify-between py-0.5 text-slate-600">
                        <span className="truncate pr-2">
                          • {p.nama} <span className="text-[9px] text-slate-400">({p.kode})</span>
                        </span>
                        <span className="font-mono text-rose-600 shrink-0">
                          {formatRupiah(p.nominal)}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="text-slate-400 italic text-[10px] py-0.5">
                      Tidak ada potongan tunkin
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-slate-100 p-2.5 border-t border-slate-300 space-y-1">
                <div className="flex justify-between text-rose-700 font-semibold text-[10px]">
                  <span>Total Potongan Tunkin:</span>
                  <span>- {formatRupiah(slip.tunkin.totalPotongan)}</span>
                </div>
                <div className="flex justify-between text-slate-900 font-bold border-t border-slate-200 pt-1">
                  <span>Tunkin Bersih:</span>
                  <span className="text-teal-700">{formatRupiah(slip.tunkin.tunkinBersih)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* GRAND TOTAL SUMMARY BOX */}
          <div className="border-2 border-slate-900 rounded-lg p-3 bg-slate-50 mb-4">
            <div className="grid grid-cols-3 gap-2 text-xs pb-2 border-b border-slate-300 text-center">
              <div>
                <span className="block text-[10px] text-slate-500 font-semibold">Total Kotor (Gaji + Tunkin)</span>
                <span className="font-bold text-slate-800">{formatRupiah(slip.grandTotalKotor)}</span>
              </div>
              <div>
                <span className="block text-[10px] text-slate-500 font-semibold">Total Seluruh Potongan</span>
                <span className="font-bold text-rose-600">- {formatRupiah(slip.grandTotalPotongan)}</span>
              </div>
              <div className="bg-slate-900 text-white rounded p-1.5">
                <span className="block text-[9px] uppercase font-bold text-slate-300">Total Bersih Diterima</span>
                <span className="text-sm font-black text-emerald-400">{formatRupiah(slip.grandTotalBersih)}</span>
              </div>
            </div>

            {/* TERBILANG */}
            <div className="pt-2 text-[11px] text-slate-700 flex items-start gap-1">
              <span className="font-bold shrink-0">Terbilang:</span>
              <span className="italic font-medium text-slate-800"># {slip.terbilang} #</span>
            </div>
          </div>

          {/* TANDA TANGAN BENDAHARA */}
          <div className="flex justify-between items-end text-xs pt-2">
            <div className="text-[10px] text-slate-400">
              <p>Dicetak otomatis melalui Aplikasi Slipz</p>
              <p>Waktu Cetak: {new Date().toLocaleDateString('id-ID', { dateStyle: 'long' })}</p>
            </div>

            <div className="text-center w-56">
              <p className="text-slate-700 text-[11px]">
                {slip.instansi?.kotaTtd || 'Jakarta'}, {new Date().toLocaleDateString('id-ID', { dateStyle: 'long' })}
              </p>
              <p className="text-slate-800 font-bold uppercase text-[11px] mt-0.5">
                {slip.instansi?.jabatanBendahara || 'Bendahara Pengeluaran'}
              </p>
              <div className="h-14"></div>
              <p className="font-extrabold text-slate-900 underline text-xs">
                {slip.instansi?.namaBendahara || 'Nama Bendahara'}
              </p>
              <p className="text-slate-600 text-[10px]">
                {slip.instansi?.pangkatBendahara || 'Pangkat'} NRP {slip.instansi?.nrpBendahara || '-'}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
