import api from './api';
import { Department, PaginatedResponse } from '@/types';

export const departmentsService = {
  async getAll(params?: { page?: number; limit?: number }): Promise<PaginatedResponse<Department>> {
    const res = await api.get('/departments', { params });
    return res.data.data;
  },

  async getById(id: string): Promise<Department> {
    const res = await api.get(`/departments/${id}`);
    return res.data.data;
  },

  async create(data: { name: string; description?: string }): Promise<Department> {
    const res = await api.post('/departments', data);
    return res.data.data;
  },

  async update(id: string, data: { name?: string; description?: string }): Promise<Department> {
    const res = await api.patch(`/departments/${id}`, data);
    return res.data.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/departments/${id}`);
  },
};
