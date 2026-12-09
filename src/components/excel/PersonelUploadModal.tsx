import React, { useState } from 'react';
import type { PersonelExcelPreviewResponse } from '../../types';
import { confirmAction, showSuccess, showError } from '../../utils/alert';
import { Upload, CheckCircle2, AlertTriangle, X, Check, RefreshCw, Minus } from 'lucide-react';

interface PersonelUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPreview: (file: File) => Promise<PersonelExcelPreviewResponse>;
  onImport: (items: any[]) => Promise<{ message: string; totalSaved: number }>;
}

export const PersonelUploadModal: React.FC<PersonelUploadModalProps> = ({
  isOpen,
  onClose,
  onPreview,
  onImport,
}) => {
  const [isParsing, setIsParsing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewData, setPreviewData] = useState<PersonelExcelPreviewResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleClose = () => {
    setPreviewData(null);
    setErrorMessage(null);
    onClose();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setErrorMessage(null);
    setIsParsing(true);
    try {
      const result = await onPreview(selectedFile);
      setPreviewData(result);
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || 'Gagal membaca file Excel.');
      setPreviewData(null);
    } finally {
      setIsParsing(false);
      e.target.value = '';
    }
  };

  const handleConfirmImport = async () => {
    if (!previewData) return;

    // Hanya kirim baris BARU atau UPDATE (lewatin ERROR dan SAMA)
    const itemsToSave = previewData.rows
      .filter((r) => r.status === 'BARU' || r.status === 'UPDATE')
      .map((r) => ({
        nrp: r.nrp,
        nama: r.nama,
        pangkat: r.pangkat,
        korp: r.korp || undefined,
        jabatan: r.jabatan || undefined,
        noRekening: r.noRekening || undefined,
      }));

    if (itemsToSave.length === 0) {
      showError('Tidak Ada Perubahan', 'Tidak ada data personel baru atau perubahan yang siap disimpan.');
      return;
    }

    const { newCount, updateCount, errorCount } = previewData.summary;
    const summaryText = `Simpan ${newCount} personel baru dan ${updateCount} pembaruan data ke database?${
      errorCount > 0 ? ` (${errorCount} baris error akan diabaikan)` : ''
    }`;

    const confirmed = await confirmAction({
      title: 'Konfirmasi Import Personel',
      text: summaryText,
      confirmButtonText: 'Ya, Simpan ke Database',
      cancelButtonText: 'Batal',
      icon: 'question',
    });

    if (!confirmed) return;

    setIsSubmitting(true);
    try {
      const res = await onImport(itemsToSave);
      handleClose();
      showSuccess('Import Personel Berhasil', res.message);
    } catch (err: any) {
      const msg = err.response?.data?.message;
      const formatted = Array.isArray(msg) ? msg.join(', ') : msg || 'Gagal menyimpan data personel.';
      setErrorMessage(formatted);
      showError('Gagal Mengimpor', formatted);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header Modal */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="text-base font-bold text-slate-800">Import Massal Master Personel</h3>
            <p className="text-xs text-slate-500">
              Unggah file template Master Personel (.xlsx) yang telah ditambahkan baris personel baru di bawahnya
            </p>
          </div>
          <button
            onClick={handleClose}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {!previewData && (
            <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:border-emerald-500 transition-colors">
              <Upload className="h-10 w-10 text-slate-400 mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-700">
                Pilih file template Master Personel (.xlsx) yang sudah diisi
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Sistem memvalidasi NRP (6-19 digit angka), No Rekening (opsional, 8-20 digit angka), Pangkat, dan Korp
              </p>

              <label className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 cursor-pointer shadow-sm">
                <span>Pilih File Excel</span>
                <input
                  type="file"
                  accept=".xlsx, .xls"
                  onChange={handleFileChange}
                  className="hidden"
                  disabled={isParsing}
                />
              </label>

              {isParsing && (
                <p className="mt-3 text-xs text-emerald-600 font-semibold animate-pulse">
                  Sedang membaca dan memvalidasi seluruh baris...
                </p>
              )}
            </div>
          )}

          {errorMessage && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {previewData && (
            <div className="space-y-4">
              {/* Summary Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <p className="text-[11px] text-slate-500 font-medium">Total Baris</p>
                  <p className="text-lg font-black text-slate-800">{previewData.summary.totalRows}</p>
                </div>
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                  <p className="text-[11px] text-emerald-700 font-medium">Personel Baru (Tambah)</p>
                  <p className="text-lg font-black text-emerald-700">{previewData.summary.newCount}</p>
                </div>
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
                  <p className="text-[11px] text-amber-800 font-medium">Diperbarui / Sama</p>
                  <p className="text-lg font-black text-amber-800">
                    {previewData.summary.updateCount}{' '}
                    <span className="text-xs font-semibold text-amber-700">
                      ({previewData.summary.unchangedCount} sama)
                    </span>
                  </p>
                </div>
                <div className="p-3 bg-rose-50 rounded-xl border border-rose-200">
                  <p className="text-[11px] text-rose-700 font-medium">Baris Tidak Valid</p>
                  <p className="text-lg font-black text-rose-700">{previewData.summary.errorCount}</p>
                </div>
              </div>

              {/* Table Preview */}
              <div className="border border-slate-200 rounded-xl overflow-x-auto max-h-80">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 font-bold text-slate-700 sticky top-0 text-[11px] uppercase">
                    <tr>
                      <th className="p-2.5">Baris</th>
                      <th className="p-2.5">Status</th>
                      <th className="p-2.5">NRP / NIP</th>
                      <th className="p-2.5">Nama Lengkap</th>
                      <th className="p-2.5">Pangkat / Korp</th>
                      <th className="p-2.5">Jabatan</th>
                      <th className="p-2.5">No. Rekening</th>
                      <th className="p-2.5">Keterangan Validasi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {previewData.rows.map((row) => (
                      <tr
                        key={row.rowNumber}
                        className={
                          row.status === 'ERROR'
                            ? 'bg-rose-50/60'
                            : row.status === 'BARU'
                              ? 'bg-emerald-50/30'
                              : row.status === 'UPDATE'
                                ? 'bg-amber-50/40'
                                : 'hover:bg-slate-50'
                        }
                      >
                        <td className="p-2.5 text-slate-500 font-mono">#{row.rowNumber}</td>
                        <td className="p-2.5">
                          {row.status === 'BARU' && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-200">
                              <CheckCircle2 className="h-3 w-3" /> BARU
                            </span>
                          )}
                          {row.status === 'UPDATE' && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded border border-amber-200">
                              <RefreshCw className="h-3 w-3" /> UPDATE
                            </span>
                          )}
                          {row.status === 'SAMA' && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                              <Minus className="h-3 w-3" /> SUDAH ADA
                            </span>
                          )}
                          {row.status === 'ERROR' && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded border border-rose-200">
                              <AlertTriangle className="h-3 w-3" /> ERROR
                            </span>
                          )}
                        </td>
                        <td className="p-2.5 font-mono font-semibold text-slate-900">{row.nrp || '-'}</td>
                        <td className="p-2.5 font-bold text-slate-800">{row.nama || '-'}</td>
                        <td className="p-2.5 text-slate-700">
                          {row.pangkat || '-'} {row.korp ? `(${row.korp})` : ''}
                        </td>
                        <td className="p-2.5 text-slate-600">{row.jabatan || '-'}</td>
                        <td className="p-2.5 font-mono text-slate-700">{row.noRekening || '-'}</td>
                        <td className="p-2.5">
                          {row.errors.length > 0 ? (
                            <span className="text-rose-600 font-semibold">{row.errors.join('; ')}</span>
                          ) : row.status === 'BARU' ? (
                            <span className="text-emerald-700 font-medium">Siap ditambahkan</span>
                          ) : row.status === 'UPDATE' ? (
                            <span className="text-amber-800 font-medium">Siap diperbarui</span>
                          ) : (
                            <span className="text-slate-400">Identik (dilewati)</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer Modal */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <button
            onClick={() => {
              setPreviewData(null);
              setErrorMessage(null);
            }}
            disabled={!previewData || isSubmitting}
            className="text-xs text-slate-600 hover:text-slate-800 font-medium underline disabled:opacity-40 cursor-pointer"
          >
            Pilih File Lain
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              Batal
            </button>
            {previewData && (
              <button
                onClick={handleConfirmImport}
                disabled={isSubmitting || previewData.summary.validCount === 0}
                className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-sm transition-colors flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                <Check className="h-4 w-4" />
                <span>
                  {isSubmitting
                    ? 'Menyimpan...'
                    : `Simpan ${previewData.summary.validCount} Data (${previewData.summary.newCount} Baru, ${previewData.summary.updateCount} Update)`}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
