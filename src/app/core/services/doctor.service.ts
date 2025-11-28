import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DoctorService {
  private baseUrl = environment.baseUrl;

  constructor(private http: HttpClient) { }

  getProfile(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/doctors/profile`);
  }

  updateProfile(profile: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/doctors/profile`, profile);
  }

  getAppointments(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/appointments/doctor-appointments`);
  }

  createMedicalRecord(record: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/medical-records`, record);
  }

  addPrescription(medicalRecordId: number, prescription: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/medical-records/${medicalRecordId}/prescriptions`, prescription);
  }

  // Método corregido para subir imagen
  updateProfileImage(doctorId: number, imageFile: File): Observable<any> {
    const formData = new FormData();
    formData.append('image', imageFile);
    return this.http.post<any>(`${this.baseUrl}/doctors/${doctorId}/profile-image`, formData);
  }
}