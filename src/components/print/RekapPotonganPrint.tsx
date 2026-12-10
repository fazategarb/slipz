import React from 'react';
import type { RekapPotonganData } from '../../types';
import { formatSlipAccounting, getBulanTitle, getBulanUpper } from '../../utils/slipFormat';

interface RekapPotonganPrintProps {
  data: RekapPotonganData;
}

export const RekapPotonganPrint: React.FC<RekapPotonganPrintProps> = ({ data }) => {
  return (
    <div className="print-container">
      <div className="print-page bg-white text-black max-w-4xl mx-auto border border-slate-300 shadow-sm p-6 print:border-none print:shadow-none print:p-0 print:max-w-none font-sans">
        <div className="border border-black px-5 py-4 text-[11px] leading-[1.35]">
          {/* KOP KIRI ATAS */}
          <div className="mb-3">
            <div className="inline-block text-center border-b border-black pb-0.5 px-1">
              <div className="uppercase tracking-wide font-normal text-[10.5px]">
                {data.instansi?.namaSatuan || 'INFORMASI DAN PENGOLAHAN DATA'}
              </div>
              <div className="uppercase tracking-wide font-normal text-[10.5px]">
                {data.instansi?.namaInstansi || 'JURU BAYAR'}
              </div>
            </div>
          </div>

          {/* JUDUL REKAPITULASI */}
          <div className="text-center my-2.5">
            <div className="font-bold text-[12px] tracking-wide uppercase">
              DAFTAR REKAPITULASI POTONGAN: {data.potongan.nama}
            </div>
            <div className="text-[10.5px] uppercase mt-0.5">
              PEMBAYARAN BULAN: {getBulanUpper(data.periode.bulan)} {data.periode.tahun} | KATEGORI:{' '}
              {data.potongan.kategori}
            </div>
          </div>

          {/* GARIS PEMBATAS GANDA */}
          <div className="border-t-[1.5px] border-b-[1.5px] border-black h-[4px] my-2" />

          {/* TABEL DATA REKAP KLASIK BERBINGKAI HITAM */}
          <div className="overflow-x-auto print:overflow-visible mt-3">
            <table className="w-full text-[10.5px] border border-black border-collapse">
              <thead>
                <tr className="border-b-2 border-black font-bold uppercase text-black bg-white">
                  <th className="border border-black p-1.5 text-center w-9">NO</th>
                  <th className="border border-black p-1.5 text-left w-32">NRP / NIP</th>
                  <th className="border border-black p-1.5 text-left">NAMA PERSONEL</th>
                  <th className="border border-black p-1.5 text-center w-24">PANGKAT</th>
                  <th className="border border-black p-1.5 text-center w-36">NO. REKENING</th>
                  <th className="border border-black p-1.5 text-right w-36">NOMINAL (Rp)</th>
                </tr>
              </thead>
              <tbody>
                {data.rows.map((row, idx) => (
                  <tr key={idx} className="border-b border-black">
                    <td className="border border-black px-2 py-1 text-center tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="border border-black px-2 py-1 tabular-nums">{row.nrp}</td>
                    <td className="border border-black px-2 py-1 uppercase">{row.nama}</td>
                    <td className="border border-black px-2 py-1 text-center uppercase">
                      {row.pangkat}
                    </td>
                    <td className="border border-black px-2 py-1 text-center tabular-nums">
                      {row.noRekening || '-'}
                    </td>
                    <td className="border border-black px-2 py-1 text-right tabular-nums">
                      <div className="flex justify-between">
                        <span>Rp</span>
                        <span>{formatSlipAccounting(row.nominal)}</span>
                      </div>
                    </td>
                  </tr>
                ))}

                {/* BARIS TOTAL */}
                <tr className="font-bold border-t-2 border-black">
                  <td
                    colSpan={5}
                    className="border border-black px-2 py-1.5 text-center uppercase tracking-wider"
                  >
                    * JUMLAH POTONGAN SELURUHNYA ({data.summary.totalPersonel} PERSONEL)
                  </td>
                  <td className="border border-black border-b-[3px] border-double border-black px-2 py-1.5 text-right tabular-nums">
                    <div className="flex justify-between">
                      <span>Rp</span>
                      <span>{formatSlipAccounting(data.summary.totalNominal)}</span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* TERBILANG */}
          <div className="mt-2.5 text-[10.5px] border-b border-black pb-1.5">
            <span className="uppercase">TERBILANG: </span>
            <span className="italic font-semibold"># {data.summary.terbilangTotal} #</span>
          </div>

          {/* BLOK TANDA TANGAN JURU BAYAR */}
          <div className="flex justify-end mt-5">
            <div className="w-60 text-center text-[11px] leading-[1.3]">
              <p>
                {data.instansi?.kotaTtd || 'Semarang'}, 01 {getBulanTitle(data.periode.bulan)}{' '}
                {data.periode.tahun}
              </p>
              <p>{data.instansi?.jabatanBendahara || 'Juru Bayar'}</p>

              {data.instansi?.ttdUrl ? (
                <div className="h-14 flex items-center justify-center my-0.5">
                  <img
                    src={data.instansi.ttdUrl}
                    alt="Tanda Tangan Juru Bayar"
                    className="max-h-14 max-w-[160px] object-contain"
                  />
                </div>
              ) : (
                <div className="h-14" />
              )}

              <p>{data.instansi?.namaBendahara || 'BENDAHARA'}</p>
              <p>
                {data.instansi?.pangkatBendahara || ''} NRP {data.instansi?.nrpBendahara || '-'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
