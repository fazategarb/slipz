import { api } from './client';
import type { Personel, PersonelExcelPreviewResponse } from '../types';

export interface QueryPersonelParams {
  search?: string;
  pangkat?: string;
  page?: number;
  limit?: number;
}

export const personelApi = {
  getAll: async (params?: QueryPersonelParams) => {
    const res = await api.get<{ data: Personel[]; meta: any }>('/personel', { params });
    return res.data;
  },

  getById: async (id: string) => {
    const res = await api.get<Personel>(`/personel/${id}`);
    return res.data;
  },

  create: async (data: Partial<Personel>) => {
    const res = await api.post<Personel>('/personel', data);
    return res.data;
  },

  update: async (id: string, data: Partial<Personel>) => {
    const res = await api.patch<Personel>(`/personel/${id}`, data);
    return res.data;
  },

  delete: async (id: string) => {
    const res = await api.delete(`/personel/${id}`);
    return res.data;
  },

  downloadTemplate: async () => {
    const res = await api.get('/personel/template', {
      responseType: 'blob',
    });
    const blob = new Blob([res.data], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'template_master_personel.xlsx');
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  previewExcel: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post<PersonelExcelPreviewResponse>('/personel/preview', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  importBatch: async (items: any[]) => {
    const res = await api.post<{
      message: string;
      createdCount: number;
      updatedCount: number;
      totalSaved: number;
    }>('/personel/import', { items });
    return res.data;
  },
};
