import api from './api';
import { Doctor, PaginatedResponse } from '@/types';

export interface CreateDoctorData {
  fullName: string;
  email: string;
  password: string;
  departmentId: string;
  specialization: string;
  experience: number;
  phone: string;
  image?: string;
}

export interface UpdateDoctorData {
  departmentId?: string;
  specialization?: string;
  experience?: number;
  phone?: string;
  image?: string;
}

export const doctorsService = {
  async getAll(params?: { page?: number; limit?: number; search?: string }): Promise<PaginatedResponse<Doctor>> {
    const res = await api.get('/doctors', { params });
    return res.data.data;
  },

  async getById(id: string): Promise<Doctor> {
    const res = await api.get(`/doctors/${id}`);
    return res.data.data;
  },

  async create(data: CreateDoctorData): Promise<Doctor> {
    const res = await api.post('/doctors', data);
    return res.data.data;
  },

  async update(id: string, data: UpdateDoctorData): Promise<Doctor> {
    const res = await api.patch(`/doctors/${id}`, data);
    return res.data.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/doctors/${id}`);
  },
};
