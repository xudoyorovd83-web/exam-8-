export type Role = 'ADMIN' | 'DOCTOR' | 'PATIENT';
export type Gender = 'MALE' | 'FEMALE' | 'OTHER';
export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
  doctor?: Doctor | null;
  patient?: Patient | null;
}

export interface Department {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  _count?: { doctors: number };
  doctors?: Doctor[];
}

export interface Doctor {
  id: string;
  userId: string;
  departmentId: string;
  specialization: string;
  experience: number;
  phone: string;
  image?: string;
  createdAt: string;
  updatedAt: string;
  user?: Pick<User, 'id' | 'fullName' | 'email' | 'role' | 'createdAt'>;
  department?: Department;
  appointments?: Appointment[];
}

export interface Patient {
  id: string;
  userId: string;
  gender: Gender;
  birthDate: string;
  phone: string;
  address?: string;
  createdAt: string;
  updatedAt: string;
  user?: Pick<User, 'id' | 'fullName' | 'email' | 'role' | 'createdAt'>;
  appointments?: Appointment[];
  _count?: { appointments: number };
}

export interface Appointment {
  id: string;
  doctorId: string;
  patientId: string;
  appointmentDate: string;
  status: AppointmentStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  doctor?: {
    id: string;
    specialization: string;
    department?: { name: string };
    user?: { fullName: string; email: string };
  };
  patient?: {
    id: string;
    user?: { fullName: string; email: string };
  };
}

// Auth
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse extends AuthTokens {
  user: User;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  fullName: string;
  email: string;
  password: string;
  gender: Gender;
  birthDate: string;
  phone: string;
  address?: string;
}

// API
export interface ApiResponse<T> {
  statusCode: number;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// Statistics
export interface Statistics {
  totalAppointments: number;
  appointmentsByStatus: Record<AppointmentStatus, number>;
  upcomingAppointments: number;
  totalDoctors: number;
  totalPatients: number;
  totalDepartments: number;
}

// Form types
export interface BookAppointmentForm {
  departmentId: string;
  doctorId: string;
  appointmentDate: string;
  timeSlot: string;
  notes?: string;
}
