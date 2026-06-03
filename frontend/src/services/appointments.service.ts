import api from './api';
import { Appointment, AppointmentStatus, PaginatedResponse, Statistics } from '@/types';

export interface CreateAppointmentData {
  doctorId: string;
  appointmentDate: string;
  notes?: string;
}

export interface AdminCreateAppointmentData extends CreateAppointmentData {
  patientId: string;
}

export interface FilterAppointmentParams {
  page?: number;
  limit?: number;
  status?: AppointmentStatus;
  doctorId?: string;
  patientId?: string;
  date?: string;
  dateFrom?: string;
  dateTo?: string;
}

export const appointmentsService = {
  async getAll(params?: FilterAppointmentParams): Promise<PaginatedResponse<Appointment>> {
    const res = await api.get('/appointments', { params });
    return res.data.data;
  },

  async getById(id: string): Promise<Appointment> {
    const res = await api.get(`/appointments/${id}`);
    return res.data.data;
  },

  async create(data: CreateAppointmentData): Promise<Appointment> {
    const res = await api.post('/appointments', data);
    return res.data.data;
  },

  async createByAdmin(data: AdminCreateAppointmentData): Promise<Appointment> {
    const res = await api.post('/appointments/admin', data);
    return res.data.data;
  },

  async update(id: string, data: { status?: AppointmentStatus; notes?: string; appointmentDate?: string }): Promise<Appointment> {
    const res = await api.patch(`/appointments/${id}`, data);
    return res.data.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/appointments/${id}`);
  },

  async getStatistics(): Promise<Statistics> {
    const res = await api.get('/appointments/statistics');
    return res.data.data;
  },
};
