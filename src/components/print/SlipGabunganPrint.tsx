import React from 'react';
import type { SlipGabunganData } from '../../types';
import {
  formatSlipAccounting,
  getBulanTitle,
  getBulanUpper,
  groupPotonganWithNumbers,
} from '../../utils/slipFormat';

interface SlipGabunganPrintProps {
  slips: SlipGabunganData[];
}

export const SlipGabunganPrint: React.FC<SlipGabunganPrintProps> = ({ slips }) => {
  return (
    <div className="print-container">
      {slips.map((slip, idx) => {
        const gajiKotor = Number(slip.gaji.gajiKotor || 0);
        const totalPotGaji = Number(slip.gaji.totalPotongan || 0);
        const tunkinKotor = Number(slip.tunkin.tunkinKotor || 0);
        const totalPotTunkin = Number(slip.tunkin.totalPotongan || 0);

        const grandTotalKotor = gajiKotor + tunkinKotor;
        const grandTotalPotongan = totalPotGaji + totalPotTunkin;
        const grandTotalBersih = grandTotalKotor - grandTotalPotongan;

        const gajiSections = groupPotonganWithNumbers(slip.gaji.potongan || []);
        const gajiCount = slip.gaji.potongan?.length || 0;
        const tunkinSections = groupPotonganWithNumbers(slip.tunkin.potongan || []).map((sec) => ({
          ...sec,
          items: sec.items.map((item) => ({ ...item, no: item.no + gajiCount })),
        }));

        const pangkatDisplay = [
          slip.personel.pangkat?.toUpperCase(),
          slip.personel.korp && slip.personel.korp !== '-'
            ? slip.personel.korp.toUpperCase()
            : '',
        ]
          .filter(Boolean)
          .join('   ');

        return (
          <div
            key={slip.id || idx}
            className="print-page bg-white text-black max-w-[700px] mx-auto mb-8 shadow-sm border border-slate-300 p-6 print:border-none print:shadow-none print:mb-0 print:p-2 font-sans"
          >
            <div className="border border-black px-5 py-4 text-[11px] leading-[1.35]">
              {/* KOP KIRI ATAS */}
              <div className="mb-3">
                <div className="inline-block text-center border-b border-black pb-0.5 px-1">
                  <div className="uppercase tracking-wide font-normal text-[10.5px]">
                    {slip.instansi?.namaSatuan || 'INFORMASI DAN PENGOLAHAN DATA'}
                  </div>
                  <div className="uppercase tracking-wide font-normal text-[10.5px]">
                    {slip.instansi?.namaInstansi || 'JURU BAYAR'}
                  </div>
                </div>
              </div>

              {/* JUDUL SLIP */}
              <div className="text-center font-bold text-[12px] tracking-wide uppercase my-2.5">
                SLIP GAJI &amp; TUNJANGAN KINERJA
              </div>

              {/* BIODATA PERSONEL */}
              <table className="w-full text-[11px] border-collapse mb-1.5">
                <tbody>
                  <tr>
                    <td className="w-40 py-[1px] uppercase">PEMBAYARAN BULAN</td>
                    <td className="w-3 text-center">:</td>
                    <td className="uppercase">
                      {getBulanUpper(slip.periode.bulan)} {slip.periode.tahun}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-[1px] uppercase">NAMA</td>
                    <td className="text-center">:</td>
                    <td className="uppercase">{slip.personel.nama}</td>
                  </tr>
                  <tr>
                    <td className="py-[1px] uppercase">PANGKAT/GOL</td>
                    <td className="text-center">:</td>
                    <td className="uppercase whitespace-pre">{pangkatDisplay}</td>
                  </tr>
                  <tr>
                    <td className="py-[1px] uppercase">NRP/NIP</td>
                    <td className="text-center">:</td>
                    <td>{slip.personel.nrp}</td>
                  </tr>
                  <tr>
                    <td className="py-[1px] uppercase">NO. REKENING</td>
                    <td className="text-center">:</td>
                    <td>{slip.personel.noRekening || '-'}</td>
                  </tr>
                </tbody>
              </table>

              {/* GARIS PEMBATAS GANDA */}
              <div className="border-t-[1.5px] border-b-[1.5px] border-black h-[4px] my-2" />

              {/* I. PERINCIAN POTONGAN GAJI & TUNKIN */}
              <table className="w-full text-[11px] border-collapse">
                <tbody>
                  <tr>
                    <td className="w-5 font-normal py-[1px]">I.</td>
                    <td colSpan={2} className="uppercase py-[1px]">
                      PERINCIAN POTONGAN
                    </td>
                    <td className="w-3 text-center">:</td>
                    <td className="w-7" />
                    <td className="w-24" />
                  </tr>

                  {/* Sub-bagian Potongan Gaji */}
                  <tr>
                    <td />
                    <td colSpan={5} className="pt-1.5 pb-0.5 uppercase font-bold underline">
                      POTONGAN GAJI
                    </td>
                  </tr>
                  {gajiSections.length > 0 ? (
                    gajiSections.map((section, sIdx) => (
                      <React.Fragment key={`gaji-${section.grup || sIdx}`}>
                        {section.grup && (
                          <tr>
                            <td />
                            <td colSpan={5} className="pt-1 pb-0.5 uppercase font-normal">
                              {section.grup}
                            </td>
                          </tr>
                        )}
                        {section.items.map((item) => (
                          <tr key={`gaji-item-${item.id || item.masterPotonganId}`}>
                            <td />
                            <td className="w-7 text-right pr-2 py-[1px] tabular-nums">
                              {item.no}
                            </td>
                            <td className="py-[1px] uppercase">{item.nama}</td>
                            <td className="text-center py-[1px]">:</td>
                            <td className="pl-1 py-[1px]">Rp</td>
                            <td className="text-right py-[1px] tabular-nums">
                              {formatSlipAccounting(item.nominal)}
                            </td>
                          </tr>
                        ))}
                      </React.Fragment>
                    ))
                  ) : (
                    <tr>
                      <td />
                      <td colSpan={5} className="py-1 italic text-slate-500">
                        Tidak ada potongan gaji aktif
                      </td>
                    </tr>
                  )}

                  {/* Sub-bagian Potongan Tunkin */}
                  <tr>
                    <td />
                    <td colSpan={5} className="pt-2 pb-0.5 uppercase font-bold underline">
                      POTONGAN TUNJANGAN KINERJA (TUNKIN)
                    </td>
                  </tr>
                  {tunkinSections.length > 0 ? (
                    tunkinSections.map((section, sIdx) => (
                      <React.Fragment key={`tunkin-${section.grup || sIdx}`}>
                        {section.grup && (
                          <tr>
                            <td />
                            <td colSpan={5} className="pt-1 pb-0.5 uppercase font-normal">
                              {section.grup}
                            </td>
                          </tr>
                        )}
                        {section.items.map((item) => (
                          <tr key={`tunkin-item-${item.id || item.masterPotonganId}`}>
                            <td />
                            <td className="w-7 text-right pr-2 py-[1px] tabular-nums">
                              {item.no}
                            </td>
                            <td className="py-[1px] uppercase">{item.nama}</td>
                            <td className="text-center py-[1px]">:</td>
                            <td className="pl-1 py-[1px]">Rp</td>
                            <td className="text-right py-[1px] tabular-nums">
                              {formatSlipAccounting(item.nominal)}
                            </td>
                          </tr>
                        ))}
                      </React.Fragment>
                    ))
                  ) : (
                    <tr>
                      <td />
                      <td colSpan={5} className="py-1 italic text-slate-500">
                        Tidak ada potongan tunkin aktif
                      </td>
                    </tr>
                  )}

                  <tr>
                    <td colSpan={6} className="h-3" />
                  </tr>

                  {/* JUMLAH POTONGAN SELURUHNYA */}
                  <tr className="font-bold">
                    <td />
                    <td />
                    <td colSpan={2} className="py-1 pr-2 tracking-tight">
                      <div className="flex items-baseline overflow-hidden">
                        <span className="shrink-0 uppercase">* JUMLAH POTONGAN SELURUHNYA</span>
                        <span className="flex-1 border-b border-dotted border-black mx-1" />
                      </div>
                    </td>
                    <td className="pl-1 py-1 border-t border-black border-b-[3px] border-double border-black">
                      Rp
                    </td>
                    <td className="text-right py-1 pr-0.5 tabular-nums border-t border-black border-b-[3px] border-double border-black">
                      {formatSlipAccounting(grandTotalPotongan)}
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* II. PEMINDAHAN BUKUAN KE BANK */}
              <table className="w-full text-[11px] border-collapse mt-3">
                <tbody>
                  <tr>
                    <td className="w-5 py-[1px]">II</td>
                    <td className="uppercase py-[1px]">PEMINDAHAN BUKUAN KE BANK</td>
                    <td className="w-3 text-center py-[1px]">:</td>
                    <td className="w-7" />
                    <td className="w-24" />
                  </tr>
                  <tr>
                    <td />
                    <td className="py-[1px] pl-4 uppercase">1. GAJI KOTOR</td>
                    <td className="text-center py-[1px]">:</td>
                    <td className="pl-1 py-[1px]">Rp</td>
                    <td className="text-right py-[1px] tabular-nums">
                      {formatSlipAccounting(gajiKotor)}
                    </td>
                  </tr>
                  <tr>
                    <td />
                    <td className="py-[1px] pl-4 uppercase">2. TUNKIN KOTOR</td>
                    <td className="text-center py-[1px]">:</td>
                    <td className="pl-1 py-[1px]">Rp</td>
                    <td className="text-right py-[1px] tabular-nums">
                      {formatSlipAccounting(tunkinKotor)}
                    </td>
                  </tr>
                  <tr className="font-bold">
                    <td />
                    <td className="py-[1px] pl-1 uppercase">A. JUMLAH PENERIMAAN KOTOR</td>
                    <td className="text-center py-[1px]">:</td>
                    <td className="pl-1 py-[1px]">Rp</td>
                    <td className="text-right py-[1px] tabular-nums">
                      {formatSlipAccounting(grandTotalKotor)}
                    </td>
                  </tr>
                  <tr className="font-bold">
                    <td />
                    <td className="py-[1px] pl-1 uppercase">B. JUMLAH POTONGAN (GAJI + TUNKIN)</td>
                    <td className="text-center py-[1px]">:</td>
                    <td className="pl-1 py-[1px] border-b-[3px] border-double border-black">
                      Rp
                    </td>
                    <td className="text-right py-[1px] tabular-nums border-b-[3px] border-double border-black">
                      {formatSlipAccounting(grandTotalPotongan)}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={5} className="h-1.5" />
                  </tr>
                  <tr className="font-bold">
                    <td />
                    <td className="py-[1px] pl-1 uppercase">C. JUMLAH TOTAL YANG DITRANSFER</td>
                    <td className="text-center py-[1px]">:</td>
                    <td className="pl-1 py-[1px]">Rp</td>
                    <td className="text-right py-[1px] tabular-nums">
                      {formatSlipAccounting(grandTotalBersih)}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={5} className="h-1.5" />
                  </tr>
                  <tr className="font-bold">
                    <td />
                    <td colSpan={2} className="py-1 pl-6 uppercase">
                      * JUMLAH PENERIMAAN
                    </td>
                    <td className="pl-1 py-1 border-t border-black border-b-[3px] border-double border-black">
                      Rp
                    </td>
                    <td className="text-right py-1 tabular-nums border-t border-black border-b-[3px] border-double border-black">
                      {formatSlipAccounting(grandTotalBersih)}
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* BLOK TANDA TANGAN JURU BAYAR */}
              <div className="flex justify-end mt-5">
                <div className="w-60 text-center text-[11px] leading-[1.3]">
                  <p>
                    {slip.instansi?.kotaTtd || 'Semarang'}, 01 {getBulanTitle(slip.periode.bulan)}{' '}
                    {slip.periode.tahun}
                  </p>
                  <p>{slip.instansi?.jabatanBendahara || 'Juru Bayar'}</p>

                  {slip.instansi?.ttdUrl ? (
                    <div className="h-14 flex items-center justify-center my-0.5">
                      <img
                        src={slip.instansi.ttdUrl}
                        alt="Tanda Tangan Juru Bayar"
                        className="max-h-14 max-w-[160px] object-contain"
                      />
                    </div>
                  ) : (
                    <div className="h-14" />
                  )}

                  <p>{slip.instansi?.namaBendahara || 'BENDAHARA'}</p>
                  <p>
                    {slip.instansi?.pangkatBendahara || ''} NRP {slip.instansi?.nrpBendahara || '-'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
