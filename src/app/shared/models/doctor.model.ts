import { User } from './user.model';

export interface DoctorProfile {
  id?: number;
  user: User;
  specialty: string;
  licenseNumber: string;
  consultationFee: number;
  yearsExperience: number;
  education: string;
  workSchedule: string;
  rating: number;
  totalReviews: number;
}

export interface DoctorProfileRequest {
  specialty: string;
  licenseNumber: string;
  consultationFee: number;
  yearsExperience: number;
  education: string;
  workSchedule: string;
}

export interface WorkSchedule {
  [key: string]: {
    start: string;
    end: string;
  };
}

export interface DaySchedule {
  active: boolean;
  start: string;
  end: string;
}

export interface WeeklySchedule {
  lunes: DaySchedule;
  martes: DaySchedule;
  miercoles: DaySchedule;
  jueves: DaySchedule;
  viernes: DaySchedule;
  sabado: DaySchedule;
  domingo: DaySchedule;
}