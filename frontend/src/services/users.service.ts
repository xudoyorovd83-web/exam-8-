import api from './api';
import { User } from '@/types';

export const usersService = {
  async getProfile(): Promise<User> {
    const res = await api.get('/users/profile');
    return res.data.data;
  },

  async updateProfile(data: { fullName?: string; email?: string; password?: string }): Promise<User> {
    const res = await api.patch('/users/profile', data);
    return res.data.data;
  },

  async getAll(params?: { page?: number; limit?: number }): Promise<{ data: User[]; meta: { total: number; totalPages: number } }> {
    const res = await api.get('/users', { params });
    return res.data.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/users/${id}`);
  },
};
