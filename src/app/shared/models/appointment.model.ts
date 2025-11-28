import { User } from './user.model';
import { DoctorProfile } from './doctor.model';

export interface Patient {
  id: number;
  user: User;
  bloodType: string;
  insuranceProvider: string;
  insurancePolicyNumber: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  emergencyContactRelationship: string;
  allergies: string[];
  chronicConditions: string[];
}

export interface Appointment {
  id: number;
  appointmentNumber: string;
  patient: Patient;
  doctor: DoctorProfile;
  appointmentDate: string;
  endTime: string;
  status: 'SCHEDULED' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
  type: 'CONSULTATION' | 'FOLLOW_UP' | 'EMERGENCY';
  reason: string;
  symptoms: string;
  notes: string | null;
  createdAt: string;
}

export interface AppointmentResponse {
  success: boolean;
  message: string;
  data: Appointment[];
  timestamp: string;
}

export { DoctorProfile };
