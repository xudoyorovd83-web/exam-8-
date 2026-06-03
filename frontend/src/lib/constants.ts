export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || 'MediCare Hospital';
export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export const ROUTES = {
  home: '/',
  doctors: '/doctors',
  departments: '/departments',
  contact: '/contact',
  login: '/login',
  register: '/register',
  // Patient
  patientDashboard: '/dashboard',
  patientAppointments: '/appointments',
  patientBook: '/book',
  patientProfile: '/profile',
  // Doctor
  doctorDashboard: '/doctor/dashboard',
  doctorAppointments: '/doctor/appointments',
  // Admin
  adminDashboard: '/admin',
  adminDoctors: '/admin/doctors',
  adminPatients: '/admin/patients',
  adminAppointments: '/admin/appointments',
} as const;

export const TIME_SLOTS = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
  '17:00',
];

export const DEPARTMENT_ICONS: Record<string, string> = {
  Cardiology: '❤️',
  Neurology: '🧠',
  Orthopedics: '🦴',
  Pediatrics: '👶',
  Oncology: '🎗️',
  Dermatology: '🩺',
  Ophthalmology: '👁️',
  Gynecology: '🌸',
  'General Surgery': '🔬',
  Emergency: '🚑',
};

export const STATUS_COLORS = {
  PENDING: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  CONFIRMED: 'bg-blue-100 text-blue-800 border-blue-200',
  COMPLETED: 'bg-green-100 text-green-800 border-green-200',
  CANCELLED: 'bg-red-100 text-red-800 border-red-200',
} as const;

export const GENDER_OPTIONS = [
  { value: 'MALE', label: 'Male' },
  { value: 'FEMALE', label: 'Female' },
  { value: 'OTHER', label: 'Other' },
];

export const APPOINTMENT_STATUS_OPTIONS = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
];
