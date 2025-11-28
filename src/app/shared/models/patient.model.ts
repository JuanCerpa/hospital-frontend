export interface PatientProfile {
  id: number;
  user: {
    id: number;
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
    dateOfBirth: string;
    gender: 'MALE' | 'FEMALE' | 'OTHER';
    role: 'PATIENT';
    address: string;
    profileImage: string | null;
    enabled: boolean;
    createdAt: string;
  };
  bloodType: string;
  insuranceProvider: string;
  insurancePolicyNumber: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  emergencyContactRelationship: string;
  allergies: string[];
  chronicConditions: string[];
}

export interface PatientProfileRequest {
  bloodType: string;
  insuranceProvider: string;
  insurancePolicyNumber: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  emergencyContactRelationship: string;
  allergies: string[];
  chronicConditions: string[];
}

export interface AvailableSlot {
  startTime: string;
  endTime: string;
  doctor: any;
  available: boolean;
}

export interface AvailableSlotsResponse {
  success: boolean;
  message: string;
  data: AvailableSlot[];
  timestamp: string;
}