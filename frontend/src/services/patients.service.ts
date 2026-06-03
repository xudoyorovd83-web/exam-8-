import api from './api';
import { Patient, PaginatedResponse } from '@/types';

export const patientsService = {
  async getAll(params?: { page?: number; limit?: number }): Promise<PaginatedResponse<Patient>> {
    const res = await api.get('/patients', { params });
    return res.data.data;
  },

  async getById(id: string): Promise<Patient> {
    const res = await api.get(`/patients/${id}`);
    return res.data.data;
  },

  async update(id: string, data: Partial<{ gender: string; birthDate: string; phone: string; address: string }>): Promise<Patient> {
    const res = await api.patch(`/patients/${id}`, data);
    return res.data.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/patients/${id}`);
  },
};
