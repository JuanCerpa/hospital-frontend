import { Patient, DoctorProfile, Appointment } from './appointment.model';

export interface VitalSigns {
  bloodPressure: string;
  heartRate: number;
  temperature: number;
  respiratoryRate: number;
  oxygenSaturation: number;
  weight: number;
  height: number;
  bmi: number;
}

export interface MedicalRecord {
  id: number;
  patient: Patient;
  doctor: DoctorProfile;
  appointment: Appointment;
  visitDate: string;
  symptoms: string;
  diagnosis: string;
  treatment: string;
  notes: string;
  vitalSigns: VitalSigns;
  prescriptions: Prescription[];
  medicalExams: any[];
  createdAt: string;
}

export interface MedicalRecordRequest {
  appointmentId: number;
  symptoms: string;
  diagnosis: string;
  treatment: string;
  notes: string;
  vitalSigns: VitalSigns;
}

export interface Prescription {
  id: number;
  medicine: Medicine;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
  quantityPrescribed: number;
  isDispensed: boolean;
  createdAt: string;
}

export interface PrescriptionRequest {
  medicineId: number;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
  quantityPrescribed: number;
}

export interface Medicine {
  id: number;
  name: string;
  genericName: string;
  description: string;
  category: string;
  manufacturer: string;
  stock: number;
  minStock: number;
  price: number;
  expirationDate: string;
  requiresPrescription: boolean;
  sideEffects: string;
  dosageInstructions: string;
  active: boolean;
  imageUrl?: string;
  createdAt: string;
}