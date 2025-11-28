import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PatientService {
  private baseUrl = environment.baseUrl;

  constructor(private http: HttpClient) { }

  // Perfil del paciente
  getProfile(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/patients/profile`);
  }

  updateProfile(profile: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/patients/profile`, profile);
  }

  // Citas
  getMyAppointments(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/appointments/my-appointments`);
  }

  createAppointment(appointmentData: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/appointments`, appointmentData);
  }

  cancelAppointment(appointmentId: number): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/appointments/${appointmentId}/cancel`, {});
  }

  getAvailableSlots(doctorId: number, date: string): Observable<any> {
    return this.http.get<any>(
      `${this.baseUrl}/appointments/available-slots?doctorId=${doctorId}&date=${date}`
    );
  }

  // Historias clínicas
  getMyMedicalRecords(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/medical-records/my-records`);
  }

  // Doctores
  getDoctors(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/doctors`);
  }

  searchDoctors(query: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/doctors/search?query=${query}`);
  }

  getDoctorsBySpecialty(specialty: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/doctors/specialty/${specialty}`);
  }

  // Perfil de usuario
  getUserProfile(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/users/profile`);
  }

  updateUserProfile(profileData: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/users/profile`, profileData);
  }
}