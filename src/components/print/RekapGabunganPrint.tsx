import React from 'react';
import type { RekapGabunganData } from '../../types';
import { formatSlipAccounting, getBulanTitle, getBulanUpper } from '../../utils/slipFormat';

interface RekapGabunganPrintProps {
  data: RekapGabunganData;
}

export const RekapGabunganPrint: React.FC<RekapGabunganPrintProps> = ({ data }) => {
  return (
    <div className="print-container">
      <div className="print-page bg-white text-black max-w-6xl mx-auto border border-slate-300 shadow-sm p-6 print:border-none print:shadow-none print:p-0 print:max-w-none font-sans">
        <div className="border border-black px-4 py-4 text-[10px] leading-[1.3]">
          {/* KOP KIRI ATAS */}
          <div className="mb-2.5">
            <div className="inline-block text-center border-b border-black pb-0.5 px-1">
              <div className="uppercase tracking-wide font-normal text-[10px]">
                {data.instansi?.namaSatuan || 'INFORMASI DAN PENGOLAHAN DATA'}
              </div>
              <div className="uppercase tracking-wide font-normal text-[10px]">
                {data.instansi?.namaInstansi || 'JURU BAYAR'}
              </div>
            </div>
          </div>

          {/* JUDUL REKAPITULASI */}
          <div className="text-center my-2">
            <div className="font-bold text-[11.5px] tracking-wide uppercase">
              DAFTAR REKAPITULASI PENGGAJIAN GABUNGAN (GAJI &amp; TUNJANGAN KINERJA)
            </div>
            <div className="text-[10px] uppercase mt-0.5">
              PEMBAYARAN BULAN: {getBulanUpper(data.periode.bulan)} {data.periode.tahun}
            </div>
          </div>

          {/* GARIS PEMBATAS GANDA */}
          <div className="border-t-[1.5px] border-b-[1.5px] border-black h-[4px] my-2" />

          {/* TABEL MATRIX KLASIK BERBINGKAI HITAM */}
          <div className="overflow-x-auto print:overflow-visible my-3">
            <table className="w-full text-left border-collapse text-[9px] border border-black">
              <thead>
                <tr className="border-b border-black text-center font-bold uppercase">
                  <th rowSpan={2} className="p-1.5 border border-black w-7">
                    NO
                  </th>
                  <th rowSpan={2} className="p-1.5 border border-black w-20">
                    NRP/NIP
                  </th>
                  <th rowSpan={2} className="p-1.5 border border-black">
                    NAMA PERSONEL
                  </th>
                  <th rowSpan={2} className="p-1.5 border border-black w-16">
                    PANGKAT
                  </th>
                  <th rowSpan={2} className="p-1.5 border border-black w-24">
                    NO. REK
                  </th>
                  <th colSpan={3} className="p-1 border border-black">
                    GAJI INDUK (Rp)
                  </th>
                  <th colSpan={3} className="p-1 border border-black">
                    TUNJANGAN KINERJA (Rp)
                  </th>
                  <th rowSpan={2} className="p-1.5 border border-black font-bold">
                    TOTAL BERSIH (Rp)
                  </th>
                </tr>
                <tr className="border-b-2 border-black text-center font-bold text-[8.5px] uppercase">
                  <th className="p-1 border border-black">KOTOR</th>
                  <th className="p-1 border border-black">POTONGAN</th>
                  <th className="p-1 border border-black">BERSIH</th>
                  <th className="p-1 border border-black">KOTOR</th>
                  <th className="p-1 border border-black">POTONGAN</th>
                  <th className="p-1 border border-black">BERSIH</th>
                </tr>
              </thead>
              <tbody>
                {data.rows.map((row, idx) => (
                  <tr key={row.personelId || idx} className="border-b border-black">
                    <td className="px-1.5 py-1 text-center border border-black tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="px-1.5 py-1 text-center border border-black tabular-nums">
                      {row.nrp}
                    </td>
                    <td className="px-1.5 py-1 uppercase border border-black">{row.nama}</td>
                    <td className="px-1.5 py-1 text-center uppercase border border-black">
                      {row.pangkat}
                    </td>
                    <td className="px-1.5 py-1 text-center border border-black tabular-nums">
                      {row.noRekening || '-'}
                    </td>
                    <td className="px-1.5 py-1 text-right border border-black tabular-nums">
                      {formatSlipAccounting(row.gajiKotor)}
                    </td>
                    <td className="px-1.5 py-1 text-right border border-black tabular-nums">
                      {formatSlipAccounting(row.potonganGaji)}
                    </td>
                    <td className="px-1.5 py-1 text-right border border-black tabular-nums font-semibold">
                      {formatSlipAccounting(row.gajiBersih)}
                    </td>
                    <td className="px-1.5 py-1 text-right border border-black tabular-nums">
                      {formatSlipAccounting(row.tunkinKotor)}
                    </td>
                    <td className="px-1.5 py-1 text-right border border-black tabular-nums">
                      {formatSlipAccounting(row.potonganTunkin)}
                    </td>
                    <td className="px-1.5 py-1 text-right border border-black tabular-nums font-semibold">
                      {formatSlipAccounting(row.tunkinBersih)}
                    </td>
                    <td className="px-1.5 py-1 text-right border border-black tabular-nums font-bold">
                      {formatSlipAccounting(row.totalBersih)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="font-bold border-t-2 border-black">
                  <td
                    colSpan={5}
                    className="px-2 py-1.5 text-center uppercase tracking-wider border border-black"
                  >
                    * JUMLAH TOTAL ({data.summary.totalPersonel} PERSONEL)
                  </td>
                  <td className="px-1.5 py-1.5 text-right border border-black tabular-nums">
                    {formatSlipAccounting(data.summary.totalGajiKotor)}
                  </td>
                  <td className="px-1.5 py-1.5 text-right border border-black tabular-nums">
                    {formatSlipAccounting(data.summary.totalPotonganGaji)}
                  </td>
                  <td className="px-1.5 py-1.5 text-right border border-black tabular-nums">
                    {formatSlipAccounting(data.summary.totalGajiBersih)}
                  </td>
                  <td className="px-1.5 py-1.5 text-right border border-black tabular-nums">
                    {formatSlipAccounting(data.summary.totalTunkinKotor)}
                  </td>
                  <td className="px-1.5 py-1.5 text-right border border-black tabular-nums">
                    {formatSlipAccounting(data.summary.totalPotonganTunkin)}
                  </td>
                  <td className="px-1.5 py-1.5 text-right border border-black tabular-nums">
                    {formatSlipAccounting(data.summary.totalTunkinBersih)}
                  </td>
                  <td className="px-1.5 py-1.5 text-right border border-black border-b-[3px] border-double border-black tabular-nums">
                    {formatSlipAccounting(data.summary.grandTotalBersih)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* TERBILANG BOX */}
          <div className="border-b border-black pb-1.5 text-[10px] mb-3">
            <span className="uppercase">TERBILANG TOTAL BERSIH: </span>
            <span className="italic font-semibold"># {data.summary.terbilangGrandTotal} #</span>
          </div>

          {/* BLOK TANDA TANGAN JURU BAYAR */}
          <div className="flex justify-end mt-4">
            <div className="w-60 text-center text-[10.5px] leading-[1.3]">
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
