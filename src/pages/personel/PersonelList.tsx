import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { personelApi } from '../../api/personel.api';
import { settingsApi } from '../../api/settings.api';
import type { Personel } from '../../types';
import { confirmDestructive, showCredentials, showError, showToast, showSuccess } from '../../utils/alert';
import {
  PANGKAT_TNI_OPTIONS,
  PANGKAT_PNS_OPTIONS,
  ALL_PANGKAT_OPTIONS,
  KORP_OPTIONS,
  normalizeCanonicalOption,
} from '../../constants/personel';
import { Search, Plus, Edit, Trash2, KeyRound, Check, X, Download, Upload } from 'lucide-react';
import { PersonelUploadModal } from '../../components/excel/PersonelUploadModal';

export const PersonelList: React.FC = () => {
  const [search, setSearch] = useState('');
  const [selectedPersonel, setSelectedPersonel] = useState<Personel | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isEditUsernameOpen, setIsEditUsernameOpen] = useState(false);
  const [customUsername, setCustomUsername] = useState('');
  const [tempPassword, setTempPassword] = useState('');
  const [formData, setFormData] = useState({
    nrp: '',
    nama: '',
    pangkat: '',
    korp: '',
    jabatan: '',
    noRekening: '',
  });

  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['personels', search],
    queryFn: () => personelApi.getAll({ search, limit: 100 }),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => personelApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['personels'] });
      setIsModalOpen(false);
      resetForm();
      showSuccess('Berhasil Disimpan', 'Data personel baru berhasil ditambahkan.');
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message;
      showError('Gagal Menyimpan', Array.isArray(msg) ? msg.join(', ') : msg);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => personelApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['personels'] });
      setIsModalOpen(false);
      resetForm();
      showSuccess('Berhasil Diperbarui', 'Perubahan data personel berhasil disimpan.');
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message;
      showError('Gagal Memperbarui', Array.isArray(msg) ? msg.join(', ') : msg);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => personelApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['personels'] });
      showToast('Personel berhasil dinonaktifkan', 'success');
    },
    onError: (err: any) => {
      showError('Gagal Menonaktifkan', err.response?.data?.message);
    },
  });

  const createAccountMutation = useMutation({
    mutationFn: ({
      personelId,
      password,
      username,
    }: {
      personelId: string;
      password?: string;
      username?: string;
    }) => settingsApi.createForPersonel(personelId, password, username),
    onSuccess: (res: any) => {
      queryClient.invalidateQueries({ queryKey: ['personels'] });
      setIsAccountModalOpen(false);
      setCustomUsername('');
      setTempPassword('');
      showCredentials('Akun Login Berhasil Dibuat', res.user.username, res.initialPassword);
    },
    onError: (err: any) => {
      showError('Gagal Membuat Akun', err.response?.data?.message || 'Gagal membuat akun');
    },
  });

  const updateUsernameMutation = useMutation({
    mutationFn: ({ userId, username }: { userId: string; username: string }) =>
      settingsApi.updateUsername(userId, username),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['personels'] });
      setIsEditUsernameOpen(false);
      setCustomUsername('');
      showSuccess('Username Diperbarui', 'Username login personel berhasil diubah.');
    },
    onError: (err: any) => {
      showError('Gagal Mengubah Username', err.response?.data?.message || 'Gagal mengubah username');
    },
  });

  const resetForm = () => {
    setSelectedPersonel(null);
    setFormData({
      nrp: '',
      nama: '',
      pangkat: '',
      korp: '',
      jabatan: '',
      noRekening: '',
    });
  };

  const handleEdit = (p: Personel) => {
    setSelectedPersonel(p);
    setFormData({
      nrp: p.nrp,
      nama: p.nama,
      pangkat: normalizeCanonicalOption(p.pangkat, ALL_PANGKAT_OPTIONS),
      korp: p.korp ? normalizeCanonicalOption(p.korp, KORP_OPTIONS) : '',
      jabatan: p.jabatan || '',
      noRekening: p.noRekening || '',
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (p: Personel) => {
    const confirmed = await confirmDestructive({
      title: 'Nonaktifkan Personel?',
      text: `Data personel ${p.nama} (${p.nrp}) akan dinonaktifkan dari sistem.`,
      confirmButtonText: 'Ya, Nonaktifkan!',
      cancelButtonText: 'Batal',
    });
    if (confirmed) {
      deleteMutation.mutate(p.id);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const nrpClean = formData.nrp.trim();
    if (!/^\d{6,19}$/.test(nrpClean)) {
      showError('Validasi NRP/NIP Gagal', 'NRP/NIP wajib berupa angka dengan panjang 6 hingga 19 digit.');
      return;
    }

    const noRekClean = formData.noRekening.trim();
    if (noRekClean && !/^\d{8,20}$/.test(noRekClean)) {
      showError(
        'Validasi Nomor Rekening Gagal',
        'Nomor Rekening wajib berupa angka dengan panjang 8 hingga 20 digit.',
      );
      return;
    }

    const payload = {
      ...formData,
      nrp: nrpClean,
      noRekening: noRekClean,
    };

    if (selectedPersonel) {
      updateMutation.mutate({ id: selectedPersonel.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-800">Master Data Personel</h2>
          <p className="text-xs text-slate-500">Kelola informasi personel kedinasan, pangkat, jabatan, dan nomor rekening</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            onClick={() => personelApi.downloadTemplate()}
            title="Unduh template Excel berisi seluruh data personel yang ada untuk ditambah baris baru di bawahnya"
            className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="h-4 w-4 text-emerald-600" />
            <span>Download Template</span>
          </button>

          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
          >
            <Upload className="h-4 w-4 text-slate-950" />
            <span>Import Excel</span>
          </button>

          <button
            onClick={() => {
              resetForm();
              setIsModalOpen(true);
            }}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Personel</span>
          </button>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Cari berdasarkan nama, NRP, jabatan, atau nomor rekening..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800"
          />
        </div>
      </div>

      {/* Table Data */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 font-bold text-slate-600 border-b border-slate-200 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="p-3.5">NRP / NIP</th>
                <th className="p-3.5">Nama Personel</th>
                <th className="p-3.5">Pangkat / Korp</th>
                <th className="p-3.5">Jabatan</th>
                <th className="p-3.5">No. Rekening</th>
                <th className="p-3.5 text-center">Akun Login</th>
                <th className="p-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    Memuat data personel...
                  </td>
                </tr>
              ) : data?.data && data.data.length > 0 ? (
                data.data.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3.5 font-mono font-semibold text-slate-900">{p.nrp}</td>
                    <td className="p-3.5 font-bold text-slate-800">{p.nama}</td>
                    <td className="p-3.5 text-slate-700">
                      {p.pangkat} {p.korp ? `(${p.korp})` : ''}
                    </td>
                    <td className="p-3.5 text-slate-600">{p.jabatan || '-'}</td>
                    <td className="p-3.5 font-mono text-slate-700">{p.noRekening || '-'}</td>
                    <td className="p-3.5 text-center">
                      {p.user ? (
                        <div className="inline-flex items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            <Check className="h-3 w-3" /> {p.user.username}
                          </span>
                          <button
                            onClick={() => {
                              setSelectedPersonel(p);
                              setCustomUsername(p.user?.username || '');
                              setIsEditUsernameOpen(true);
                            }}
                            title="Ubah Username Login"
                            className="p-1 text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 rounded transition-colors cursor-pointer"
                          >
                            <Edit className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setSelectedPersonel(p);
                            const suggested = p.nama
                              .trim()
                              .split(/\s+/)[0]
                              .toLowerCase()
                              .replace(/[^a-z0-9._-]/g, '');
                            setCustomUsername(suggested || p.nrp);
                            setTempPassword('');
                            setIsAccountModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-900 hover:text-amber-950 bg-amber-100 hover:bg-amber-200 border border-amber-300 px-2.5 py-1 rounded-lg transition-colors cursor-pointer shadow-2xs"
                        >
                          <KeyRound className="h-3 w-3 text-amber-700" /> Buat Akun
                        </button>
                      )}
                    </td>
                    <td className="p-3.5 text-right space-x-1">
                      <button
                        onClick={() => handleEdit(p)}
                        className="p-1.5 text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                        title="Edit Data"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(p)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title="Hapus / Nonaktifkan"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    Tidak ada data personel ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Form Tambah / Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-800 text-sm">
                {selectedPersonel ? 'Edit Data Personel' : 'Tambah Personel Baru'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-slate-700">NRP / NIP *</label>
                  <span className="text-[10px] font-mono text-slate-500">
                    {formData.nrp.length}/19 digit (min. 6)
                  </span>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  minLength={6}
                  maxLength={19}
                  value={formData.nrp}
                  onChange={(e) =>
                    setFormData({ ...formData, nrp: e.target.value.replace(/\D/g, '').slice(0, 19) })
                  }
                  placeholder="Contoh: 11020034560181 (6-19 digit angka)"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Nama Lengkap *</label>
                <input
                  type="text"
                  required
                  value={formData.nama}
                  onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                  placeholder="Nama lengkap beserta gelar"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Pangkat *</label>
                  <select
                    required
                    value={formData.pangkat}
                    onChange={(e) => {
                      const nextPangkat = e.target.value;
                      setFormData((prev) => ({
                        ...prev,
                        pangkat: nextPangkat,
                        korp: nextPangkat.startsWith('PNS') ? '' : prev.korp,
                      }));
                    }}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 font-medium"
                  >
                    <option value="">-- Pilih Pangkat --</option>
                    {formData.pangkat && !ALL_PANGKAT_OPTIONS.includes(formData.pangkat) && (
                      <option value={formData.pangkat}>{formData.pangkat} (Data Lama)</option>
                    )}
                    <optgroup label="Pangkat TNI">
                      {PANGKAT_TNI_OPTIONS.map((pangkat) => (
                        <option key={pangkat} value={pangkat}>
                          {pangkat}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Golongan PNS">
                      {PANGKAT_PNS_OPTIONS.map((pangkat) => (
                        <option key={pangkat} value={pangkat}>
                          {pangkat}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Korp</label>
                  <select
                    value={formData.korp}
                    onChange={(e) => setFormData({ ...formData, korp: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 font-medium"
                  >
                    <option value="">-</option>
                    {formData.korp && !KORP_OPTIONS.includes(formData.korp) && (
                      <option value={formData.korp}>{formData.korp} (Data Lama)</option>
                    )}
                    {KORP_OPTIONS.map((korp) => (
                      <option key={korp} value={korp}>
                        {korp}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Jabatan</label>
                <input
                  type="text"
                  value={formData.jabatan}
                  onChange={(e) => setFormData({ ...formData, jabatan: e.target.value })}
                  placeholder="Jabatan dinas personel"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-slate-700">Nomor Rekening Bank</label>
                  <span className="text-[10px] font-mono text-slate-500">
                    {formData.noRekening ? `${formData.noRekening.length}/20 digit (min. 8)` : 'Opsional (8-20 digit)'}
                  </span>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={20}
                  value={formData.noRekening}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      noRekening: e.target.value.replace(/\D/g, '').slice(0, 20),
                    })
                  }
                  placeholder="Nomor rekening bank payroll (opsional, 8-20 digit)"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 font-mono"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="px-5 py-2 font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-sm"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Buat Akun Personel */}
      {isAccountModalOpen && selectedPersonel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden p-6 text-xs space-y-4">
            <h3 className="font-bold text-slate-800 text-sm">Aktivasi Akun Login Personel</h3>
            <p className="text-slate-500">
              Buatkan akun mandiri untuk <span className="font-bold text-slate-800">{selectedPersonel.nama}</span>.
              Personel tetap bisa login memakai Username ini atau NRP ({selectedPersonel.nrp}).
            </p>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Username *</label>
              <input
                type="text"
                value={customUsername}
                onChange={(e) => setCustomUsername(e.target.value)}
                placeholder="Contoh: prasetyo"
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Password Awal (Opsional)</label>
              <input
                type="text"
                value={tempPassword}
                onChange={(e) => setTempPassword(e.target.value)}
                placeholder="Kosongkan untuk memakai default (NRP)"
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAccountModalOpen(false)}
                className="px-3 py-1.5 font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() =>
                  createAccountMutation.mutate({
                    personelId: selectedPersonel.id,
                    username: customUsername.trim() || undefined,
                    password: tempPassword || undefined,
                  })
                }
                disabled={createAccountMutation.isPending}
                className="px-4 py-1.5 font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-sm cursor-pointer"
              >
                Aktifkan Akun
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Ubah Username Personel */}
      {isEditUsernameOpen && selectedPersonel?.user && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden p-6 text-xs space-y-4">
            <h3 className="font-bold text-slate-800 text-sm">Ubah Username Personel</h3>
            <p className="text-slate-500">
              Atur username tampilan &amp; login untuk{' '}
              <span className="font-bold text-slate-800">{selectedPersonel.nama}</span>.
            </p>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Username Baru *</label>
              <input
                type="text"
                value={customUsername}
                onChange={(e) => setCustomUsername(e.target.value)}
                placeholder="Masukkan username baru"
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditUsernameOpen(false)}
                className="px-3 py-1.5 font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!customUsername.trim() || !selectedPersonel.user) return;
                  updateUsernameMutation.mutate({
                    userId: selectedPersonel.user.id,
                    username: customUsername.trim(),
                  });
                }}
                disabled={updateUsernameMutation.isPending || !customUsername.trim()}
                className="px-4 py-1.5 font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-sm cursor-pointer disabled:opacity-50"
              >
                Simpan Username
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Import Excel Massal Master Personel */}
      <PersonelUploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onPreview={(file) => personelApi.previewExcel(file)}
        onImport={async (items) => {
          const res = await personelApi.importBatch(items);
          queryClient.invalidateQueries({ queryKey: ['personels'] });
          queryClient.invalidateQueries({ queryKey: ['personel-count'] });
          return res;
        }}
      />
    </div>
  );
};
