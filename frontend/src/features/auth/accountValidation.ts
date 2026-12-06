import type { FieldErrors } from '../../api/client';

export function trimName(name: string) {
  return name.replace(/^[\p{White_Space}\uFEFF]+|[\p{White_Space}\uFEFF]+$/gu, '');
}

export function validateName(name: string): FieldErrors {
  const trimmed = trimName(name);
  if (!trimmed) return { name: 'This field is required.' };
  if (trimmed.includes('\0')) return { name: 'Enter valid text.' };
  const length = Array.from(trimmed).length;
  return length < 2 || length > 100 ? { name: 'Enter 2 to 100 characters.' } : {};
}

export function validatePhone(phone: string): FieldErrors {
  return phone.length === 10 && /^09[0-9]{8}$/.test(phone)
    ? {} : { phone: 'Enter 10 digits starting with 09.' };
}

export function validatePassword(password: string, field: string): FieldErrors {
  if (!password) return { [field]: 'This field is required.' };
  const length = Array.from(password).length;
  return length < 8 || length > 64 ? { [field]: 'Enter 8 to 64 characters.' } : {};
}

export function validateConfirmation(password: string, confirmation: string, field: string): FieldErrors {
  if (!confirmation) return { [field]: 'This field is required.' };
  return confirmation === password ? {} : { [field]: 'Passwords must match.' };
}
