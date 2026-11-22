import { api } from './client';
import type { SlipData, RekapPotonganData, SlipGabunganData, RekapGabunganData } from '../types';

export const laporanApi = {
  getSlipGaji: async (periodeId: string, personelId?: string) => {
    const res = await api.get<SlipData[]>('/laporan/slip-gaji', {
      params: { periodeId, personelId },
    });
    return res.data;
  },

  getSlipTunkin: async (periodeId: string, personelId?: string) => {
    const res = await api.get<SlipData[]>('/laporan/slip-tunkin', {
      params: { periodeId, personelId },
    });
    return res.data;
  },

  getSlipGabungan: async (periodeId: string, personelId?: string) => {
    const res = await api.get<SlipGabunganData[]>('/laporan/slip-gabungan', {
      params: { periodeId, personelId },
    });
    return res.data;
  },

  getRekapPotongan: async (periodeId: string, masterPotonganId: string) => {
    const res = await api.get<RekapPotonganData>('/laporan/rekap-potongan', {
      params: { periodeId, masterPotonganId },
    });
    return res.data;
  },

  exportRekapExcel: async (periodeId: string, masterPotonganId: string) => {
    const res = await api.get('/laporan/rekap-potongan/export-excel', {
      params: { periodeId, masterPotonganId },
      responseType: 'blob',
    });
    const blob = new Blob([res.data], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `rekap_potongan_${masterPotonganId}.xlsx`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  getRekapGabungan: async (periodeId: string) => {
    const res = await api.get<RekapGabunganData>('/laporan/rekap-gabungan', {
      params: { periodeId },
    });
    return res.data;
  },

  exportRekapGabunganExcel: async (periodeId: string) => {
    const res = await api.get('/laporan/rekap-gabungan/export-excel', {
      params: { periodeId },
      responseType: 'blob',
    });
    const blob = new Blob([res.data], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `rekap_penggajian_gabungan.xlsx`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
