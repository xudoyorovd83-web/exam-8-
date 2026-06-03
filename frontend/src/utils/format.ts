import { format, formatDistanceToNow, isToday, isTomorrow } from 'date-fns';

export function formatDate(date: string | Date, pattern = 'MMM dd, yyyy') {
  return format(new Date(date), pattern);
}

export function formatDateTime(date: string | Date) {
  return format(new Date(date), 'MMM dd, yyyy • h:mm a');
}

export function formatTime(date: string | Date) {
  return format(new Date(date), 'h:mm a');
}

export function formatRelative(date: string | Date) {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function formatAppointmentDate(date: string | Date) {
  const d = new Date(date);
  if (isToday(d)) return `Today at ${format(d, 'h:mm a')}`;
  if (isTomorrow(d)) return `Tomorrow at ${format(d, 'h:mm a')}`;
  return format(d, 'EEE, MMM dd • h:mm a');
}

export function formatAge(birthDate: string | Date) {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return `${age} years`;
}

export function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function formatPhoneNumber(phone: string) {
  return phone.replace(/[^\d+\-\s()]/g, '');
}
