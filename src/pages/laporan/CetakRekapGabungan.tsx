import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { periodeApi } from '../../api/periode.api';
import { laporanApi } from '../../api/laporan.api';
import { RekapGabunganPrint } from '../../components/print/RekapGabunganPrint';
import { showError } from '../../utils/alert';
import { Printer, Download, FileSpreadsheet, Users, Wallet, MinusCircle, CheckCircle2 } from 'lucide-react';

export const CetakRekapGabungan: React.FC = () => {
  const [selectedPeriodeId, setSelectedPeriodeId] = useState<string>('');
  const [isExporting, setIsExporting] = useState(false);

  const { data: periodes } = useQuery({
    queryKey: ['periodes'],
    queryFn: async () => {
      const res = await periodeApi.getAll();
      if (res && res.length > 0 && !selectedPeriodeId) {
        const active = res.find((p) => p.status === 'AKTIF') || res[0];
        setSelectedPeriodeId(active.id);
      }
      return res;
    },
  });

  const { data: rekapData, isLoading } = useQuery({
    queryKey: ['rekap-gabungan', selectedPeriodeId],
    queryFn: () => laporanApi.getRekapGabungan(selectedPeriodeId),
    enabled: !!selectedPeriodeId,
  });

  const handlePrint = () => {
    window.print();
  };

  const handleExportExcel = async () => {
    if (!selectedPeriodeId) return;
    try {
      setIsExporting(true);
      await laporanApi.exportRekapGabunganExcel(selectedPeriodeId);
    } catch (err: any) {
      showError('Gagal Ekspor Excel', err.response?.data?.message || 'Gagal mengekspor data ke Excel');
    } finally {
      setIsExporting(false);
    }
  };

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const totalPotonganSemua =
    (rekapData?.summary.totalPotonganGaji ?? 0) + (rekapData?.summary.totalPotonganTunkin ?? 0);

  return (
    <div className="space-y-6">
      {/* Kontrol Toolbar & Filter (Disembunyikan saat cetak) */}
      <div className="no-print bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-xl font-black text-slate-800">
              Rekapitulasi Penggajian Gabungan (Gaji & Tunkin)
            </h2>
            <p className="text-xs text-slate-500">
              Rekapitulasi induk penerimaan seluruh personel satuan kerja dalam satu tabel komprehensif
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
            <button
              onClick={handleExportExcel}
              disabled={!rekapData || rekapData.rows.length === 0 || isExporting}
              className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 shadow-xs transition-all cursor-pointer disabled:opacity-50"
            >
              <Download className="h-4 w-4 text-slate-950" />
              <span>{isExporting ? 'Mengekspor...' : 'Export Excel (.xlsx)'}</span>
            </button>

            <button
              onClick={handlePrint}
              disabled={!rekapData || rekapData.rows.length === 0}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-xs transition-all cursor-pointer disabled:opacity-50"
            >
              <Printer className="h-4 w-4" />
              <span>Cetak / Cetak PDF</span>
            </button>
          </div>
        </div>

        {/* Filter Periode */}
        <div className="flex items-center gap-3 text-xs">
          <label className="font-bold text-slate-700">Pilih Periode Penggajian:</label>
          <select
            value={selectedPeriodeId}
            onChange={(e) => setSelectedPeriodeId(e.target.value)}
            className="p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-bold text-slate-800 min-w-[260px]"
          >
            {periodes?.map((p) => (
              <option key={p.id} value={p.id}>
                Bulan {p.bulan} / {p.tahun} ({p.status})
              </option>
            ))}
          </select>
        </div>

        {/* Kartu Ringkasan Finansial */}
        {rekapData && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 pt-2">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <div className="flex items-center gap-2 text-slate-500 text-[11px] mb-1">
                <Users className="h-3.5 w-3.5" />
                <span>Total Personel</span>
              </div>
              <p className="text-lg font-black text-slate-800">
                {rekapData.summary.totalPersonel} Orang
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <div className="flex items-center gap-2 text-slate-500 text-[11px] mb-1">
                <Wallet className="h-3.5 w-3.5" />
                <span>Total Gaji Bersih</span>
              </div>
              <p className="text-sm font-black text-emerald-700">
                {formatRupiah(rekapData.summary.totalGajiBersih)}
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <div className="flex items-center gap-2 text-slate-500 text-[11px] mb-1">
                <FileSpreadsheet className="h-3.5 w-3.5" />
                <span>Total Tunkin Bersih</span>
              </div>
              <p className="text-sm font-black text-teal-700">
                {formatRupiah(rekapData.summary.totalTunkinBersih)}
              </p>
            </div>

            <div className="p-3 bg-rose-50 rounded-xl border border-rose-200">
              <div className="flex items-center gap-2 text-rose-700 text-[11px] mb-1">
                <MinusCircle className="h-3.5 w-3.5" />
                <span>Total Potongan</span>
              </div>
              <p className="text-sm font-black text-rose-600">
                - {formatRupiah(totalPotonganSemua)}
              </p>
            </div>

            <div className="p-3 bg-indigo-50 rounded-xl border border-indigo-200">
              <div className="flex items-center gap-2 text-indigo-700 text-[11px] mb-1">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Grand Total Bersih</span>
              </div>
              <p className="text-sm font-black text-indigo-900">
                {formatRupiah(rekapData.summary.grandTotalBersih)}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Pratinjau Tampilan Cetak */}
      <div className="bg-slate-200/60 p-4 rounded-2xl print:bg-transparent print:p-0 print:overflow-visible">
        {isLoading ? (
          <div className="p-12 text-center text-slate-500 bg-white rounded-xl">
            Memuat rekapitulasi penggajian gabungan...
          </div>
        ) : rekapData && rekapData.rows.length > 0 ? (
          <RekapGabunganPrint data={rekapData} />
        ) : (
          <div className="p-12 text-center text-slate-400 bg-white rounded-xl">
            Belum ada data penggajian untuk periode yang dipilih.
          </div>
        )}
      </div>
    </div>
  );
};
