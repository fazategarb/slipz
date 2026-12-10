import React from 'react';
import type { SlipGabunganData } from '../../types';
import {
  chunkItems,
  formatSlipAccounting,
  getBulanTitle,
  getBulanUpper,
  groupPotonganWithNumbers,
} from '../../utils/slipFormat';

interface SlipGabunganPrintProps {
  slips: SlipGabunganData[];
}

export const SlipGabunganPrint: React.FC<SlipGabunganPrintProps> = ({ slips }) => {
  const pages = chunkItems(slips, 4);

  return (
    <div className="print-container">
      {pages.map((pageSlips, pageIdx) => (
        <div
          key={`gabungan-page-${pageIdx}`}
          className="print-page print-page-avoid bg-white text-black w-full max-w-[820px] mx-auto mb-6 shadow-sm border border-slate-300 p-3 print:border-none print:shadow-none print:mb-0 print:p-0 print:max-w-none font-sans"
        >
          {/* Grid 2 Kolom x 2 Baris = 4 Slip Gabungan per Kertas A4 Portrait */}
          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5 items-stretch">
            {pageSlips.map((slip, idx) => {
              const gajiKotor = Number(slip.gaji.gajiKotor || 0);
              const totalPotGaji = Number(slip.gaji.totalPotongan || 0);
              const tunkinKotor = Number(slip.tunkin.tunkinKotor || 0);
              const totalPotTunkin = Number(slip.tunkin.totalPotongan || 0);

              const grandTotalKotor = gajiKotor + tunkinKotor;
              const grandTotalPotongan = totalPotGaji + totalPotTunkin;
              const grandTotalBersih = grandTotalKotor - grandTotalPotongan;

              const gajiSections = groupPotonganWithNumbers(slip.gaji.potongan || []);
              const gajiCount = slip.gaji.potongan?.length || 0;
              const tunkinSections = groupPotonganWithNumbers(slip.tunkin.potongan || []).map(
                (sec) => ({
                  ...sec,
                  items: sec.items.map((item) => ({ ...item, no: item.no + gajiCount })),
                }),
              );

              const pangkatDisplay = [
                slip.personel.pangkat?.toUpperCase(),
                slip.personel.korp && slip.personel.korp !== '-'
                  ? slip.personel.korp.toUpperCase()
                  : '',
              ]
                .filter(Boolean)
                .join('  ');

              return (
                <div
                  key={slip.id || `${pageIdx}-${idx}`}
                  className="border border-black px-2.5 py-1.5 text-[7.5px] leading-[1.14] bg-white flex flex-col justify-between break-inside-avoid"
                >
                  <div>
                    {/* KOP KIRI ATAS */}
                    <div className="mb-1">
                      <div className="inline-block text-center border-b border-black pb-0.5 px-0.5">
                        <div className="uppercase tracking-wide font-normal text-[7px] leading-tight">
                          {slip.instansi?.namaSatuan || 'INFORMASI DAN PENGOLAHAN DATA'}
                        </div>
                        <div className="uppercase tracking-wide font-normal text-[7px] leading-tight">
                          {slip.instansi?.namaInstansi || 'JURU BAYAR'}
                        </div>
                      </div>
                    </div>

                    {/* JUDUL SLIP */}
                    <div className="text-center font-bold text-[9px] tracking-wide uppercase my-1">
                      SLIP GAJI &amp; TUNJANGAN KINERJA
                    </div>

                    {/* BIODATA PERSONEL */}
                    <table className="w-full text-[7.5px] border-collapse mb-0.5">
                      <tbody>
                        <tr>
                          <td className="w-24 py-[0.5px] uppercase">PEMBAYARAN BULAN</td>
                          <td className="w-2 text-center">:</td>
                          <td className="uppercase">
                            {getBulanUpper(slip.periode.bulan)} {slip.periode.tahun}
                          </td>
                        </tr>
                        <tr>
                          <td className="py-[0.5px] uppercase">NAMA</td>
                          <td className="text-center">:</td>
                          <td className="uppercase font-medium truncate max-w-[190px]">
                            {slip.personel.nama}
                          </td>
                        </tr>
                        <tr>
                          <td className="py-[0.5px] uppercase">PANGKAT/GOL</td>
                          <td className="text-center">:</td>
                          <td className="uppercase whitespace-pre">{pangkatDisplay}</td>
                        </tr>
                        <tr>
                          <td className="py-[0.5px] uppercase">NRP/NIP</td>
                          <td className="text-center">:</td>
                          <td>{slip.personel.nrp}</td>
                        </tr>
                        <tr>
                          <td className="py-[0.5px] uppercase">NO. REKENING</td>
                          <td className="text-center">:</td>
                          <td>{slip.personel.noRekening || '-'}</td>
                        </tr>
                      </tbody>
                    </table>

                    {/* GARIS PEMBATAS GANDA */}
                    <div className="border-t-[1.5px] border-b-[1.5px] border-black h-[3px] my-1" />

                    {/* I. PERINCIAN POTONGAN GAJI & TUNKIN */}
                    <table className="w-full text-[7.2px] leading-[1.12] border-collapse">
                      <tbody>
                        <tr>
                          <td className="w-3 font-normal py-[0.5px]">I.</td>
                          <td colSpan={2} className="uppercase py-[0.5px]">
                            PERINCIAN POTONGAN
                          </td>
                          <td className="w-2 text-center">:</td>
                          <td className="w-4" />
                          <td className="w-16" />
                        </tr>

                        {/* Sub-bagian Potongan Gaji */}
                        <tr>
                          <td />
                          <td colSpan={5} className="pt-0.5 pb-[0.5px] uppercase font-bold underline">
                            POTONGAN GAJI
                          </td>
                        </tr>
                        {gajiSections.length > 0 ? (
                          gajiSections.map((section, sIdx) => (
                            <React.Fragment key={`gaji-${section.grup || sIdx}`}>
                              {section.grup && (
                                <tr>
                                  <td />
                                  <td colSpan={5} className="pt-0.5 uppercase font-normal">
                                    {section.grup}
                                  </td>
                                </tr>
                              )}
                              {section.items.map((item) => (
                                <tr key={`gaji-item-${item.id || item.masterPotonganId}`}>
                                  <td />
                                  <td className="w-4 text-right pr-1 py-[0.5px] tabular-nums">
                                    {item.no}
                                  </td>
                                  <td className="py-[0.5px] uppercase">{item.nama}</td>
                                  <td className="text-center py-[0.5px]">:</td>
                                  <td className="pl-0.5 py-[0.5px]">Rp</td>
                                  <td className="text-right py-[0.5px] tabular-nums">
                                    {formatSlipAccounting(item.nominal)}
                                  </td>
                                </tr>
                              ))}
                            </React.Fragment>
                          ))
                        ) : (
                          <tr>
                            <td />
                            <td colSpan={5} className="py-0.5 italic text-slate-500">
                              Tidak ada potongan gaji aktif
                            </td>
                          </tr>
                        )}

                        {/* Sub-bagian Potongan Tunkin */}
                        <tr>
                          <td />
                          <td colSpan={5} className="pt-1 pb-[0.5px] uppercase font-bold underline">
                            POTONGAN TUNJANGAN KINERJA (TUNKIN)
                          </td>
                        </tr>
                        {tunkinSections.length > 0 ? (
                          tunkinSections.map((section, sIdx) => (
                            <React.Fragment key={`tunkin-${section.grup || sIdx}`}>
                              {section.grup && (
                                <tr>
                                  <td />
                                  <td colSpan={5} className="pt-0.5 uppercase font-normal">
                                    {section.grup}
                                  </td>
                                </tr>
                              )}
                              {section.items.map((item) => (
                                <tr key={`tunkin-item-${item.id || item.masterPotonganId}`}>
                                  <td />
                                  <td className="w-4 text-right pr-1 py-[0.5px] tabular-nums">
                                    {item.no}
                                  </td>
                                  <td className="py-[0.5px] uppercase">{item.nama}</td>
                                  <td className="text-center py-[0.5px]">:</td>
                                  <td className="pl-0.5 py-[0.5px]">Rp</td>
                                  <td className="text-right py-[0.5px] tabular-nums">
                                    {formatSlipAccounting(item.nominal)}
                                  </td>
                                </tr>
                              ))}
                            </React.Fragment>
                          ))
                        ) : (
                          <tr>
                            <td />
                            <td colSpan={5} className="py-0.5 italic text-slate-500">
                              Tidak ada potongan tunkin aktif
                            </td>
                          </tr>
                        )}

                        <tr>
                          <td colSpan={6} className="h-1" />
                        </tr>

                        {/* JUMLAH POTONGAN SELURUHNYA */}
                        <tr className="font-bold">
                          <td />
                          <td />
                          <td colSpan={2} className="py-0.5 pr-1 tracking-tight">
                            <div className="flex items-baseline overflow-hidden">
                              <span className="shrink-0 uppercase">* JUMLAH POTONGAN SELURUHNYA</span>
                              <span className="flex-1 border-b border-dotted border-black mx-0.5" />
                            </div>
                          </td>
                          <td className="pl-0.5 py-0.5 border-t border-black border-b-[2px] border-double border-black">
                            Rp
                          </td>
                          <td className="text-right py-0.5 tabular-nums border-t border-black border-b-[2px] border-double border-black">
                            {formatSlipAccounting(grandTotalPotongan)}
                          </td>
                        </tr>
                      </tbody>
                    </table>

                    {/* II. PEMINDAHAN BUKUAN KE BANK */}
                    <table className="w-full text-[7.2px] leading-[1.12] border-collapse mt-1">
                      <tbody>
                        <tr>
                          <td className="w-3 py-[0.5px]">II</td>
                          <td className="uppercase py-[0.5px]">PEMINDAHAN BUKUAN KE BANK</td>
                          <td className="w-2 text-center py-[0.5px]">:</td>
                          <td className="w-4" />
                          <td className="w-16" />
                        </tr>
                        <tr>
                          <td />
                          <td className="py-[0.5px] pl-2.5 uppercase">1. GAJI KOTOR</td>
                          <td className="text-center py-[0.5px]">:</td>
                          <td className="pl-0.5 py-[0.5px]">Rp</td>
                          <td className="text-right py-[0.5px] tabular-nums">
                            {formatSlipAccounting(gajiKotor)}
                          </td>
                        </tr>
                        <tr>
                          <td />
                          <td className="py-[0.5px] pl-2.5 uppercase">2. TUNKIN KOTOR</td>
                          <td className="text-center py-[0.5px]">:</td>
                          <td className="pl-0.5 py-[0.5px]">Rp</td>
                          <td className="text-right py-[0.5px] tabular-nums">
                            {formatSlipAccounting(tunkinKotor)}
                          </td>
                        </tr>
                        <tr className="font-bold">
                          <td />
                          <td className="py-[0.5px] pl-0.5 uppercase">
                            A. JUMLAH PENERIMAAN KOTOR
                          </td>
                          <td className="text-center py-[0.5px]">:</td>
                          <td className="pl-0.5 py-[0.5px]">Rp</td>
                          <td className="text-right py-[0.5px] tabular-nums">
                            {formatSlipAccounting(grandTotalKotor)}
                          </td>
                        </tr>
                        <tr className="font-bold">
                          <td />
                          <td className="py-[0.5px] pl-0.5 uppercase">
                            B. JUMLAH POTONGAN (GAJI + TUNKIN)
                          </td>
                          <td className="text-center py-[0.5px]">:</td>
                          <td className="pl-0.5 py-[0.5px] border-b-[2px] border-double border-black">
                            Rp
                          </td>
                          <td className="text-right py-[0.5px] tabular-nums border-b-[2px] border-double border-black">
                            {formatSlipAccounting(grandTotalPotongan)}
                          </td>
                        </tr>
                        <tr className="font-bold">
                          <td />
                          <td className="py-[0.5px] pl-0.5 uppercase">
                            C. JUMLAH TOTAL YANG DITRANSFER
                          </td>
                          <td className="text-center py-[0.5px]">:</td>
                          <td className="pl-0.5 py-[0.5px]">Rp</td>
                          <td className="text-right py-[0.5px] tabular-nums">
                            {formatSlipAccounting(grandTotalBersih)}
                          </td>
                        </tr>
                        <tr className="font-bold">
                          <td />
                          <td colSpan={2} className="py-0.5 pl-4 uppercase">
                            * JUMLAH PENERIMAAN
                          </td>
                          <td className="pl-0.5 py-0.5 border-t border-black border-b-[2px] border-double border-black">
                            Rp
                          </td>
                          <td className="text-right py-0.5 tabular-nums border-t border-black border-b-[2px] border-double border-black">
                            {formatSlipAccounting(grandTotalBersih)}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* BLOK TANDA TANGAN JURU BAYAR */}
                  <div className="flex justify-end mt-1.5">
                    <div className="w-40 text-center text-[7.5px] leading-[1.15]">
                      <p>
                        {slip.instansi?.kotaTtd || 'Semarang'}, 01{' '}
                        {getBulanTitle(slip.periode.bulan)} {slip.periode.tahun}
                      </p>
                      <p>{slip.instansi?.jabatanBendahara || 'Juru Bayar'}</p>

                      {slip.instansi?.ttdUrl ? (
                        <div className="h-8 flex items-center justify-center my-0.5">
                          <img
                            src={slip.instansi.ttdUrl}
                            alt="Tanda Tangan Juru Bayar"
                            className="max-h-8 max-w-[100px] object-contain"
                          />
                        </div>
                      ) : (
                        <div className="h-8" />
                      )}

                      <p className="font-semibold">{slip.instansi?.namaBendahara || 'BENDAHARA'}</p>
                      <p>
                        {slip.instansi?.pangkatBendahara || ''} NRP{' '}
                        {slip.instansi?.nrpBendahara || '-'}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};
